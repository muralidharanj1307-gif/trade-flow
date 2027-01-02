import { type Page, type Locator } from '@playwright/test';

export class AppPage {
  readonly page: Page;
  readonly dashboardTab: Locator;
  readonly tradeManagementTab: Locator;
  readonly appTitle: Locator;
  readonly lastUpdatedTimestamp: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dashboardTab = page.getByRole('button', { name: 'Dashboard' });
    this.tradeManagementTab = page.getByRole('button', { name: 'Trade Management' });
    this.appTitle = page.getByRole('heading', { name: 'TradeFlow' });
    this.lastUpdatedTimestamp = page.getByText(/Last updated:/);
  }

  async goto() {
    await this.page.goto('/');
    // Wait for the app shell to render before any test interaction.
    await this.appTitle.waitFor({ state: 'visible' });
  }

  async navigateToDashboard() {
    // dispatchEvent bypasses pointer-interception from sticky headers.
    await this.dashboardTab.dispatchEvent('click');
  }

  async navigateToTradeManagement() {
    await this.tradeManagementTab.dispatchEvent('click');
  }
}
