import type { LoginPayload, LoginResponse, RegisterPayload } from '@api/models/auth.model';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { bearer } from './bearer';

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  register(payload: RegisterPayload): Promise<APIResponse> {
    return this.request.post('register', { data: payload });
  }

  login(payload: LoginPayload): Promise<APIResponse> {
    return this.request.post('login', { data: payload });
  }

  checkAuthorization(token?: string): Promise<APIResponse> {
    return this.request.get('authorization', { headers: bearer(token) });
  }

  getUserProfile(token?: string): Promise<APIResponse> {
    return this.request.get('users/profile', { headers: bearer(token) });
  }

  deleteUserProfile(token: string): Promise<APIResponse> {
    return this.request.delete('users/profile', { headers: bearer(token) });
  }

  logout(token: string): Promise<APIResponse> {
    return this.request.post('logout', { headers: bearer(token) });
  }

  static async tokenFrom(loginResponse: APIResponse): Promise<string> {
    const body = (await loginResponse.json()) as LoginResponse;
    return body.data.token;
  }
}
