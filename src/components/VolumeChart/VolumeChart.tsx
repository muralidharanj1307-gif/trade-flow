import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
} from 'recharts';
import type { DailyVolume } from '../../types/trade';
import styles from './VolumeChart.module.css';

interface VolumeChartProps {
  data: DailyVolume[];
  loading?: boolean;
}

export function VolumeChart({ data, loading }: VolumeChartProps) {
  const renderContent = () => {
    if (loading) {
      return <div className={styles.skeleton} aria-label="Loading chart" />;
    }

    if (data.length === 0) {  
      return <p className={styles.empty}>No trade data available</p>;
    }

    return (
      <div data-testid="volume-chart">
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={data} margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={(v: number) => `$${(v / 1_000_000).toFixed(1)}M`}
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
              }}
            />
            <Legend />
            <Bar
              dataKey="tradeCount"
              yAxisId="left"
              fill="var(--accent-blue)"
              name="Trade Count"
              radius={[4, 4, 0, 0]}
            />
            <Line
              dataKey="totalVolume"
              yAxisId="right"
              stroke="var(--accent-green)"
              strokeWidth={2}
              dot={false}
              name="Total Volume (USD)"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.heading}>Daily Trade Volume</h2>
      {renderContent()}
    </section>
  );
}
