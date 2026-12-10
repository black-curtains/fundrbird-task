import type { RegisterPayload } from '@api/models/auth.model';
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class RegisterPage extends BasePage {
  protected readonly path = '/register.html';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly displayedNameInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.displayedNameInput = page.getByTestId('display-name-input');
    this.submitButton = page.getByTestId('register-submit-btn');
  }

  async register({ email, password, displayedName = '' }: RegisterPayload): Promise<void> {
    await this.emailInput.fill(email);
    await this.displayedNameInput.fill(displayedName);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
