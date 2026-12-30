import styles from './TablePagination.module.css';

interface TablePaginationProps {
  page: number;        // 1-indexed
  totalPages: number;
  onPageChange: (p: number) => void;
}

export function TablePagination({ page, totalPages, onPageChange }: TablePaginationProps) {
  return (
    <div className={styles.pagination}>
      <button
        className={styles.btn}
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        ← Previous
      </button>
      <span className={styles.info}>
        Page {page} of {Math.max(1, totalPages)}
      </span>
      <button
        className={styles.btn}
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages || totalPages === 0}
        aria-label="Next page"
      >
        Next →
      </button>
    </div>
  );
}

export default TablePagination;
