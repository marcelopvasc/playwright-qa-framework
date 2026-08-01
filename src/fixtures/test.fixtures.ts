import { test as base } from '@playwright/test';
import { config } from '../config';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { CartPage } from '../pages/cart.page';
import { JsonPlaceholderClient } from '../api/jsonplaceholder.client';

/**
 * Dependency injection via Playwright fixtures. Each page object / API client is
 * a fixture, constructed per-test and injected by name — tests declare only
 * what they need and never `new` anything. This is the framework's DI container.
 */
type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
};

type Clients = {
  api: JsonPlaceholderClient;
};

export const test = base.extend<Pages & Clients>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  // API client bound to a request context scoped to the API base URL, so API
  // tests are independent of any UI/browser baseURL.
  api: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: config.api.baseUrl });
    await use(new JsonPlaceholderClient(request));
    await request.dispose();
  },
});

export { expect } from '@playwright/test';
