// Bounded LRU cache implementation with eviction callbacks and metrics.
export interface CacheEntry<V> {
  readonly value: V;
  readonly expiresAt: number | null;
}

export interface CacheOptions<K, V> {
  readonly capacity: number;
  readonly defaultTtlMs?: number;
  readonly onEvict?: (key: K, value: V, reason: "capacity" | "expired" | "manual") => void;
}

export interface CacheMetrics {
  readonly hits: number;
  readonly misses: number;
  readonly evictions: number;
  readonly size: number;
}

export class LruCache<K, V> {
  private readonly store: Map<K, CacheEntry<V>> = new Map();
  private readonly capacity: number;
  private readonly defaultTtlMs?: number;
  private readonly onEvict?: (key: K, value: V, reason: "capacity" | "expired" | "manual") => void;
  private hits: number = 0;
  private misses: number = 0;
  private evictions: number = 0;

  constructor(options: CacheOptions<K, V>) {
    this.capacity = options.capacity;
    this.defaultTtlMs = options.defaultTtlMs;
    this.onEvict = options.onEvict;
  }

  public get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }
    if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      this.evictions += 1;
      this.onEvict?.(key, entry.value, "expired");
      this.misses += 1;
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits += 1;
    return entry.value;
  }

  public set(key: K, value: V, ttlMs: number | undefined = this.defaultTtlMs): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.capacity) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        const oldest = this.store.get(oldestKey);
        this.store.delete(oldestKey);
        this.evictions += 1;
        if (oldest) {
          this.onEvict?.(oldestKey, oldest.value, "capacity");
        }
      }
    }
    const expiresAt = ttlMs !== undefined ? Date.now() + ttlMs : null;
    this.store.set(key, { value, expiresAt });
  }

  public metrics(): CacheMetrics {
    return {
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      size: this.store.size,
    };
  }
}
