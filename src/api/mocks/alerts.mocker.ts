import { ApiEndpoints, apiPath } from '@api/constants/api-endpoints';
import { HttpStatus, type HttpStatusCode } from '@api/constants/http-status';
import {
  ALERTS_API_ERROR,
  createAlertsErrorResponse,
  createMockedAlertsResponse,
} from '@data/mocks/alerts.mock';
import { createMockedFeatureFlagsResponse } from '@data/mocks/feature-flags.mock';
import type { Page, Route } from '@playwright/test';

interface MockResponse {
  status?: HttpStatusCode;
  json: unknown;
}

export class AlertsMocker {
  private readonly featureFlagsUrl = (url: URL): boolean =>
    url.pathname === apiPath(ApiEndpoints.FEATURE_FLAGS);

  private readonly alertsUrl = (url: URL): boolean => url.pathname === apiPath(ApiEndpoints.ALERTS);

  constructor(private readonly page: Page) {}

  async mockDefaultState(): Promise<void> {
    await Promise.all([this.mockFeatureFlags(), this.mockAlerts()]);
  }

  async mockFeatureFlags(): Promise<void> {
    await this.page.unroute(this.featureFlagsUrl);
    await this.page.route(this.featureFlagsUrl, (route) =>
      route.fulfill({ json: createMockedFeatureFlagsResponse() }),
    );
  }

  async mockAlerts(): Promise<void> {
    await this.routeAlerts((date) => ({
      json: createMockedAlertsResponse(date),
    }));
  }

  async mockNoAlerts(): Promise<void> {
    await this.routeAlerts((date) => ({
      json: createMockedAlertsResponse(date, []),
    }));
  }

  async mockAlertsError(
    status: HttpStatusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    message: string = ALERTS_API_ERROR,
  ): Promise<void> {
    await this.routeAlerts(() => ({
      status,
      json: createAlertsErrorResponse(message),
    }));
  }

  private async routeAlerts(buildResponse: (date: string) => MockResponse): Promise<void> {
    await this.page.unroute(this.alertsUrl);
    await this.page.route(this.alertsUrl, (route) => {
      const date = this.extractRequiredDate(route);
      return route.fulfill(buildResponse(date));
    });
  }

  private extractRequiredDate(route: Route): string {
    const date = new URL(route.request().url()).searchParams.get('date');
    if (!date) {
      throw new Error('The alerts request must include the selected date');
    }
    return date;
  }
}
