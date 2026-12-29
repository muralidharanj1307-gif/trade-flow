import { render, screen } from '@testing-library/react';
import { KpiGrid } from '../KpiGrid';

describe('KpiGrid', () => {
  const defaultProps = {
    total: 180,
    matched: 72,
    unmatched: 36,
    pendingSettlement: 36,
    failed: 18,
  };

  it('renders all five KPI card labels', () => {
    render(<KpiGrid {...defaultProps} />);
    expect(screen.getByText('Total Trades')).toBeInTheDocument();
    expect(screen.getByText('Matched')).toBeInTheDocument();
    expect(screen.getByText('Unmatched')).toBeInTheDocument();
    expect(screen.getByText('Pending Settlement')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('renders the total trades value', () => {
    render(<KpiGrid {...defaultProps} />);
    expect(screen.getByText('180')).toBeInTheDocument();
  });
});
