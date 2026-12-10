import type { UserData } from '@data/factories/user.factory';
import { expect } from '@playwright/test';

export const expectedUserResponse = (user: Pick<UserData, 'email' | 'displayedName'>) => ({
  data: {
    user: {
      email: user.email,
      displayedName: user.displayedName,
    },
  },
});

export const expectedLoginResponse = (user: Pick<UserData, 'email'>) => ({
  data: {
    token: expect.stringMatching(/\S/),
    user: {
      email: user.email,
    },
  },
});

export const expectedAuthResponse = (user: Pick<UserData, 'email'>) => ({
  data: {
    email: user.email,
  },
});

export const expectedProfileResponse = (user: Pick<UserData, 'email' | 'displayedName'>) => ({
  data: {
    email: user.email,
    displayedName: user.displayedName,
  },
});
