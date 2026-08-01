import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/login.page';
import { InventoryPage } from '../src/pages/inventory.page';
import { TestData } from '../src/factories/test-data.factory';
import { STORAGE_STATE } from '../playwright.config';

/**
 * Shared auth: log in once and persist the session to storageState, so every
 * UI test starts already authenticated instead of repeating the login. Runs as
 * the `setup` project that the `ui` project depends on.
 */
setup('authenticate standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const user = TestData.standardUser();

  await loginPage.open();
  await loginPage.login(user.username, user.password);

  // Confirm we actually reached an authenticated state before saving it.
  await expect(await inventoryPage.isLoaded()).toBeTruthy();
  await page.context().storageState({ path: STORAGE_STATE });
});
