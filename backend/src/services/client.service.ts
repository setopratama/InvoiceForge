import { db } from '../db/connection.js';
import { generateId } from '../utils/id.js';
import type { Client } from '../schemas/client.schema.js';

function formatClient(row: any): Client {
  return {
    id: row.id,
    name: row.name,
    pic_id: row.pic_id || undefined,
    email: row.email,
    phone: row.phone || undefined,
    address: row.address,
    npwp: row.npwp || undefined,
    type: row.type as 'corporate' | 'individual',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const ClientService = {
  async getAll(): Promise<Client[]> {
    const rows = db.prepare('SELECT * FROM clients ORDER BY created_at ASC').all() as any[];
    return rows.map(formatClient);
  },

  async getById(id: string): Promise<Client | undefined> {
    const row = db.prepare('SELECT * FROM clients WHERE id = ?').get(id) as any;
    return row ? formatClient(row) : undefined;
  },

  async create(data: Client): Promise<Client> {
    const id = data.id || await generateId('CLT');
    const now = new Date().toISOString();
    const created_at = data.created_at || now;
    const updated_at = now;

    const stmt = db.prepare(`
      INSERT INTO clients (
        id, name, pic_id, email, phone, address, npwp, type, created_at, updated_at
      ) VALUES (
        $id, $name, $pic_id, $email, $phone, $address, $npwp, $type, $created_at, $updated_at
      )
    `);

    stmt.run({
      $id: id,
      $name: data.name,
      $pic_id: data.pic_id || null,
      $email: data.email,
      $phone: data.phone || null,
      $address: data.address,
      $npwp: data.npwp || null,
      $type: data.type || 'corporate',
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

  async update(id: string, data: Partial<Client>): Promise<Client | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    const updated: Client = {
      ...existing,
      ...data,
      updated_at: new Date().toISOString(),
    };

    const stmt = db.prepare(`
      UPDATE clients SET
        name = $name,
        pic_id = $pic_id,
        email = $email,
        phone = $phone,
        address = $address,
        npwp = $npwp,
        type = $type,
        updated_at = $updated_at
      WHERE id = $id
    `);

    stmt.run({
      $id: id,
      $name: updated.name,
      $pic_id: updated.pic_id || null,
      $email: updated.email,
      $phone: updated.phone || null,
      $address: updated.address,
      $npwp: updated.npwp || null,
      $type: updated.type,
      $updated_at: updated.updated_at,
    });

    return updated;
  },

  async delete(id: string): Promise<boolean> {
    const existing = await this.getById(id);
    if (!existing) return false;

    // Check if client has invoices before deleting
    const invCount = db.prepare('SELECT count(*) as count FROM invoices WHERE client_id = ?').get(id) as { count: number };
    if (invCount.count > 0) {
      throw new Error('CLIENT_HAS_INVOICES');
    }

    db.prepare('DELETE FROM clients WHERE id = ?').run(id);
    return true;
  }
};
