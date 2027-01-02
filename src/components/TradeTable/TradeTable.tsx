import React from 'react';
import type { Trade, SortKey } from '../../types/trade';
import { StatusBadge } from './StatusBadge';
import styles from './TradeTable.module.css';

interface TradeTableProps {
  rows: Trade[];
  loading: boolean;
  error: string | null;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  onSort: (key: SortKey) => void;
}

type Col =
  | { sortable: true;  key: SortKey; header: string; render: (t: Trade) => React.ReactNode }
  | { sortable: false; header: string; render: (t: Trade) => React.ReactNode };

const COLUMNS: Col[] = [
  { sortable: true,  key: 'tradeRef',       header: 'Trade Ref',       render: t => t.tradeRef },
  { sortable: true,  key: 'instrument',     header: 'Instrument',      render: t => t.instrument },
  { sortable: true,  key: 'assetClass',     header: 'Asset Class',     render: t => t.assetClass },
  { sortable: true,  key: 'counterparty',   header: 'Counterparty',    render: t => t.counterparty },
  { sortable: true,  key: 'notionalValue',  header: 'Notional Value',  render: t => t.notionalValue.toLocaleString() },
  { sortable: false, header: 'Currency',    render: t => t.currency },
  { sortable: true,  key: 'tradeDate',      header: 'Trade Date',      render: t => t.tradeDate },
  { sortable: true,  key: 'settlementDate', header: 'Settlement Date', render: t => t.settlementDate },
  { sortable: true,  key: 'status',         header: 'Status',          render: t => <StatusBadge status={t.status} /> },
];

function SortIcon({ col, sortKey, sortDir }: { col: Col; sortKey: SortKey; sortDir: 'asc' | 'desc' }) {
  if (!col.sortable) return null;
  if (col.key !== sortKey) return <span className={styles.sortIcon}>⇅</span>;
  return <span className={styles.sortIcon}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
}

export function TradeTable({ rows, loading, error, sortKey, sortDir, onSort }: TradeTableProps) {
  const colCount = COLUMNS.length;

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {COLUMNS.map((col, i) => (
              <th
                key={i}
                className={`${styles.th} ${col.sortable ? styles.sortable : ''}`}
                onClick={() => col.sortable && onSort(col.key)}
              >
                {col.header}
                <SortIcon col={col} sortKey={sortKey} sortDir={sortDir} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && Array.from({ length: 10 }).map((_, i) => (
            <tr key={i} data-testid="skeleton-row" className={styles.skeletonRow}>
              {COLUMNS.map((_, j) => (
                <td key={j} className={styles.td}>
                  <span className={styles.skeleton} />
                </td>
              ))}
            </tr>
          ))}
          {!loading && error && (
            <tr>
              <td colSpan={colCount} className={styles.messageCell}>
                <span className={styles.errorText}>⚠️ {error}</span>
              </td>
            </tr>
          )}
          {!loading && !error && rows.length === 0 && (
            <tr>
              <td colSpan={colCount} className={styles.messageCell}>
                No trades found
              </td>
            </tr>
          )}
          {!loading && !error && rows.map(trade => (
            <tr key={trade.id} className={styles.row} data-testid="trade-row">
              {COLUMNS.map((col, i) => (
                <td key={i} className={styles.td}>
                  {col.render(trade)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TradeTable;
