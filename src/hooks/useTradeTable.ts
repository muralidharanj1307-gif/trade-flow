import { useState, useEffect, useMemo } from 'react';
import type { Trade, TradeStatus, SortKey } from '../types/trade';
import { fetchTrades } from '../api/tradesApi';
import { filterTrades } from '../utils/tradeUtils';

const PAGE_SIZE = 10;

export interface UseTradeTableResult {
  rows: Trade[];
  allTrades: Trade[];
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (v: string) => void;
  statusFilter: TradeStatus | 'All';
  setStatusFilter: (v: TradeStatus | 'All') => void;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  toggleSort: (key: SortKey) => void;
  page: number;
  totalPages: number;
  totalFilteredCount: number;
  setPage: (p: number) => void;
}

export function useTradeTable(): UseTradeTableResult {
  const [allTrades, setAllTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearchRaw] = useState('');
  const [statusFilter, setStatusFilterRaw] = useState<TradeStatus | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('tradeDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTrades()
      .then(trades => {
        if (!cancelled) {
          setAllTrades(trades);
          setLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          if (err instanceof TypeError) {
            setError('Unable to connect to the trade data service. Please ensure JSON Server is running.');
          } else {
            setError(err.message);
          }
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  const setSearch = (v: string) => { setSearchRaw(v); setPage(1); };
  const setStatusFilter = (v: TradeStatus | 'All') => { setStatusFilterRaw(v); setPage(1); };
  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const filtered = useMemo(
    () => filterTrades(allTrades, statusFilter, search),
    [allTrades, statusFilter, search]
  );

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const rows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return {
    rows,
    allTrades,
    loading,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sortKey,
    sortDir,
    toggleSort,
    page,
    totalPages,
    totalFilteredCount: filtered.length,
    setPage,
  };
}
