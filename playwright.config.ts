import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Give every page.goto() up to 30 s to get a response.
    navigationTimeout: 30_000,
    // Give every locator assertion up to 10 s before failing.
    actionTimeout: 10_000,
  },

  // Overall per-test timeout (ms). Applies to the test body + beforeEach combined.
  timeout: 60_000,

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // webServer is only used by `playwright test` (headless CI / npm run test:e2e).
  // When you run `playwright test --ui`, start the servers manually first:
  //   Terminal 1: npm run server
  //   Terminal 2: npm run dev
  webServer: [
    {
      command: 'npm run server',
      url: 'http://localhost:3001/trades',
      reuseExistingServer: true,   // reuse if already running (covers UI mode too)
      timeout: 20_000,
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: true,   // reuse if already running (covers UI mode too)
      timeout: 30_000,
    },
  ],
});
