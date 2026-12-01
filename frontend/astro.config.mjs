// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import preact from '@astrojs/preact';

import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [preact()],
  output: 'server',

  // start.sh --host sets INVOICEFORGE_HOST=1 to listen on the network
  server: {
    host: process.env.INVOICEFORGE_HOST === '1' ? true : 'localhost',
  },

  // adapter: node({
  //   mode: 'standalone'
  // })
});