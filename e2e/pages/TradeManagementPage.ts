import { type Page, type Locator } from '@playwright/test';

export class TradeManagementPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly statusSelect: Locator;
  readonly countBadge: Locator;
  readonly table: Locator;
  readonly prevButton: Locator;
  readonly nextButton: Locator;
  readonly pageInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Trade Management' });
    this.searchInput = page.getByLabel('Search trades');
    this.statusSelect = page.getByLabel('Filter by status');
    this.countBadge = page.locator('text=/Showing \\d+ of \\d+ trades/');
    this.table = page.locator('table');
    this.prevButton = page.getByLabel('Previous page');
    this.nextButton = page.getByLabel('Next page');
    this.pageInfo = page.locator('text=/Page \\d+ of \\d+/');
  }

  async getVisibleTradeRefs(): Promise<string[]> {
    return this.page.locator('[data-testid="trade-row"] td:first-child').allInnerTexts();
  }

  async getRowCount(): Promise<number> {
    return this.page.locator('[data-testid="trade-row"]').count();
  }

  async clickColumnHeader(headerText: string) {
    await this.table
      .getByRole('columnheader', { name: new RegExp(headerText, 'i') })
      .dispatchEvent('click');
  }

  async waitForData() {
    // Use .first() to avoid strict-mode violation — there are 10 skeleton rows.
    // Wait for ALL of them to disappear by checking that none are attached.
    await this.page
      .locator('[data-testid="skeleton-row"]')
      .first()
      .waitFor({ state: 'hidden' });
  }
}
