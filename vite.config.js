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
        configure: (proxy) => {
          proxy.on('error', async (_err, req, res) => {
            if (!res || res.headersSent) return;
            try {
              const [{ default: fs }, { default: path }, { fileURLToPath }] = await Promise.all([
                import('node:fs'),
                import('node:path'),
                import('node:url'),
              ]);
              const publicRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'public');
              const uploadsRoot = path.resolve(publicRoot, 'uploads');
              const reqPath = (req.url || '').split('?')[0];
              const relPath = decodeURIComponent(reqPath).replace(/^\/+/, '');
              const candidate = path.resolve(publicRoot, relPath);
              if (
                reqPath.startsWith('/uploads/') &&
                candidate.startsWith(uploadsRoot + path.sep) &&
                fs.existsSync(candidate) &&
                fs.statSync(candidate).isFile()
              ) {
                const ext = path.extname(candidate).toLowerCase();
                const mime =
                  ext === '.json'
                    ? 'application/json; charset=utf-8'
                    : ext === '.webp'
                    ? 'image/webp'
                    : ext === '.png'
                    ? 'image/png'
                    : ext === '.jpg' || ext === '.jpeg'
                    ? 'image/jpeg'
                    : 'application/octet-stream';
                res.writeHead(200, { 'Content-Type': mime });
                fs.createReadStream(candidate).pipe(res);
                return;
              }
            } catch {
              // Fall through to 404 when static fallback fails
            }
            if (!res.headersSent) {
              res.writeHead(404, { 'Content-Type': 'text/plain' });
              res.end('Not found');
            }
          });
        },
      }
    }
  },
  preview: {
    proxy: {},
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