# Tasks

## 1. Scaffold project and install dependencies
- [x] Initialise Vite + React-TS project, install runtime and dev dependencies, configure npm scripts, create db.json, configure vite.config.ts with proxy and Vitest settings, create src/setupTests.ts

## 2. Define TypeScript types
- [x] Create `src/types/trade.ts` with Trade, TradeStatus, KpiCounts, and DailyVolume interfaces

## 3. Write the seed script
### 3.1 Implement `scripts/seed.ts`
- [x] Generate 180 trades across 5 statuses and 14 calendar days, write to db.json

### 3.2 Write unit tests for the seed script output
- [x] Assert ≤200 trades, all 5 statuses present, ≥7 distinct dates

## 4. Implement the API layer
- [x] Create `src/api/tradesApi.ts` with `fetchTrades()` calling GET /trades

## 5. Implement utility functions
### 5.1 Implement `computeKpis` and `aggregateDailyVolume` in `src/utils/tradeUtils.ts`
- [x] Implement both functions per the design

### 5.2 Write property test for `computeKpis` — total equals array length
- [x] Property 1: computeKpis(trades).total === trades.length

### 5.3 Write property test for `computeKpis` — status counts sum ≤ total
- [x] Property 2: matched + unmatched + pendingSettlement + failed ≤ total

### 5.4 Write property test for `aggregateDailyVolume` — trade count preserved
- [x] Property 3: sum of tradeCount across DailyVolume entries === trades.length

### 5.5 Write unit tests for utility functions
- [x] Cover empty array, single-status, multi-status, sorting for aggregation

## 6. Implement `useDashboardData` hook
### 6.1 Create `src/hooks/useDashboardData.ts` returning `{ trades, kpis, dailyVolume, loading, error }`
- [x] Fetch on mount, compute KPIs and daily volume, handle loading and error states

### 6.2 Write unit tests for `useDashboardData`
- [x] Mock fetch; test loading state, success path, network error path

## 7. Checkpoint — Ensure all tests pass
- [x] Run vitest and confirm all tests green before proceeding to UI

## 8. Create global CSS design tokens
- [x] Create src/index.css with CSS custom properties for all colour tokens from the design

## 9. Implement `AppHeader` component
### 9.1 Create `src/components/AppHeader/AppHeader.tsx` and `AppHeader.module.css`
- [x] Render app name, subtitle, and last-refreshed timestamp

### 9.2 Write unit tests for `AppHeader`
- [x] Assert app name and subtitle render

## 10. Implement `KpiCard` component
### 10.1 Create `src/components/KpiCard/KpiCard.tsx` and `KpiCard.module.css`
- [x] Render label, value, icon, accent colour; support loading state

### 10.2 Write unit tests for `KpiCard`
- [x] Assert label and value render correctly

## 11. Implement `KpiGrid` component
### 11.1 Create `src/components/KpiGrid/KpiGrid.tsx` and `KpiGrid.module.css`
- [x] Render 5 KpiCards in responsive grid

### 11.2 Write unit tests for `KpiGrid`
- [x] Assert all 5 cards render with correct values

## 12. Implement `VolumeChart` component
### 12.1 Create `src/components/VolumeChart/VolumeChart.tsx` and `VolumeChart.module.css`
- [x] Render Recharts BarChart with daily tradeCount bars and totalVolume line

### 12.2 Write unit tests for `VolumeChart`
- [x] Assert chart container renders; assert empty state message when no data

## 13. Implement `DashboardPage`
### 13.1 Create `src/pages/Dashboard/DashboardPage.tsx` and `DashboardPage.module.css`
- [x] Compose KpiGrid and VolumeChart; render loading/error states

### 13.2 Write integration tests for `DashboardPage`
- [x] Mock useDashboardData; assert all 5 KPI cards and chart container render

## 14. Wire up `App.tsx` and `main.tsx`
- [x] Render AppHeader + DashboardPage in App; ensure main.tsx mounts App

## 15. Final checkpoint — Ensure all tests pass
- [x] Run vitest; confirm all tests green; verify dev server starts
