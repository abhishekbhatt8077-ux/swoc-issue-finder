import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './browser-tests', testIgnore: 'live.spec.js',
  timeout: 15000,
  fullyParallel: true,
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173', browserName: 'chromium', headless: true },
  webServer: { command: 'python3 scripts/preview-test-server.py', url: 'http://127.0.0.1:4173', reuseExistingServer: true }
});
