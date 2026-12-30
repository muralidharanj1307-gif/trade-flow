# Design Document

## Overview

The Trade Management screen adds a full-page trade table to TradeFlow. It reuses the existing JSON Server backend, `Trade` type, and `fetchTrades` API function. Navigation between screens is handled by a top-level tab bar added to `AppHeader`. All client-side filtering, searching, sorting, and pagination run in the browser — no extra API endpoints are needed.

**Key decisions:**

| Decision | Choice | Rationale |
|---|---|---|
| Navigation | Tab bar in `AppHeader` | Minimal change to the shell; no routing library needed for two screens |
| Table implementation | Custom HTML `<table>` with CSS Modules | Full control over styling; no heavy table library for a demo |
| Filtering / sorting / search | Client-side, derived state | All data fits in memory (≤230 trades); no server-side query params needed |
| Pagination | Client-side slice | Consistent with filtering approach; simple to implement |
| Seed extension | Add 50 more trades to `scripts/seed.ts` | Keeps data in one place; seed is idempotent |

---

## Architecture

```mermaid
graph TD
    A[App.tsx] -->|activeScreen state| B[AppHeader — tab bar]
    A --> C{activeScreen}
    C -->|dashboard| D[DashboardPage]
    C -->|trades| E[TradeManagementPage]
    E --> F[useTradeTable hook]
    F -->|fetchTrades| G[JSON Server :3001]
    F --> H[filterTrades utility]
    E --> I[TradeTableToolbar]
    E --> J[TradeTable]
    J --> K[TradeTableRow x N]
    E --> L[TablePagination]
```

`App.tsx` holds a single `activeScreen` state (`'dashboard' | 'trades'`). `AppHeader` receives `activeScreen` and an `onNavigate` callback and renders two tab buttons. The active screen component is conditionally rendered.

---

## Components and Interfaces

### Updated `App.tsx`

Gains `activeScreen` state and passes `onNavigate` to `AppHeader`.

```tsx
type Screen = 'dashboard' | 'trades';

function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  return (
    <div>
      <AppHeader activeScreen={activeScreen} onNavigate={setActiveScreen} />
      {activeScreen === 'dashboard' && <DashboardPage />}
      {activeScreen === 'trades'    && <TradeManagementPage />}
    </div>
  );
}
```

### Updated `AppHeader`

Gains two new props and renders a tab bar.

```ts
interface AppHeaderProps {
  activeScreen: 'dashboard' | 'trades';
  onNavigate: (screen: 'dashboard' | 'trades') => void;
}
```

Tab labels: "Dashboard" and "Trade Management".

### `TradeManagementPage`

Owns no state directly — delegates to `useTradeTable`. Renders toolbar, table, and pagination.

```tsx
export function TradeManagementPage() {
  const {
    rows, loading, error,
    search, setSearch,
    statusFilter, setStatusFilter,
    sortKey, sortDir, toggleSort,
    page, totalPages, setPage,
  } = useTradeTable();

  return (
    <main>
      <h2>Trade Management</h2>
      <TradeTableToolbar ... />
      <TradeTable rows={rows} loading={loading} error={error} sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
      <TablePagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </main>
  );
}
```

### `TradeTableToolbar`

```ts
interface TradeTableToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TradeStatus | 'All';
  onStatusFilterChange: (v: TradeStatus | 'All') => void;
  totalCount: number;
  filteredCount: number;
}
```

Renders a search `<input>` and a `<select>` for status filter. Shows a count badge "Showing X of Y trades".

### `TradeTable`

```ts
interface TradeTableProps {
  rows: Trade[];
  loading: boolean;
  error: string | null;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  onSort: (key: SortKey) => void;
}

type SortKey = 'tradeRef' | 'instrument' | 'assetClass' | 'counterparty' |
               'notionalValue' | 'tradeDate' | 'settlementDate' | 'status';
```

Renders a standard `<table>` with `<thead>` and `<tbody>`. Each `<th>` calls `onSort` on click and shows a sort arrow (↑ / ↓ / ⇅) based on current `sortKey` and `sortDir`.

Columns (in order):

