# Implementation Plan

## Overview

Extend the existing TradeFlow application with a Trade Management screen. Work proceeds in this order: extend the seed and types, add the data hook and utilities, build the UI components, wire navigation into the app shell, then run a final integration check.

## Tasks

- [x] 1. Extend seed script to 230 trades
  - Update `scripts/seed.ts` to generate 230 total trades (increase `TOTAL` from 180 to 230)
  - Add a second instruments array `["MSFT", "BTC/USD", "JP5Y", "AUD/CAD", "NVDA", "NIKKEI", "SILVER"]` and alternate between both pools
  - Keep all five statuses, the same 14-day window, and idempotent write behaviour
  - Update the seed test in `src/utils/__tests__/seed.test.ts` to assert `trades.length === 230`
  - Run the seed script (`npm run seed`) and confirm `db.json` now contains 230 trades
  - _Requirements: 8.1, 8.2_

- [x] 2. Add `SortKey` type to `src/types/trade.ts`
  - Export a `SortKey` union type: `'tradeRef' | 'instrument' | 'assetClass' | 'counterparty' | 'notionalValue' | 'tradeDate' | 'settlementDate' | 'status'`
  - _Requirements: 5.1_

- [x] 3. Add `filterTrades` to `src/utils/tradeUtils.ts`
  - Implement `filterTrades(trades, statusFilter, search): Trade[]`
  - If `statusFilter !== 'All'`, keep only trades matching that status
  - If `search` is non-empty, further filter to trades where `tradeRef`, `instrument`, or `counterparty` contains the search string (case-insensitive)
  - Write unit tests in `src/utils/__tests__/tradeUtils.test.ts`:
    - Status filter: returns only matching trades; 'All' returns all
    - Search filter: case-insensitive match on each of the three fields; non-matching search returns empty
    - Combined filter: status + search applied together
    - Empty input: empty array returns empty array
  - _Requirements: 6.2, 6.3, 7.2, 7.3_

- [x] 4. Implement `useTradeTable` hook
  - Create `src/hooks/useTradeTable.ts` returning `{ rows, allTrades, loading, error, search, setSearch, statusFilter, setStatusFilter, sortKey, sortDir, toggleSort, page, totalPages, totalFilteredCount, setPage }`
  - On mount, call `fetchTrades()` and store result in `allTrades`
  - Use `useMemo` to compute: filtered trades (via `filterTrades`), sorted trades, paginated slice (`PAGE_SIZE = 10`)
  - `toggleSort(key)`: if `sortKey === key`, toggle `sortDir`; else set `sortKey = key`, `sortDir = 'asc'`; always reset `page` to 1
  - `setSearch` and `setStatusFilter` reset `page` to 1
  - Initial sort: `sortKey = 'tradeDate'`, `sortDir = 'desc'`
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.3, 5.1, 5.2, 5.3, 5.5, 6.2, 6.3, 6.4, 7.2, 7.3, 7.4_

- [x] 5. Build `StatusBadge` component (inline in `TradeTable`)
  - Create `src/components/TradeTable/StatusBadge.tsx`
  - Props: `{ status: TradeStatus }`
  - Accent mapping: Received→blue, Matched→green, Unmatched→orange, Pending Settlement→yellow, Failed→red
  - Render a `<span>` with inline style using the CSS token at 15% opacity background and solid 1px border
  - _Requirements: 2.2_

- [x] 6. Build `TradeTable` component
  - Create `src/components/TradeTable/TradeTable.tsx` and `TradeTable.module.css`
  - Nine columns in order: Trade Ref, Instrument, Asset Class, Counterparty, Notional Value, Currency, Trade Date, Settlement Date, Status
  - `<th>` elements: uppercase label, sort arrow indicator (↑ asc / ↓ desc / ⇅ unsorted), cursor pointer, calls `onSort(key)` on click
  - Loading state: 10 skeleton rows with grey bars in each cell
  - Error state: single full-width `<td colSpan={9}>` row with the error message
  - Empty state: single full-width `<td colSpan={9}>` row with "No trades found"
  - Notional Value: formatted with `toLocaleString()` (no decimals)
  - Status column: renders `<StatusBadge status={row.status} />`
  - Write unit tests in `src/components/TradeTable/__tests__/TradeTable.test.tsx`:
    - Renders all 9 column headers
    - Renders correct data in a row
    - Shows skeleton rows when loading
    - Shows error message when error is set
    - Shows "No trades found" when rows is empty
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.2, 3.3_

