# InvoiceForge ⚒️

InvoiceForge adalah aplikasi manajemen invoice minimalis industrial yang dirancang khusus untuk software house. Dibangun dengan fokus pada kecepatan, kemudahan penggunaan, dan estetika yang bersih.

## 🚀 Fitur Utama

- **Dashboard Finansial**: Pantau total invoice, pembayaran masuk, dan piutang secara real-time.
- **Invoice Editor & Preview**: Edit invoice dan lihat preview-nya secara instan sebelum diekspor.
- **Export PDF**: Unduh invoice dalam format PDF profesional langsung dari browser.
- **Master Data**: Kelola database Client dan PIC (Penanggung Jawab) internal dengan mudah.
- **Multi-Company**: Kelola banyak perusahaan beserta data bank masing-masing dan pilih perusahaan saat buat invoice.
- **Sistem Clone**: Duplikasi invoice yang sudah ada untuk mempercepat proses pembuatan.
- **Industrial Design**: Antarmuka bersih dengan palet warna *stone* dan tipografi teknis yang premium.
- **Version & Changelog Page**: Navigasi versi interaktif langsung dari aplikasi.

## 🛠️ Stack Teknologi

- **Frontend**: React + React Router, Vite, Tailwind CSS, Lucide Icons.
- **Backend**: Hono.js on Bun runtime, Zod Validation.
- **Storage**: SQLite (`bun:sqlite`) at `backend/db/invoiceforge.sqlite`.
- **PDF Export**: html2pdf.js.

## 🏁 Cara Menjalankan Aplikasi

Aplikasi ini berjalan di satu server Bun/Vite: frontend React dan API Hono di satu port. Runtime utamanya Bun.

### 1. Persiapan Awal
Project memakai Bun workspaces (`backend` + `frontend`, satu `bun.lock` di root). Cukup jalankan sekali dari root:
```bash
bun install
```

### 2. Menjalankan Aplikasi (`bun run dev`)
Dari root proyek:
```bash
bun run dev
```
Aplikasi dan API berjalan di `http://localhost:4321` (API di `/api`).

Atau pakai script yang juga membuka browser:
```bash
./start.sh            # hanya localhost
./start.sh --host     # juga bisa diakses dari jaringan (LAN)
```

### 3. Build Production
```bash
bun run build         # menghasilkan dist/
bun run serve         # API + dist/ di satu server (port 4321, atau PORT=...)
```

---

## 📂 Struktur Proyek

```text
invoiceforge/
├── backend/             # Hono.js API & JSON Data
│   ├── data/            # Lokasi penyimpanan file .json
│   └── src/             # Source code API
├── frontend/            # React SPA (index.html, src/)
│   ├── src/
│   │   ├── components/  # Komponen UI (React)
│   │   ├── pages/       # Rute halaman aplikasi
│   │   └── lib/         # API Client & Utilities
└── README.md            # Dokumentasi ini
```

## 📝 Catatan Penting

- Data tersimpan di SQLite `backend/db/invoiceforge.sqlite`. Untuk backup, salin file tersebut saat server tidak berjalan.
- Pengaturan identitas perusahaan dapat diubah melalui file `.env` di folder `backend`.

---
*InvoiceForge v1.0.0 — Dibuat untuk Efisiensi Software House.*