| # | Header | Trade field | Format |
|---|---|---|---|
| 1 | Trade Ref | `tradeRef` | plain string |
| 2 | Instrument | `instrument` | plain string |
| 3 | Asset Class | `assetClass` | plain string |
| 4 | Counterparty | `counterparty` | plain string |
| 5 | Notional Value | `notionalValue` | `toLocaleString()` (no decimals) |
| 6 | Currency | `currency` | plain string |
| 7 | Trade Date | `tradeDate` | YYYY-MM-DD |
| 8 | Settlement Date | `settlementDate` | YYYY-MM-DD |
| 9 | Status | `status` | `<StatusBadge>` |

Loading state: render 10 skeleton rows (grey bars in each cell).  
Error state: render a single full-width error row.  
Empty state: render a single full-width "No trades found" row.

### `StatusBadge`

Inline component used only by `TradeTable`:

```ts
interface StatusBadgeProps {
  status: TradeStatus;
}
```

Colour mapping:

| Status | CSS variable |
|---|---|
| Received | `--accent-blue` |
| Matched | `--accent-green` |
| Unmatched | `--accent-orange` |
| Pending Settlement | `--accent-yellow` |
| Failed | `--accent-red` |

Renders a `<span>` with a background of the accent colour at 15% opacity and a solid border.

### `TablePagination`

```ts
interface TablePaginationProps {
  page: number;        // 1-indexed
  totalPages: number;
  onPageChange: (p: number) => void;
}
```

Renders "Page X of Y", a Previous button (disabled on page 1), and a Next button (disabled on last page).

---

## Custom Hook: `useTradeTable`

Located at `src/hooks/useTradeTable.ts`.

```ts
interface UseTradeTableResult {
  rows: Trade[];            // current page slice after filter + sort
  allTrades: Trade[];       // raw fetch result
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (v: string) => void;
  statusFilter: TradeStatus | 'All';
  setStatusFilter: (v: TradeStatus | 'All') => void;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  toggleSort: (key: SortKey) => void;
  page: number;
  totalPages: number;
  totalFilteredCount: number;
  setPage: (p: number) => void;
}
```

**Pipeline (computed with `useMemo`):**

```
allTrades
  → filterByStatus(statusFilter)
  → filterBySearch(search)          // tradeRef | instrument | counterparty, case-insensitive
  → sortBy(sortKey, sortDir)
  → paginate(page, PAGE_SIZE=10)    → rows
```

Resetting to page 1 happens inside `setSearch`, `setStatusFilter`, and `toggleSort` setters.

---

## Data Models

Reuses `Trade` and `TradeStatus` from `src/types/trade.ts`. Adds:

```ts
// src/types/trade.ts (extend)
export type SortKey =
  | 'tradeRef' | 'instrument' | 'assetClass' | 'counterparty'
  | 'notionalValue' | 'tradeDate' | 'settlementDate' | 'status';
```

---

## Utility: `filterTrades`

New function in `src/utils/tradeUtils.ts`:

```ts
function filterTrades(
  trades: Trade[],
  statusFilter: TradeStatus | 'All',
  search: string
): Trade[]
```

- If `statusFilter !== 'All'`, keep only trades where `trade.status === statusFilter`.
- If `search` is non-empty, further filter to trades where at least one of `tradeRef`, `instrument`, `counterparty` includes the search string (case-insensitive via `.toLowerCase()`).

---

## Seed Extension

`scripts/seed.ts` is updated to generate **230 trades** (180 existing + 50 new). The new 50 trades:
- Use the same status distribution ratio as the existing 180
- Span the same 14-day window
- Are seeded with `tradeRef` values `TF-00181` through `TF-00230`
- Include a broader set of instruments to add variety: `["MSFT", "BTC/USD", "JP5Y", "AUD/CAD", "NVDA", "NIKKEI", "SILVER"]`

The seed script remains idempotent — re-running it replaces the entire `trades` array.

---

## Project Structure (additions)

```
src/
├── types/
│   └── trade.ts                  ← add SortKey export
├── utils/
│   └── tradeUtils.ts             ← add filterTrades()
├── hooks/
│   └── useTradeTable.ts          ← new
└── pages/
    └── TradeManagement/
        ├── TradeManagementPage.tsx
        └── TradeManagementPage.module.css
        └── __tests__/
            └── TradeManagementPage.test.tsx
src/components/
├── TradeTable/
│   ├── TradeTable.tsx
│   └── TradeTable.module.css
├── TradeTableToolbar/
│   ├── TradeTableToolbar.tsx
│   └── TradeTableToolbar.module.css
└── TablePagination/
    ├── TablePagination.tsx
    └── TablePagination.module.css
```

