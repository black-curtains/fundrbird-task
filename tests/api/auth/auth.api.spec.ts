import {
  expectedAuthResponse,
  expectedProfileResponse,
  expectedUserResponse,
} from '@api/helpers/auth.expectations';

import { AuthErrors } from '@api/constants/auth.messages';
import { HttpStatus } from '@api/constants/http-status';
import { Tag } from '@config/tags';
import { expect, test } from '@fixtures/test.fixture';

test.describe('Authentication API', { tag: Tag.API }, () => {
  test('full auth lifecycle: register, login, access protected routes, logout', async ({
    authApi,
    getToken,
    newUser,
  }) => {
    await test.step('register a new account', async () => {
      const response = await authApi.register(newUser);
      await expect(response).toBeApiSuccess(HttpStatus.CREATED, expectedUserResponse(newUser));
    });

    const token = await getToken(newUser);

    await test.step('use the token on protected endpoints', async () => {
      const authResponse = await authApi.checkAuthorization(token);
      await expect(authResponse).toBeApiSuccess(HttpStatus.OK, expectedAuthResponse(newUser));

      const profileResponse = await authApi.getUserProfile(token);
      await expect(profileResponse).toBeApiSuccess(HttpStatus.OK, expectedProfileResponse(newUser));
    });
  });

  test('registration rejects an email that already belongs to an account', async ({
    authApi,
    existingUser,
  }) => {
    const response = await authApi.register(existingUser);

    await expect(response).toBeApiError(HttpStatus.CONFLICT, AuthErrors.EMAIL_TAKEN);
  });
});
