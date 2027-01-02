import { test, expect } from '@playwright/test';
import { AppPage } from '../pages/AppPage';
import { DashboardPage } from '../pages/DashboardPage';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    // Dashboard is the default screen, so no extra navigation needed.
  });

  test('renders all five KPI cards', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.waitForData();

    // Each KPI card's value element is uniquely identified by data-testid.
    for (const testId of [
      'kpi-value-total-trades',
      'kpi-value-matched',
      'kpi-value-unmatched',
      'kpi-value-pending-settlement',
      'kpi-value-failed',
    ]) {
      await expect(page.getByTestId(testId)).toBeVisible();
    }
  });   

  test('Total Trades KPI is a positive integer', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.waitForData();

    const raw = await dashboard.getKpiValue('Total Trades');
    const value = parseInt(raw.replace(/,/g, ''), 10);
    expect(value).toBeGreaterThan(0);
  });

  test('Matched + Unmatched + Pending Settlement + Failed ≤ Total Trades', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.waitForData();

    const parse = async (label: string) => {
      const raw = await dashboard.getKpiValue(label);
      return parseInt(raw.replace(/,/g, ''), 10);
    };

    const total = await parse('Total Trades');
    const matched = await parse('Matched');
    const unmatched = await parse('Unmatched');
    const pending = await parse('Pending Settlement');
    const failed = await parse('Failed');

    expect(matched + unmatched + pending + failed).toBeLessThanOrEqual(total);
  });

  test('renders the daily volume chart', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.waitForData();

    await expect(dashboard.volumeChart).toBeVisible();
  });

  test('does not show an error banner when the API is reachable', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.waitForData();

    await expect(dashboard.errorBanner).not.toBeVisible();
  });

  test('shows an error banner when the API is down', async ({ page }) => {
    // Intercept and abort the trades API call.
    await page.route('**/trades', route => route.abort());
    await page.goto('/');

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 10_000 });
  });
});
