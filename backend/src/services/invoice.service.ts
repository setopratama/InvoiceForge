import { db } from '../db/connection.js';
import { generateId, generateInvoiceNumber } from '../utils/id.js';
import type { Invoice, InvoiceItem } from '../schemas/invoice.schema.js';
import { CompanyService } from './company.service.js';

function calculateInvoice(invoice: Invoice): Invoice {
  const items = invoice.items.map(item => ({
    ...item,
    subtotal: item.quantity * item.unit_price,
  }));

  const subtotal = items.reduce((acc, item) => acc + (item.subtotal || 0), 0);
  
  let discountAmount = 0;
  if (invoice.discount) {
    if (invoice.discount.type === 'percentage') {
      discountAmount = (subtotal * invoice.discount.value) / 100;
    } else {
      discountAmount = invoice.discount.value;
    }
  }

  const taxAmount = invoice.tax ? ((subtotal - discountAmount) * invoice.tax.ppn) / 100 : 0;
  const total = subtotal - discountAmount + taxAmount;

  return {
    ...invoice,
    items,
    subtotal,
    discount: invoice.discount ? { ...invoice.discount, amount: discountAmount } : undefined,
    tax: invoice.tax ? { ...invoice.tax, amount: taxAmount } : undefined,
    total,
  };
}

