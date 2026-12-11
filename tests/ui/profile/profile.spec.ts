import { AuthErrors } from '@api/constants/auth.messages';
import { Tag } from '@config/tags';
import { UserFactory } from '@data/factories/user.factory';
import { expect, test } from '@fixtures/test.fixture';
import { DELETE_CONFIRMATION_PHRASE, ProfileMessages } from '@pages/profile.page';

test.describe('Profile management UI', { tag: Tag.UI }, () => {
  test.describe('profile information', () => {
    test(
      'user can change the display name inline and it is kept after a reload',
      { tag: Tag.SMOKE },
      async ({ page, profilePage, signedInUser }) => {
        const { displayedName: newName } = UserFactory.newAccount();
        expect(newName).not.toBe(signedInUser.displayedName);

        await profilePage.editDisplayedNameInline(newName);

        await expect(profilePage.infoDisplayedName).toHaveText(newName);
        await expect(profilePage.displayedName).toHaveText(newName);

        await page.reload();

        await expect(profilePage.infoDisplayedName).toHaveText(newName);
        await expect(profilePage.displayedName).toHaveText(newName);
      },
    );

    test('cancelling an inline edit keeps the current display name', async ({
      page,
      profilePage,
      signedInUser,
    }) => {
      await profilePage.startInlineEdit('Not_saved_name');
      await profilePage.inlineCancelButton.click();

      await expect(profilePage.inlineDisplayedNameInput).toBeHidden();
      await expect(profilePage.infoDisplayedName).toHaveText(signedInUser.displayedName);

      await page.reload();
      await expect(profilePage.infoDisplayedName).toHaveText(signedInUser.displayedName);
    });
  });

  test.describe('password', () => {
    test('user can change the password and then log in only with the new one', async ({
      page,
      profilePage,
      loginPage,
      signedInUser,
    }) => {
      const oldCredentials = signedInUser.credentials;
      const { password: newPassword } = UserFactory.newAccount();

      await profilePage.changePassword(newPassword);
      await expect(profilePage.updateMessage).toHaveText(ProfileMessages.PROFILE_UPDATED);
      signedInUser.useCredentials({ password: newPassword });

      await profilePage.logoutButton.click();
      await loginPage.open();
      await loginPage.login(oldCredentials);
      await expect(loginPage.alertWith(AuthErrors.INVALID_CREDENTIALS)).toBeVisible();
      await expect(page).toHaveURL(loginPage.url);

      await loginPage.login(signedInUser.credentials);
      await expect(page).toHaveURL(profilePage.url);
      await expect(profilePage.email).toHaveText(signedInUser.email);
    });

    test('password change is rejected when the confirmation does not match', async ({
      profilePage,
      signedInUser,
      getToken,
    }) => {
      const { password: newPassword } = UserFactory.newAccount();

      await profilePage.changePassword(newPassword, `${newPassword}-typo`);

      await expect(profilePage.confirmPasswordError).toHaveText(
        ProfileMessages.PASSWORDS_DO_NOT_MATCH,
      );
      await expect(profilePage.updateMessage).not.toHaveText(ProfileMessages.PROFILE_UPDATED);
      expect(await getToken(signedInUser.credentials), 'The old password still works').toBeTruthy();
    });
  });

  test.describe('account deletion', () => {
    test('user can delete the account only after typing the confirmation phrase', async ({
      page,
      profilePage,
      loginPage,
      signedInUser,
    }) => {
      await profilePage.openDeleteDialog();
      await expect(profilePage.confirmDeleteButton).toBeDisabled();

      await profilePage.deleteConfirmationInput.fill(DELETE_CONFIRMATION_PHRASE.slice(0, 3));
      await expect(profilePage.confirmDeleteButton).toBeDisabled();

      await profilePage.deleteConfirmationInput.fill(DELETE_CONFIRMATION_PHRASE);
      await expect(profilePage.confirmDeleteButton).toBeEnabled();
      await profilePage.confirmDeleteButton.click();

      await expect(page).not.toHaveURL(profilePage.url);

      await loginPage.open();
      await loginPage.login(signedInUser.credentials);
      await expect(loginPage.alertWith(AuthErrors.INVALID_CREDENTIALS)).toBeVisible();
      await expect(page).toHaveURL(loginPage.url);
    });
  });
});
