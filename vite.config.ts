import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const page = (file: string): string => resolve(import.meta.dirname, file);

export default defineConfig({
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: { telefon: page('index.html'), sunum: page('sunum.html') } },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/ws': { target: 'ws://127.0.0.1:8787', ws: true } },
  },
});
