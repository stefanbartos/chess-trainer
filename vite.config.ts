import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from /<repository name>/.
  base: '/chess-trainer/',
  plugins: [react(), tailwindcss()],
  test: { include: ['src/**/*.test.ts'] },
})
