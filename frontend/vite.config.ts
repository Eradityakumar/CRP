import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backendProxyTarget =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.BACKEND_URL ||
  'http://localhost:5001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendProxyTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          motion: ['framer-motion', 'gsap', 'lenis'],
          three: ['three'],
          charts: ['recharts'],
        },
      },
    },
  },
});
