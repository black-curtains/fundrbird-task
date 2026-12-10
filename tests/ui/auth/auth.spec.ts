import { AuthErrors } from '@api/constants/auth.messages';
import { Tag } from '@config/tags';
import { expect, test } from '@fixtures/test.fixture';

test.describe('Authentication UI flows', { tag: Tag.UI }, () => {
  test.describe('registration', () => {
    test(
      'new user can register and then log in',
      { tag: Tag.SMOKE },
      async ({ page, registerPage, loginPage, profilePage, newUser }) => {
        await registerPage.open();
        await registerPage.register(newUser);
        await expect(page).toHaveURL(loginPage.url);
        await loginPage.login(newUser);

        await expect(page).toHaveURL(profilePage.url);
        await expect(profilePage.email).toHaveText(newUser.email);
        await expect(profilePage.logoutButton).toBeVisible();
      },
    );

    test(
      'display name falls back to the email when omitted',
      {
        tag: Tag.KNOWN_ISSUE,
        annotation: {
          type: 'issue',
          description:
            'Profile shows "User" instead of the documented email fallback (see README: Known application issue)',
        },
      },
      async ({ page, registerPage, loginPage, profilePage, newUser }) => {
        await registerPage.open();
        await registerPage.register({ ...newUser, displayedName: '' });
        await expect(page).toHaveURL(loginPage.url);

        await loginPage.login(newUser);
        await expect(page).toHaveURL(profilePage.url);
        await expect(profilePage.email).toHaveText(newUser.email);

        test.fail(
          true,
          'Known app issue: the profile shows "User" instead of the documented email fallback',
        );
        await expect(profilePage.displayedName).toHaveText(newUser.email);
      },
    );

    test('rejects a password shorter than the minimum', async ({ page, registerPage, newUser }) => {
      await registerPage.open();
      await registerPage.register({ ...newUser, password: '12' });

      await expect(registerPage.alertWith(AuthErrors.PASSWORD_TOO_SHORT)).toBeVisible();
      await expect(page).toHaveURL(registerPage.url);
    });

    test('rejects an email that already belongs to an account', async ({
      page,
      registerPage,
      existingUser,
    }) => {
      await registerPage.open();
      await registerPage.register(existingUser);

      await expect(registerPage.alertWith(AuthErrors.EMAIL_TAKEN)).toBeVisible();
      await expect(page).toHaveURL(registerPage.url);
    });
  });

  test.describe('login', () => {
    test('registered user stays authenticated after a reload', async ({
      page,
      loginPage,
      profilePage,
      existingUser,
    }) => {
      await loginPage.open();
      await loginPage.login(existingUser);
      await expect(page).toHaveURL(profilePage.url);
      await expect(profilePage.email).toHaveText(existingUser.email);

      await page.reload();

      await expect(page).toHaveURL(profilePage.url);
      await expect(profilePage.email).toHaveText(existingUser.email);
      await expect(profilePage.logoutButton).toBeVisible();
    });

    test('rejects an incorrect password without authenticating the user', async ({
      page,
      loginPage,
      existingUser,
    }) => {
      await loginPage.open();
      await loginPage.login({ ...existingUser, password: `${existingUser.password}-wrong` });

      await expect(loginPage.alertWith(AuthErrors.INVALID_CREDENTIALS)).toBeVisible();
      await expect(page).toHaveURL(loginPage.url);
    });

    test(
      'anonymous visitor is redirected from profile to login',
      { tag: Tag.SMOKE },
      async ({ page, loginPage, profilePage }) => {
        await profilePage.open();

        await expect(page).toHaveURL(loginPage.url);
        await expect(loginPage.submitButton).toBeVisible();
      },
    );
  });
});
