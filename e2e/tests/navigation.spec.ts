import { test, expect } from '@playwright/test';
import { AppPage } from '../pages/AppPage';

test.describe('Navigation', () => {
  test('shows the app title and subtitle in the header', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();

    await expect(app.appTitle).toBeVisible();
    await expect(page.getByText('Trade Matching & Monitoring System')).toBeVisible();
  });

  test('displays the last-updated timestamp in the header', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();

    await expect(app.lastUpdatedTimestamp).toBeVisible();
  });

  test('opens the Dashboard view by default', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Trade Management' })).not.toBeVisible();
  });

  test('navigates to Trade Management when its tab is clicked', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();

    await expect(page.getByRole('heading', { name: 'Trade Management' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).not.toBeVisible();
  });

  test('navigates back to Dashboard from Trade Management', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
    await app.navigateToDashboard();

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('both nav tabs are always visible', async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();

    await expect(app.dashboardTab).toBeVisible();
    await expect(app.tradeManagementTab).toBeVisible();
  });
});
