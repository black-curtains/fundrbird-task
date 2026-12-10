import type { TransferPayload } from '@api/models/financial.model';

export const TransferFactory = {
  create(toUserId: number, amount: number, description = 'QA test transfer'): TransferPayload {
    return { toUserId, amount, description };
  },
};
