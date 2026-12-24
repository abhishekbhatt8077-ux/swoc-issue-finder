import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './browser-tests', testMatch: 'live.spec.js', timeout: 30000,
  use: { browserName: 'chromium', headless: true }
});
