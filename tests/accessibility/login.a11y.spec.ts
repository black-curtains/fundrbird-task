import { Tag } from '@config/tags';
import { expect, test } from '@fixtures/test.fixture';

test.describe('Accessibility (WCAG 2.1 AA)', { tag: Tag.A11Y }, () => {
  test(
    'Login page has no critical accessibility violations',
    { tag: Tag.SMOKE },
    async ({ loginPage, makeAxeBuilder }, testInfo) => {
      await loginPage.open();

      const results = await makeAxeBuilder().analyze();

      await testInfo.attach('accessibility-scan-results', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });

      const criticalViolations = results.violations.filter((v) => v.impact === 'critical');
      expect(criticalViolations).toEqual([]);
    },
  );
});
