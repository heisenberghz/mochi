import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'D:/pet/src/renderer',
  plugins: [
    react(),
    {
      name: 'strip-csp',
      transformIndexHtml(html) {
        return html.replace(/<meta[^>]*Content-Security-Policy[^>]*>/i, '');
      },
    },
  ],
  server: { port: 5199, strictPort: true, host: '127.0.0.1' },
});
