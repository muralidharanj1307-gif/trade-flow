export type TradeStatus =
  | 'Received'
  | 'Matched'
  | 'Unmatched'
  | 'Pending Settlement'
  | 'Failed';

export interface Trade {
  id: string;               // UUID v4
  tradeRef: string;         // human-readable, e.g. "TF-00042"
  status: TradeStatus;
  counterparty: string;
  instrument: string;
  assetClass: 'Equity' | 'FX' | 'Fixed Income' | 'Derivative';
  notionalValue: number;    // numeric, USD equivalent
  currency: string;         // ISO 4217
  tradeDate: string;        // 'YYYY-MM-DD'
  settlementDate: string;   // 'YYYY-MM-DD'
  createdAt: string;        // ISO 8601 datetime
}

export interface KpiCounts {
  total: number;
  matched: number;
  unmatched: number;
  pendingSettlement: number;
  failed: number;
}

export interface DailyVolume {
  date: string;        // 'YYYY-MM-DD'
  tradeCount: number;
  totalVolume: number; // sum of notionalValue
}

export type SortKey =
  | 'tradeRef'
  | 'instrument'
  | 'assetClass'
  | 'counterparty'
  | 'notionalValue'
  | 'tradeDate'
  | 'settlementDate'
  | 'status';
