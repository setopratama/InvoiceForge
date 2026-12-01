# InvoiceForge

Single app on one server: `frontend/` (React SPA + React Router + Tailwind v4) and `backend/` (Hono API) run in one Vite dev server on port 4321. Runtime is Bun. No test suite, no linter, no formatter configured.

## Commands

```bash
# Install all workspace deps (once, from root)
bun install

# Start (React app at /, API at /api, one port 4321)
bun run dev
./start.sh            # same, waits for readiness and opens browser
./start.sh --host     # also listen on the network (LAN)

# Production: build the SPA to dist/, then serve API + dist from one Bun server
bun run build
bun run serve         # PORT env, default 4321
```

There is no `typecheck`, `lint`, `test`, or `format` script anywhere. No CI, no pre-commit hooks. Typecheck manually with `node_modules/.bin/tsc -p frontend/tsconfig.json`.

## Architecture

**Root** — `vite.config.ts`
- `root: frontend/`. Plugins: `@vitejs/plugin-react`, `@tailwindcss/vite`, and `@hono/vite-dev-server` (entry `backend/src/index.ts`, Bun adapter).
- Hono only handles `/api/*` and `/uploads/*`. Everything else goes to Vite (SPA).
- `build.outDir` is `dist/`.

**Backend** — `backend/src/`
- `index.ts`: Hono app (`export default app`). CORS `*`, logger, routes mounted at `/api/{clients,pics,invoices,settings,companies}`, health at `/api`. No server of its own.
- `server.ts`: production entry. Adds static `dist/` and SPA fallback for non-`/api` routes. Run with `bun run serve` from repo root (paths are relative to cwd).
- `db/`: SQLite connection (`connection.ts`) using `bun:sqlite` with WAL mode, and migration script (`migrate.ts`).
- `routes/`: One file per resource (client, invoice, pic, settings, company).
- `schemas/`: Zod schemas for validation.
- `services/`: Business logic, interacting with SQLite tables (`backend/db/invoiceforge.sqlite`).
- `utils/id.ts`: Sequential ID generation from database records (`CLI-001`, `INV/2026/06/001`, `COMP-001`).

**Frontend** — `frontend/`
- `index.html` → `src/main.tsx` (`BrowserRouter`) → `src/App.tsx` (all routes).
- `pages/`: `DashboardPage.tsx` (`/`), `ChangelogPage.tsx`. Other route pages are defined in `App.tsx`.
- `layouts/BaseLayout.tsx`: navbar + sidebar shell, sets `document.title`.
- `components/`: React `.tsx` components (`shared/` Navbar and Sidebar, plus client, invoice, pic, settings folders).
- `lib/api.ts`: Fetch wrapper, same origin (`/api`). Use `api.*` for every endpoint.
- `lib/firebase.ts`: Dead code. Not imported anywhere and excluded from `tsconfig.json`.
- `lib/calculate.ts`, `lib/format.ts`: Invoice math and currency formatting.
- `styles/global.css`: Tailwind v4 theme and global styles.

## Key quirks

- **CRITICAL: Protect `backend/data/`!** All original data was migrated from flat JSON files in `backend/data/`. **NEVER delete, wipe, reset, or overwrite files in `backend/data/`** during development, testing, or refactoring without explicit user instructions. Always treat this data with extreme care.
- **Database (SQLite).** Persistence uses SQLite via `bun:sqlite` stored at `backend/db/invoiceforge.sqlite` with WAL mode enabled. `bun:sqlite` only works under Bun, so the Vite dev server must run as `bun --bun vite` (see the `dev` script).
- **Bun workspaces.** Root `package.json` lists `backend` and `frontend` as workspaces. Single lockfile is root `bun.lock`. Do not run `npm install` (it would create a `package-lock.json`). Dependencies are hoisted to root `node_modules`.
- **Bun is the only runtime/server.** No Docker files.
- **Dev server host.** Default is `localhost` only. `./start.sh --host` sets `INVOICEFORGE_HOST=1`, which makes `vite.config.ts` listen on the network (`host: true`).
- **React, not Preact.** Use `className`, `onChange` for inputs, and `react` / `react-router` imports. Hooks must run before any early return.
- **Routing.** Use `react-router` `Link` / `useParams` / `useLocation`. Some forms still use `window.location.href` for navigation after save, which causes a full reload. Left as-is; could be switched to `useNavigate`.
- **No tests.** Do not run `npm test` — it just echoes an error.
- **No auth.** CORS is wide open. Don't commit `.env` (contains real bank/NPWP creds).
- **ESM everywhere.** Root and both workspaces use `"type": "module"`.
- **Strict TS** in backend (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Frontend uses `strict` with `moduleResolution: bundler`.
- **`verbatimModuleSyntax: true`** in backend tsconfig — imports must use `type` keyword for type-only imports.
- **Tailwind v4** (not v3). Uses `@tailwindcss/vite` plugin, not PostCSS config. No `tailwind.config.*` file.
- **Invoice number format**: `INV/YYYY/MM/NNN` — generated server-side, monthly sequence resets.
- **Signature uploads**: `backend/uploads/` dir, served at `/uploads/*` by a Hono middleware in `index.ts`. Uses `writeFileSync` (blocking).
- **No pagination** on list endpoints. All records returned at once.
- **Backend `.env`**: company identity settings (name, address, NPWP, bank). Not used for secrets beyond that.
- **LAN access.** With `--host`, other devices use `http://<your-ip>:4321`. The API is on the same origin, so no extra URL config is needed.

## Files to read before editing

- `BACKLOG.log` — known bugs and tech debt list
- `backend/src/utils/storage.ts` — how data layer works
- `frontend/src/lib/api.ts` — all API endpoints and contract
- `backend/src/schemas/` — Zod shapes define the data model
- `vite.config.ts` — how the API and the SPA share one server
