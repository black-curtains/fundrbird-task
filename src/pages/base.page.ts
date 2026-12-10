import type { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected abstract readonly path: string;

  readonly alert: Locator;

  protected constructor(protected readonly page: Page) {
    this.alert = page.getByRole('alert');
  }

  get url(): RegExp {
    return new RegExp(`${escapeRegExp(this.path)}$`);
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }

  alertWith(text: string | RegExp): Locator {
    return this.alert.filter({ hasText: text });
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
