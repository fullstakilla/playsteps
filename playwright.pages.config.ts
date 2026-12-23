import { defineConfig } from '@playwright/test'

const site = new URL(process.env.SITE_URL || 'https://fullstakilla.github.io/playsteps/')
const base = site.pathname.replace(/\/?$/, '/')
const baseURL = 'http://127.0.0.1:4175' + base

export default defineConfig({
  testDir: './tests',
  testMatch: 'pages.spec.ts',
  workers: 1,
  use: {
    baseURL,
    reducedMotion: 'reduce',
    ...(process.env.SYSTEM_CHROME ? { channel: 'chrome' } : {}),
  },
  webServer: {
    command:
      'pnpm build:web && pnpm exec vite preview apps/web --base "$PAGES_BASE" --host 127.0.0.1 --port 4175 --strictPort',
    env: { SITE_URL: site.href, PAGES_BASE: base },
    url: baseURL,
    reuseExistingServer: false,
  },
})
