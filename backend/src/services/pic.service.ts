import { db } from '../db/connection.js';
import { generateId } from '../utils/id.js';
import type { PIC } from '../schemas/pic.schema.js';

function formatPIC(row: any): PIC {
  return {
    id: row.id,
    name: row.name,
    role: row.role || undefined,
    email: row.email || undefined,
    phone: row.phone || undefined,
    department: row.department || undefined,
    signature_path: row.signature_path || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const PICService = {
  async getAll(): Promise<PIC[]> {
    const rows = db.prepare('SELECT * FROM pics ORDER BY created_at ASC').all() as any[];
    return rows.map(formatPIC);
  },

  async getById(id: string): Promise<PIC | undefined> {
    const row = db.prepare('SELECT * FROM pics WHERE id = ?').get(id) as any;
    return row ? formatPIC(row) : undefined;
  },

  async create(data: PIC): Promise<PIC> {
    const id = data.id || await generateId('PIC');
    const now = new Date().toISOString();
    const created_at = data.created_at || now;
    const updated_at = now;

    const stmt = db.prepare(`
      INSERT INTO pics (
        id, name, role, email, phone, department, signature_path, created_at, updated_at
      ) VALUES (
        $id, $name, $role, $email, $phone, $department, $signature_path, $created_at, $updated_at
      )
    `);

    stmt.run({
      $id: id,
      $name: data.name,
      $role: data.role || null,
      $email: data.email || null,
      $phone: data.phone || null,
      $department: data.department || null,
      $signature_path: data.signature_path || null,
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

  async update(id: string, data: Partial<PIC>): Promise<PIC | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    const updated: PIC = {
      ...existing,
      ...data,
      updated_at: new Date().toISOString(),
    };

    const stmt = db.prepare(`
      UPDATE pics SET
        name = $name,
        role = $role,
        email = $email,
        phone = $phone,
        department = $department,
        signature_path = $signature_path,
        updated_at = $updated_at
      WHERE id = $id
    `);

    stmt.run({
      $id: id,
      $name: updated.name,
      $role: updated.role || null,
      $email: updated.email || null,
      $phone: updated.phone || null,
      $department: updated.department || null,
      $signature_path: updated.signature_path || null,
      $updated_at: updated.updated_at,
    });

    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await this.getById(id);
    if (!existing) return false;

    // Check if PIC is assigned to any invoice
    const invCount = db.prepare('SELECT count(*) as count FROM invoices WHERE pic_id = ?').get(id) as { count: number };
    if (invCount.count > 0) {
      throw new Error('PIC_IS_ASSIGNED');
    }

    // Check if PIC is assigned to any client
    const clientCount = db.prepare('SELECT count(*) as count FROM clients WHERE pic_id = ?').get(id) as { count: number };
    if (clientCount.count > 0) {
      throw new Error('PIC_IS_ASSIGNED');
    }

    db.prepare('DELETE FROM pics WHERE id = ?').run(id);
    return true;
  }
};
