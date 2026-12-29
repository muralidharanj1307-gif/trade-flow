import { render, screen } from '@testing-library/react';
import { KpiCard } from '../KpiCard';

describe('KpiCard', () => {
  it('renders the label correctly', () => {
    render(<KpiCard label="Total Trades" value={180} icon="total" accent="blue" />);
    expect(screen.getByText('Total Trades')).toBeInTheDocument();
  });

  it('renders the value as a formatted number', () => {
    const value = 1234567;
    render(<KpiCard label="Matched" value={value} icon="matched" accent="green" />);
    expect(screen.getByText(value.toLocaleString())).toBeInTheDocument();
  });

  it('shows loading skeleton and does not render value when loading=true', () => {
    render(<KpiCard label="Failed" value={18} icon="failed" accent="red" loading={true} />);
    expect(screen.queryByText('18')).not.toBeInTheDocument();
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
  });
});
