import { render, screen } from '@testing-library/react';
import { VolumeChart } from '../VolumeChart';
import type { DailyVolume } from '../../../types/trade';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const sampleData: DailyVolume[] = [
  { date: '2024-01-01', tradeCount: 12, totalVolume: 1_500_000 },
  { date: '2024-01-02', tradeCount: 8,  totalVolume: 950_000 },
  { date: '2024-01-03', tradeCount: 15, totalVolume: 2_200_000 },
];

describe('VolumeChart', () => {
  it('renders the chart container when given non-empty data', () => {
    render(<VolumeChart data={sampleData} />);
    expect(screen.getByTestId('volume-chart')).toBeInTheDocument();
  });

  it('renders the section heading', () => {
    render(<VolumeChart data={sampleData} />);
    expect(screen.getByText('Daily Trade Volume')).toBeInTheDocument();
  });

  it('shows "No trade data available" when data is empty', () => {
    render(<VolumeChart data={[]} />);
    expect(screen.getByText('No trade data available')).toBeInTheDocument();
  });

  it('does not render the chart container when data is empty', () => {
    render(<VolumeChart data={[]} />);
    expect(screen.queryByTestId('volume-chart')).not.toBeInTheDocument();
  });

  it('shows a loading skeleton when loading=true', () => {
    render(<VolumeChart data={sampleData} loading={true} />);
    expect(screen.getByLabelText('Loading chart')).toBeInTheDocument();
    expect(screen.queryByTestId('volume-chart')).not.toBeInTheDocument();
  });
});
