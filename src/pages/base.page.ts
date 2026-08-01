import type { Page } from '@playwright/test';

/**
 * Base for all page objects. Holds the Page handle and common navigation.
 * Intentionally thin — page objects own their own locators (as inline private
 * getters) and expose behaviour-level methods; tests never touch `page`
 * directly or raw selectors.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigate to a path relative to the project's baseURL. */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
  }
}
