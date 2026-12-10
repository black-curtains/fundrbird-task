import { env } from '@config/env';
import { defineConfig, devices } from '@playwright/test';

const browserTests = [
  '**/ui/**/*.spec.ts',
  '**/integration/**/*.spec.ts',
  '**/accessibility/**/*.spec.ts',
];

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: env.IS_CI,
  retries: env.IS_CI ? 2 : 0,
  workers: env.IS_CI ? 2 : 4,

  timeout: 60_000,
  expect: { timeout: 8_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: { ENV: env.NAME, BASE_URL: env.BASE_URL, API_URL: env.API_URL },
      },
    ],
  ],

  use: {
    baseURL: env.BASE_URL,
    headless: true,
    viewport: { width: 1920, height: 1080 },
    actionTimeout: 5_000,
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'Chromium', testMatch: browserTests, use: { browserName: 'chromium' } },
    {
      name: 'Chrome',
      testMatch: browserTests,
      use: { browserName: 'chromium', channel: 'chrome' },
    },
    { name: 'Firefox', testMatch: browserTests, use: { browserName: 'firefox' } },
    { name: 'Edge', testMatch: browserTests, use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'WebKit', testMatch: browserTests, use: { browserName: 'webkit' } },
    { name: 'Device', testMatch: browserTests, use: { ...devices['Pixel 4a (5G)'] } },
    { name: 'API', testMatch: '**/api/**/*.spec.ts', use: { baseURL: env.API_URL } },
  ],
});
