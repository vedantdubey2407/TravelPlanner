// src/lib/cache.ts

/**
 * Simple in-memory cache using a Map.
 * Not persisted across server restarts (for local / dev use only).
 */

type CacheItem = {
  data: any;
  expiresAt: number;
};

const cache = new Map<string, CacheItem>();

/**
 * Get cached value by key.
 */
export function cacheGet(key: string): any | null {
  const item = cache.get(key);
  if (!item) return null;

  // If expired, remove it
  if (Date.now() > item.expiresAt) {
    cache.delete(key);
    return null;
  }

  return item.data;
}

/**
 * Set cache value with a TTL (in seconds).
 */
export function cacheSet(key: string, data: any, ttlSeconds: number = 3600): void {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  cache.set(key, { data, expiresAt });
}

/**
 * Clear entire cache (optional helper)
 */
export function cacheClear(): void {
  cache.clear();
}
