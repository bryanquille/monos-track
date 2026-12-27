import { defineConfig, devices } from '@playwright/test'
import { getStackEnv } from './e2e/support/stack-env'

const APP_URL = 'http://127.0.0.1:5173'
const configuredBaseUrl = process.env.E2E_BASE_URL
const stackEnv = getStackEnv()

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: configuredBaseUrl ?? APP_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: configuredBaseUrl
    ? undefined
    : {
        command: `pnpm run build && pnpm exec vite preview --host 127.0.0.1 --port 5173 --strictPort`,
        url: APP_URL,
        env: {
          VITE_SUPABASE_URL: stackEnv.apiUrl,
          VITE_SUPABASE_PUBLISHABLE_KEY: stackEnv.publishableKey,
        },
        timeout: 120_000,
        reuseExistingServer: false,
        stdout: 'pipe',
        stderr: 'pipe',
      },
  projects: [
    {
      name: 'chromium',
      testIgnore: '**/*.mobile.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // El proyecto móvil solo ejecuta specs *.mobile.spec.ts (ver T12).
      name: 'mobile-chromium',
      testMatch: '**/*.mobile.spec.ts',
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 375, height: 667 },
      },
    },
  ],
})
