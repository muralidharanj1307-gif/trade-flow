import { describe, it, expect } from 'vitest';
import { computeKpis, aggregateDailyVolume, filterTrades } from '../tradeUtils';
import type { Trade } from '../../types/trade';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTrade(overrides: Partial<Trade>): Trade {
  return {
    id: 'test-id',
    tradeRef: 'TF-00001',
    status: 'Received',
    counterparty: 'Test Bank',
    instrument: 'AAPL',
    assetClass: 'Equity',
    notionalValue: 1_000_000,
    currency: 'USD',
    tradeDate: '2024-01-01',
    settlementDate: '2024-01-03',
    createdAt: '2024-01-01T10:00:00Z',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// computeKpis
// ---------------------------------------------------------------------------

describe('computeKpis', () => {
  it('returns all zeros for an empty array', () => {
    const result = computeKpis([]);
    expect(result).toEqual({ total: 0, matched: 0, unmatched: 0, pendingSettlement: 0, failed: 0 });
  });

  it('total equals trades.length', () => {
    const trades = [
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Unmatched' }),
      makeTrade({ status: 'Received' }),
    ];
    expect(computeKpis(trades).total).toBe(3);
  });

  it('counts each status correctly in a mixed dataset', () => {
    const trades = [
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Unmatched' }),
      makeTrade({ status: 'Pending Settlement' }),
      makeTrade({ status: 'Pending Settlement' }),
      makeTrade({ status: 'Failed' }),
      makeTrade({ status: 'Received' }),
    ];
    expect(computeKpis(trades)).toEqual({
      total: 7,
      matched: 2,
      unmatched: 1,
      pendingSettlement: 2,
      failed: 1,
    });
  });

  it('handles a dataset with only one status', () => {
    const trades = [
      makeTrade({ status: 'Failed' }),
      makeTrade({ status: 'Failed' }),
      makeTrade({ status: 'Failed' }),
    ];
    const result = computeKpis(trades);
    expect(result.failed).toBe(3);
    expect(result.matched).toBe(0);
    expect(result.unmatched).toBe(0);
    expect(result.pendingSettlement).toBe(0);
  });

  it('all-Matched dataset: matched equals total, all others 0', () => {
    const trades = [
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Matched' }),
    ];
    const result = computeKpis(trades);
    expect(result.total).toBe(3);
    expect(result.matched).toBe(3);
    expect(result.unmatched).toBe(0);
    expect(result.pendingSettlement).toBe(0);
    expect(result.failed).toBe(0);
  });

  it('matched + unmatched + pendingSettlement + failed ≤ total', () => {
    const trades = [
      makeTrade({ status: 'Matched' }),
      makeTrade({ status: 'Received' }),
      makeTrade({ status: 'Failed' }),
    ];
    const { total, matched, unmatched, pendingSettlement, failed } = computeKpis(trades);
    expect(matched + unmatched + pendingSettlement + failed).toBeLessThanOrEqual(total);
  });
});

// ---------------------------------------------------------------------------
// Property 1: computeKpis(trades).total === trades.length
// Validates: Requirements 1.1, 2.2
// ---------------------------------------------------------------------------

describe('computeKpis — Property 1: total equals array length (generative)', () => {
  const STATUSES: Trade['status'][] = [
    'Received',
    'Matched',
    'Unmatched',
    'Pending Settlement',
    'Failed',
  ];

  const ASSET_CLASSES: Trade['assetClass'][] = ['Equity', 'FX', 'Fixed Income', 'Derivative'];

  /** Deterministic LCG pseudo-random number generator seeded per iteration. */
  function lcg(seed: number) {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }

  /** Build a random Trade array of a given length using the provided rng. */
  function randomTrades(length: number, rand: () => number): Trade[] {
    return Array.from({ length }, (_, i) => {
      const year = 2024;
      const month = String(Math.floor(rand() * 12) + 1).padStart(2, '0');
      const day = String(Math.floor(rand() * 28) + 1).padStart(2, '0');
      const tradeDate = `${year}-${month}-${day}`;
      return {
        id: `id-${i}`,
        tradeRef: `TF-${String(i).padStart(5, '0')}`,
        status: STATUSES[Math.floor(rand() * STATUSES.length)],
        counterparty: 'Bank A',
        instrument: 'AAPL',
        assetClass: ASSET_CLASSES[Math.floor(rand() * ASSET_CLASSES.length)],
        notionalValue: Math.floor(rand() * 9_900_000) + 100_000,
        currency: 'USD',
        tradeDate,
        settlementDate: tradeDate,
        createdAt: `${tradeDate}T10:00:00Z`,
      };
    });
  }

  // Generate 50 test cases: array lengths 0–50 (one per index)
  const testCases = Array.from({ length: 50 }, (_, i) => i);

  it.each(testCases)(
    'total equals length for array of size %i',
    (length) => {
      const rand = lcg(length * 31 + 7);
      const trades = randomTrades(length, rand);
      expect(computeKpis(trades).total).toBe(length);
    },
  );
});

// ---------------------------------------------------------------------------
// Property 2: matched + unmatched + pendingSettlement + failed ≤ total
// Validates: Requirements 1.2, 1.3, 1.4, 1.5, 2.2
// ---------------------------------------------------------------------------

describe('computeKpis — Property 2: status counts sum ≤ total (generative)', () => {
  const STATUSES: Trade['status'][] = [
    'Received',
    'Matched',
    'Unmatched',
    'Pending Settlement',
    'Failed',
  ];

  const ASSET_CLASSES: Trade['assetClass'][] = ['Equity', 'FX', 'Fixed Income', 'Derivative'];

  /** Deterministic LCG pseudo-random number generator seeded per iteration. */
  function lcg(seed: number) {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }

  /** Build a random Trade array of a given length using the provided rng. */
  function randomTrades(length: number, rand: () => number): Trade[] {
    return Array.from({ length }, (_, i) => {
      const year = 2024;
      const month = String(Math.floor(rand() * 12) + 1).padStart(2, '0');
      const day = String(Math.floor(rand() * 28) + 1).padStart(2, '0');
      const tradeDate = `${year}-${month}-${day}`;
      return {
        id: `id-${i}`,
        tradeRef: `TF-${String(i).padStart(5, '0')}`,
        status: STATUSES[Math.floor(rand() * STATUSES.length)],
        counterparty: 'Bank A',
        instrument: 'AAPL',
        assetClass: ASSET_CLASSES[Math.floor(rand() * ASSET_CLASSES.length)],
        notionalValue: Math.floor(rand() * 9_900_000) + 100_000,
        currency: 'USD',
        tradeDate,
        settlementDate: tradeDate,
        createdAt: `${tradeDate}T10:00:00Z`,
      };
    });
  }

  // Generate 50 test cases: array lengths 0–49 (one per index)
  const testCases = Array.from({ length: 50 }, (_, i) => i);

  it.each(testCases)(
    'matched + unmatched + pendingSettlement + failed ≤ total for array of size %i',
    (length) => {
      const rand = lcg(length * 53 + 17);
      const trades = randomTrades(length, rand);
      const { total, matched, unmatched, pendingSettlement, failed } = computeKpis(trades);
      expect(matched + unmatched + pendingSettlement + failed).toBeLessThanOrEqual(total);
    },
  );
});

// ---------------------------------------------------------------------------
// Property 3: sum of tradeCount across DailyVolume entries === trades.length
// Validates: Requirements 3.1, 3.2
// ---------------------------------------------------------------------------

describe('aggregateDailyVolume — Property 3: tradeCount sum equals array length (generative)', () => {
  const STATUSES: Trade['status'][] = [
    'Received',
    'Matched',
    'Unmatched',
    'Pending Settlement',
    'Failed',
  ];

  const ASSET_CLASSES: Trade['assetClass'][] = ['Equity', 'FX', 'Fixed Income', 'Derivative'];

  /** Deterministic LCG pseudo-random number generator seeded per iteration. */
  function lcg(seed: number) {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }

  /** Build a random Trade array with tradeDates drawn from a 14-day window ending today. */
  function randomTrades(length: number, rand: () => number): Trade[] {
    // Build a fixed 14-day window so the test is deterministic regardless of when it runs.
    // We use a fixed anchor date (2024-06-14) and step back up to 13 days.
    const anchorMs = new Date('2024-06-14').getTime();
    const DAY_MS = 86_400_000;

    return Array.from({ length }, (_, i) => {
      const dayOffset = Math.floor(rand() * 14); // 0–13 days before anchor
      const tradeDateObj = new Date(anchorMs - dayOffset * DAY_MS);
      const tradeDate = tradeDateObj.toISOString().slice(0, 10);
      return {
        id: `id-p3-${i}`,
        tradeRef: `TF-P3-${String(i).padStart(5, '0')}`,
        status: STATUSES[Math.floor(rand() * STATUSES.length)],
        counterparty: 'Bank B',
        instrument: 'EUR/USD',
        assetClass: ASSET_CLASSES[Math.floor(rand() * ASSET_CLASSES.length)],
        notionalValue: Math.floor(rand() * 9_900_000) + 100_000,
        currency: 'USD',
        tradeDate,
        settlementDate: tradeDate,
        createdAt: `${tradeDate}T12:00:00Z`,
      };
    });
  }

  // 50 test cases: lengths 0–49
  const testCases = Array.from({ length: 50 }, (_, i) => i);

  it.each(testCases)(
    'sum of tradeCount equals length for array of size %i',
    (length) => {
      const rand = lcg(length * 71 + 23);
      const trades = randomTrades(length, rand);
      const dailyVolume = aggregateDailyVolume(trades);
      const totalCount = dailyVolume.reduce((acc, entry) => acc + entry.tradeCount, 0);
      expect(totalCount).toBe(trades.length);
    },
  );
});

// ---------------------------------------------------------------------------
// aggregateDailyVolume
// ---------------------------------------------------------------------------

describe('aggregateDailyVolume', () => {
  it('returns an empty array for no trades', () => {
    expect(aggregateDailyVolume([])).toEqual([]);
  });

  it('groups trades on the same date into one entry', () => {
    const trades = [
      makeTrade({ tradeDate: '2024-01-05', notionalValue: 500_000 }),
      makeTrade({ tradeDate: '2024-01-05', notionalValue: 300_000 }),
    ];
    const result = aggregateDailyVolume(trades);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ date: '2024-01-05', tradeCount: 2, totalVolume: 800_000 });
  });

  it('produces one entry per unique date', () => {
    const trades = [
      makeTrade({ tradeDate: '2024-01-01', notionalValue: 1_000_000 }),
      makeTrade({ tradeDate: '2024-01-02', notionalValue: 2_000_000 }),
      makeTrade({ tradeDate: '2024-01-03', notionalValue: 3_000_000 }),
    ];
    expect(aggregateDailyVolume(trades)).toHaveLength(3);
  });

  it('sorts results ascending by date', () => {
    const trades = [
      makeTrade({ tradeDate: '2024-01-10' }),
      makeTrade({ tradeDate: '2024-01-03' }),
      makeTrade({ tradeDate: '2024-01-07' }),
    ];
    const dates = aggregateDailyVolume(trades).map(d => d.date);
    expect(dates).toEqual(['2024-01-03', '2024-01-07', '2024-01-10']);
  });

  it('sum of tradeCount across all entries equals trades.length', () => {
    const trades = [
      makeTrade({ tradeDate: '2024-02-01' }),
      makeTrade({ tradeDate: '2024-02-01' }),
      makeTrade({ tradeDate: '2024-02-02' }),
      makeTrade({ tradeDate: '2024-02-05' }),
    ];
    const result = aggregateDailyVolume(trades);
    const totalCount = result.reduce((acc, d) => acc + d.tradeCount, 0);
    expect(totalCount).toBe(trades.length);
  });

  it('sums notionalValue correctly per date', () => {
    const trades = [
      makeTrade({ tradeDate: '2024-03-01', notionalValue: 100_000 }),
      makeTrade({ tradeDate: '2024-03-01', notionalValue: 200_000 }),
      makeTrade({ tradeDate: '2024-03-02', notionalValue: 50_000 }),
    ];
    const result = aggregateDailyVolume(trades);
    const mar01 = result.find(d => d.date === '2024-03-01')!;
    const mar02 = result.find(d => d.date === '2024-03-02')!;
    expect(mar01.totalVolume).toBe(300_000);
    expect(mar02.totalVolume).toBe(50_000);
  });
});

