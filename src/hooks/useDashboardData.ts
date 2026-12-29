import { useState, useEffect } from 'react';
import type { Trade, KpiCounts, DailyVolume } from '../types/trade';
import { fetchTrades } from '../api/tradesApi';
import { computeKpis, aggregateDailyVolume } from '../utils/tradeUtils';

interface DashboardData {
  trades: Trade[];
  kpis: KpiCounts;
  dailyVolume: DailyVolume[];
  loading: boolean;
  error: string | null;
}

const INITIAL_KPIS: KpiCounts = {
  total: 0,
  matched: 0,
  unmatched: 0,
  pendingSettlement: 0,
  failed: 0,
};

export function useDashboardData(): DashboardData {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [kpis, setKpis] = useState<KpiCounts>(INITIAL_KPIS);
  const [dailyVolume, setDailyVolume] = useState<DailyVolume[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTrades() {
      try {
        const data = await fetchTrades();
        if (cancelled) return;
        setTrades(data);
        setKpis(computeKpis(data));
        setDailyVolume(aggregateDailyVolume(data));
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof TypeError && err.message === 'Failed to fetch') {
          setError(
            'Unable to connect to the trade data service. Please ensure JSON Server is running.',
          );
        } else if (err instanceof SyntaxError) {
          setError('Failed to parse trade data.');
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred.');
        }
        setLoading(false);
      }
    }

    loadTrades();

    return () => {
      cancelled = true;
    };
  }, []);

  return { trades, kpis, dailyVolume, loading, error };
}
