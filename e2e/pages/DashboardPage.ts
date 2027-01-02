import { type Page, type Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly errorBanner: Locator;
  readonly volumeChart: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.errorBanner = page.getByRole('alert');
    this.volumeChart = page.locator('.recharts-wrapper');
  }

  /**
   * Returns the numeric text of a KPI card by its label.
   * KpiCard renders data-testid="kpi-value-{kebab-label}" on the value div.
   * e.g. "Total Trades" → data-testid="kpi-value-total-trades"
   */
  async getKpiValue(label: string): Promise<string> {
    const testId = `kpi-value-${label.toLowerCase().replace(/\s+/g, '-')}`;
    return this.page.getByTestId(testId).innerText();
  }

  /** Wait until the Total Trades KPI value is visible (loading complete). */
  async waitForData() {
    await this.page.getByTestId('kpi-value-total-trades').waitFor({ state: 'visible' });
  }
}
