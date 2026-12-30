import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { fileURLToPath } from 'url';
import type { Trade, TradeStatus } from '../src/types/trade.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Constants ────────────────────────────────────────────────────────────────

const TOTAL = 230;

const STATUS_DISTRIBUTION: Array<{ status: TradeStatus; count: number }> = [
  { status: 'Matched',            count: 92 },
  { status: 'Unmatched',          count: 46 },
  { status: 'Pending Settlement', count: 46 },
  { status: 'Received',           count: 23 },
  { status: 'Failed',             count: 23 },
];

const COUNTERPARTIES = [
  'Goldman Sachs',
  'JP Morgan',
  'Morgan Stanley',
  'Deutsche Bank',
];

const ASSET_CLASSES: Trade['assetClass'][] = [
  'Equity',
  'FX',
  'Fixed Income',
  'Derivative',
];

const INSTRUMENTS = [
  'AAPL',
  'EUR/USD',
  'US10Y',
  'GBP/JPY',
  'TSLA',
  'SPX500',
  'GOLD',
];

const INSTRUMENTS_2 = [
  'MSFT',
  'BTC/USD',
  'JP5Y',
  'AUD/CAD',
  'NVDA',
  'NIKKEI',
  'SILVER',
];

const ALL_INSTRUMENTS = [...INSTRUMENTS, ...INSTRUMENTS_2];

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Format a Date as YYYY-MM-DD (UTC). */
function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Add calendar days to a date, returning a new Date (UTC midnight). */
function addDays(d: Date, days: number): Date {
  const result = new Date(d);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

/** Random integer in [min, max] inclusive. */
function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: T[], index: number): T {
  return arr[index % arr.length];
}

// ── Build the 14 trade-date buckets ─────────────────────────────────────────

const today = new Date();
today.setUTCHours(0, 0, 0, 0);

/** day[0] = today-13, day[13] = today */
const tradeDays: Date[] = Array.from({ length: 14 }, (_, i) =>
  addDays(today, i - 13)
);

/**
 * Distribute TOTAL trades across 14 days so every day has at least 1.
 * Remaining trades are assigned randomly.
 */
function buildDateAssignments(): Date[] {
  const counts = new Array<number>(14).fill(1); // guarantee ≥1 per day
  let remaining = TOTAL - 14;
  while (remaining > 0) {
    counts[randInt(0, 13)]++;
    remaining--;
  }
  const assignments: Date[] = [];
  for (let dayIdx = 0; dayIdx < 14; dayIdx++) {
    for (let j = 0; j < counts[dayIdx]; j++) {
      assignments.push(tradeDays[dayIdx]);
    }
  }
  return assignments;
}

// ── Build the status sequence ─────────────────────────────────────────────────

function buildStatusSequence(): TradeStatus[] {
  const statuses: TradeStatus[] = [];
  for (const { status, count } of STATUS_DISTRIBUTION) {
    for (let i = 0; i < count; i++) {
      statuses.push(status);
    }
  }
  return statuses;
}

// ── Main generation ───────────────────────────────────────────────────────────

function generateTrades(): Trade[] {
  const dateAssignments = buildDateAssignments();
  const statusSequence = buildStatusSequence();

  // Shuffle status sequence so statuses are spread across dates
  for (let i = statusSequence.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [statusSequence[i], statusSequence[j]] = [statusSequence[j], statusSequence[i]];
  }

  const trades: Trade[] = [];

  for (let i = 0; i < TOTAL; i++) {
    const tradeDate = dateAssignments[i];
    const settlementDate = addDays(tradeDate, 2);

    const trade: Trade = {
      id: crypto.randomUUID(),
      tradeRef: `TF-${String(i + 1).padStart(5, '0')}`,
      status: statusSequence[i],
      counterparty: pick(COUNTERPARTIES, i),
      instrument: pick(ALL_INSTRUMENTS, i),
      assetClass: pick(ASSET_CLASSES, i),
      notionalValue: randInt(100_000, 10_000_000),
      currency: 'USD',
      tradeDate: toDateStr(tradeDate),
      settlementDate: toDateStr(settlementDate),
      createdAt: tradeDate.toISOString(),
    };

    trades.push(trade);
  }

  return trades;
}

// ── Write to db.json ──────────────────────────────────────────────────────────

const DB_PATH = path.resolve(__dirname, '..', 'db.json');

const trades = generateTrades();

let db: Record<string, unknown> = {};
try {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  db = JSON.parse(raw) as Record<string, unknown>;
} catch {
  // db.json doesn't exist yet — start fresh
}

db.trades = trades;

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');

console.log(`Seeded ${trades.length} trades to db.json`);