function rowToInvoice(row: any, items: any[]): Invoice {
  return {
    id: row.id,
    invoice_number: row.invoice_number,
    status: row.status,
    client_id: row.client_id,
    pic_id: row.pic_id,
    company_id: row.company_id || undefined,
    issue_date: row.issue_date,
    due_date: row.due_date,
    payment_terms: row.payment_terms,
    currency: row.currency,
    items: items.map(item => ({
      id: item.id ? String(item.id) : undefined,
      description: item.description,
      detail: item.detail || undefined,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      subtotal: item.subtotal,
    })),
    subtotal: row.subtotal,
    discount: {
      type: (row.discount_type as 'percentage' | 'fixed') || 'percentage',
      value: row.discount_value ?? 0,
      amount: row.discount_amount ?? 0,
    },
    tax: {
      ppn: row.tax_ppn ?? 11,
      amount: row.tax_amount ?? 0,
    },
    total: row.total,
    notes: row.notes || undefined,
    bank_info: {
      bank_name: row.bank_name,
      account_number: row.bank_account_number,
      account_name: row.bank_account_name,
    },
    is_clone: Boolean(row.is_clone),
    cloned_from: row.cloned_from || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const InvoiceService = {
  async getAll(): Promise<Invoice[]> {
    const invoices = db.prepare('SELECT * FROM invoices ORDER BY created_at DESC').all() as any[];
    if (invoices.length === 0) return [];

    const allItems = db.prepare('SELECT * FROM invoice_items ORDER BY sort_order ASC, id ASC').all() as any[];
    const itemsByInvoice = new Map<string, any[]>();
    for (const item of allItems) {
      const list = itemsByInvoice.get(item.invoice_id) || [];
      list.push(item);
      itemsByInvoice.set(item.invoice_id, list);
    }

    return invoices.map(inv => rowToInvoice(inv, itemsByInvoice.get(inv.id) || []));
  },

  async getById(id: string): Promise<Invoice | undefined> {
    const row = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id) as any;
    if (!row) return undefined;

    const items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order ASC, id ASC').all(id) as any[];
    return rowToInvoice(row, items);
  },

  async create(data: Invoice): Promise<Invoice> {
    const id = data.id || await generateId('INV');
    const invoice_number = data.invoice_number || await generateInvoiceNumber();

    if (!data.company_id) {
      const companies = await CompanyService.getAll();
      if (companies.length > 0) {
        data.company_id = companies[0]!.id;
      }
    }

    const calculated = calculateInvoice(data);
    const now = new Date().toISOString();
    const created_at = calculated.created_at || now;
    const updated_at = now;

    const insertInvoice = db.transaction(() => {
      const stmt = db.prepare(`
        INSERT INTO invoices (
          id, invoice_number, status, client_id, pic_id, company_id,
          issue_date, due_date, payment_terms, currency, subtotal,
          discount_type, discount_value, discount_amount,
          tax_ppn, tax_amount, total, notes,
          bank_name, bank_account_number, bank_account_name,
          is_clone, cloned_from, created_at, updated_at
        ) VALUES (
          $id, $invoice_number, $status, $client_id, $pic_id, $company_id,
          $issue_date, $due_date, $payment_terms, $currency, $subtotal,
          $discount_type, $discount_value, $discount_amount,
          $tax_ppn, $tax_amount, $total, $notes,
          $bank_name, $bank_account_number, $bank_account_name,
          $is_clone, $cloned_from, $created_at, $updated_at
        )
      `);

      stmt.run({
        $id: id,
        $invoice_number: invoice_number,
        $status: calculated.status || 'draft',
        $client_id: calculated.client_id,
        $pic_id: calculated.pic_id,
        $company_id: calculated.company_id || null,
        $issue_date: calculated.issue_date,
        $due_date: calculated.due_date,
        $payment_terms: calculated.payment_terms ?? 30,
        $currency: calculated.currency || 'IDR',
        $subtotal: calculated.subtotal ?? 0,
        $discount_type: calculated.discount?.type || 'percentage',
        $discount_value: calculated.discount?.value ?? 0,
        $discount_amount: calculated.discount?.amount ?? 0,
        $tax_ppn: calculated.tax?.ppn ?? 11,
        $tax_amount: calculated.tax?.amount ?? 0,
        $total: calculated.total ?? 0,
        $notes: calculated.notes || null,
        $bank_name: calculated.bank_info.bank_name,
        $bank_account_number: calculated.bank_info.account_number,
        $bank_account_name: calculated.bank_info.account_name,
        $is_clone: calculated.is_clone ? 1 : 0,
        $cloned_from: calculated.cloned_from || null,
        $created_at: created_at,
        $updated_at: updated_at,
      });

      const itemStmt = db.prepare(`
        INSERT INTO invoice_items (
          invoice_id, description, detail, quantity, unit, unit_price, subtotal, sort_order
        ) VALUES (
          $invoice_id, $description, $detail, $quantity, $unit, $unit_price, $subtotal, $sort_order
        )
      `);

      calculated.items.forEach((item, idx) => {
        itemStmt.run({
          $invoice_id: id,
          $description: item.description,
          $detail: item.detail || null,
          $quantity: item.quantity,
          $unit: item.unit,
          $unit_price: item.unit_price,
          $subtotal: item.subtotal ?? (item.quantity * item.unit_price),
          $sort_order: idx,
        });
      });
    });

    insertInvoice();

    return {
      ...calculated,
      id,
      invoice_number,
      created_at,
      updated_at,
    };
  },

  async update(id: string, data: Partial<Invoice>): Promise<Invoice | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    if (existing.status === 'paid' || existing.status === 'cancelled') {
      throw new Error('INVOICE_IMMUTABLE');
    }

    const merged = {
      ...existing,
      ...data,
      items: data.items || existing.items,
      bank_info: {
        ...existing.bank_info,
        ...(data.bank_info || {}),
      },
      discount: data.discount !== undefined ? data.discount : existing.discount,
      tax: data.tax !== undefined ? data.tax : existing.tax,
    };

    const calculated = calculateInvoice(merged as Invoice);
    const updated_at = new Date().toISOString();

    const updateInvoice = db.transaction(() => {
      const stmt = db.prepare(`
        UPDATE invoices SET
          status = $status,
          client_id = $client_id,
          pic_id = $pic_id,
          company_id = $company_id,
          issue_date = $issue_date,
          due_date = $due_date,
          payment_terms = $payment_terms,
          currency = $currency,
          subtotal = $subtotal,
          discount_type = $discount_type,
          discount_value = $discount_value,
          discount_amount = $discount_amount,
          tax_ppn = $tax_ppn,
          tax_amount = $tax_amount,
          total = $total,
          notes = $notes,
          bank_name = $bank_name,
          bank_account_number = $bank_account_number,
          bank_account_name = $bank_account_name,
          updated_at = $updated_at
        WHERE id = $id
      `);

      stmt.run({
        $id: id,
        $status: calculated.status,
        $client_id: calculated.client_id,
        $pic_id: calculated.pic_id,
        $company_id: calculated.company_id || null,
        $issue_date: calculated.issue_date,
        $due_date: calculated.due_date,
        $payment_terms: calculated.payment_terms ?? 30,
        $currency: calculated.currency || 'IDR',
        $subtotal: calculated.subtotal ?? 0,
        $discount_type: calculated.discount?.type || 'percentage',
        $discount_value: calculated.discount?.value ?? 0,
        $discount_amount: calculated.discount?.amount ?? 0,
        $tax_ppn: calculated.tax?.ppn ?? 11,
        $tax_amount: calculated.tax?.amount ?? 0,
        $total: calculated.total ?? 0,
        $notes: calculated.notes || null,
        $bank_name: calculated.bank_info.bank_name,
        $bank_account_number: calculated.bank_info.account_number,
        $bank_account_name: calculated.bank_info.account_name,
        $updated_at: updated_at,
      });

      // Update items
      db.prepare('DELETE FROM invoice_items WHERE invoice_id = ?').run(id);

      const itemStmt = db.prepare(`
        INSERT INTO invoice_items (
          invoice_id, description, detail, quantity, unit, unit_price, subtotal, sort_order
        ) VALUES (
          $invoice_id, $description, $detail, $quantity, $unit, $unit_price, $subtotal, $sort_order
        )
      `);

      calculated.items.forEach((item, idx) => {
        itemStmt.run({
          $invoice_id: id,
          $description: item.description,
          $detail: item.detail || null,
          $quantity: item.quantity,
          $unit: item.unit,
          $unit_price: item.unit_price,
          $subtotal: item.subtotal ?? (item.quantity * item.unit_price),
          $sort_order: idx,
        });
      });
    });

    updateInvoice();

    return {
      ...calculated,
      updated_at,
    };
  },

  async updateStatus(id: string, status: Invoice['status']): Promise<Invoice | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    const updated_at = new Date().toISOString();
    db.prepare('UPDATE invoices SET status = ?, updated_at = ? WHERE id = ?').run(status, updated_at, id);

    return {
      ...existing,
      status,
      updated_at,
    };
  },

  async delete(id: string): Promise<boolean> {
    const existing = await this.getById(id);
    if (!existing) return false;

    if (existing.status === 'paid') {
      throw new Error('INVOICE_PAID_CANNOT_DELETE');
    }

    // invoice_items will cascade delete due to FOREIGN KEY ON DELETE CASCADE
    db.prepare('DELETE FROM invoices WHERE id = ?').run(id);
    return true;
  },

  async clone(id: string): Promise<Invoice | null> {
    const original = await this.getById(id);
    if (!original) return null;

    const { id: _, invoice_number: __, status: ___, created_at: ____, updated_at: _____, ...rest } = original;

    const clonedData: Invoice = {
      ...(rest as Invoice),
      status: 'draft',
      issue_date: new Date().toISOString().split('T')[0] ?? '',
      is_clone: true,
      cloned_from: id,
    };

    return await this.create(clonedData);
  }
};
