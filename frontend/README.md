# InvoiceForge Frontend

React SPA (React Router + Tailwind v4). Not a separate app anymore: it is built and served together with the API by the root Vite config.

```text
frontend/
├── index.html         # Vite entry
├── public/            # Static assets (favicon)
└── src/
    ├── main.tsx       # React root + BrowserRouter
    ├── App.tsx        # All routes
    ├── layouts/       # BaseLayout (navbar + sidebar)
    ├── pages/         # Dashboard, Changelog
    ├── components/    # Feature components (client, invoice, pic, settings, shared)
    └── lib/           # api.ts, format.ts, calculate.ts
```

Run everything from the repo root:

| Command             | Action                                             |
| :------------------ | :------------------------------------------------- |
| `bun install`       | Installs dependencies for all workspaces           |
| `bun run dev`       | Starts the app and API at `localhost:4321`         |
| `bun run build`     | Builds the SPA to `dist/`                          |
| `bun run serve`     | Serves `dist/` and the API from one Bun server     |
