import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TradeTableToolbar } from '../TradeTableToolbar';

const defaultProps = {
  search: '',
  onSearchChange: vi.fn(),
  statusFilter: 'All' as const,
  onStatusFilterChange: vi.fn(),
  totalCount: 230,
  filteredCount: 50,
};

describe('TradeTableToolbar', () => {
  it('renders search input with correct placeholder', () => {
    render(<TradeTableToolbar {...defaultProps} />);
    const input = screen.getByPlaceholderText('Search trade ref, instrument, counterparty…');
    expect(input).toBeDefined();
  });

  it('status select has all 6 options', () => {
    render(<TradeTableToolbar {...defaultProps} />);
    const select = screen.getByRole('combobox', { name: /filter by status/i });
    const options = Array.from((select as HTMLSelectElement).options).map(o => o.text);
    expect(options).toEqual([
      'All Statuses',
      'Received',
      'Matched',
      'Unmatched',
      'Pending Settlement',
      'Failed',
    ]);
  });

  it('count badge shows correct filtered and total counts', () => {
    render(<TradeTableToolbar {...defaultProps} filteredCount={50} totalCount={230} />);
    expect(screen.getByText('Showing 50 of 230 trades')).toBeDefined();
  });

  it('calls onSearchChange when typing in search input', () => {
    const onSearchChange = vi.fn();
    render(<TradeTableToolbar {...defaultProps} onSearchChange={onSearchChange} />);
    const input = screen.getByRole('textbox', { name: /search trades/i });
    fireEvent.change(input, { target: { value: 'ABC' } });
    expect(onSearchChange).toHaveBeenCalledWith('ABC');
  });
});
