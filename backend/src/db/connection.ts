import { Database } from 'bun:sqlite';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, existsSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const BACKEND_DIR = join(__dirname, '..', '..');
export const DB_DIR = join(BACKEND_DIR, 'db');
export const DB_PATH = join(DB_DIR, 'invoiceforge.sqlite');

if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
}

export const db = new Database(DB_PATH, { create: true });

// Enable WAL mode for high performance concurrency and enable foreign key constraints
db.run('PRAGMA journal_mode = WAL;');
db.run('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      enable_tax INTEGER NOT NULL DEFAULT 1,
      ppn REAL NOT NULL DEFAULT 11,
      currency TEXT NOT NULL DEFAULT 'IDR',
      company_name TEXT NOT NULL,
      company_address TEXT NOT NULL,
      company_email TEXT NOT NULL,
      company_phone TEXT,
      company_npwp TEXT,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_account_name TEXT NOT NULL,
      updated_at TEXT
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      npwp TEXT,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_account_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS pics (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT,
      email TEXT,
      phone TEXT,
      department TEXT,
      signature_path TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      pic_id TEXT,
      email TEXT NOT NULL,
      phone TEXT,
      address TEXT NOT NULL,
      npwp TEXT,
      type TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (pic_id) REFERENCES pics(id) ON DELETE SET NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT UNIQUE,
      status TEXT NOT NULL DEFAULT 'draft',
      client_id TEXT NOT NULL,
      pic_id TEXT NOT NULL,
      company_id TEXT,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      payment_terms INTEGER NOT NULL DEFAULT 30,
      currency TEXT NOT NULL DEFAULT 'IDR',
      subtotal REAL NOT NULL DEFAULT 0,
      discount_type TEXT DEFAULT 'percentage',
      discount_value REAL DEFAULT 0,
      discount_amount REAL DEFAULT 0,
      tax_ppn REAL DEFAULT 11,
      tax_amount REAL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      notes TEXT,
      bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL,
      bank_account_name TEXT NOT NULL,
      is_clone INTEGER NOT NULL DEFAULT 0,
      cloned_from TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (pic_id) REFERENCES pics(id),
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id TEXT NOT NULL,
      description TEXT NOT NULL,
      detail TEXT,
      quantity REAL NOT NULL,
      unit TEXT NOT NULL,
      unit_price REAL NOT NULL,
      subtotal REAL NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );
  `);
}

initDatabase();
