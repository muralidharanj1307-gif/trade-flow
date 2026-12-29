/**
 * Validates: Requirements 4.2, 4.4
 *
 * Reads the already-seeded db.json and asserts:
 *   1. trades array has exactly 180 entries (≤ 200)
 *   2. All five statuses are present
 *   3. At least 14 distinct calendar days appear in tradeDate fields (≥ 7 per requirement)
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, it, expect } from 'vitest';

// Resolve db.json relative to the project root (three levels up from src/utils/__tests__)
const dbPath = resolve(__dirname, '../../../db.json');
const raw = readFileSync(dbPath, 'utf-8');
const db = JSON.parse(raw) as { trades: Array<{ status: string; tradeDate: string }> };
const { trades } = db;

const ALL_STATUSES = [
  'Received',
  'Matched',
  'Unmatched',
  'Pending Settlement',
  'Failed',
] as const;

describe('db.json seed data', () => {
  it('has exactly 180 trades (≤ 200)', () => {
    expect(trades.length).toBe(180);
    expect(trades.length).toBeLessThanOrEqual(200);
  });

  it('contains all five trade statuses', () => {
    const presentStatuses = new Set(trades.map((t) => t.status));
    for (const status of ALL_STATUSES) {
      expect(presentStatuses.has(status), `status "${status}" should be present`).toBe(true);
    }
  });

  it('has at least 14 distinct tradeDate calendar days (≥ 7 required)', () => {
    const distinctDates = new Set(trades.map((t) => t.tradeDate));
    expect(distinctDates.size).toBeGreaterThanOrEqual(14);
  });
});
