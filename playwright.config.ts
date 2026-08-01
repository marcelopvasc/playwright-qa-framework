import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration.
 *
 * Project matrix:
 *   - `setup`   : runs the shared storageState auth once (saucedemo login),
 *                 producing .auth/user.json. UI tests depend on it.
 *   - `ui`      : saucedemo UI tests, start already-authenticated via storageState.
 *   - `api`     : jsonplaceholder API tests, no browser UI needed.
 *
 * Parallelism is on by default (fully parallel + workers). CI runs with retries
 * and forbids `test.only`.
 */
export const STORAGE_STATE = '.auth/user.json';

const UI_BASE_URL = process.env.UI_BASE_URL ?? 'https://www.saucedemo.com';
const API_BASE_URL = process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],

  use: {
    actionTimeout: 10_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // saucedemo exposes stable `data-test` hooks — map them to getByTestId so
    // page objects use semantic, id-like locators (never xpath/css).
    testIdAttribute: 'data-test',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { baseURL: UI_BASE_URL },
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: UI_BASE_URL,
        storageState: STORAGE_STATE,
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: API_BASE_URL },
    },
  ],
});
