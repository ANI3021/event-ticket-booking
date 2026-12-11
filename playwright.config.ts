import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1280, height: 800 },
    // Uses a browser that is already installed. Override with E2E_BROWSER=chrome.
    channel: process.env.E2E_BROWSER ?? (process.platform === 'win32' ? 'msedge' : 'chrome'),
  },
  webServer: {
    command: 'npm run seed && npm run dev',
    // The API is the slower of the two to start. Any reply, even 401, means it is ready.
    url: 'http://localhost:5173/api/events',
    timeout: 120_000,
    env: { LOCAL_DATA_DIR: '.data/e2e' },
  },
});
