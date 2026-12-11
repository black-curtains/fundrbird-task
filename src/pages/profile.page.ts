import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export const DELETE_CONFIRMATION_PHRASE = 'DELETE';

export class ProfilePage extends BasePage {
  protected readonly path = '/profile.html';

  // Header
  readonly email: Locator;
  readonly displayedName: Locator;
  readonly logoutButton: Locator;

  // Profile information card (inline edit)
  readonly infoDisplayedName: Locator;
  readonly editInfoButton: Locator;
  readonly inlineDisplayedNameInput: Locator;
  readonly inlineSaveButton: Locator;
  readonly inlineCancelButton: Locator;

  // Update profile form
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly updateSubmitButton: Locator;
  readonly confirmPasswordError: Locator;
  readonly updateMessage: Locator;

  // Danger zone
  readonly deleteAccountButton: Locator;
  readonly deleteConfirmationInput: Locator;
  readonly confirmDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    const header = page.getByTestId('profile-header');
    this.email = page.locator('#profileEmail');
    this.displayedName = page.locator('#profileName');
    this.logoutButton = header.getByTestId('logout-btn');

    this.infoDisplayedName = page.getByTestId('displayed-name');
    this.editInfoButton = page.getByRole('button', { name: 'Edit profile information' });
    this.inlineDisplayedNameInput = page.getByRole('textbox', {
      name: 'Display name',
      exact: true,
    });
    this.inlineSaveButton = page.getByTestId('edit-profile-save');
    this.inlineCancelButton = page.getByTestId('edit-profile-cancel');

    this.newPasswordInput = page.getByTestId('new-password-input');
    this.confirmPasswordInput = page.getByTestId('confirm-password-input');
    this.updateSubmitButton = page.getByTestId('update-profile-submit-btn');
    this.confirmPasswordError = page.getByTestId('confirm-password-error');
    this.updateMessage = page.locator('#updateMessage');

    this.deleteAccountButton = page.getByTestId('delete-account-btn');
    this.deleteConfirmationInput = page.getByTestId('delete-confirmation-input');
    this.confirmDeleteButton = page.getByTestId('confirm-delete-btn');
  }

  async startInlineEdit(displayedName: string): Promise<void> {
    await this.editInfoButton.click();
    await this.inlineDisplayedNameInput.fill(displayedName);
  }

  async editDisplayedNameInline(displayedName: string): Promise<void> {
    await this.startInlineEdit(displayedName);
    await this.inlineSaveButton.click();
  }

  async changePassword(newPassword: string, confirmation = newPassword): Promise<void> {
    await this.newPasswordInput.fill(newPassword);
    await this.confirmPasswordInput.fill(confirmation);
    await this.updateSubmitButton.click();
  }

  async openDeleteDialog(): Promise<void> {
    await this.deleteAccountButton.click();
  }

  async deleteAccount(): Promise<void> {
    await this.openDeleteDialog();
    await this.deleteConfirmationInput.fill(DELETE_CONFIRMATION_PHRASE);
    await this.confirmDeleteButton.click();
  }
}

export const ProfileMessages = {
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORDS_DO_NOT_MATCH: 'Passwords do not match',
} as const;
