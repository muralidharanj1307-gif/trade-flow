import { render, screen } from '@testing-library/react';
import { vi, type MockedFunction } from 'vitest';
import { DashboardPage } from '../DashboardPage';
import { useDashboardData } from '../../../hooks/useDashboardData';
import type { DailyVolume } from '../../../types/trade';

vi.mock('../../../hooks/useDashboardData');

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const mockedUseDashboardData = useDashboardData as MockedFunction<typeof useDashboardData>;

const emptyKpis = {
  total: 0,
  matched: 0,
  unmatched: 0,
  pendingSettlement: 0,
  failed: 0,
};

describe('DashboardPage', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders all 5 KPI card labels when loading', () => {
    mockedUseDashboardData.mockReturnValue({
      trades: [],
      kpis: emptyKpis,
      dailyVolume: [],
      loading: true,
      error: null,
    });

    render(<DashboardPage />);

    // In loading mode KpiCard shows skeletons instead of label text,
    // but the labels are still passed as props. Verify via the heading
    // and that skeleton elements are rendered (5 cards × 2 skeleton divs each).
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    // KpiGrid renders 5 KpiCard components; in skeleton mode each card
    // still renders the icon emoji, confirming all 5 cards are mounted.
    expect(screen.getByText('📊')).toBeInTheDocument(); // Total Trades
    expect(screen.getByText('✅')).toBeInTheDocument(); // Matched
    expect(screen.getByText('⚠️')).toBeInTheDocument(); // Unmatched
    expect(screen.getByText('🕐')).toBeInTheDocument(); // Pending Settlement
    expect(screen.getByText('❌')).toBeInTheDocument(); // Failed
  });

  it('renders Dashboard heading and chart heading with populated data', () => {
    const dailyVolume: DailyVolume[] = [
      { date: '2024-12-01', tradeCount: 10, totalVolume: 1_000_000 },
      { date: '2024-12-02', tradeCount: 15, totalVolume: 1_500_000 },
    ];

    mockedUseDashboardData.mockReturnValue({
      trades: [],
      kpis: { total: 180, matched: 72, unmatched: 36, pendingSettlement: 36, failed: 18 },
      dailyVolume,
      loading: false,
      error: null,
    });

    render(<DashboardPage />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Daily Trade Volume')).toBeInTheDocument();
  });

  it('shows the error banner when error is set', () => {
    mockedUseDashboardData.mockReturnValue({
      trades: [],
      kpis: emptyKpis,
      dailyVolume: [],
      loading: false,
      error: 'Connection failed',
    });

    render(<DashboardPage />);

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent('Connection failed');
  });
});
