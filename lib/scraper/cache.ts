// Caching implementation for scraping layer
interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const cache = new Map<string, CacheEntry<any>>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

/**
 * Gets a value from cache or fetches it using the provided fetcher function,
 * storing it in the cache for future use.
 */
export async function getCachedOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = CACHE_TTL
): Promise<T> {
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < ttl) {
        // Return cached data
        return cached.data as T;
    }

    // Cache miss or expired, fetch new data
    try {
        const data = await fetcher();
        cache.set(key, { data, timestamp: Date.now() });
        return data;
    } catch (error) {
        // If fetch fails but we have stale cache, return stale cache to prevent hard failures
        if (cached) {
            console.warn(`Fetch failed for key: ${key}, returning stale cache.`, error);
            return cached.data as T;
        }
        throw error;
    }
}

/**
 * Clears the cache completely or for a specific key
 */
export function clearCache(key?: string) {
    if (key) {
        cache.delete(key);
    } else {
        cache.clear();
    }
}
