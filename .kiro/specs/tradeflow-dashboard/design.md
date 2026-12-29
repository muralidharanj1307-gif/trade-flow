# Design Document

## Overview

The TradeFlow Dashboard is a single-screen React + TypeScript application backed by JSON Server. On load it fetches up to 200 trades from a local REST API, derives five KPI counts, aggregates daily volume, and renders both a KPI grid and a bar chart. The design prioritises a clean separation between data-fetching, computation, and presentation so that individual components can be extended or reused in future screens.

**Key decisions:**

| Decision | Choice | Rationale |
|---|---|---|
| Charting library | **Recharts** | First-class TypeScript types, declarative JSX API, no canvas imperative code |
| HTTP client | **fetch** (native) | Zero additional dependencies for simple GET requests |
| State management | **React hooks** (`useState` / `useEffect`) | Dashboard is a single page; no global store needed at this stage |
| Styling | **CSS Modules** + design tokens | Scoped styles, no runtime cost, enterprise-look through token file |
| Backend | **JSON Server 1.x** | Drop-in REST API over `db.json`, zero server code |
| Sample data | **seed script** (`scripts/seed.ts`) | Keeps `db.json` reproducible and version-controlled |

---

## Architecture

```mermaid
graph TD
    A[Browser] -->|HTTP GET /trades| B[JSON Server :3001]
    B -->|JSON array| A
    A --> C[App.tsx]
    C --> D[AppHeader]
    C --> E[DashboardPage]
    E --> F[useDashboardData hook]
    F -->|fetch| B
    E --> G[KpiGrid]
    G --> H[KpiCard x5]
    E --> I[VolumeChart]
```

The browser is the only client. JSON Server runs as a local process on port 3001. The React app runs on port 5173 (Vite default). All communication is same-machine HTTP.

---

## Components and Interfaces

See the full component breakdown in the section below.

## Component Hierarchy

```
App
├── AppHeader
└── DashboardPage
    ├── KpiGrid
    │   ├── KpiCard  (Total Trades)
    │   ├── KpiCard  (Matched)
    │   ├── KpiCard  (Unmatched)
    │   ├── KpiCard  (Pending Settlement)
    │   └── KpiCard  (Failed)
    └── VolumeChart
```

### AppHeader

Displays the application name ("TradeFlow"), subtitle ("Trade Matching & Monitoring"), and a last-refreshed timestamp badge. No props; purely presentational.

### DashboardPage

Owns the data-fetching lifecycle via `useDashboardData`. Passes derived data down to `KpiGrid` and `VolumeChart`. Renders loading and error states.

**Props:** none  
**State (from hook):** `{ trades, loading, error }`

### KpiGrid

Lays out five `KpiCard` components in a responsive CSS grid (5 columns on ≥1280 px, 3 columns on ≥768 px, 2 columns on mobile).

**Props:**
```ts
interface KpiGridProps {
  total: number;
  matched: number;
  unmatched: number;
  pendingSettlement: number;
  failed: number;
}
```

### KpiCard

A single metric tile. Accepts a label, value, icon name, and accent colour token.

**Props:**
```ts
interface KpiCardProps {
  label: string;
  value: number;
  icon: 'total' | 'matched' | 'unmatched' | 'pending' | 'failed';
  accent: 'blue' | 'green' | 'orange' | 'yellow' | 'red';
  loading?: boolean;
}
```

### VolumeChart

Renders a Recharts `BarChart` with one bar series for daily trade count (number of trades per day) and a secondary `Line` for cumulative volume (`notionalValue` sum).

**Props:**
```ts
interface VolumeChartProps {
  data: DailyVolume[];
  loading?: boolean;
}

interface DailyVolume {
  date: string;        // 'YYYY-MM-DD'
  tradeCount: number;
  totalVolume: number; // sum of notionalValue
}
```

---

## Custom Hook: `useDashboardData`

Located at `src/hooks/useDashboardData.ts`.

```ts
interface DashboardData {
  trades: Trade[];
  kpis: KpiCounts;
  dailyVolume: DailyVolume[];
  loading: boolean;
  error: string | null;
}

function useDashboardData(): DashboardData
```

