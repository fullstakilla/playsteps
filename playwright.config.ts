import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.e2e.ts',
  timeout: 20000,
  workers: 3,
  use: { baseURL: 'http://127.0.0.1:4173', reducedMotion: 'reduce', screenshot: 'only-on-failure' },
  webServer: [
    {
      command:
        'pnpm --filter playground exec vite preview --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm exec vite preview apps/web --host 127.0.0.1 --port 4174 --strictPort',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: false,
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', ...(process.env.SYSTEM_CHROME ? { channel: 'chrome' } : {}) },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
})
