import { db } from '../db/connection.js';
import type { Settings } from '../schemas/settings.schema.js';

const DEFAULT_SETTINGS: Settings = {
  enable_tax: true,
  ppn: 11,
  currency: 'IDR',
  company_name: 'PT Software Kita',
  company_address: 'Jl. Contoh No. 1, Jakarta',
  company_email: 'invoice@softwarekita.co.id',
  company_phone: '021-12345678',
  company_npwp: '01.234.567.8-901.000',
  bank_info: {
    bank_name: 'BCA',
    account_number: '1234567890',
    account_name: 'PT Software Kita'
  }
};

export const SettingsService = {
  async get(): Promise<Settings> {
    const row = db.prepare('SELECT * FROM settings WHERE id = 1').get() as any;
    if (!row) {
      return DEFAULT_SETTINGS;
    }

    return {
      enable_tax: Boolean(row.enable_tax),
      ppn: row.ppn,
      currency: row.currency || 'IDR',
      company_name: row.company_name,
      company_address: row.company_address,
      company_email: row.company_email,
      company_phone: row.company_phone || undefined,
      company_npwp: row.company_npwp || undefined,
      bank_info: {
        bank_name: row.bank_name,
        account_number: row.bank_account_number,
        account_name: row.bank_account_name,
      }
    };
  },

  async update(data: Settings): Promise<Settings> {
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
      $enable_tax: data.enable_tax ? 1 : 0,
      $ppn: data.ppn,
      $currency: data.currency,
      $company_name: data.company_name,
      $company_address: data.company_address,
      $company_email: data.company_email,
      $company_phone: data.company_phone || null,
      $company_npwp: data.company_npwp || null,
      $bank_name: data.bank_info.bank_name,
      $bank_account_number: data.bank_info.account_number,
      $bank_account_name: data.bank_info.account_name,
      $updated_at: new Date().toISOString(),
    });

    return data;
  }
};