---

## Visual Design

```
┌──────────────────────────────────────────────────────────────────────┐
│  TradeFlow          Trade Matching & Monitoring     Last updated 09:14│
│  [ Dashboard ]  [ Trade Management ]                                  │
├──────────────────────────────────────────────────────────────────────┤
│  Trade Management                                                     │
│                                                                       │
│  🔍 [Search trade ref, instrument, counterparty...]  [Status ▾]      │
│                              Showing 50 of 230 trades                 │
│                                                                       │
│  ┌──────────┬────────────┬────────────┬──────────────┬──────────────┐│
│  │Trade Ref↑│ Instrument │ Asset Class│ Counterparty │Notional Value││
│  ├──────────┼────────────┼────────────┼──────────────┼──────────────┤│
│  │TF-00001  │ AAPL       │ Equity     │ Goldman Sachs│ 2,450,000    ││
│  │TF-00002  │ EUR/USD    │ FX         │ JP Morgan    │   780,000    ││
│  │  ...     │  ...       │  ...       │  ...         │  ...         ││
│  └──────────┴────────────┴────────────┴──────────────┴──────────────┘│
│           ← Previous   Page 1 of 23   Next →                         │
└──────────────────────────────────────────────────────────────────────┘
```

**Tab bar styles** (added to `AppHeader.module.css`):
- Tab container: `border-bottom: 1px solid var(--color-border)`, flex row
- Active tab: `border-bottom: 2px solid var(--accent-blue)`, `color: var(--color-text-primary)`
- Inactive tab: `color: var(--color-text-secondary)`, hover brightens to primary

**Table styles** (`TradeTable.module.css`):
- `<table>`: `width: 100%`, `border-collapse: collapse`, background `var(--color-surface)`
- `<th>`: `color: var(--color-text-secondary)`, `font-size: 0.75rem`, uppercase, `border-bottom: 1px solid var(--color-border)`, cursor pointer, sticky top
- `<td>`: `color: var(--color-text-primary)`, `font-size: 0.875rem`, `border-bottom: 1px solid var(--color-border)`, padding `0.75rem 1rem`
- Hover row: background `rgba(255,255,255,0.03)`

---

## Correctness Properties

### Property 1: Filter Preserves Subset

For any `Trade[]` array and any `statusFilter` and `search` combination, the count of rows returned by `filterTrades` must be ≤ the input array length.

**Validates: Requirements 6.2, 7.2**

### Property 2: Pagination Slice Bounds

For any filtered + sorted `Trade[]` of length N, page P (1-indexed), and page size S, the slice `rows` returned must have length equal to `Math.min(S, N - (P-1)*S)` and must never be empty when N > 0 and P ≤ ceil(N/S).

**Validates: Requirements 4.1, 4.3**

### Property 3: Sort Stability by Key

For any `Trade[]` sorted by a given `SortKey` ascending, applying the same sort descending must yield the reverse array (modulo ties). That is, `sortAsc.reverse()` must deep-equal `sortDesc` for arrays with no duplicate values on the sort key.

**Validates: Requirements 5.2, 5.3**

---

## Error Handling

Reuses the same error patterns from the Dashboard:

| Scenario | Behaviour |
|---|---|
| JSON Server not running | error = "Unable to connect to the trade data service. Please ensure JSON Server is running." |
| HTTP 4xx/5xx | error = "Failed to load trade data (HTTP NNN)." |
| Empty result after filter | No error; table shows "No trades found" |

---

## Testing Strategy

| Layer | Approach |
|---|---|
| `filterTrades` | Unit tests: status filter, search filter, combined, empty input |
| `useTradeTable` | Unit tests with mocked `fetch`: verify pipeline — loading, success, filter, search, sort, pagination |
| `TradeTable` | RTL: renders correct column headers; loading skeletons; error row; empty row |
| `TradeTableToolbar` | RTL: search input updates; status select updates |
| `TablePagination` | RTL: buttons disabled on first/last page; label shows correct page |
| `TradeManagementPage` | Integration: mock `useTradeTable`; asserts toolbar, table, and pagination render |
