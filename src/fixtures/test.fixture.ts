import { expect } from '@api/assertions/api.matchers';
import { AuthApiClient } from '@api/clients/auth.api';
import { FinancialApiClient } from '@api/clients/financial.api';
import { loginAndGetToken } from '@api/helpers/auth.steps';
import { transferFunds } from '@api/helpers/financial.steps';
import {
  type CreateUserOptions,
  UserLifecycleService,
  type UserSession,
} from '@api/helpers/user.lifecycle';
import { AlertsMocker } from '@api/mocks/alerts.mocker';
import type { LoginPayload } from '@api/models/auth.model';
import AxeBuilder from '@axe-core/playwright';
import { env } from '@config/env';
import { type UserData, UserFactory } from '@data/factories/user.factory';
import { AlertsPage } from '@pages/alerts.page';
import { LoginPage } from '@pages/login.page';
import { ProfilePage } from '@pages/profile.page';
import { RegisterPage } from '@pages/register.page';
import { type APIRequestContext, test as base } from '@playwright/test';

export type { CreateUserOptions, UserSession };

type AppFixtures = {
  // Page Objects
  registerPage: RegisterPage;
  loginPage: LoginPage;
  profilePage: ProfilePage;
  alertsPage: AlertsPage;

  // Browser & Network Utilities
  alertsMocker: AlertsMocker;
  makeAxeBuilder: () => AxeBuilder;

  // API Clients & Actions
  apiContext: APIRequestContext;
  authApi: AuthApiClient;
  financialApi: FinancialApiClient;
  getToken: (credentials: LoginPayload) => Promise<string>;
  sendMoney: (from: UserSession, to: UserSession, amount: number) => Promise<void>;
  balanceOf: (user: UserSession) => Promise<number>;

  // Test Data & User Lifecycle
  userLifecycle: UserLifecycleService;
  existingUser: LoginPayload;
  newUser: UserData;
  createUser: (options?: CreateUserOptions) => Promise<UserSession>;
};

export const test = base.extend<AppFixtures>({
  // ─── Page Objects ───────────────────────────────────────────────────────────
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  alertsPage: async ({ page }, use) => {
    await use(new AlertsPage(page));
  },

  // ─── Browser & Network Utilities ────────────────────────────────────────────
  alertsMocker: async ({ page }, use) => {
    await use(new AlertsMocker(page));
  },
  makeAxeBuilder: async ({ page }, use) => {
    await use(() =>
      new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']),
    );
  },

  // ─── API Clients & Actions ──────────────────────────────────────────────────
  apiContext: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({
      baseURL: env.API_URL,
      timeout: 30_000,
    });
    await use(request);
    await request.dispose();
  },
  authApi: async ({ apiContext }, use) => {
    await use(new AuthApiClient(apiContext));
  },
  financialApi: async ({ apiContext }, use) => {
    await use(new FinancialApiClient(apiContext));
  },
  getToken: async ({ authApi }, use) => {
    await use((credentials) => loginAndGetToken(authApi, credentials));
  },
  sendMoney: async ({ financialApi }, use) => {
    await use((from, to, amount) => transferFunds(financialApi, from, to, amount));
  },
  balanceOf: async ({ financialApi }, use) => {
    await use((user) => financialApi.getBalance(user.token));
  },

  // ─── Test Data & User Lifecycle ─────────────────────────────────────────────
  userLifecycle: async ({ authApi, financialApi }, use) => {
    await use(new UserLifecycleService(authApi, financialApi));
  },
  existingUser: UserFactory.existing(),
  newUser: async ({ userLifecycle }, use) => {
    const user = UserFactory.newAccount();
    await use(user);
    await userLifecycle.deleteIfRegistered(user);
  },
  createUser: async ({ userLifecycle }, use) => {
    const created: UserData[] = [];

    await use(async (options) => {
      const session = await userLifecycle.provisionUser(options);
      created.push(session.user);
      return session;
    });

    for (const user of created) {
      await userLifecycle.deleteIfRegistered(user);
    }
  },
});

export { expect };
