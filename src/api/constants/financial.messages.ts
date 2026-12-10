export const FinancialMessages = {
  TRANSACTION_ADDED: 'Transaction added successfully',
  TRANSFER_COMPLETED: 'Transfer completed successfully',
} as const;

export const FinancialErrors = {
  INSUFFICIENT_FUNDS: 'Insufficient funds for transfer',
  TRANSFER_LIMIT: 'Cannot transfer more than 999.99 ROL at once',
  TRANSFER_TO_SELF: 'Cannot transfer funds to yourself',
} as const;
