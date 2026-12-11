import { expect } from '@api/assertions/api.matchers';
import { AuthApiClient } from '@api/clients/auth.api';
import type { FinancialApiClient } from '@api/clients/financial.api';
import { HttpStatus } from '@api/constants/http-status';
import { setExactBalance } from '@api/helpers/financial.steps';
import type { LoginPayload, LoginResponse } from '@api/models/auth.model';
import { env } from '@config/env';
import { type UserData, UserFactory } from '@data/factories/user.factory';
import { test } from '@playwright/test';

export interface CreateUserOptions {
  /** Exact starting balance in ROL. Defaults to 0. */
  balance?: number;
  /** Fields to use instead of the generated ones, e.g. a specific display name. */
  overrides?: Partial<UserData>;
}

/**
 * A user that exists in the application, created through the API.
 *
 * `credentials` always holds the email and password the account currently uses.
 * A test that changes them in the app calls `useCredentials()`, so cleanup can
 * still log in and delete the account.
 */
export class TestUser {
  constructor(
    private data: UserData,
    readonly id: number,
    readonly token: string,
  ) {}

  get credentials(): LoginPayload {
    return { email: this.data.email, password: this.data.password };
  }

  get displayedName(): string {
    return this.data.displayedName;
  }

  get email(): string {
    return this.data.email;
  }

  useCredentials(changes: Partial<UserData>): void {
    this.data = { ...this.data, ...changes };
  }
}

/**
 * Creates test users through the API and deletes them afterwards.
 *
 * `UserFactory` only builds user data; the provider turns that data into real
 * accounts. Cleanup logs in with the current credentials instead of reusing the
 * stored session token: a login cleanly tells whether the account still exists
 * (401 = already deleted), while Rolnopol answers a deleted account's token with a
 * 500 instead of rejecting it (see README: Known application issues).
 */
export class UserProvider {
  constructor(
    private readonly authApi: AuthApiClient,
    private readonly financialApi: FinancialApiClient,
  ) {}

  async create({ balance = 0, overrides = {} }: CreateUserOptions = {}): Promise<TestUser> {
    return test.step(
      'create a test user through the API',
      async () => {
        const data = UserFactory.newAccount(overrides);

        const registerResponse = await this.authApi.register(data);
        await expect(registerResponse, 'Register a test user').toBeApiSuccess(HttpStatus.CREATED);

        const loginResponse = await this.authApi.login(data);
        await expect(loginResponse, 'Log in as the test user').toBeApiSuccess(HttpStatus.OK);

        const { data: session } = (await loginResponse.json()) as LoginResponse;
        const user = new TestUser(data, Number(session.user.id), session.token);

        await setExactBalance(this.financialApi, user, balance);
        return user;
      },
      { box: true },
    );
  }

  async deleteIfExists(credentials: LoginPayload): Promise<void> {
    if (credentials.email === env.USER.email) {
      throw new Error('Refusing to delete the shared env account (USER_EMAIL)');
    }

    const loginResponse = await this.authApi.login(credentials);
    if (loginResponse.status() === HttpStatus.UNAUTHORIZED) {
      return;
    }

    await expect(loginResponse, 'Log in to clean up the test account').toBeApiSuccess(
      HttpStatus.OK,
    );
    const token = await AuthApiClient.tokenFrom(loginResponse);

    const deleteResponse = await this.authApi.deleteUserProfile(token);
    await expect(deleteResponse, 'Delete the account created by this test').toBeApiSuccess(
      HttpStatus.OK,
    );
  }
}