// ---------------------------------------------------------------------------
// filterTrades
// ---------------------------------------------------------------------------

describe('filterTrades', () => {
  const trades: Trade[] = [
    makeTrade({ tradeRef: 'TF-00001', instrument: 'AAPL', counterparty: 'Alpha Bank', status: 'Matched' }),
    makeTrade({ tradeRef: 'TF-00002', instrument: 'EURUSD', counterparty: 'Beta Corp', status: 'Unmatched' }),
    makeTrade({ tradeRef: 'TF-00003', instrument: 'TSLA', counterparty: 'Gamma Fund', status: 'Matched' }),
    makeTrade({ tradeRef: 'TF-00004', instrument: 'GBPJPY', counterparty: 'Delta Inc', status: 'Failed' }),
    makeTrade({ tradeRef: 'TF-00005', instrument: 'AMZN', counterparty: 'Epsilon Ltd', status: 'Pending Settlement' }),
  ];

  it('returns all trades when statusFilter is All and search is empty', () => {
    expect(filterTrades(trades, 'All', '')).toHaveLength(5);
  });

  it('filters by status correctly — only Matched trades returned', () => {
    const result = filterTrades(trades, 'Matched', '');
    expect(result).toHaveLength(2);
    expect(result.every(t => t.status === 'Matched')).toBe(true);
  });

  it('All with empty search returns input array unchanged', () => {
    const result = filterTrades(trades, 'All', '');
    expect(result).toEqual(trades);
  });

  it('case-insensitive search on tradeRef matches', () => {
    const result = filterTrades(trades, 'All', 'tf-00003');
    expect(result).toHaveLength(1);
    expect(result[0].tradeRef).toBe('TF-00003');
  });

  it('case-insensitive search on instrument matches', () => {
    const result = filterTrades(trades, 'All', 'eurusd');
    expect(result).toHaveLength(1);
    expect(result[0].instrument).toBe('EURUSD');
  });

  it('case-insensitive search on counterparty matches', () => {
    const result = filterTrades(trades, 'All', 'GAMMA');
    expect(result).toHaveLength(1);
    expect(result[0].counterparty).toBe('Gamma Fund');
  });

  it('non-matching search returns empty array', () => {
    expect(filterTrades(trades, 'All', 'zzznomatch')).toHaveLength(0);
  });

  it('combined: status filter and search applied together', () => {
    // 'Matched' status and instrument containing 'aapl'
    const result = filterTrades(trades, 'Matched', 'aapl');
    expect(result).toHaveLength(1);
    expect(result[0].tradeRef).toBe('TF-00001');
  });

  it('empty input array returns empty array', () => {
    expect(filterTrades([], 'All', '')).toEqual([]);
    expect(filterTrades([], 'Matched', 'aapl')).toEqual([]);
  });
});
