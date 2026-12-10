import { defineConfig } from '@playwright/test';

// End-to-end tests run a real browser against the built site in docs/.
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  timeout: 90_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    // Tests always run in local mode (see src/account/api.js), so they never use the real database.
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4173', localStorage: [{ name: 'bci_force_local', value: '1' }] }] },
    launchOptions: {
      executablePath: process.env.CHROME_PATH || undefined,   // optional: use an installed Chrome
      args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
    },
  },
  webServer: { command: 'node scripts/serve.mjs 4173', url: 'http://localhost:4173', reuseExistingServer: true },
});