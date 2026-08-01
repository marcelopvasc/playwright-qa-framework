/**
 * Central config. Reads from env with sensible defaults so the suite runs
 * out-of-the-box against the task's fixed targets, but stays overridable for CI
 * or other environments.
 */
export const config = {
  ui: {
    baseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
  },
  api: {
    baseUrl: process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com',
  },
  credentials: {
    username: process.env.SAUCE_USERNAME ?? 'standard_user',
    password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
  },
} as const;
