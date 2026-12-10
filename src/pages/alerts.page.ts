import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export const AlertsPageMessages = {
  NO_ALERTS_TODAY: 'No alerts for today.',
  NO_UPCOMING_ALERTS: 'No upcoming alerts.',
  NO_ALERTS_IN_HISTORY: 'No alerts in the last 7 days.',
  loadError: (apiError: string) => `Error: ${apiError}`,
} as const;

export class AlertsPage extends BasePage {
  protected readonly path = '/alerts.html';

  readonly severitySelect: Locator;
  readonly regionSelect: Locator;
  readonly alertCards: Locator;
  readonly todayList: Locator;
  readonly todayCount: Locator;
  readonly upcomingList: Locator;
  readonly historyList: Locator;
  readonly errorNotification: Locator;

  constructor(page: Page) {
    super(page);
    this.severitySelect = page.getByRole('combobox', { name: 'Filter severity' });
    this.regionSelect = page.getByRole('combobox', { name: 'Select region' });
    this.alertCards = page.locator('.alert-card');
    this.todayList = page.locator('#todayList');
    this.todayCount = page.locator('#todayCount');
    this.upcomingList = page.locator('#upcomingList');
    this.historyList = page.locator('#historyList');
    this.errorNotification = page.locator('.notification.error .notification-message');
  }

  alertTitled(title: string): Locator {
    return this.page.getByText(title, { exact: true });
  }

  async filterBySeverity(severity: string): Promise<void> {
    await this.severitySelect.selectOption(severity);
  }
}
