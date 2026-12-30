<div align="center">

# SteadyKit

### Make APIs Reliable.

A lightweight, modular JavaScript toolkit for API engineering, application reliability, and everyday development — built for modern Node.js and browsers.

[![npm version](https://img.shields.io/npm/v/steady-kit?color=cb3837&label=npm)](https://www.npmjs.com/package/steady-kit)
[![npm downloads](https://img.shields.io/npm/dm/steady-kit)](https://www.npmjs.com/package/steady-kit)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](./package.json)

[**Documentation**](#table-of-contents) · [**npm**](https://www.npmjs.com/package/steady-kit) · [**GitHub**](https://github.com/erfan-esmkhan/steady-kit) · [**Report an issue**](https://github.com/erfan-esmkhan/steady-kit/issues)

</div>

---

## What is SteadyKit?

SteadyKit is a modular toolkit for building more reliable JavaScript applications and API integrations. It combines a Fetch-based HTTP client with response contract checks, circuit breaking, request insights, caching, async utilities, and everyday helpers.

It is designed to make common API failure modes easier to detect and handle without requiring a hosted service or runtime dependencies.

> **Project status:** The API Platform is an early release. Review the documented behavior and run the test suite in your target environment before adopting it in production.

## Why SteadyKit?

- **API visibility:** inspect request counts, failures, latency, and endpoint-level summaries.
- **Contract guard:** catch missing fields and unexpected response types before they silently break application code.
- **Resilience:** configure retries and an optional circuit breaker.
- **Less duplicate work:** optionally share concurrent GET requests.
- **Modular by design:** import only the capabilities you need.
- **Dependency-free at runtime:** built on platform APIs and Node.js built-ins.

## Installation

```bash
npm install steady-kit
```

## Quick start: API Platform

```js
import { createAPI } from 'steady-kit';

const api = createAPI({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retry: {
    attempts: 2,
    delay: 250,
    maxDelay: 2000
  },
  circuitBreaker: {
    enabled: true,
    threshold: 5,
    resetTimeout: 10000
  },
  monitoring: {
    enabled: true
  },
  dedupe: true
});

const users = await api.get('/users');
console.log(users);

console.log(api.insights());
```

## API Contract Guard

Define the response shape you expect for an endpoint. SteadyKit checks the returned data and throws an `APIContractError` with actionable issues if the contract does not match.

```js
import { createAPI } from 'steady-kit';

const api = createAPI({
  baseURL: 'https://api.example.com',
  contract: {
    endpoints: {
      'GET /users/12': {
        type: 'object',
        required: ['id', 'name', 'active'],
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          active: { type: 'boolean' }
        }
      }
    }
  }
});

try {
  const user = await api.get('/users/12');
} catch (error) {
  if (error.name === 'APIContractError') {
    console.error(error.issues);
  }
}
```

Supported schema keywords: `type`, `nullable`, `enum`, `required`, `properties`, `items`, and `additionalProperties`. A property schema may also be a custom predicate function.

Contract keys use the exact method and path, such as `GET /users/12`. Response validation is enabled when a matching endpoint schema is provided; set `contract.validateResponses: false` to disable it.

## Circuit Breaker

Stop sending requests after repeated failures, then allow a recovery probe after the reset timeout.

```js
const api = createAPI({
  baseURL: 'https://api.example.com',
  circuitBreaker: {
    enabled: true,
    threshold: 5,
    resetTimeout: 15000
  }
});

try {
  await api.get('/health');
} catch (error) {
  if (error.name === 'CircuitOpenError') {
    console.log('Request skipped: service is temporarily unavailable');
  }
}
```

The breaker is scoped to one API client instance. It starts closed, opens after the configured consecutive failure threshold, and permits one probe after the reset timeout. A successful probe closes it; a failed probe opens it again. Set `enabled: false` to disable it.

## Request Insights

```js
const report = api.insights();

console.log(report.requests);
console.log(report.successRate);
console.log(report.averageLatency);
console.log(report.p95Latency);
console.table(report.endpoints);
console.table(report.recentRequests);
```

Insights are held in memory and bounded by `monitoring.maxSamples` (default: 500). They are not sent to an external service. Use `monitoring.onEvent` to receive lifecycle events, or `api.resetInsights()` to clear collected metrics.

### Health checks and circuit recovery

Use `api.health()` to evaluate the current client against failure-rate, p95-latency, and circuit-breaker thresholds. The returned report includes the checks and the metrics snapshot used to calculate the result.

```js
const health = api.health({
  maxFailureRate: 0.1,
  maxP95Latency: 800,
  minRequests: 5
});

if (health.status !== 'healthy') {
  console.warn('API health needs attention', health.checks);
}

// After an operator has addressed the upstream issue:
api.resetCircuitBreaker();
```

Health checks are local evaluations, not network probes. With fewer than `minRequests` samples, failure-rate and latency checks remain non-blocking; an open circuit breaker is always unhealthy. `resetCircuitBreaker()` manually closes the breaker and clears its consecutive-failure counter.

## Request de-duplication

Enable `dedupe: true` to share an in-flight GET request when concurrent calls use the same path and headers. You can override this per request with `{ dedupe: false }`. This is an in-memory optimization for one client instance, not a persistent cache.

## HTTP client

For lower-level control, use the focused HTTP module:

```js
import { createHttpClient } from 'steady-kit/http';

const http = createHttpClient({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retries: 2
});

const users = await http.get('/users');
```

The HTTP client supports JSON request/response handling, timeouts, cancellation, structured `HttpError` objects, and safe-method retries. Retrying unsafe methods is opt-in.

## Cache

```js
import { createCache } from 'steady-kit/cache';

const cache = createCache({ ttl: 30_000, maxEntries: 200 });
const config = await cache.remember('config', async () => {
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('Could not load config');
  return response.json();
});
```

The cache is process-local and provides TTL expiration, LRU eviction, statistics, and in-flight load de-duplication.

## Modules

| Module | Import | Purpose |
| --- | --- | --- |
| API Platform | `steady-kit/api` | Contracts, circuit breaker, insights, GET de-duplication |
| HTTP | `steady-kit/http` | Fetch client, timeout, retry, HTTP errors |
| Cache | `steady-kit/cache` | TTL/LRU cache and request de-duplication |
| Async | `steady-kit/async` | Retry, timeout, concurrency, debounce, throttle |
| Array | `steady-kit/array` | Grouping, chunking, partitioning, flattening |
| Object | `steady-kit/object` | Nested paths, pick/omit, deep comparison |
| String | `steady-kit/string` | Slugs, case conversion, escaping |
| Number | `steady-kit/number` | Clamping, rounding, ranges, statistics |
| Validation | `steady-kit/validation` | Common value and format checks |
| Browser | `steady-kit/browser` | Clipboard, storage, downloads, URL parameters |
| Node.js | `steady-kit/node` | File and directory helpers |

## TypeScript

Type declarations are included. The API Platform exports `APIOptions`, `APIClient`, `APIInsights`, `APIContractSchema`, `APIContractError`, and `CircuitOpenError`.

```ts
import { createAPI } from 'steady-kit';

const api = createAPI({ baseURL: 'https://api.example.com' });
const users = await api.get<Array<{ id: number; name: string }>>('/users');
```

## Compatibility

- Node.js 18 or newer.
- Modern browsers with Fetch, AbortController, Headers, and Response support.
- ESM and CommonJS builds.
- TypeScript declarations included.
- Zero runtime dependencies.

The `steady-kit/node` entry point uses Node.js built-ins and must not be imported into browser bundles.

## Development

```bash
git clone https://github.com/erfan-esmkhan/steady-kit.git
cd steady-kit
npm install
npm test
npm run build
npm run release:check
```

The build script invokes the locally installed TypeScript compiler through the current Node.js executable, including on Windows.

## Contributing

Issues, bug reports, and pull requests are welcome. Please include tests for behavior changes and run `npm test` and `npm run build` before opening a pull request.

## License

MIT
