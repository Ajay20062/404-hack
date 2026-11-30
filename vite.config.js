import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Four entry points. The hosts (Netlify, Vercel, Cloudflare Pages) serve a
// root 404.html with a real HTTP 404 status for missing paths and index.html
// for the real ones, so no rewrite or redirect is needed anywhere.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        404: resolve(import.meta.dirname, '404.html'),
        schedule: resolve(import.meta.dirname, 'schedule/index.html'),
        about: resolve(import.meta.dirname, 'about/index.html'),
      },
    },
  },
});
