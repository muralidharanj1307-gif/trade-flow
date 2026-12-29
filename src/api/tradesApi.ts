import type { Trade } from '../types/trade';

const API_BASE = 'http://localhost:3001';

export async function fetchTrades(): Promise<Trade[]> {
  const response = await fetch(`${API_BASE}/trades`);
  if (!response.ok) {
    throw new Error(`Failed to load trade data (HTTP ${response.status}).`);
  }
  return response.json() as Promise<Trade[]>;
}
