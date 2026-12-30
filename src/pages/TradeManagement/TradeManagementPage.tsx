import { useTradeTable } from '../../hooks/useTradeTable';
import { TradeTableToolbar } from '../../components/TradeTableToolbar/TradeTableToolbar';
import { TradeTable } from '../../components/TradeTable/TradeTable';
import { TablePagination } from '../../components/TablePagination/TablePagination';
import styles from './TradeManagementPage.module.css';

export function TradeManagementPage() {
  const {
    rows, allTrades, loading, error,
    search, setSearch,
    statusFilter, setStatusFilter,
    sortKey, sortDir, toggleSort,
    page, totalPages, totalFilteredCount,
    setPage,
  } = useTradeTable();

  return (
    <main className={styles.page}>
      <h2 className={styles.pageTitle}>Trade Management</h2>

      <TradeTableToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        totalCount={allTrades.length}
        filteredCount={totalFilteredCount}
      />

      <TradeTable
        rows={rows}
        loading={loading}
        error={error}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={toggleSort}
      />

      <TablePagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </main>
  );
}

export default TradeManagementPage;
