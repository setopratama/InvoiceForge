import { serveStatic } from 'hono/bun';
import app from './index.js';

// Production entry: API (/api, /uploads) + built React SPA from ./dist.
// Run from the repo root after `bun run build` (paths are relative to cwd).
app.use('/*', serveStatic({ root: './dist' }));

// SPA fallback: unknown non-API routes return index.html so React Router can handle them
app.get('*', (c, next) => {
  if (c.req.path.startsWith('/api')) return next();
  return serveStatic({ path: './dist/index.html' })(c, next);
});

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4321;
console.log(`InvoiceForge running on http://localhost:${port}`);

export default { port, fetch: app.fetch };
