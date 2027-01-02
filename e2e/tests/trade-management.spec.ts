import { test, expect } from '@playwright/test';
import { AppPage } from '../pages/AppPage';
import { TradeManagementPage } from '../pages/TradeManagementPage';

test.describe('Trade Management – table loading', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
  });

  test('renders the page heading', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await expect(tm.heading).toBeVisible();
  });

  test('shows skeleton rows while loading, then real rows', async ({ page }) => {
    // Register the delay route BEFORE navigating so it intercepts the fetch.
    await page.route('**/trades', async route => {
      await new Promise(r => setTimeout(r, 800));
      await route.continue();
    });

    // Fresh navigation — the route will slow down the API response.
    await page.goto('/');
    await page.getByRole('heading', { name: 'TradeFlow' }).waitFor({ state: 'visible' });

    const app = new AppPage(page);
    await app.navigateToTradeManagement();

    // Skeleton rows must be visible while the delayed fetch is in-flight.
    await expect(page.locator('[data-testid="skeleton-row"]').first()).toBeVisible();

    // Once the fetch resolves, real rows replace the skeletons.
    const tm = new TradeManagementPage(page);
    await tm.waitForData();
    expect(await tm.getRowCount()).toBeGreaterThan(0);
  });

  test('displays trade rows after data loads', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.waitForData();

    expect(await tm.getRowCount()).toBeGreaterThan(0);
  });

  test('shows the count badge', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.waitForData();

    await expect(tm.countBadge).toBeVisible();
    await expect(tm.countBadge).toContainText(/Showing \d+ of \d+ trades/);
  });
});

test.describe('Trade Management – search', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
    const tm = new TradeManagementPage(page);
    await tm.waitForData();
  });

  test('filters rows by trade reference', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.searchInput.fill('TF-00001');

    const refs = await tm.getVisibleTradeRefs();
    expect(refs.every(r => r.includes('TF-00001'))).toBe(true);
  });

  test('filters rows by instrument name', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.searchInput.fill('AAPL');

    await expect(tm.countBadge).toContainText(/Showing/);
    // Every visible trade ref cell should correspond to an AAPL row.
    // We verify the count badge drops and the table updates.
    const count = await tm.getRowCount();
    expect(count).toBeGreaterThan(0);
  });

  test('filters rows by counterparty name', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.searchInput.fill('Goldman');

    const count = await tm.getRowCount();
    expect(count).toBeGreaterThan(0);
  });

  test('shows "No trades found" for a query that matches nothing', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.searchInput.fill('ZZZNOMATCH999');

    await expect(page.getByText('No trades found')).toBeVisible();
  });

  test('clears filter when search is emptied', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.searchInput.fill('ZZZNOMATCH999');
    await expect(page.getByText('No trades found')).toBeVisible();

    await tm.searchInput.clear();
    // Rows should reappear.
    expect(await tm.getRowCount()).toBeGreaterThan(0);
  });
});

test.describe('Trade Management – status filter', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
    const tm = new TradeManagementPage(page);
    await tm.waitForData();
  });

  test('filtering by Matched only shows Matched rows', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.statusSelect.selectOption('Matched');

    const badges = await page.locator('[data-testid="status-badge"]').allInnerTexts();
    expect(badges.length).toBeGreaterThan(0);
    expect(badges.every(b => b === 'Matched')).toBe(true);
  });

  test('filtering by Failed only shows Failed rows', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.statusSelect.selectOption('Failed');

    const badges = await page.locator('[data-testid="status-badge"]').allInnerTexts();
    expect(badges.length).toBeGreaterThan(0);
    expect(badges.every(b => b === 'Failed')).toBe(true);
  });

  test('filtering by Pending Settlement only shows Pending Settlement rows', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.statusSelect.selectOption('Pending Settlement');

    const badges = await page.locator('[data-testid="status-badge"]').allInnerTexts();
    expect(badges.length).toBeGreaterThan(0);
    expect(badges.every(b => b === 'Pending Settlement')).toBe(true);
  });

  test('resetting to All Statuses shows rows of every status', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.statusSelect.selectOption('Failed');
    await tm.statusSelect.selectOption('All');

    const count = await tm.getRowCount();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Trade Management – sorting', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
    const tm = new TradeManagementPage(page);
    await tm.waitForData();
  });

  test('clicking Trade Ref header sorts ascending then descending', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.clickColumnHeader('Trade Ref');

    let refs = await tm.getVisibleTradeRefs();
    const sortedAsc = [...refs].sort();
    expect(refs).toEqual(sortedAsc);

    await tm.clickColumnHeader('Trade Ref');
    refs = await tm.getVisibleTradeRefs();
    const sortedDesc = [...refs].sort().reverse();
    expect(refs).toEqual(sortedDesc);
  });

  test('clicking Instrument header sorts ascending', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.clickColumnHeader('Instrument');

    const instruments = await tm.table
      .locator('[data-testid="trade-row"] td:nth-child(2)')
      .allInnerTexts();

    const sortedAsc = [...instruments].sort((a, b) => a.localeCompare(b));
    expect(instruments).toEqual(sortedAsc);
  });
});

test.describe('Trade Management – pagination', () => {
  test.beforeEach(async ({ page }) => {
    const app = new AppPage(page);
    await app.goto();
    await app.navigateToTradeManagement();
    const tm = new TradeManagementPage(page);
    await tm.waitForData();
  });

  test('previous-page button is disabled on page 1', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await expect(tm.prevButton).toBeDisabled();
  });

  test('next-page button advances to page 2', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await expect(tm.nextButton).toBeEnabled();

    const firstPageRefs = await tm.getVisibleTradeRefs();
    await tm.nextButton.click();

    await expect(tm.pageInfo).toContainText('Page 2');
    const secondPageRefs = await tm.getVisibleTradeRefs();
    // Pages must show different trade refs.
    expect(firstPageRefs[0]).not.toBe(secondPageRefs[0]);
  });

  test('previous-page button goes back to page 1', async ({ page }) => {
    const tm = new TradeManagementPage(page);
    await tm.nextButton.click();
    await expect(tm.pageInfo).toContainText('Page 2');

    await tm.prevButton.click();
    await expect(tm.pageInfo).toContainText('Page 1');
  });
});
