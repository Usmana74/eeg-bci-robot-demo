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
    launchOptions: {
      executablePath: process.env.CHROME_PATH || undefined,   // optional: use an installed Chrome
      args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
    },
  },
  webServer: { command: 'node scripts/serve.mjs 4173', url: 'http://localhost:4173', reuseExistingServer: true },
});
