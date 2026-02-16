import { defineConfig } from '@playwright/test';

export default defineConfig({
  testMatch: '*.test.mjs',
  use: {
    browserName: 'chromium',
    headless: true,
  },
});