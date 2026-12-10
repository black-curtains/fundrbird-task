import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  protected readonly path = '/profile.html';

  readonly email: Locator;
  readonly displayedName: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.email = page.locator('#profileEmail');
    this.displayedName = page.locator('#profileName');
    this.logoutButton = page.getByTestId('profile-header').getByTestId('logout-btn');
  }
}
