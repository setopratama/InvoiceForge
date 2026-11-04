import { db, DB_PATH } from './connection.js';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { BACKEND_DIR } from './connection.js';

const DATA_DIR = join(BACKEND_DIR, 'data');

function readJsonFile<T>(filename: string): T | null {
  const filePath = join(DATA_DIR, filename);
  if (!existsSync(filePath)) {
    return null;
  }
  const raw = readFileSync(filePath, 'utf-8');
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Failed to parse ${filename}:`, err);
    return null;
  }
}

export function runMigration() {
  console.log(`Starting migration to SQLite at: ${DB_PATH}`);
  console.log(`Reading source files from: ${DATA_DIR} (files will remain preserved)`);

  const migration = db.transaction(() => {
    // 1. Settings
    const settings = readJsonFile<any>('settings.json');
    if (settings && typeof settings === 'object' && !Array.isArray(settings)) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO settings (
          id, enable_tax, ppn, currency, company_name, company_address,
          company_email, company_phone, company_npwp, bank_name,
          bank_account_number, bank_account_name, updated_at
        ) VALUES (
          1, $enable_tax, $ppn, $currency, $company_name, $company_address,
          $company_email, $company_phone, $company_npwp, $bank_name,
          $bank_account_number, $bank_account_name, $updated_at
        )
      `);

      stmt.run({
        $enable_tax: settings.enable_tax ? 1 : 0,
        $ppn: settings.ppn ?? 11,
        $currency: settings.currency || 'IDR',
        $company_name: settings.company_name || '',
        $company_address: settings.company_address || '',
        $company_email: settings.company_email || '',
        $company_phone: settings.company_phone || '',
        $company_npwp: settings.company_npwp || '',
        $bank_name: settings.bank_info?.bank_name || '',
        $bank_account_number: settings.bank_info?.account_number || '',
        $bank_account_name: settings.bank_info?.account_name || '',
        $updated_at: new Date().toISOString(),
      });
      console.log('Migrated settings.');
    }

    // 2. Companies
    const companies = readJsonFile<any[]>('companies.json') || [];
    const compStmt = db.prepare(`
      INSERT OR REPLACE INTO companies (
        id, name, address, email, phone, npwp,
        bank_name, bank_account_number, bank_account_name,
        created_at, updated_at
      ) VALUES (
        $id, $name, $address, $email, $phone, $npwp,
        $bank_name, $bank_account_number, $bank_account_name,
        $created_at, $updated_at
      )
    `);

    for (const comp of companies) {
      compStmt.run({
        $id: comp.id,
        $name: comp.name,
        $address: comp.address,
        $email: comp.email,
        $phone: comp.phone || null,
        $npwp: comp.npwp || null,
        $bank_name: comp.bank_info?.bank_name || '',
        $bank_account_number: comp.bank_info?.account_number || '',
        $bank_account_name: comp.bank_info?.account_name || '',
        $created_at: comp.created_at || new Date().toISOString(),
        $updated_at: comp.updated_at || new Date().toISOString(),
      });
    }
    console.log(`Migrated ${companies.length} companies.`);

    // 3. PICs
    const pics = readJsonFile<any[]>('pics.json') || [];
    const picStmt = db.prepare(`
      INSERT OR REPLACE INTO pics (
        id, name, role, email, phone, department, signature_path, created_at, updated_at
      ) VALUES (
        $id, $name, $role, $email, $phone, $department, $signature_path, $created_at, $updated_at
      )
    `);

    for (const pic of pics) {
      picStmt.run({
        $id: pic.id,
        $name: pic.name,
        $role: pic.role || null,
        $email: pic.email || null,
        $phone: pic.phone || null,
        $department: pic.department || null,
        $signature_path: pic.signature_path || null,
        $created_at: pic.created_at || new Date().toISOString(),
        $updated_at: pic.updated_at || new Date().toISOString(),
      });
    }
    console.log(`Migrated ${pics.length} PICs.`);

    // 4. Clients
    const clients = readJsonFile<any[]>('clients.json') || [];
    const clientStmt = db.prepare(`
      INSERT OR REPLACE INTO clients (
        id, name, pic_id, email, phone, address, npwp, type, created_at, updated_at
      ) VALUES (
        $id, $name, $pic_id, $email, $phone, $address, $npwp, $type, $created_at, $updated_at
      )
    `);

    for (const client of clients) {
      clientStmt.run({
        $id: client.id,
        $name: client.name,
        $pic_id: client.pic_id || null,
        $email: client.email,
        $phone: client.phone || null,
        $address: client.address,
        $npwp: client.npwp || null,
        $type: client.type || 'corporate',
        $created_at: client.created_at || new Date().toISOString(),
        $updated_at: client.updated_at || new Date().toISOString(),
      });
    }
    console.log(`Migrated ${clients.length} clients.`);

    // 5. Invoices & Items
    const invoices = readJsonFile<any[]>('invoices.json') || [];
    const invStmt = db.prepare(`
      INSERT OR REPLACE INTO invoices (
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

    const deleteItemsStmt = db.prepare(`DELETE FROM invoice_items WHERE invoice_id = ?`);
    const itemStmt = db.prepare(`
      INSERT INTO invoice_items (
        invoice_id, description, detail, quantity, unit, unit_price, subtotal, sort_order
      ) VALUES (
        $invoice_id, $description, $detail, $quantity, $unit, $unit_price, $subtotal, $sort_order
      )
    `);

    let totalItems = 0;
    for (const inv of invoices) {
      invStmt.run({
        $id: inv.id,
        $invoice_number: inv.invoice_number,
        $status: inv.status || 'draft',
        $client_id: inv.client_id,
        $pic_id: inv.pic_id,
        $company_id: inv.company_id || null,
        $issue_date: inv.issue_date,
        $due_date: inv.due_date,
        $payment_terms: inv.payment_terms ?? 30,
        $currency: inv.currency || 'IDR',
        $subtotal: inv.subtotal ?? 0,
        $discount_type: inv.discount?.type || 'percentage',
        $discount_value: inv.discount?.value ?? 0,
        $discount_amount: inv.discount?.amount ?? 0,
        $tax_ppn: inv.tax?.ppn ?? 11,
        $tax_amount: inv.tax?.amount ?? 0,
        $total: inv.total ?? 0,
        $notes: inv.notes || null,
        $bank_name: inv.bank_info?.bank_name || '',
        $bank_account_number: inv.bank_info?.account_number || '',
        $bank_account_name: inv.bank_info?.account_name || '',
        $is_clone: inv.is_clone ? 1 : 0,
        $cloned_from: inv.cloned_from || null,
        $created_at: inv.created_at || new Date().toISOString(),
        $updated_at: inv.updated_at || new Date().toISOString(),
      });

      deleteItemsStmt.run(inv.id);
      if (Array.isArray(inv.items)) {
        inv.items.forEach((item: any, idx: number) => {
          itemStmt.run({
            $invoice_id: inv.id,
            $description: item.description,
            $detail: item.detail || null,
            $quantity: item.quantity,
            $unit: item.unit,
            $unit_price: item.unit_price,
            $subtotal: item.subtotal ?? (item.quantity * item.unit_price),
            $sort_order: idx,
          });
          totalItems++;
        });
      }
    }
    console.log(`Migrated ${invoices.length} invoices and ${totalItems} invoice items.`);
  });

  migration();
  console.log('Migration completed successfully! SQLite database is ready.');
}

// Allow running directly via bun src/db/migrate.ts
if (import.meta.main) {
  runMigration();
}