**Behaviour:**
1. On mount, calls `GET http://localhost:3001/trades`.
2. On success, calls `computeKpis(trades)` and `aggregateDailyVolume(trades)`.
3. On network or HTTP error, sets `error` and leaves `trades` as an empty array.
4. Sets `loading = true` before the fetch; `loading = false` after success or failure.

---

## Data Models

### Trade (canonical shape stored in `db.json`)

```ts
interface Trade {
  id: string;               // UUID v4
  tradeRef: string;         // human-readable, e.g. "TF-00042"
  status: TradeStatus;
  counterparty: string;     // e.g. "Goldman Sachs"
  instrument: string;       // e.g. "AAPL", "EUR/USD"
  assetClass: 'Equity' | 'FX' | 'Fixed Income' | 'Derivative';
  notionalValue: number;    // numeric, USD equivalent
  currency: string;         // ISO 4217
  tradeDate: string;        // 'YYYY-MM-DD'
  settlementDate: string;   // 'YYYY-MM-DD'
  createdAt: string;        // ISO 8601 datetime
}

type TradeStatus =
  | 'Received'
  | 'Matched'
  | 'Unmatched'
  | 'Pending Settlement'
  | 'Failed';
```

### KpiCounts (derived, never stored)

```ts
interface KpiCounts {
  total: number;
  matched: number;
  unmatched: number;
  pendingSettlement: number;
  failed: number;
}
```

### DailyVolume (derived, never stored)

```ts
interface DailyVolume {
  date: string;        // 'YYYY-MM-DD'
  tradeCount: number;
  totalVolume: number;
}
```

---

## Computation Logic

### `computeKpis(trades: Trade[]): KpiCounts`

```
total             = trades.length
matched           = trades.filter(t => t.status === 'Matched').length
unmatched         = trades.filter(t => t.status === 'Unmatched').length
pendingSettlement = trades.filter(t => t.status === 'Pending Settlement').length
failed            = trades.filter(t => t.status === 'Failed').length
```

### `aggregateDailyVolume(trades: Trade[]): DailyVolume[]`

Group trades by `tradeDate`. For each unique date, count trades and sum `notionalValue`. Sort result ascending by date.

---

## Sample Data Seed

**File:** `scripts/seed.ts`  
**Run via:** `npx ts-node scripts/seed.ts` (or `npm run seed`)

The script generates exactly **180 trades** (safely under the 200-trade cap) distributed as follows:

| Status | Count | % |
|---|---|---|
| Matched | 72 | 40 % |
| Unmatched | 36 | 20 % |
| Pending Settlement | 36 | 20 % |
| Received | 18 | 10 % |
| Failed | 18 | 10 % |

Trade dates spread over **14 calendar days** ending on today's date, ensuring a visually meaningful volume chart. `notionalValue` is randomly drawn from the range 100,000–10,000,000. Four counterparties and three asset classes are rotated to give realistic variety.

The script writes directly to `db.json` and is idempotent: re-running it replaces the trades array entirely.

---

## Project Structure

```
trade-flow/
├── db.json                         # JSON Server database
├── package.json
├── tsconfig.json
├── vite.config.ts
├── scripts/
│   └── seed.ts                     # Sample data generator
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types/
    │   └── trade.ts                # Trade, TradeStatus, KpiCounts, DailyVolume
    ├── api/
    │   └── tradesApi.ts            # fetchTrades()
    ├── hooks/
    │   └── useDashboardData.ts
    ├── utils/
    │   └── tradeUtils.ts           # computeKpis(), aggregateDailyVolume()
    ├── components/
    │   ├── AppHeader/
    │   │   ├── AppHeader.tsx
    │   │   └── AppHeader.module.css
    │   ├── KpiCard/
    │   │   ├── KpiCard.tsx
    │   │   └── KpiCard.module.css
    │   ├── KpiGrid/
    │   │   ├── KpiGrid.tsx
    │   │   └── KpiGrid.module.css
    │   └── VolumeChart/
    │       ├── VolumeChart.tsx
    │       └── VolumeChart.module.css
    └── pages/
        └── Dashboard/
            ├── DashboardPage.tsx
            └── DashboardPage.module.css
```

