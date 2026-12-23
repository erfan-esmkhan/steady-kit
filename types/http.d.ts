export interface HttpClientOptions {
  baseURL?: string;
  headers?: HeadersInit;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  maxRetryDelay?: number;
  retryUnsafe?: boolean;
  fetchImpl?: typeof fetch;
}
export interface HttpRequestOptions extends Omit<RequestInit, 'method'> {
  method?: string;
  baseURL?: string;
  timeout?: number;
  retries?: number;
}
export class HttpError extends Error {
  status: number;
  data: unknown;
  response: Response | null;
}
export interface HttpClient {
  request<T = unknown>(path: string, options?: HttpRequestOptions): Promise<T>;
  get<T = unknown>(path: string, options?: HttpRequestOptions): Promise<T>;
  post<T = unknown>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  put<T = unknown>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  patch<T = unknown>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  delete<T = unknown>(path: string, options?: HttpRequestOptions): Promise<T>;
}
export declare function createHttpClient(options?: HttpClientOptions): HttpClient;
