# InvoiceForge

Monorepo: `backend/` (Hono API) + `frontend/` (Astro + Preact + Tailwind). No test suite, no linter, no formatter configured.

## Commands

```bash
# Start both and open browser directly
./start.sh

# Install all workspace deps (once, from root)
bun install

# Start both (from root, local development)
bun run dev

# Backend only
cd backend && bun run dev        # port 3001, uses bun --bun vite dev server

# Frontend only
cd frontend && bun run dev       # port 4321 (Astro dev server)

# Frontend build (SSR mode, no adapter wired — see BACKLOG item 6)
cd frontend && bun run build
```

There is no `typecheck`, `lint`, `test`, or `format` script anywhere. No CI, no pre-commit hooks.

## Architecture

**Backend** — `backend/src/`
- `index.ts`: Hono app entry running on Bun runtime with Vite dev server (`@hono/vite-dev-server/bun`). CORS `*`, logger, routes mounted at `/api/{clients,pics,invoices,settings,companies}`. Configurable port via `PORT` (default 3001).
- `db/`: SQLite connection (`connection.ts`) using `bun:sqlite` with WAL mode, and migration script (`migrate.ts`).
- `routes/`: One file per resource (client, invoice, pic, settings, company).
- `schemas/`: Zod schemas for validation.
- `services/`: Business logic, interacting with SQLite tables (`backend/db/invoiceforge.sqlite`).
- `utils/id.ts`: Sequential ID generation from database records (`CLI-001`, `INV/2026/06/001`, `COMP-001`).

**Frontend** — `frontend/src/`
- `pages/`: Astro file-based routing. `index.astro` is dashboard. `invoice/`, `client/`, `pic/`, `settings/` subdirs. `changelog.astro`.
- `components/`: Preact `.tsx` components (interactive islands).
- `lib/api.ts`: Fetch wrapper. Detects SSR: uses `API_URL_SSR` (default `http://localhost:3001`) on server, `PUBLIC_API_URL` (default `http://localhost:3001`) in browser.
- `lib/firebase.ts`: Firebase init present but **analytics is unused** — dead code.
- `lib/calculate.ts`, `lib/format.ts`: Invoice math and currency formatting.
- `layouts/`: Astro layout shells.
- `styles/`: Global CSS.
- `astro.config.mjs`: `output: 'server'` (SSR), Preact integration, Tailwind v4 via Vite plugin. Node adapter commented out.

## Key quirks

- **CRITICAL: Protect `backend/data/`!** All original data was migrated from flat JSON files in `backend/data/`. **NEVER delete, wipe, reset, or overwrite files in `backend/data/`** during development, testing, or refactoring without explicit user instructions. Always treat this data with extreme care.
- **Database (SQLite).** Persistence uses SQLite via `bun:sqlite` stored at `backend/db/invoiceforge.sqlite` with WAL mode enabled.
- **Backend Runtime.** Uses Bun runtime + Vite dev server (`bun --bun vite`).
- **Bun workspaces.** Root `package.json` lists `backend` and `frontend` as workspaces. Single lockfile is root `bun.lock`. Do not run `npm install` (it would create a `package-lock.json`). Dependencies are hoisted to root `node_modules`.
- **Bun is the only runtime/server.** Docker has been removed (no `Dockerfile`, no `docker-compose.yml`).
- **Dev server host.** Default is `localhost` only. `./start.sh --host` sets `INVOICEFORGE_HOST=1`, which makes backend (`backend/vite.config.ts`) and frontend (`frontend/astro.config.mjs`) listen on the network (`host: true`).
- **No tests.** Do not run `npm test` — it just echoes an error.
- **No auth.** CORS is wide open. Don't commit `.env` (contains real bank/NPWP creds).
- **Backend ESM** (`"type": "module"`). Frontend is also ESM. Root `package.json` is CommonJS.
- **Strict TS** in backend (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Frontend uses Astro strict preset.
- **`verbatimModuleSyntax: true`** in backend tsconfig — imports must use `type` keyword for type-only imports.
- **Astro SSR mode** with no deploy adapter configured. `astro build` alone won't produce a deployable artifact.
- **Tailwind v4** (not v3). Uses `@tailwindcss/vite` plugin, not PostCSS config. No `tailwind.config.*` file.
- **Invoice number format**: `INV/YYYY/MM/NNN` — generated server-side, monthly sequence resets.
- **Signature uploads**: `backend/uploads/` dir, served via `@hono/node-server/serve-static`. Uses `writeFileSync` (blocking).
- **No pagination** on list endpoints. All records returned at once.
- **Backend `.env`**: company identity settings (name, address, NPWP, bank). Not used for secrets beyond that.
- **API URL**: Frontend SSR calls use `API_URL_SSR` (default `http://localhost:3001`). Browser calls use `PUBLIC_API_URL` (default `http://localhost:3001`). With `--host`, another device on the LAN still calls its own `localhost` unless `PUBLIC_API_URL` points to this machine's IP.

## Files to read before editing

- `BACKLOG.log` — known bugs and tech debt list
- `backend/src/utils/storage.ts` — how data layer works
- `frontend/src/lib/api.ts` — all API endpoints and contract
- `backend/src/schemas/` — Zod shapes define the data model
