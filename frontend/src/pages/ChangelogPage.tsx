import { FileText } from 'lucide-react';
import BaseLayout from '../layouts/BaseLayout';

const sections = [
  {
    version: 'v1.0.0',
    date: '2026-07-06',
    added: [
      { label: 'Dashboard', desc: 'overview finansial: total invoiced, paid, pending, active clients' },
      { label: 'Invoice Management', desc: 'create, edit, clone, delete, status (draft/sent/paid/overdue/cancelled)' },
      { label: 'PDF Export', desc: 'export invoice ke PDF via html2pdf.js' },
      { label: 'Client Master Data', desc: 'CRUD clients, filter by type (corporate/individual)' },
      { label: 'PIC Internal Master Data', desc: 'CRUD PIC, upload signature' },
      { label: 'Multi-Company', desc: 'kelola banyak perusahaan dengan bank info, pilih perusahaan di invoice' },
      { label: 'Settings', desc: 'konfigurasi PPN, mata uang, identitas perusahaan default' },
      { label: 'Invoice Filter', desc: 'filter by status, client, search by invoice number' },
      { label: 'Auto-Save Draft', desc: 'draft invoice tersimpan otomatis' },
      { label: 'Clone Invoice', desc: 'duplikasi invoice yang sudah ada' },
      { label: 'Error Logging', desc: 'frontend error logger ke backend' },
    ],
    tech: [
      'Backend: Hono.js + Zod + TypeScript (ESM) on Bun',
      'Frontend: React + React Router + Vite + Tailwind CSS v4',
      'Storage: SQLite (bun:sqlite)',
      'PDF: html2pdf.js',
      'Icons: Lucide React',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <BaseLayout title="Changelog">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight uppercase flex items-center gap-3">
          <FileText className="w-8 h-8" /> Changelog
        </h1>
        <p className="text-stone-500 mt-2 text-sm">Riwayat versi InvoiceForge.</p>
      </div>

      <div className="space-y-10 max-w-3xl">
        {sections.map((s) => (
          <div key={s.version} className="bg-white border border-stone-200 shadow-sm p-8">
            <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-stone-200">
              <h2 className="text-2xl font-bold tracking-tight">{s.version}</h2>
              <span className="text-xs font-bold uppercase tracking-widest text-stone-400">{s.date}</span>
            </div>

            <h3 className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-4">Added</h3>
            <div className="space-y-3 mb-8">
              {s.added.map((item) => (
                <div key={item.label} className="flex gap-4 text-sm">
                  <span className="font-bold text-stone-900 whitespace-nowrap min-w-[170px]">{item.label}</span>
                  <span className="text-stone-600">{item.desc}</span>
                </div>
              ))}
            </div>

            <h3 className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-4">Tech Stack</h3>
            <ul className="space-y-1.5">
              {s.tech.map((t) => (
                <li key={t} className="text-sm text-stone-600 pl-4">— {t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </BaseLayout>
  );
}