---

## Visual Design

```
┌─────────────────────────────────────────────────────────────────┐
│  TradeFlow           Trade Matching & Monitoring System         │
│                                            Last updated: 14:32  │
├─────────────────────────────────────────────────────────────────┤
│  Dashboard                                                       │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────┐ │
│  │  Total   │ │ Matched  │ │Unmatched │ │ Pending  │ │ Failed│ │
│  │  Trades  │ │          │ │          │ │Settlement│ │       │ │
│  │   180    │ │    72    │ │    36    │ │    36    │ │  18   │ │
│  │  📊 blue │ │ ✅ green │ │ ⚠️ orange│ │ 🕐 yellow│ │❌ red │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └───────┘ │
│                                                                  │
│  Daily Trade Volume                                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  ▐█▌                                                    │    │
│  │  ▐█▌    ▐█▌                                             │    │
│  │  ▐█▌  ▐███▌  ▐█▌  ▐██▌  ▐████▌  ▐██▌  ▐███▌           │    │
│  │──────────────────────────────────────────────────────── │    │
│  │  Dec 15  16   17   18   19    20   21   22  ...         │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

**Colour tokens:**

| Token | Hex | Usage |
|---|---|---|
| `--color-bg` | `#0f172a` | App background (dark navy) |
| `--color-surface` | `#1e293b` | Card / chart background |
| `--color-border` | `#334155` | Card borders |
| `--color-text-primary` | `#f1f5f9` | Headings, values |
| `--color-text-secondary` | `#94a3b8` | Labels, subtitles |
| `--accent-blue` | `#3b82f6` | Total Trades card |
| `--accent-green` | `#22c55e` | Matched card |
| `--accent-orange` | `#f97316` | Unmatched card |
| `--accent-yellow` | `#eab308` | Pending Settlement card |
| `--accent-red` | `#ef4444` | Failed card |

---

## Correctness Properties

The Dashboard's computation logic is deterministic and fully covered by example-based unit tests (see Testing Strategy). No property-based tests are warranted because the operations are simple array filters and group-by aggregations with no combinatorial input space that example tests cannot cover.

### Property 1: KPI Total Equals Array Length

For any array of `Trade` objects, `computeKpis(trades).total` must equal `trades.length`.

**Validates: Requirements 1.1, 2.2**

### Property 2: Status Counts Are Non-Negative and Sum ≤ Total

For any array of `Trade` objects, the sum of matched + unmatched + pendingSettlement + failed must be less than or equal to total (accounting for the Received status not represented in those four counts).

**Validates: Requirements 1.2, 1.3, 1.4, 1.5, 2.2**

### Property 3: Daily Volume Aggregation Preserves Trade Count

For any array of `Trade` objects, the sum of `tradeCount` across all `DailyVolume` entries returned by `aggregateDailyVolume(trades)` must equal `trades.length`.

**Validates: Requirements 3.1, 3.2**

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| JSON Server not running | `useDashboardData` catches the `TypeError: Failed to fetch`, sets `error = "Unable to connect to the trade data service. Please ensure JSON Server is running."` |
| HTTP 4xx / 5xx | Sets `error = "Failed to load trade data (HTTP <status>)."` |
| Empty trades array | No error; KPIs all show 0, chart renders empty state message "No trade data available" |
| Partial JSON / parse error | Caught in `.json()` rejection; error message shown |

---

## Testing Strategy

| Layer | Approach |
|---|---|
| `computeKpis` | Unit tests with Jest; cover all five statuses, empty input, single-status dataset |
| `aggregateDailyVolume` | Unit tests; verify grouping, sorting, correct sum |
| `KpiCard` | React Testing Library: renders correct label and value |
| `useDashboardData` | Mock `fetch`; verify loading state, success path, error path |
| `DashboardPage` | Integration test: mock hook, assert all five KPI Cards and chart container render |
| Seed script | Node unit test: assert output array has ≤200 items, all five statuses present, ≥7 dates |

No property-based tests are warranted here; the computation logic is simple filtering and grouping that is fully covered by example-based unit tests.
