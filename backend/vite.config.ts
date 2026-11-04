import { defineConfig } from 'vite';
import devServer from '@hono/vite-dev-server';
import adapter from '@hono/vite-dev-server/bun';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3001,
  },
  plugins: [
    devServer({
      adapter,
      entry: 'src/index.ts',
    }),
  ],
});
