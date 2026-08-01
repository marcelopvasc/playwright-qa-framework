import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * saucedemo login page. Locators are inline private getters using semantic /
 * test-id hooks (no xpath, no css). Methods expose behaviour, not clicks.
 */
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private get usernameInput() {
    return this.page.getByTestId('username');
  }

  private get passwordInput() {
    return this.page.getByTestId('password');
  }

  private get loginButton() {
    return this.page.getByTestId('login-button');
  }

  private get errorMessage() {
    return this.page.getByTestId('error');
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Text of the inline login error, for negative-path assertions. */
  async errorText(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }
}
