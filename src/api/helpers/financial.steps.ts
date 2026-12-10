import { expect } from '@api/assertions/api.matchers';
import type { FinancialApiClient } from '@api/clients/financial.api';
import { HttpStatus } from '@api/constants/http-status';
import { TestCards } from '@data/constants/payment-cards';
import { TransferFactory } from '@data/factories/transfer.factory';
import { test } from '@playwright/test';
import { expectedTransactionResponse, expectedTransferResponse } from './financial.expectations';

interface AccountHolder {
  id: number;
  token: string;
}

type AdjustmentTransaction =
  | ({ type: 'income'; amount: number; description: string } & typeof TestCards.VISA)
  | { type: 'expense'; amount: number; description: string };

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function buildAdjustmentTransaction(difference: number): AdjustmentTransaction {
  if (difference > 0) {
    return {
      type: 'income',
      amount: difference,
      description: 'Test account funding',
      ...TestCards.VISA,
    };
  }

  return {
    type: 'expense',
    amount: Math.abs(difference),
    description: 'Test account reset',
  };
}

export async function setExactBalance(
  financialApi: FinancialApiClient,
  holder: AccountHolder,
  targetBalance: number,
): Promise<void> {
  return test.step(
    `set balance to ${targetBalance} ROL`,
    async () => {
      const currentBalance = await financialApi.getBalance(holder.token);
      const difference = roundCurrency(targetBalance - currentBalance);

      if (difference === 0) {
        return;
      }

      const transaction = buildAdjustmentTransaction(difference);
      const response = await financialApi.addTransaction(holder.token, transaction);
      await expect(response).toBeApiSuccess(HttpStatus.CREATED, expectedTransactionResponse());
    },
    { box: true },
  );
}

export async function transferFunds(
  financialApi: FinancialApiClient,
  from: AccountHolder,
  to: AccountHolder,
  amount: number,
): Promise<void> {
  return test.step(
    `send ${amount} ROL to user ${to.id}`,
    async () => {
      const payload = TransferFactory.create(to.id, amount);
      const response = await financialApi.transfer(from.token, payload);
      await expect(response).toBeApiSuccess(HttpStatus.OK, expectedTransferResponse());
    },
    { box: true },
  );
}
