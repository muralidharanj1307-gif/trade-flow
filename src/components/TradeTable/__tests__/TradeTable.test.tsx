import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TradeTable } from '../TradeTable';
import type { Trade } from '../../../types/trade';

const SAMPLE_TRADE: Trade = {
  id: 'abc-123',
  tradeRef: 'TF-00042',
  status: 'Matched',
  counterparty: 'Goldman Sachs',
  instrument: 'AAPL',
  assetClass: 'Equity',
  notionalValue: 1500000,
  currency: 'USD',
  tradeDate: '2024-01-15',
  settlementDate: '2024-01-17',
  createdAt: '2024-01-15T10:00:00Z',
};

const DEFAULT_PROPS = {
  rows: [],
  loading: false,
  error: null,
  sortKey: 'tradeRef' as const,
  sortDir: 'asc' as const,
  onSort: vi.fn(),
};

describe('TradeTable', () => {
  it('renders all 9 column headers', () => {
    render(<TradeTable {...DEFAULT_PROPS} />);

    expect(screen.getByText('Trade Ref')).toBeInTheDocument();
    expect(screen.getByText('Instrument')).toBeInTheDocument();
    expect(screen.getByText('Asset Class')).toBeInTheDocument();
    expect(screen.getByText('Counterparty')).toBeInTheDocument();
    expect(screen.getByText('Notional Value')).toBeInTheDocument();
    expect(screen.getByText('Currency')).toBeInTheDocument();
    expect(screen.getByText('Trade Date')).toBeInTheDocument();
    expect(screen.getByText('Settlement Date')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders a data row with correct values from a sample trade', () => {
    render(<TradeTable {...DEFAULT_PROPS} rows={[SAMPLE_TRADE]} />);

    expect(screen.getByText('TF-00042')).toBeInTheDocument();
    expect(screen.getByText('AAPL')).toBeInTheDocument();
    expect(screen.getByText('Equity')).toBeInTheDocument();
    expect(screen.getByText('Goldman Sachs')).toBeInTheDocument();
    expect(screen.getByText(SAMPLE_TRADE.notionalValue.toLocaleString())).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(screen.getByText('2024-01-15')).toBeInTheDocument();
    expect(screen.getByText('2024-01-17')).toBeInTheDocument();
    expect(screen.getByText('Matched')).toBeInTheDocument();
  });

  it('shows 10 skeleton rows when loading=true', () => {
    render(<TradeTable {...DEFAULT_PROPS} loading={true} />);

    const skeletonRows = screen.getAllByTestId('skeleton-row');
    expect(skeletonRows).toHaveLength(10);
  });

  it('shows error message when error="Connection failed" and loading=false', () => {
    render(<TradeTable {...DEFAULT_PROPS} error="Connection failed" />);

    expect(screen.getByText(/Connection failed/)).toBeInTheDocument();
  });

  it('shows "No trades found" when rows=[] and loading=false and error=null', () => {
    render(<TradeTable {...DEFAULT_PROPS} />);

    expect(screen.getByText('No trades found')).toBeInTheDocument();
  });

  it('calls onSort with the correct key when a sortable header is clicked', () => {
    const onSort = vi.fn();
    render(<TradeTable {...DEFAULT_PROPS} onSort={onSort} />);

    fireEvent.click(screen.getByText('Instrument'));
    expect(onSort).toHaveBeenCalledWith('instrument');
  });

  it('does not call onSort when Currency (non-sortable) header is clicked', () => {
    const onSort = vi.fn();
    render(<TradeTable {...DEFAULT_PROPS} onSort={onSort} />);

    fireEvent.click(screen.getByText('Currency'));
    expect(onSort).not.toHaveBeenCalled();
  });
});
