import { test, expect } from '../../src/fixtures/test.fixtures';
import { TestData } from '../../src/factories/test-data.factory';

/**
 * UI: add an item to the cart and verify it. The test reads as behaviour only —
 * no selectors, no navigation plumbing (shared storageState auth means we start
 * already logged in). Page objects come from fixtures (DI).
 */
test.describe('Cart', () => {
  test('adds an item to the cart and shows it in the cart @smoke', async ({
    inventoryPage,
    cartPage,
  }) => {
    const item = TestData.anItem();

    await inventoryPage.goto('/inventory.html');
    expect(await inventoryPage.isLoaded()).toBeTruthy();

    await inventoryPage.addItemToCart(item);
    expect(await inventoryPage.cartItemCount()).toBe(1);

    await inventoryPage.openCart();
    expect(await cartPage.itemCount()).toBe(1);
    expect(await cartPage.hasItem(item)).toBeTruthy();
  });
});
