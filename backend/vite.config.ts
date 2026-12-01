import { defineConfig } from 'vite';
import devServer from '@hono/vite-dev-server';
import adapter from '@hono/vite-dev-server/bun';

// start.sh --host sets INVOICEFORGE_HOST=1 to listen on the network
export default defineConfig({
  server: {
    host: process.env.INVOICEFORGE_HOST === '1' ? true : 'localhost',
    port: 3001,
  },
  plugins: [
    devServer({
      adapter,
      entry: 'src/index.ts',
    }),
  ],
});
