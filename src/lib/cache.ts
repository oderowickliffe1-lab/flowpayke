const CACHE_PREFIX = 'flowpay_cache:';

interface CachedEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CachedEntry<unknown>>();

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  const storage = window.localStorage as Storage | undefined;
  if (!storage) return null;
  if (typeof storage.setItem !== 'function' || typeof storage.getItem !== 'function' || typeof storage.removeItem !== 'function') {
    return null;
  }
  return storage;
}

function getStorageKey(key: string): string {
  return `${CACHE_PREFIX}${key}`;
}

export function setCachedValue<T>(key: string, value: T, ttlMs: number): boolean {
  const storage = getStorage();
  const payload: CachedEntry<T> = {
    value,
    expiresAt: Date.now() + ttlMs,
  };

  if (storage) {
    storage.setItem(getStorageKey(key), JSON.stringify(payload));
  } else {
    memoryCache.set(getStorageKey(key), payload as CachedEntry<unknown>);
  }

  return true;
}

export function getCachedValue<T>(key: string): T | null {
  const storage = getStorage();
  const storageKey = getStorageKey(key);

  const raw = storage ? storage.getItem(storageKey) : memoryCache.get(storageKey)?.value ? JSON.stringify(memoryCache.get(storageKey)) : null;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as CachedEntry<T>;
    if (parsed.expiresAt <= Date.now()) {
      if (storage) {
        storage.removeItem(storageKey);
      } else {
        memoryCache.delete(storageKey);
      }
      return null;
    }

    return parsed.value;
  } catch {
    return null;
  }
}

export function clearCachedValue(key: string): void {
  const storage = getStorage();
  const storageKey = getStorageKey(key);
  if (storage) {
    storage.removeItem(storageKey);
  } else {
    memoryCache.delete(storageKey);
  }
}
