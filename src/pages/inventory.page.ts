import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * saucedemo products (inventory) page. Adding an item is keyed off the item
 * name (saucedemo builds its data-test hooks from a kebab-case slug of it), so
 * tests speak in product names, not selectors.
 */
export class InventoryPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get title() {
    return this.page.getByText('Products', { exact: true });
  }

  private get cartBadge() {
    return this.page.getByTestId('shopping-cart-badge');
  }

  private get cartLink() {
    return this.page.getByTestId('shopping-cart-link');
  }

  /** "Sauce Labs Backpack" -> "add-to-cart-sauce-labs-backpack". */
  private addToCartButton(itemName: string): Locator {
    const slug = itemName.toLowerCase().replace(/\s+/g, '-');
    return this.page.getByTestId(`add-to-cart-${slug}`);
  }

  async isLoaded(): Promise<boolean> {
    return this.title.isVisible();
  }

  async addItemToCart(itemName: string): Promise<void> {
    await this.addToCartButton(itemName).click();
  }

  /** Count shown on the cart badge (0 when the badge is absent/empty). */
  async cartItemCount(): Promise<number> {
    if (!(await this.cartBadge.isVisible())) {
      return 0;
    }
    return Number((await this.cartBadge.textContent())?.trim() ?? '0');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
