import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173/chess-trainer/'

// Runs against the production build: `pnpm build` first.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 15_000,
  use: { baseURL: url, actionTimeout: 5_000, trace: 'on-first-retry', serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['iPhone 15'], viewport: { width: 360, height: 740 } } },
  ],
  webServer: {
    command: 'pnpm preview --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
  },
})
