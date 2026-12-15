import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['robots.txt', 'sitemap.xml', 'og-image.png', 'icons/*.png'],
      manifest: {
        name: 'SantraScan — Orange Sapling Quality Assessment',
        short_name: 'SantraScan',
        description:
          'Smart Orange Sapling Quality Assessment, ICAR-CCRI Orange Book & Digital Plant Passports for Vidarbha.',
        theme_color: '#14532D',
        background_color: '#F8FAF5',
        display: 'standalone',
        scope: '/Santra_scan/',
        start_url: '/Santra_scan/',
        icons: [
          {
            src: '/Santra_scan/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/Santra_scan/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/Santra_scan/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,json}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.open-meteo\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'open-meteo-weather',
              expiration: { maxEntries: 5, maxAgeSeconds: 900 },
            },
          },
        ],
      },
    }),
  ],
  base: '/Santra_scan/',
  server: {
    port: 5173,
  },
});
