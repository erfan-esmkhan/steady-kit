export interface CacheOptions {
  ttl?: number;
  maxEntries?: number;
  now?: () => number;
}
export interface CacheStats { hits: number; misses: number; size: number; pending: number }
export interface Cache {
  get<T = unknown>(key: unknown, fallback?: T): unknown | T;
  set<T>(key: unknown, value: T, options?: { ttl?: number }): T;
  has(key: unknown): boolean;
  delete(key: unknown): boolean;
  clear(): void;
  remember<T>(key: unknown, loader: () => T | Promise<T>, options?: { ttl?: number }): Promise<T>;
  readonly size: number;
  stats(): CacheStats;
}
export declare function createCache(options?: CacheOptions): Cache;
