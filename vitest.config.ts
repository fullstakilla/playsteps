import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: { playsteps: fileURLToPath(new URL('./packages/react/src/index.ts', import.meta.url)) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'node', include: ['tests/*.unit.test.tsx'], environment: 'node' },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['tests/*.browser.test.tsx'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(
              process.env.SYSTEM_CHROME ? { launchOptions: { channel: 'chrome' } } : {},
            ),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
