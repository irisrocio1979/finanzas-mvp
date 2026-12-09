import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.svg',
        'icon.svg'
      ],

      manifest: {
        name: 'Finanzas MVP',
        short_name: 'Finanzas',
        description: 'Gestor personal de finanzas offline',

        theme_color: '#0f766e',
        background_color: '#f8fafc',

        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',

        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },

      workbox: {
        globPatterns: [
          '**/*.{js,css,html,svg,woff2}'
        ],
        navigateFallback: 'index.html'
      },

      devOptions: {
        enabled: false
      }
    })
  ]
});
