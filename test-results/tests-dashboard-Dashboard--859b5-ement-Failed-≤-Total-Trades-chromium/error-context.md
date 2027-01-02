# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\dashboard.spec.ts >> Dashboard >> Matched + Unmatched + Pending Settlement + Failed ≤ Total Trades
- Location: e2e\tests\dashboard.spec.ts:37:3

# Error details

```
TimeoutError: locator.waitFor: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('heading', { name: 'TradeFlow' }) to be visible

```

# Test source

```ts
  1  | import { type Page, type Locator } from '@playwright/test';
  2  | 
  3  | export class AppPage {
  4  |   readonly page: Page;
  5  |   readonly dashboardTab: Locator;
  6  |   readonly tradeManagementTab: Locator;
  7  |   readonly appTitle: Locator;
  8  |   readonly lastUpdatedTimestamp: Locator;
  9  | 
  10 |   constructor(page: Page) {
  11 |     this.page = page;
  12 |     this.dashboardTab = page.getByRole('button', { name: 'Dashboard' });
  13 |     this.tradeManagementTab = page.getByRole('button', { name: 'Trade Management' });
  14 |     this.appTitle = page.getByRole('heading', { name: 'TradeFlow' });
  15 |     this.lastUpdatedTimestamp = page.getByText(/Last updated:/);
  16 |   }
  17 | 
  18 |   async goto() {
  19 |     await this.page.goto('/');
  20 |     // Wait for the app shell to render before any test interaction.
> 21 |     await this.appTitle.waitFor({ state: 'visible' });
     |                         ^ TimeoutError: locator.waitFor: Timeout 10000ms exceeded.
  22 |   }
  23 | 
  24 |   async navigateToDashboard() {
  25 |     // dispatchEvent bypasses pointer-interception from sticky headers.
  26 |     await this.dashboardTab.dispatchEvent('click');
  27 |   }
  28 | 
  29 |   async navigateToTradeManagement() {
  30 |     await this.tradeManagementTab.dispatchEvent('click');
  31 |   }
  32 | }
  33 | 
```