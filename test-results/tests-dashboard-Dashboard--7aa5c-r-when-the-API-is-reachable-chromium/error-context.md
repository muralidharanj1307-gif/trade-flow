# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\dashboard.spec.ts >> Dashboard >> does not show an error banner when the API is reachable
- Location: e2e\tests\dashboard.spec.ts:62:3

# Error details

```
TimeoutError: locator.waitFor: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('heading', { name: 'TradeFlow' }) to be visible

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - generic [ref=e6]:
          - heading "TradeFlow" [level=1] [ref=e7]
          - paragraph [ref=e8]: Trade Matching & Monitoring System
        - generic [ref=e9]: "Last updated: 08:33 PM"
      - navigation [ref=e10]:
        - button "Dashboard" [ref=e11] [cursor=pointer]
        - button "Trade Management" [ref=e12] [cursor=pointer]
    - main [ref=e13]:
      - heading "Dashboard" [level=2] [ref=e14]
      - generic [ref=e15]:
        - generic [ref=e16]:
          - generic [ref=e17]: 📊
          - generic [ref=e19]: "230"
          - generic [ref=e20]: Total Trades
        - generic [ref=e21]:
          - generic [ref=e22]: ✅
          - generic [ref=e24]: "92"
          - generic [ref=e25]: Matched
        - generic [ref=e26]:
          - generic [ref=e27]: ⚠️
          - generic [ref=e29]: "46"
          - generic [ref=e30]: Unmatched
        - generic [ref=e31]:
          - generic [ref=e32]: 🕐
          - generic [ref=e34]: "46"
          - generic [ref=e35]: Pending Settlement
        - generic [ref=e36]:
          - generic [ref=e37]: ❌
          - generic [ref=e39]: "23"
          - generic [ref=e40]: Failed
      - generic [ref=e41]:
        - heading "Daily Trade Volume" [level=2] [ref=e42]
        - generic [ref=e45]:
          - list [ref=e47]:
            - listitem [ref=e48]:
              - img "Total Volume (USD) legend icon" [ref=e49]
              - text: Total Volume (USD)
            - listitem [ref=e51]:
              - img "Trade Count legend icon" [ref=e52]
              - text: Trade Count
          - application [ref=e54]:
            - generic [ref=e119]:
              - generic [ref=e120]:
                - generic [ref=e121]: 2026-12-20
                - generic [ref=e123]: 2026-12-21
                - generic [ref=e125]: 2026-12-22
                - generic [ref=e127]: 2026-12-23
                - generic [ref=e129]: 2026-12-24
                - generic [ref=e131]: 2026-12-25
                - generic [ref=e133]: 2026-12-26
                - generic [ref=e135]: 2026-12-27
                - generic [ref=e137]: 2026-12-28
                - generic [ref=e139]: 2026-12-29
                - generic [ref=e141]: 2026-12-30
                - generic [ref=e143]: 2026-12-31
                - generic [ref=e145]: 2027-01-01
                - generic [ref=e147]: 2027-01-02
              - generic [ref=e149]:
                - generic [ref=e150]: "0"
                - generic [ref=e152]: "7"
                - generic [ref=e154]: "14"
                - generic [ref=e156]: "21"
                - generic [ref=e158]: "28"
              - generic [ref=e160]:
                - generic [ref=e161]: $0.0M
                - generic [ref=e163]: $40.0M
                - generic [ref=e165]: $80.0M
                - generic [ref=e167]: $120.0M
                - generic [ref=e169]: $160.0M
  - generic [aria-hidden] [ref=e171]: $0.0M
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