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
    optimizeDeps: {
      include: [
        'react',
        'react-day-picker',
        'react-dom',
        'react-dom/client',
        'react-router',
        'react-redux',
        '@reduxjs/toolkit',
        'react-hook-form',
        '@hookform/resolvers/zod',
        'zod',
        'lucide-react',
        'sonner',
        'date-fns',
        'clsx',
        'tailwind-merge',
        'class-variance-authority',
        '@dnd-kit/core',
        '@dnd-kit/sortable',
        '@dnd-kit/utilities',
        '@radix-ui/react-avatar',
        '@radix-ui/react-checkbox',
        '@radix-ui/react-dialog',
        '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-label',
        '@radix-ui/react-popover',
        '@radix-ui/react-progress',
        '@radix-ui/react-radio-group',
        '@radix-ui/react-select',
        '@radix-ui/react-separator',
        '@radix-ui/react-slot',
        '@radix-ui/react-switch',
        '@radix-ui/react-tabs',
        '@radix-ui/react-tooltip',
      ],
    },
    server: { host: true, port: 5173, allowedHosts: true, proxy },
  };
});