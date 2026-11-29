import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// One Vite app, three entry points: the home page, the 404 page and the plain
// station pages. Each gets its own HTML file so a static host can serve
// dist/404.html with status 404, exactly as the original site did.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        'schedule/index': 'schedule/index.html',
        'about/index': 'about/index.html',
        404: '404.html',
      },
    },
  },
});
