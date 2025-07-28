// Simple in-memory cache implementation
// In production, use Redis or Memcached
class SimpleCache {
  private cache: Map<string, { data: any; expires: number }> = new Map();
  private defaultTTL: number = 5 * 60 * 1000; // 5 minutes

  set(key: string, data: any, ttl?: number): void {
    const expires = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, { data, expires });
    console.log(`📦 Cache SET: ${key} (expires in ${(ttl || this.defaultTTL) / 1000}s)`);
  }

  get(key: string): any {
    const entry = this.cache.get(key);
    if (!entry) {
      console.log(`📦 Cache MISS: ${key}`);
      return null;
    }

    if (Date.now() > entry.expires) {
      this.cache.delete(key);
      console.log(`📦 Cache EXPIRED: ${key}`);
      return null;
    }

    // Tylko loguj co 10te zapytanie żeby nie spamować
    if (Math.random() < 0.1) {
      console.log(`📦 Cache HIT: ${key}`);
    }
    return entry.data;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expires) {
        this.cache.delete(key);
      }
    }
  }
}

// Global cache instance
export const cache = new SimpleCache();

// Auto cleanup every 5 minutes
setInterval(() => {
  cache.cleanup();
}, 5 * 60 * 1000);