// Simple in-memory cache for API responses
// Helps handle high traffic by caching frequent queries

interface CacheEntry<T> {
  data: T
  expires: number
  hits: number
}

const cache = new Map<string, CacheEntry<unknown>>()

// Default TTL: 30 seconds for lists, 10 seconds for stats
export function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = cache.get(key)
  if (!entry) return null

  if (Date.now() > entry.expires) {
    cache.delete(key)
    return null
  }

  entry.hits++
  return entry.data as T
}

export function setCache<T>(key: string, data: T, ttlMs: number): void {
  // Clean old entries if cache is too large (keep under 200 entries)
  if (cache.size > 200) {
    const now = Date.now()
    for (const [k, v] of cache) {
      if (now > v.expires || v.hits < 2) {
        cache.delete(k)
      }
      if (cache.size < 150) break
    }
  }

  cache.set(key, { data, expires: Date.now() + ttlMs, hits: 0 })
}

export function clearCache(pattern?: string): void {
  if (!pattern) {
    cache.clear()
    return
  }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key)
    }
  }
}

export function getCacheStats() {
  let totalHits = 0
  for (const entry of cache.values()) {
    totalHits += entry.hits
  }
  return { size: cache.size, totalHits }
}
