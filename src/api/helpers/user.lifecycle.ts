import { expect } from '@api/assertions/api.matchers';
import type { AuthApiClient } from '@api/clients/auth.api';
import { AuthApiClient as AuthClient } from '@api/clients/auth.api';
import type { FinancialApiClient } from '@api/clients/financial.api';
import { HttpStatus } from '@api/constants/http-status';
import { setExactBalance } from '@api/helpers/financial.steps';
import type { LoginResponse } from '@api/models/auth.model';
import { env } from '@config/env';
import { type UserData, UserFactory } from '@data/factories/user.factory';

export interface UserSession {
  user: UserData;
  id: number;
  token: string;
}

export interface CreateUserOptions {
  balance?: number;
}

export class UserLifecycleService {
  constructor(
    private readonly authApi: AuthApiClient,
    private readonly financialApi: FinancialApiClient,
  ) {}

  async provisionUser({ balance = 0 }: CreateUserOptions = {}): Promise<UserSession> {
    const user = UserFactory.newAccount();

    const registerResponse = await this.authApi.register(user);
    await expect(registerResponse, 'Register a test user').toBeApiSuccess(HttpStatus.CREATED);

    const loginResponse = await this.authApi.login(user);
    await expect(loginResponse, 'Log in as the test user').toBeApiSuccess(HttpStatus.OK);

    const { data } = (await loginResponse.json()) as LoginResponse;
    const session: UserSession = {
      user,
      id: Number(data.user.id),
      token: data.token,
    };

    await setExactBalance(this.financialApi, session, balance);
    return session;
  }

  async deleteIfRegistered(user: UserData): Promise<void> {
    if (user.email === env.USER.email) {
      throw new Error('Refusing to delete the shared env account (USER_EMAIL)');
    }

    const loginResponse = await this.authApi.login(user);
    if (loginResponse.status() === HttpStatus.UNAUTHORIZED) {
      return;
    }

    await expect(loginResponse, 'Log in to clean up the test account').toBeApiSuccess(
      HttpStatus.OK,
    );
    const token = await AuthClient.tokenFrom(loginResponse);

    const deleteResponse = await this.authApi.deleteUserProfile(token);
    await expect(deleteResponse, 'Delete the account created by this test').toBeApiSuccess(
      HttpStatus.OK,
    );
  }
}
