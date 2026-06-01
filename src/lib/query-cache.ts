/**
 * Module-level TTL cache for Supabase query results.
 * Lives outside React — survives component unmounts and page navigations.
 * Eliminates redundant network calls for data that doesn't change every second.
 */

interface CacheEntry<T> {
  data:      T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

const DEFAULT_TTL_MS = 30_000; // 30 seconds

export const queryCache = {
  get<T>(key: string): T | null {
    const entry = cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) { cache.delete(key); return null; }
    return entry.data;
  },

  set<T>(key: string, data: T, ttlMs = DEFAULT_TTL_MS): void {
    cache.set(key, { data, expiresAt: Date.now() + ttlMs });
  },

  invalidate(keyPrefix: string): void {
    for (const key of cache.keys()) {
      if (key.startsWith(keyPrefix)) cache.delete(key);
    }
  },

  clear(): void { cache.clear(); },
};

/**
 * Wraps an async fetch function with cache-aside logic.
 * If a fresh entry exists, returns it immediately (no DB call).
 * Otherwise fetches, caches, and returns.
 */
export async function cachedFetch<T>(
  key:     string,
  fetcher: () => Promise<T>,
  ttlMs  = DEFAULT_TTL_MS,
): Promise<T> {
  const hit = queryCache.get<T>(key);
  if (hit !== null) return hit;
  const data = await fetcher();
  queryCache.set(key, data, ttlMs);
  return data;
}
