import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * saucedemo cart page. Exposes what's in the cart as behaviour-level queries so
 * tests assert on product names / counts rather than DOM structure.
 */
export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get cartItems() {
    return this.page.getByTestId('inventory-item-name');
  }

  async itemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async itemNames(): Promise<string[]> {
    return this.cartItems.allInnerTexts();
  }

  async hasItem(itemName: string): Promise<boolean> {
    return (await this.itemNames()).includes(itemName);
  }
}
