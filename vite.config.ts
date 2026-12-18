import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base './' → die App läuft in jedem Unterordner (GitHub Pages, Netlify, eigener Server).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'Mixi – Meine erste Cocktailbar',
        short_name: 'Mixi',
        description: 'Die Cocktailbar für kleine Barkeeper. Alkoholfrei, kindgerecht, offline nutzbar.',
        lang: 'de',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FFF4DC',
        theme_color: '#FFF4DC',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,webmanifest}', 'voice/index.json'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // Mixis aufgenommene Stimme: die Liste kommt in den festen Speicher,
        // die einzelnen Sätze werden beim ersten Abruf dauerhaft gemerkt.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/voice\/[0-9a-f]{16}\.[a-z0-9]+$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'mixi-stimme', expiration: { maxEntries: 4000 }, cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
  build: { target: 'es2019', chunkSizeWarningLimit: 1500 },
});
