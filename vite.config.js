import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// One single-page React app plus a standalone 404 shell. Vercel serves
// dist/index.html for known routes (via the rewrite) and dist/404.html with a
// real HTTP 404 status for everything else, so both stay indexable and correct.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        404: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
});
