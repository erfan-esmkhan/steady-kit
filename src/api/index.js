import { createHttpClient, HttpError } from '../http/index.js';

export class APIContractError extends Error {
  constructor(message, { endpoint, issues = [], data } = {}) {
    super(message);
    this.name = 'APIContractError';
    this.endpoint = endpoint;
    this.issues = issues;
    this.data = data;
  }
}

export class CircuitOpenError extends Error {
  constructor(message = 'The circuit breaker is open; request was not sent') {
    super(message);
    this.name = 'CircuitOpenError';
  }
}

function endpointKey(method, path) {
  return `${method.toUpperCase()} ${path}`;
}

function matchesType(value, type) {
  if (type === 'null') return value === null;
  if (type === 'array') return Array.isArray(value);
  if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  return typeof value === type;
}

function validateValue(value, schema, path, issues) {
  if (schema === null || schema === undefined) return;
  if (typeof schema === 'function') {
    if (!schema(value)) issues.push(`${path}: custom validator rejected value`);
    return;
  }
  if (Array.isArray(schema.enum) && !schema.enum.some(item => Object.is(item, value))) {
    issues.push(`${path}: expected one of ${schema.enum.map(String).join(', ')}`);
    return;
  }
  if (schema.nullable && value === null) return;
  if (schema.type && !matchesType(value, schema.type)) {
    issues.push(`${path}: expected ${schema.type}, received ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`);
    return;
  }
  if (schema.type === 'array' && schema.items && Array.isArray(value)) {
    value.forEach((item, index) => validateValue(item, schema.items, `${path}[${index}]`, issues));
  }
  if (schema.type === 'object' && value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of schema.required ?? []) {
      if (!Object.prototype.hasOwnProperty.call(value, key)) issues.push(`${path}.${key}: required property is missing`);
    }
    for (const [key, childSchema] of Object.entries(schema.properties ?? {})) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        validateValue(value[key], childSchema, `${path}.${key}`, issues);
      }
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!Object.prototype.hasOwnProperty.call(schema.properties ?? {}, key)) {
          issues.push(`${path}.${key}: unexpected property`);
        }
      }
    }
  }
}

function percentile(values, ratio) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)];
}

