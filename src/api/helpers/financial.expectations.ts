import { FinancialMessages } from '@api/constants/financial.messages';

export const expectedTransactionResponse = () => ({
  message: FinancialMessages.TRANSACTION_ADDED,
});

export const expectedTransferResponse = () => ({
  message: FinancialMessages.TRANSFER_COMPLETED,
});
