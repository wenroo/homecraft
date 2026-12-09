import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { localDocuments } from './scripts/local-documents.mjs';

const documents = resolve(import.meta.dirname, 'documents');

export default defineConfig({
  base: './',
  plugins: [localDocuments(documents)],
  server: {
    host: '127.0.0.1', port: 5173, strictPort: true,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', `${documents}/**`] },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        legacy: resolve(import.meta.dirname, '1_1_3d.html'),
      },
    },
  },
});