export function createAPI(options = {}) {
  const {
    baseURL = '',
    timeout = 10000,
    headers,
    fetchImpl,
    retry = {},
    circuitBreaker = {},
    contract = {},
    monitoring = {},
    dedupe = false
  } = options;

  const threshold = circuitBreaker.threshold ?? 5;
  const resetTimeout = circuitBreaker.resetTimeout ?? 10000;
  const maxSamples = monitoring.maxSamples ?? 500;
  if (!Number.isInteger(threshold) || threshold < 1) throw new RangeError('circuitBreaker.threshold must be a positive integer');
  if (!Number.isFinite(resetTimeout) || resetTimeout < 0) throw new RangeError('circuitBreaker.resetTimeout must be a non-negative number');
  if (!Number.isInteger(maxSamples) || maxSamples < 1) throw new RangeError('monitoring.maxSamples must be a positive integer');

  const client = createHttpClient({
    baseURL,
    timeout,
    headers,
    fetchImpl,
    retries: retry.attempts ?? 0,
    retryDelay: retry.delay ?? 250,
    maxRetryDelay: retry.maxDelay ?? 5000,
    retryUnsafe: retry.retryUnsafe ?? false
  });

  const samples = [];
  const inFlight = new Map();
  const endpointStats = new Map();
  let totalRequests = 0;
  let successes = 0;
  let failures = 0;
  let consecutiveFailures = 0;
  let breakerState = 'closed';
  let openedAt = 0;
  let halfOpenProbe = false;

  function emit(type, detail) {
    if (monitoring.enabled === false) return;
    try { monitoring.onEvent?.({ type, timestamp: Date.now(), ...detail }); } catch {}
  }

  function record(method, path, startedAt, status, error) {
    const duration = Math.max(0, Date.now() - startedAt);
    const key = endpointKey(method, path);
    totalRequests += 1;
    if (error) failures += 1;
    else successes += 1;
    const current = endpointStats.get(key) ?? { endpoint: key, requests: 0, successes: 0, failures: 0, totalDuration: 0 };
    current.requests += 1;
    current.totalDuration += duration;
    if (error) current.failures += 1;
    else current.successes += 1;
    endpointStats.set(key, current);
    samples.push({ method, path, status: status ?? null, duration, ok: !error, error: error?.name ?? null, timestamp: Date.now() });
    if (samples.length > maxSamples) samples.shift();
    emit(error ? 'request:error' : 'request:success', { method, path, status: status ?? null, duration, error: error?.message });
  }

  function checkContract(method, path, data) {
    if (contract.validateResponses === false) return;
    const schema = contract.endpoints?.[endpointKey(method, path)];
    if (!schema) return;
    const issues = [];
    validateValue(data, schema, '$', issues);
    if (issues.length) {
      throw new APIContractError(`Response contract failed for ${endpointKey(method, path)}`, {
        endpoint: endpointKey(method, path), issues, data
      });
    }
  }

  function beforeRequest() {
    if (circuitBreaker.enabled === false) return;
    if (breakerState === 'open') {
      if (Date.now() - openedAt < resetTimeout) throw new CircuitOpenError();
      breakerState = 'half-open';
      halfOpenProbe = false;
      emit('circuit:half-open', {});
    }
    if (breakerState === 'half-open') {
      if (halfOpenProbe) throw new CircuitOpenError('The circuit breaker is testing a recovery request');
      halfOpenProbe = true;
    }
  }

  function onSuccess() {
    if (circuitBreaker.enabled === false) return;
    consecutiveFailures = 0;
    if (breakerState !== 'closed') emit('circuit:closed', {});
    breakerState = 'closed';
    halfOpenProbe = false;
  }

  function onFailure() {
    if (circuitBreaker.enabled === false) return;
    consecutiveFailures += 1;
    halfOpenProbe = false;
    if (breakerState === 'half-open' || consecutiveFailures >= threshold) {
      breakerState = 'open';
      openedAt = Date.now();
      emit('circuit:open', { failures: consecutiveFailures });
    }
  }

  async function request(path, requestOptions = {}) {
    const method = String(requestOptions.method ?? 'GET').toUpperCase();
    const normalizedPath = String(path);
    const key = endpointKey(method, normalizedPath);
    const shouldDedupe = requestOptions.dedupe ?? (dedupe && method === 'GET');
    const dedupeKey = `${key} ${JSON.stringify(requestOptions.headers ?? {})}`;
    if (shouldDedupe && inFlight.has(dedupeKey)) return inFlight.get(dedupeKey);

    const task = (async () => {
      beforeRequest();
      const startedAt = Date.now();
      emit('request:start', { method, path: normalizedPath });
      try {
        const data = await client.request(normalizedPath, requestOptions);
        checkContract(method, normalizedPath, data);
        onSuccess();
        record(method, normalizedPath, startedAt, undefined, null);
        return data;
      } catch (error) {
        onFailure();
        record(method, normalizedPath, startedAt, error instanceof HttpError ? error.status : undefined, error);
        emit('request:failure-detail', { method, path: normalizedPath, message: error?.message, name: error?.name });
        throw error;
      }
    })();

    if (shouldDedupe) {
      inFlight.set(dedupeKey, task);
      task.finally(() => {
        if (inFlight.get(dedupeKey) === task) inFlight.delete(dedupeKey);
      }).catch(() => {});
    }
    return task;
  }

  function insights() {
    const durations = samples.map(item => item.duration);
    return {
      requests: totalRequests,
      successes,
      failures,
      successRate: totalRequests === 0 ? 100 : Number(((successes / totalRequests) * 100).toFixed(2)),
      averageLatency: durations.length ? Number((durations.reduce((sum, value) => sum + value, 0) / durations.length).toFixed(2)) : 0,
      p95Latency: percentile(durations, 0.95),
      circuitBreaker: { state: breakerState, consecutiveFailures },
      endpoints: [...endpointStats.values()].map(item => ({
        endpoint: item.endpoint,
        requests: item.requests,
        successes: item.successes,
        failures: item.failures,
        averageLatency: Number((item.totalDuration / item.requests).toFixed(2))
      })),
      recentRequests: samples.slice(-20).reverse()
    };
  }

  function endpointInsights(path, method = 'GET') {
    const key = endpointKey(method, path);
    const item = endpointStats.get(key);
    if (!item) return null;
    return {
      endpoint: item.endpoint,
      requests: item.requests,
      successes: item.successes,
      failures: item.failures,
      successRate: Number(((item.successes / item.requests) * 100).toFixed(2)),
      averageLatency: Number((item.totalDuration / item.requests).toFixed(2))
    };
  }

  function resetInsights() {
    samples.length = 0;
    endpointStats.clear();
    totalRequests = 0;
    successes = 0;
    failures = 0;
  }

  function health({ maxFailureRate = 0.1, maxP95Latency = 1000, minRequests = 1 } = {}) {
    if (!Number.isFinite(maxFailureRate) || maxFailureRate < 0 || maxFailureRate > 1) {
      throw new RangeError('maxFailureRate must be between 0 and 1');
    }
    if (!Number.isFinite(maxP95Latency) || maxP95Latency < 0) {
      throw new RangeError('maxP95Latency must be a non-negative number');
    }
    if (!Number.isInteger(minRequests) || minRequests < 1) {
      throw new RangeError('minRequests must be a positive integer');
    }
    const report = insights();
    const failureRate = report.requests === 0 ? 0 : report.failures / report.requests;
    const checks = {
      circuitBreaker: { ok: report.circuitBreaker.state === 'closed', state: report.circuitBreaker.state },
      failureRate: { ok: report.requests < minRequests || failureRate <= maxFailureRate, value: failureRate, threshold: maxFailureRate },
      latency: { ok: totalRequests < minRequests || report.p95Latency <= maxP95Latency, p95: report.p95Latency, threshold: maxP95Latency }
    };
    const ok = Object.values(checks).every(check => check.ok);
    return { status: ok ? 'healthy' : 'unhealthy', checkedAt: Date.now(), checks, metrics: report };
  }

  function resetCircuitBreaker() {
    const wasOpen = breakerState !== 'closed';
    breakerState = 'closed';
    consecutiveFailures = 0;
    openedAt = 0;
    halfOpenProbe = false;
    if (wasOpen) emit('circuit:closed', { reason: 'manual-reset' });
  }

  return Object.freeze({
    request,
    get: (path, requestOptions) => request(path, { ...requestOptions, method: 'GET' }),
    post: (path, body, requestOptions) => request(path, { ...requestOptions, method: 'POST', body }),
    put: (path, body, requestOptions) => request(path, { ...requestOptions, method: 'PUT', body }),
    patch: (path, body, requestOptions) => request(path, { ...requestOptions, method: 'PATCH', body }),
    delete: (path, requestOptions) => request(path, { ...requestOptions, method: 'DELETE' }),
    insights,
    endpointInsights,
    health,
    resetInsights,
    resetCircuitBreaker,
    get circuitState() { return breakerState; }
  });
}
