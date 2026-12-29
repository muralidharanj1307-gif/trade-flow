/**
 * Tests for useDashboardData hook
 *
 * Validates: Requirements 2.1, 2.2, 2.3
 *
 * Strategy: mock global `fetch` via vi.stubGlobal so that tradesApi.fetchTrades()
 * is intercepted without altering production code. Each test restores fetch
 * via afterEach to prevent cross-test bleed.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useDashboardData } from '../useDashboardData';
import type { Trade, TradeStatus } from '../../types/trade';

// ---------------------------------------------------------------------------
// Trade factory helper
// ---------------------------------------------------------------------------

let _idCounter = 0;

function makeTrade(overrides: Partial<Trade> = {}): Trade {
  _idCounter += 1;
  const n = _idCounter;
  return {
    id: `trade-${n}`,
    tradeRef: `TF-${String(n).padStart(5, '0')}`,
    status: 'Matched' as TradeStatus,
    counterparty: 'Test Bank',
    instrument: 'AAPL',
    assetClass: 'Equity',
    notionalValue: 1_000_000,
    currency: 'USD',
    tradeDate: '2024-01-15',
    settlementDate: '2024-01-17',
    createdAt: '2024-01-15T09:00:00.000Z',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Helpers for building mock Response objects
// ---------------------------------------------------------------------------

function okResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

function errorResponse(status: number): Response {
  return {
    ok: false,
    status,
    json: () => Promise.reject(new Error('no body')),
  } as unknown as Response;
}

// ---------------------------------------------------------------------------
// Reset counter and restore fetch after every test
// ---------------------------------------------------------------------------

afterEach(() => {
  _idCounter = 0;
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useDashboardData', () => {
  /**
   * Requirement 2.1 — Dashboard SHALL fetch trade data on load.
   * Before the fetch resolves the hook should be in a loading state.
   */
  it('starts with loading = true and error = null (initial loading state)', () => {
    // Never resolves so we can inspect the intermediate state
    const neverResolves = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', neverResolves);

    const { result } = renderHook(() => useDashboardData());

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  /**
   * Requirement 2.1 + 2.2 — On successful response the hook derives KPIs and
   * daily volume from the returned trades array.
   */
  it('success path — sets loading = false, populates kpis.total and dailyVolume', async () => {
    const trades: Trade[] = [
      makeTrade({ status: 'Matched', tradeDate: '2024-01-15' }),
      makeTrade({ status: 'Unmatched', tradeDate: '2024-01-15' }),
      makeTrade({ status: 'Failed', tradeDate: '2024-01-16' }),
    ];

    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(okResponse(trades))));

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeNull();
    expect(result.current.kpis.total).toBe(3);

    // Two distinct dates → two daily-volume entries
    expect(result.current.dailyVolume).toHaveLength(2);
  });

  /**
   * Requirement 2.3 — If the server is unreachable the hook SHALL display an
   * error message and SHALL NOT show stale/zero counts as valid data.
   */
  it('network error — sets loading = false and error contains "Unable to connect"', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toContain('Unable to connect');
  });

  /**
   * Requirement 2.3 — If the server returns an HTTP error the hook SHALL show
   * an error message that includes the status code.
   */
  it('HTTP error (500) — sets loading = false and error contains "HTTP 500"', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(errorResponse(500))),
    );

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toContain('HTTP 500');
  });
});
