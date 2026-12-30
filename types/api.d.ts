import type { HttpRequestOptions } from './http.js';

export interface APIContractSchema {
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array' | 'null';
  nullable?: boolean;
  enum?: unknown[];
  required?: string[];
  properties?: Record<string, APIContractSchema | ((value: unknown) => boolean)>;
  items?: APIContractSchema;
  additionalProperties?: boolean;
}
export interface APIOptions {
  baseURL?: string;
  timeout?: number;
  headers?: HeadersInit;
  fetchImpl?: typeof fetch;
  retry?: { attempts?: number; delay?: number; maxDelay?: number; retryUnsafe?: boolean };
  circuitBreaker?: { enabled?: boolean; threshold?: number; resetTimeout?: number };
  contract?: { validateResponses?: boolean; endpoints?: Record<string, APIContractSchema> };
  monitoring?: { enabled?: boolean; maxSamples?: number; onEvent?: (event: Record<string, unknown>) => void };
  dedupe?: boolean;
}
export interface APIRequestOptions extends HttpRequestOptions { dedupe?: boolean; }
export interface APIRequestSample {
  method: string;
  path: string;
  status: number | null;
  duration: number;
  ok: boolean;
  error: string | null;
  timestamp: number;
}
export interface APIHealthOptions {
  maxFailureRate?: number;
  maxP95Latency?: number;
  minRequests?: number;
}
export interface APIHealthReport {
  status: 'healthy' | 'unhealthy';
  checkedAt: number;
  checks: {
    circuitBreaker: { ok: boolean; state: 'closed' | 'open' | 'half-open' };
    failureRate: { ok: boolean; value: number; threshold: number };
    latency: { ok: boolean; p95: number; threshold: number };
  };
  metrics: APIInsights;
}
export interface APIInsights {
  requests: number;
  successes: number;
  failures: number;
  successRate: number;
  averageLatency: number;
  p95Latency: number;
  circuitBreaker: { state: 'closed' | 'open' | 'half-open'; consecutiveFailures: number };
  endpoints: Array<{ endpoint: string; requests: number; successes: number; failures: number; averageLatency: number }>;
  recentRequests: APIRequestSample[];
}
export class APIContractError extends Error {
  endpoint?: string;
  issues: string[];
  data: unknown;
}
export class CircuitOpenError extends Error {}
export interface APIClient {
  request<T = unknown>(path: string, options?: APIRequestOptions): Promise<T>;
  get<T = unknown>(path: string, options?: APIRequestOptions): Promise<T>;
  post<T = unknown>(path: string, body?: unknown, options?: APIRequestOptions): Promise<T>;
  put<T = unknown>(path: string, body?: unknown, options?: APIRequestOptions): Promise<T>;
  patch<T = unknown>(path: string, body?: unknown, options?: APIRequestOptions): Promise<T>;
  delete<T = unknown>(path: string, options?: APIRequestOptions): Promise<T>;
  insights(): APIInsights;
  endpointInsights(path: string, method?: string): (APIInsights['endpoints'][number] & { successRate: number }) | null;
  health(options?: APIHealthOptions): APIHealthReport;
  resetInsights(): void;
  resetCircuitBreaker(): void;
  readonly circuitState: 'closed' | 'open' | 'half-open';
}
export declare function createAPI(options?: APIOptions): APIClient;
