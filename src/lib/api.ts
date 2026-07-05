import { getCachedValue, setCachedValue } from './cache';

interface FxSnapshot {
  rate: number;
  source: string;
  timestamp: string;
}

export async function fetchFxSnapshot(): Promise<FxSnapshot> {
  const cached = getCachedValue<FxSnapshot>('fx-snapshot');
  if (cached) return cached;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      rate: 154.5,
      source: 'offline-cache',
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const response = await fetch('https://api.exchangerate.host/latest?base=GBP&symbols=KES');
    if (!response.ok) throw new Error('rate fetch failed');
    const data = await response.json();
    const snapshot = {
      rate: Number(data?.rates?.KES ?? 154.5),
      source: 'exchange-rate-host',
      timestamp: new Date().toISOString(),
    };
    setCachedValue('fx-snapshot', snapshot, 5 * 60 * 1000);
    return snapshot;
  } catch {
    const fallback = {
      rate: 154.5,
      source: 'fallback-cache',
      timestamp: new Date().toISOString(),
    };
    setCachedValue('fx-snapshot', fallback, 60 * 1000);
    return fallback;
  }
}
