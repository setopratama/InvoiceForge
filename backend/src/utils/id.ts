import { db } from '../db/connection.js';

const PREFIX_TABLE_MAP: Record<string, string> = {
  CLT: 'clients',
  COMP: 'companies',
  PIC: 'pics',
  INV: 'invoices',
};

export async function generateId(prefix: string, tableOrFilename?: string): Promise<string> {
  const table = PREFIX_TABLE_MAP[prefix] || (tableOrFilename ? tableOrFilename.replace('.json', '') : 'clients');
  const rows = db.prepare(`SELECT id FROM ${table} WHERE id LIKE ?`).all(`${prefix}-%`) as { id: string }[];
  if (rows.length === 0) return `${prefix}-001`;

  const ids = rows.map(item => {
    const parts = item.id.split('-');
    return parseInt(parts[parts.length - 1] ?? '0', 10);
  }).filter(n => !isNaN(n));

  const maxId = ids.length > 0 ? Math.max(...ids) : 0;
  const nextId = String(maxId + 1).padStart(3, '0');
  return `${prefix}-${nextId}`;
}

export async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `INV/${year}/${month}/`;

  const rows = db.prepare(`SELECT invoice_number FROM invoices WHERE invoice_number LIKE ?`).all(`${prefix}%`) as { invoice_number: string }[];

  let nextSeq = 1;
  if (rows.length > 0) {
    const sequences = rows.map((inv) => {
      const parts = inv.invoice_number.split('/');
      return parseInt(parts[parts.length - 1] ?? '0', 10);
    }).filter(n => !isNaN(n));
    if (sequences.length > 0) {
      nextSeq = Math.max(...sequences) + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(3, '0')}`;
}
