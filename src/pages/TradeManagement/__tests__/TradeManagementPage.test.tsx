import { render, screen } from '@testing-library/react';
import { vi, type MockedFunction } from 'vitest';
import { TradeManagementPage } from '../TradeManagementPage';
import { useTradeTable } from '../../../hooks/useTradeTable';
import type { UseTradeTableResult } from '../../../hooks/useTradeTable';

vi.mock('../../../hooks/useTradeTable');

const mockedUseTradeTable = useTradeTable as MockedFunction<typeof useTradeTable>;

const defaultHookValue: UseTradeTableResult = {
  rows: [],
  allTrades: [],
  loading: false,
  error: null,
  search: '',
  setSearch: vi.fn(),
  statusFilter: 'All',
  setStatusFilter: vi.fn(),
  sortKey: 'tradeDate',
  sortDir: 'desc',
  toggleSort: vi.fn(),
  page: 1,
  totalPages: 1,
  totalFilteredCount: 0,
  setPage: vi.fn(),
};

describe('TradeManagementPage', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the "Trade Management" heading', () => {
    mockedUseTradeTable.mockReturnValue(defaultHookValue);
    render(<TradeManagementPage />);
    expect(screen.getByText('Trade Management')).toBeInTheDocument();
  });

  it('renders the toolbar with a search input', () => {
    mockedUseTradeTable.mockReturnValue(defaultHookValue);
    render(<TradeManagementPage />);
    expect(screen.getByRole('textbox', { name: /search trades/i })).toBeInTheDocument();
  });

  it('renders the table with column headers including "Trade Ref"', () => {
    mockedUseTradeTable.mockReturnValue(defaultHookValue);
    render(<TradeManagementPage />);
    expect(screen.getByText('Trade Ref')).toBeInTheDocument();
  });

  it('renders the pagination showing "Page 1 of 1"', () => {
    mockedUseTradeTable.mockReturnValue(defaultHookValue);
    render(<TradeManagementPage />);
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  });

  it('shows the error text when the hook returns an error', () => {
    mockedUseTradeTable.mockReturnValue({
      ...defaultHookValue,
      error: 'Server error',
    });
    render(<TradeManagementPage />);
    expect(screen.getByText(/Server error/i)).toBeInTheDocument();
  });
});
