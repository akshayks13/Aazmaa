import { defineConfig } from '@playwright/test'
const url = 'http://127.0.0.1:5218'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  use: {
    baseURL: process.env.TEST_URL || url,
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'node --import tsx server/index.ts',
        env: { HOST: '127.0.0.1', PORT: '5218', SARVAM_API_KEY: '', SARVAM_AGENT_API_KEY: '' },
        url,
        reuseExistingServer: false,
      },
  reporter: 'list',
  timeout: 20000,
})
