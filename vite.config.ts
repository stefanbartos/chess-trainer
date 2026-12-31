import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from /<repository name>/.
  base: '/chess-trainer/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // The app asks before it updates (UpdateBanner), so training is never interrupted.
      registerType: 'prompt',
      workbox: {
        // Everything is stored on the first visit, puzzles and engine included (about 4 MB).
        globPatterns: ['**/*.{js,css,html,svg,png,json,wasm}'],
        maximumFileSizeToCacheInBytes: 3_000_000,
      },
      manifest: {
        name: 'Chess Trainer',
        short_name: 'Chess Trainer',
        description: 'Chess lessons, puzzles, openings and endgames in Slovak and English.',
        theme_color: '#1f6f54',
        background_color: '#f6f5f1',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
