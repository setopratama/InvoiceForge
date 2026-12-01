import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import devServer from '@hono/vite-dev-server';
import adapter from '@hono/vite-dev-server/bun';
import { fileURLToPath } from 'node:url';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// start.sh --host sets INVOICEFORGE_HOST=1 to listen on the network
const exposeNetwork = process.env.INVOICEFORGE_HOST === '1';

export default defineConfig({
  root: at('./frontend'),
  plugins: [
    react(),
    tailwindcss(),
    devServer({
      adapter,
      entry: at('./backend/src/index.ts'),
      // Only /api and /uploads go to Hono; everything else (React app, assets) is served by Vite
      exclude: [/^\/(?!api(\/|$)|uploads\/).*/],
      injectClientScript: false,
    }),
  ],
  server: {
    host: exposeNetwork ? true : 'localhost',
    port: 4321,
    strictPort: true,
  },
  build: {
    outDir: at('./dist'),
    emptyOutDir: true,
  },
});
