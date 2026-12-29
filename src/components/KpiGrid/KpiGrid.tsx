import { KpiCard } from '../KpiCard/KpiCard';
import styles from './KpiGrid.module.css';

interface KpiGridProps {
  total: number;
  matched: number;
  unmatched: number;
  pendingSettlement: number;
  failed: number;
  loading?: boolean;
}

export function KpiGrid({
  total,
  matched,
  unmatched,
  pendingSettlement,
  failed,
  loading,
}: KpiGridProps) {
  return (
    <div className={styles.grid}>
      <KpiCard label="Total Trades" value={total} icon="total" accent="blue" loading={loading} />
      <KpiCard label="Matched" value={matched} icon="matched" accent="green" loading={loading} />
      <KpiCard label="Unmatched" value={unmatched} icon="unmatched" accent="orange" loading={loading} />
      <KpiCard label="Pending Settlement" value={pendingSettlement} icon="pending" accent="yellow" loading={loading} />
      <KpiCard label="Failed" value={failed} icon="failed" accent="red" loading={loading} />
    </div>
  );
}

export default KpiGrid;
