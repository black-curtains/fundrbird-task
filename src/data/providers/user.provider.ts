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
  balance?: number;
  overrides?: Partial<UserData>;
}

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
