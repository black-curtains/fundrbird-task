import { FinancialErrors } from '@api/constants/financial.messages';
import { HttpStatus } from '@api/constants/http-status';
import { Tag } from '@config/tags';
import { TransferFactory } from '@data/factories/transfer.factory';
import { expect, test } from '@fixtures/test.fixture';

test.describe('Financial transfers API', { tag: Tag.API }, () => {
  test(
    'transfer moves money from the sender to the recipient',
    { tag: Tag.SMOKE },

    async ({ createUser, sendMoney, balanceOf }) => {
      const sender = await createUser({ balance: 100 });
      const recipient = await createUser();

      await sendMoney(sender, recipient, 40.5);

      expect(await balanceOf(sender)).toBe(59.5);
      expect(await balanceOf(recipient)).toBe(40.5);
    },
  );

  test('transfer to yourself is rejected', async ({ createUser, financialApi, balanceOf }) => {
    const sender = await createUser({ balance: 100 });

    const response = await financialApi.transfer(
      sender.token,
      TransferFactory.create(sender.id, 10),
    );

    await expect(response).toBeApiError(HttpStatus.BAD_REQUEST, FinancialErrors.TRANSFER_TO_SELF);
    expect(await balanceOf(sender)).toBe(100);
  });
});
