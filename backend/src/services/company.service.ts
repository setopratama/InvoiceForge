import { db } from '../db/connection.js';
import { generateId } from '../utils/id.js';
import type { Company } from '../schemas/company.schema.js';

function formatCompany(row: any): Company {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    email: row.email,
    phone: row.phone || undefined,
    npwp: row.npwp || undefined,
    bank_info: {
      bank_name: row.bank_name,
      account_number: row.bank_account_number,
      account_name: row.bank_account_name,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const CompanyService = {
  async getAll(): Promise<Company[]> {
    const rows = db.prepare('SELECT * FROM companies ORDER BY created_at ASC').all() as any[];
    return rows.map(formatCompany);
  },

  async getById(id: string): Promise<Company | undefined> {
    const row = db.prepare('SELECT * FROM companies WHERE id = ?').get(id) as any;
    return row ? formatCompany(row) : undefined;
  },

  async create(data: Company): Promise<Company> {
    const id = data.id || await generateId('COMP');
    const now = new Date().toISOString();
    const created_at = data.created_at || now;
    const updated_at = now;

    const stmt = db.prepare(`
      INSERT INTO companies (
        id, name, address, email, phone, npwp,
        bank_name, bank_account_number, bank_account_name,
        created_at, updated_at
      ) VALUES (
        $id, $name, $address, $email, $phone, $npwp,
        $bank_name, $bank_account_number, $bank_account_name,
        $created_at, $updated_at
      )
    `);

    stmt.run({
      $id: id,
      $name: data.name,
      $address: data.address,
      $email: data.email,
      $phone: data.phone || null,
      $npwp: data.npwp || null,
      $bank_name: data.bank_info.bank_name,
      $bank_account_number: data.bank_info.account_number,
      $bank_account_name: data.bank_info.account_name,
      $created_at: created_at,
      $updated_at: updated_at,
    });

    return {
      ...data,
      id,
      created_at,
      updated_at,
    };
  },

  async update(id: string, data: Partial<Company>): Promise<Company | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    const updated: Company = {
      ...existing,
      ...data,
      bank_info: {
        ...existing.bank_info,
        ...(data.bank_info || {}),
      },
      updated_at: new Date().toISOString(),
    };

    const stmt = db.prepare(`
      UPDATE companies SET
        name = $name,
        address = $address,
        email = $email,
        phone = $phone,
        npwp = $npwp,
        bank_name = $bank_name,
        bank_account_number = $bank_account_number,
        bank_account_name = $bank_account_name,
        updated_at = $updated_at
      WHERE id = $id
    `);

    stmt.run({
      $id: id,
      $name: updated.name,
      $address: updated.address,
      $email: updated.email,
      $phone: updated.phone || null,
      $npwp: updated.npwp || null,
      $bank_name: updated.bank_info.bank_name,
      $bank_account_number: updated.bank_info.account_number,
      $bank_account_name: updated.bank_info.account_name,
      $updated_at: updated.updated_at,
    });

    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await this.getById(id);
    if (!existing) return false;

    // Check if any invoice uses this company
    const invoiceCount = db.prepare('SELECT count(*) as count FROM invoices WHERE company_id = ?').get(id) as { count: number };
    if (invoiceCount.count > 0) {
      throw new Error('COMPANY_HAS_INVOICES');
    }

    db.prepare('DELETE FROM companies WHERE id = ?').run(id);
    return true;
  },
};
