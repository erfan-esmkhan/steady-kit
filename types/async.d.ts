export interface SleepOptions { signal?: AbortSignal }
export interface RetryOptions {
  retries?: number;
  delay?: number;
  backoff?: number;
  maxDelay?: number;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  signal?: AbortSignal;
}
export interface TimeoutOptions { signal?: AbortSignal }
export interface PoolOptions { concurrency?: number; signal?: AbortSignal }
export interface Debounced<F extends (...args: any[]) => any> {
  (this: ThisParameterType<F>, ...args: Parameters<F>): void;
  cancel(): void;
  flush(): ReturnType<F> | undefined;
}
export interface Throttled<F extends (...args: any[]) => any> {
  (this: ThisParameterType<F>, ...args: Parameters<F>): void;
  cancel(): void;
}
export declare function sleep(milliseconds: number, options?: SleepOptions): Promise<void>;
export declare function retry<T>(task: (context: { attempt: number; signal?: AbortSignal }) => T | Promise<T>, options?: RetryOptions): Promise<T>;
export declare function withTimeout<T>(task: ((context: { signal: AbortSignal }) => T | Promise<T>) | Promise<T> | T, milliseconds: number, options?: TimeoutOptions): Promise<T>;
export declare function promisePool<T, R>(items: T[], worker: (item: T, index: number, context: { signal?: AbortSignal }) => R | Promise<R>, options?: PoolOptions): Promise<R[]>;
export declare function debounce<F extends (...args: any[]) => any>(callback: F, wait?: number): Debounced<F>;
export declare function throttle<F extends (...args: any[]) => any>(callback: F, wait?: number): Throttled<F>;
