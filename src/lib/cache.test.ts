import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { getCachedValue, setCachedValue, clearCachedValue } from './cache';

describe('cache helpers', () => {
  beforeEach(() => {
    const storage = window.localStorage as Storage & { clear?: () => void };
    storage.clear?.();
  });

  afterEach(() => {
    clearCachedValue('test-key');
  });

  it('stores and retrieves values within the TTL', () => {
    const saved = setCachedValue('test-key', { rate: 154.5 }, 60000);
    expect(saved).toBe(true);

    const cached = getCachedValue<{ rate: number }>('test-key');
    expect(cached?.rate).toBe(154.5);
  });

  it('returns null for expired entries', () => {
    setCachedValue('test-key', { rate: 154.5 }, -1);
    expect(getCachedValue<{ rate: number }>('test-key')).toBeNull();
  });
});
