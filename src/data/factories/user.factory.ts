import { randomUUID } from 'node:crypto';
import type { LoginPayload, RegisterPayload } from '@api/models/auth.model';
import { env } from '@config/env';

export type UserData = Required<RegisterPayload>;

export const UserFactory = {
  existing(): LoginPayload {
    return { ...env.USER };
  },

  newAccount(overrides: Partial<UserData> = {}): UserData {
    const id = randomUUID().replaceAll('-', '');
    return {
      email: `qa.${id}@rolnopol.test`,
      password: `Test1!${id}`,
      displayedName: `QA_${id.slice(0, 12)}`,
      ...overrides,
    };
  },
};
