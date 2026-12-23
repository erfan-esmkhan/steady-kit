const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export class HttpError extends Error {
  constructor(message, { status = 0, data = null, response = null, cause } = {}) {
    super(message, { cause });
    this.name = 'HttpError';
    this.status = status;
    this.data = data;
    this.response = response;
  }
}

function joinURL(baseURL, path) {
  if (/^https?:\/\//i.test(path)) return path;
  if (!baseURL) return path;
  return `${baseURL.replace(/\/+$/, '')}/${String(path).replace(/^\/+/, '')}`;
}

function abortableDelay(ms, signal) {
  if (signal?.aborted) return Promise.reject(signal.reason ?? new Error('The operation was aborted'));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(done, ms);
    function done() { signal?.removeEventListener('abort', abort); resolve(); }
    function abort() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      reject(signal.reason ?? new Error('The operation was aborted'));
    }
    signal?.addEventListener('abort', abort, { once: true });
  });
}

async function parseResponse(response) {
  if (response.status === 204 || response.status === 205) return null;
  const text = await response.text();
  if (!text) return null;
  const type = response.headers.get('content-type') ?? '';
  if (type.includes('json')) {
    try { return JSON.parse(text); }
    catch (cause) {
      throw new HttpError('The server returned invalid JSON', {
        status: response.status, data: text, response, cause
      });
    }
  }
  return text;
}

export function createHttpClient({
  baseURL = '',
  headers: defaultHeaders = {},
  timeout = 10000,
  retries = 0,
  retryDelay = 250,
  maxRetryDelay = 5000,
  retryUnsafe = false,
  fetchImpl = globalThis.fetch
} = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A Fetch-compatible implementation is required');
  if (!Number.isFinite(timeout) || timeout < 0) throw new RangeError('timeout must be a non-negative number');
  if (!Number.isInteger(retries) || retries < 0) throw new RangeError('retries must be a non-negative integer');

  async function request(path, options = {}) {
    const method = String(options.method ?? 'GET').toUpperCase();
    const canRetry = retryUnsafe || SAFE_METHODS.has(method);
    const requestedRetries = options.retries ?? retries;
    if (!Number.isInteger(requestedRetries) || requestedRetries < 0) {
      throw new RangeError('retries must be a non-negative integer');
    }
    const attempts = canRetry ? requestedRetries : 0;
    const url = joinURL(options.baseURL ?? baseURL, String(path));
    let lastError;

    for (let attempt = 0; attempt <= attempts; attempt += 1) {
      if (options.signal?.aborted) throw options.signal.reason ?? new Error('The operation was aborted');
      const controller = new AbortController();
      const onAbort = () => controller.abort(options.signal.reason);
      options.signal?.addEventListener('abort', onAbort, { once: true });
      const timeoutMs = options.timeout ?? timeout;
      const timer = timeoutMs > 0
        ? setTimeout(() => controller.abort(new Error(`Request timed out after ${timeoutMs}ms`)), timeoutMs)
        : null;

      try {
        const headers = new Headers(defaultHeaders);
        new Headers(options.headers).forEach((value, key) => headers.set(key, value));
        let body = options.body;
        if (body !== undefined && body !== null && typeof body === 'object' &&
            !(body instanceof FormData) && !(body instanceof URLSearchParams) &&
            !(typeof Blob !== 'undefined' && body instanceof Blob) &&
            !(body instanceof ArrayBuffer)) {
          body = JSON.stringify(body);
          if (!headers.has('content-type')) headers.set('content-type', 'application/json');
        }
        const response = await fetchImpl(url, {
          ...options,
          method,
          headers,
          body,
          signal: controller.signal
        });
        const data = await parseResponse(response);
        if (!response.ok) {
          throw new HttpError(`HTTP ${response.status} ${response.statusText}`.trim(), {
            status: response.status, data, response
          });
        }
        return data;
      } catch (error) {
        lastError = error;
        const timedOut = controller.signal.aborted && !options.signal?.aborted;
        const retryable = !(error instanceof HttpError) || RETRYABLE_STATUS.has(error.status) || timedOut;
        if (attempt >= attempts || !retryable || options.signal?.aborted) throw error;
      } finally {
        if (timer) clearTimeout(timer);
        options.signal?.removeEventListener('abort', onAbort);
      }

      const wait = Math.min(retryDelay * (2 ** attempt), maxRetryDelay);
      await abortableDelay(wait, options.signal);
    }
    throw lastError;
  }

  return Object.freeze({
    request,
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' })
  });
}
