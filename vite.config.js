import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Same fallback as src/config/app/env.config.js
const DEV_FALLBACK_API_URL = 'https://uat.earlyshuttle.com/api/v1';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiUrl = (env.VITE_API_BASE_URL || DEV_FALLBACK_API_URL).trim();

  // Dev only: the browser calls /__api/... on localhost and Vite forwards it to the real server.
  // Same origin means no CORS error, whatever port the dev server runs on.
  let proxy;
  try {
    const target = new URL(apiUrl).origin;
    proxy = {
      '/__api': {
        target,
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/__api/, ''),
        cookieDomainRewrite: '',
        // The backend answers 500 when a request carries an Origin it does not know (the CORS check throws).
        // Postman sends no Origin, which is why it works there. Remove it so the server sees a plain request,
        // exactly like Postman. This only affects `npm run dev`.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.removeHeader('origin');
            proxyReq.removeHeader('referer');
          });
        },
      },
    };
  } catch {
    proxy = undefined; // VITE_API_BASE_URL is relative, nothing to proxy
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, './src') },
    },
    server: { host: true, port: 5173, allowedHosts: true, proxy },
  };
});