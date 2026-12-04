import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  worker: {
    format: 'es',
  },
  base: mode === 'server' || mode === 'offline-release' ? '/' : '/DevAcademy/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'ДевАкадемия — офлайн-учебник',
        short_name: 'ДевАкадемия',
        description:
          'База обучения по тестированию, Docker, Kubernetes и настройке ИИ-агентов. Работает офлайн.',
        lang: 'ru',
        theme_color: '#2c9e66',
        background_color: '#f4f7f5',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Полный офлайн: кэшируем не только JS/CSS, но и wasm/zip/mjs/json —
        // это файлы Pyodide (~14 МБ) и sql.js wasm, без которых песочницы
        // не работают без сети.
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,woff2,wasm,zip,mjs,json}',
        ],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/assets\/pyodide\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "pyodide-cache",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 дней
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\/clang\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "clang-wasm-cache",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /https:\/\/thescienceofcode\.com\/csharp-wasm\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "csharp-wasm-cache",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  optimizeDeps: {
  exclude: ["pyodide"],
  },
  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: false,
    open: '/DevAcademy/',
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    outDir: mode === 'server' ? 'dist-server' : mode === 'offline-release' ? 'dist-offline' : 'dist',
    rollupOptions: {
      output: {
        // Выделяем стабильные чанки: вендоры и контент курсов кэшируются
        // отдельно от кода приложения, стартовый чанк становится меньше.
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (
              id.includes('react-router') ||
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/scheduler/')
            ) {
              return 'react-vendor';
            }
            if (
              id.includes('lucide-react') ||
              id.includes('sonner') ||
              id.includes('@radix-ui') ||
              id.includes('class-variance-authority') ||
              id.includes('clsx') ||
              id.includes('tailwind-merge') ||
              id.includes('/zod/')
            ) {
              return 'ui-vendor';
            }
          }
          if (
            id.includes('/src/data/catalog') ||
            id.includes('/src/data/tracks') ||
            id.includes('/src/data/categories')
          ) {
            return 'catalog-meta';
          }
          if (id.includes('/src/data/')) return 'courses-data';
        },
      },
    },
  },
}));
