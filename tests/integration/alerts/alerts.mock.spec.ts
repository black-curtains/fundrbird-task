import { Tag } from '@config/tags';
import { ALERTS_API_ERROR, ALERT_TITLES } from '@data/mocks/alerts.mock';
import { expect, test } from '@fixtures/test.fixture';
import { AlertsPageMessages } from '@pages/alerts.page';

test.describe('Alerts Frontend Integration (Mocked API)', { tag: Tag.INTEGRATION }, () => {
  test.beforeEach(async ({ alertsMocker }) => {
    await alertsMocker.mockFeatureFlags();
  });

  test('renders mocked alerts and filters them by severity', async ({
    alertsMocker,
    alertsPage,
  }) => {
    await alertsMocker.mockAlerts();
    await alertsPage.open();

    await expect(alertsPage.alertCards).toHaveCount(2);
    await expect(alertsPage.alertTitled(ALERT_TITLES.HIGH)).toBeVisible();
    await expect(alertsPage.alertTitled(ALERT_TITLES.MEDIUM)).toBeVisible();

    await alertsPage.filterBySeverity('high');

    await expect(alertsPage.alertCards).toHaveCount(1);
    await expect(alertsPage.alertTitled(ALERT_TITLES.HIGH)).toBeVisible();
    await expect(alertsPage.alertTitled(ALERT_TITLES.MEDIUM)).toBeHidden();

    await alertsPage.filterBySeverity('');
    await expect(alertsPage.alertCards).toHaveCount(2);
  });

  test('shows empty states when there are no alerts', async ({ alertsMocker, alertsPage }) => {
    await alertsMocker.mockNoAlerts();
    await alertsPage.open();

    await expect(alertsPage.todayList).toHaveText(AlertsPageMessages.NO_ALERTS_TODAY);
    await expect(alertsPage.todayCount).toHaveText('0');
    await expect(alertsPage.upcomingList).toHaveText(AlertsPageMessages.NO_UPCOMING_ALERTS);
    await expect(alertsPage.historyList).toHaveText(AlertsPageMessages.NO_ALERTS_IN_HISTORY);
    await expect(alertsPage.alertCards).toHaveCount(0);
  });

  test('shows an error message when the alerts API fails', async ({ alertsMocker, alertsPage }) => {
    await alertsMocker.mockAlertsError();
    await alertsPage.open();

    await expect(alertsPage.errorNotification).toHaveText(
      AlertsPageMessages.loadError(ALERTS_API_ERROR),
    );
    await expect(alertsPage.alertCards).toHaveCount(0);
  });
});
