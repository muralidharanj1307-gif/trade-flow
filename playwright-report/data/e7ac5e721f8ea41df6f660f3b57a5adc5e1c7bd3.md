# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\dashboard.spec.ts >> Dashboard >> renders all five KPI cards
- Location: e2e\tests\dashboard.spec.ts:12:3

# Error details

```
Test timeout of 60000ms exceeded while running "beforeEach" hook.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { AppPage } from '../pages/AppPage';
  3  | import { DashboardPage } from '../pages/DashboardPage';
  4  | 
  5  | test.describe('Dashboard', () => {
> 6  |   test.beforeEach(async ({ page }) => {
     |        ^ Test timeout of 60000ms exceeded while running "beforeEach" hook.
  7  |     const app = new AppPage(page);
  8  |     await app.goto();
  9  |     // Dashboard is the default screen, so no extra navigation needed.
  10 |   });
  11 | 
  12 |   test('renders all five KPI cards', async ({ page }) => {
  13 |     const dashboard = new DashboardPage(page);
  14 |     await dashboard.waitForData();
  15 | 
  16 |     // Each KPI card's value element is uniquely identified by data-testid.
  17 |     for (const testId of [
  18 |       'kpi-value-total-trades',
  19 |       'kpi-value-matched',
  20 |       'kpi-value-unmatched',
  21 |       'kpi-value-pending-settlement',
  22 |       'kpi-value-failed',
  23 |     ]) {
  24 |       await expect(page.getByTestId(testId)).toBeVisible();
  25 |     }
  26 |   });
  27 | 
  28 |   test('Total Trades KPI is a positive integer', async ({ page }) => {
  29 |     const dashboard = new DashboardPage(page);
  30 |     await dashboard.waitForData();
  31 | 
  32 |     const raw = await dashboard.getKpiValue('Total Trades');
  33 |     const value = parseInt(raw.replace(/,/g, ''), 10);
  34 |     expect(value).toBeGreaterThan(0);
  35 |   });
  36 | 
  37 |   test('Matched + Unmatched + Pending Settlement + Failed ≤ Total Trades', async ({ page }) => {
  38 |     const dashboard = new DashboardPage(page);
  39 |     await dashboard.waitForData();
  40 | 
  41 |     const parse = async (label: string) => {
  42 |       const raw = await dashboard.getKpiValue(label);
  43 |       return parseInt(raw.replace(/,/g, ''), 10);
  44 |     };
  45 | 
  46 |     const total = await parse('Total Trades');
  47 |     const matched = await parse('Matched');
  48 |     const unmatched = await parse('Unmatched');
  49 |     const pending = await parse('Pending Settlement');
  50 |     const failed = await parse('Failed');
  51 | 
  52 |     expect(matched + unmatched + pending + failed).toBeLessThanOrEqual(total);
  53 |   });
  54 | 
  55 |   test('renders the daily volume chart', async ({ page }) => {
  56 |     const dashboard = new DashboardPage(page);
  57 |     await dashboard.waitForData();
  58 | 
  59 |     await expect(dashboard.volumeChart).toBeVisible();
  60 |   });
  61 | 
  62 |   test('does not show an error banner when the API is reachable', async ({ page }) => {
  63 |     const dashboard = new DashboardPage(page);
  64 |     await dashboard.waitForData();
  65 | 
  66 |     await expect(dashboard.errorBanner).not.toBeVisible();
  67 |   });
  68 | 
  69 |   test('shows an error banner when the API is down', async ({ page }) => {
  70 |     // Intercept and abort the trades API call.
  71 |     await page.route('**/trades', route => route.abort());
  72 |     await page.goto('/');
  73 | 
  74 |     await expect(page.getByRole('alert')).toBeVisible({ timeout: 10_000 });
  75 |   });
  76 | });
  77 | 
```