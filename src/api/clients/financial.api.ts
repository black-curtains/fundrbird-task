import type {
  AccountResponse,
  TransactionPayload,
  TransferPayload,
} from '@api/models/financial.model';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { bearer } from './bearer';

export class FinancialApiClient {
  constructor(private readonly request: APIRequestContext) {}

  getAccount(token: string): Promise<APIResponse> {
    return this.request.get('financial/account', { headers: bearer(token) });
  }

  addTransaction(token: string, payload: TransactionPayload): Promise<APIResponse> {
    return this.request.post('financial/transactions', { headers: bearer(token), data: payload });
  }

  transfer(token: string, payload: TransferPayload): Promise<APIResponse> {
    return this.request.post('financial/transfer', { headers: bearer(token), data: payload });
  }

  async getBalance(token: string): Promise<number> {
    const response = await this.getAccount(token);
    if (!response.ok()) {
      throw new Error(`GET financial/account -> ${response.status()}: ${await response.text()}`);
    }
    const body = (await response.json()) as AccountResponse;
    return body.data.account.balance;
  }
}
