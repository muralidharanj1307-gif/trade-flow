import type { TradeStatus } from '../../types/trade';
import styles from './TradeTableToolbar.module.css';

interface TradeTableToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TradeStatus | 'All';
  onStatusFilterChange: (v: TradeStatus | 'All') => void;
  totalCount: number;
  filteredCount: number;
}

const STATUS_OPTIONS: Array<TradeStatus | 'All'> = [
  'All', 'Received', 'Matched', 'Unmatched', 'Pending Settlement', 'Failed',
];

export function TradeTableToolbar({
  search, onSearchChange,
  statusFilter, onStatusFilterChange,
  totalCount, filteredCount,
}: TradeTableToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.controls}>
        <div className={styles.searchWrapper}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search trade ref, instrument, counterparty…"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            aria-label="Search trades"
          />
        </div>
        <select
          className={styles.statusSelect}
          value={statusFilter}
          onChange={e => onStatusFilterChange(e.target.value as TradeStatus | 'All')}
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt === 'All' ? 'All Statuses' : opt}</option>
          ))}
        </select>
      </div>
      <span className={styles.countBadge}>
        Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} trades
      </span>
    </div>
  );
}

export default TradeTableToolbar;
