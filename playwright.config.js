import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  use: {
    baseURL: process.env.TEST_URL || 'http://127.0.0.1:5173',
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: 'http://127.0.0.1:5173',
        reuseExistingServer: !process.env.CI,
      },
  reporter: 'list',
  timeout: 20000,
})
