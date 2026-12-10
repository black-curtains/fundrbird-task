import { expect } from '@api/assertions/api.matchers';
import type { AuthApiClient } from '@api/clients/auth.api';
import { HttpStatus } from '@api/constants/http-status';
import type { LoginPayload, LoginResponse } from '@api/models/auth.model';
import { type APIResponse, test } from '@playwright/test';
import { expectedLoginResponse } from './auth.expectations';

async function extractTokenSafely(response: APIResponse): Promise<string> {
  const { data } = (await response.json()) as LoginResponse;
  expect(data.user, 'Login response must not expose the password').not.toHaveProperty('password');
  return data.token;
}

export async function loginAndGetToken(
  authApi: AuthApiClient,
  credentials: LoginPayload,
): Promise<string> {
  return test.step(
    `log in as ${credentials.email}`,
    async () => {
      const response = await authApi.login(credentials);
      await expect(response).toBeApiSuccess(HttpStatus.OK, expectedLoginResponse(credentials));

      return extractTokenSafely(response);
    },
    { box: true },
  );
}