- [x] 7. Build `TradeTableToolbar` component
  - Create `src/components/TradeTableToolbar/TradeTableToolbar.tsx` and `TradeTableToolbar.module.css`
  - Props: `{ search, onSearchChange, statusFilter, onStatusFilterChange, totalCount, filteredCount }`
  - Render a `<input type="text">` with placeholder "Search trade ref, instrument, counterparty…" and a 🔍 icon prefix
  - Render a `<select>` for status filter with options: All, Received, Matched, Unmatched, Pending Settlement, Failed
  - Render a count badge: "Showing {filteredCount} of {totalCount} trades"
  - Write unit tests:
    - Search input is present and responds to change
    - Status select has all 6 options
    - Count badge shows correct text
  - _Requirements: 6.1, 7.1_

- [x] 8. Build `TablePagination` component
  - Create `src/components/TablePagination/TablePagination.tsx` and `TablePagination.module.css`
  - Props: `{ page, totalPages, onPageChange }`
  - Render: "Page {page} of {totalPages}", Previous button, Next button
  - Previous button disabled when `page === 1`
  - Next button disabled when `page === totalPages` or `totalPages === 0`
  - Write unit tests:
    - Previous disabled on first page
    - Next disabled on last page
    - Clicking Next calls `onPageChange(page + 1)`
    - Clicking Previous calls `onPageChange(page - 1)`
    - Label shows correct page info
  - _Requirements: 4.2, 4.4_

- [x] 9. Build `TradeManagementPage`
  - Create `src/pages/TradeManagement/TradeManagementPage.tsx` and `TradeManagementPage.module.css`
  - Call `useTradeTable()` and wire all returned values to `TradeTableToolbar`, `TradeTable`, and `TablePagination`
  - Render a page title "Trade Management"
  - Styles: same `max-width: 1600px`, `margin: 0 auto`, `padding: 2rem` as DashboardPage
  - Write integration tests that mock `useTradeTable`:
    - Toolbar, table, and pagination sections render
    - Error banner renders when error is returned from hook
  - _Requirements: 1.1, 1.2, 3.1, 3.2, 3.3, 3.4_

- [x] 10. Add navigation to `AppHeader` and `App.tsx`
  - Update `AppHeader` props to accept `activeScreen: 'dashboard' | 'trades'` and `onNavigate: (screen) => void`
  - Render a tab bar below the brand row with two buttons: "Dashboard" and "Trade Management"
  - Active tab: `border-bottom: 2px solid var(--accent-blue)`, `color: var(--color-text-primary)`, `font-weight: 600`
  - Inactive tab: `color: var(--color-text-secondary)`, hover effect
  - Update `App.tsx` to hold `activeScreen` state, pass it and `setActiveScreen` to `AppHeader`, conditionally render `DashboardPage` or `TradeManagementPage`
  - Update existing `AppHeader` tests to pass the new required props
  - _Requirements: 1.1, 1.3_

- [x] 11. Final checkpoint — run all tests and verify build
  - Run `npx vitest run` and confirm all tests pass (no regressions in Dashboard suite)
  - Run `npx tsc --noEmit` to confirm zero TypeScript errors
  - Run `npm run build` to confirm production build succeeds
  - _Requirements: 1.1, 1.2, 1.3_

## Notes

- Do not start the dev server or JSON Server from the agent; run them manually in a terminal.
- Run `npm run seed` manually after Task 1 to repopulate `db.json` before testing the UI end-to-end.
- The existing Dashboard suite (184 tests) must remain green after every task — Task 11 is the final gatekeeper.
- `AppHeader` gains required props in Task 10; update its existing test file to supply the new props or the suite will break.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3"] },
    { "id": 2, "tasks": ["4"] },
    { "id": 3, "tasks": ["5", "7", "8"] },
    { "id": 4, "tasks": ["6"] },
    { "id": 5, "tasks": ["9"] },
    { "id": 6, "tasks": ["10"] },
    { "id": 7, "tasks": ["11"] }
  ]
}
```
