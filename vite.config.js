import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  logLevel: 'error',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'next/image': path.resolve(__dirname, './src/components/ui/NextImageShim.jsx'),
    },
  },
  esbuild: {
    drop: ['console', 'debugger'],
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('/node_modules/')) return;
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/react-router-dom/') ||
            normalized.includes('/node_modules/react-router/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (normalized.includes('/node_modules/framer-motion/')) {
            return 'motion-vendor';
          }
          if (normalized.includes('/node_modules/lucide-react/')) {
            return 'ui-vendor';
          }
          if (normalized.includes('/node_modules/@radix-ui/')) {
            return 'radix-vendor';
          }
          if (
            normalized.includes('/node_modules/react-hook-form/') ||
            normalized.includes('/node_modules/@hookform/resolvers/') ||
            normalized.includes('/node_modules/zod/')
          ) {
            return 'form-vendor';
          }
        },
      }
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: [
          'console.log',
          'console.info',
          'console.debug',
          'console.warn',
          'console.error',
          'console.trace',
          'console.table',
          'console.dir',
          'console.assert',
          'console.group',
          'console.groupCollapsed',
          'console.groupEnd',
        ],
      }
    },
    cssCodeSplit: true,
    sourcemap: false,
  },
  server: {
    hmr: {
      overlay: false
    },
    proxy: {
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'lucide-react'
    ],
  },
  publicDir: 'public',
});