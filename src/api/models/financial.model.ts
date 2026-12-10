export interface IncomePayload {
  type: 'income';
  amount: number;
  description: string;
  cardNumber: string;
  cvv: string;
  category?: string;
}

export interface ExpensePayload {
  type: 'expense';
  amount: number;
  description: string;
  category?: string;
}

export type TransactionPayload = IncomePayload | ExpensePayload;

export interface TransferPayload {
  toUserId: number;
  amount: number;
  description: string;
}

export interface FinancialAccount {
  id: number;
  userId: number;
  balance: number;
  currency: string;
}

export interface AccountResponse {
  success: boolean;
  data: { account: FinancialAccount };
}
