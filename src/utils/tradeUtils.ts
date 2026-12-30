import type { Trade, TradeStatus, KpiCounts, DailyVolume } from '../types/trade';

export function computeKpis(trades: Trade[]): KpiCounts {
  return {
    total: trades.length,
    matched: trades.filter(t => t.status === 'Matched').length,
    unmatched: trades.filter(t => t.status === 'Unmatched').length,
    pendingSettlement: trades.filter(t => t.status === 'Pending Settlement').length,
    failed: trades.filter(t => t.status === 'Failed').length,
  };
}

export function aggregateDailyVolume(trades: Trade[]): DailyVolume[] {
  const map = new Map<string, { tradeCount: number; totalVolume: number }>();

  for (const trade of trades) {
    const existing = map.get(trade.tradeDate);
    if (existing) {
      existing.tradeCount += 1;
      existing.totalVolume += trade.notionalValue;
    } else {
      map.set(trade.tradeDate, { tradeCount: 1, totalVolume: trade.notionalValue });
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { tradeCount, totalVolume }]) => ({ date, tradeCount, totalVolume }));
}

export function filterTrades(
  trades: Trade[],
  statusFilter: TradeStatus | 'All',
  search: string
): Trade[] {
  let result = trades;

  if (statusFilter !== 'All') {
    result = result.filter(t => t.status === statusFilter);
  }

  if (search.trim() !== '') {
    const q = search.toLowerCase();
    result = result.filter(t =>
      t.tradeRef.toLowerCase().includes(q) ||
      t.instrument.toLowerCase().includes(q) ||
      t.counterparty.toLowerCase().includes(q)
    );
  }

  return result;
}
