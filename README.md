<!-- markdownlint-disable MD033 -->
<div align="center">

# SteadyKit

### Build APIs that stay reliable.

A modular, dependency-free JavaScript toolkit for API engineering, resilience, observability, and everyday development.

[![npm version](https://img.shields.io/npm/v/steady-kit?color=cb3837&logo=npm)](https://www.npmjs.com/package/steady-kit)
[![npm downloads](https://img.shields.io/npm/dm/steady-kit)](https://www.npmjs.com/package/steady-kit)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-supported-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](./package.json)

[Documentation](#-documentation) · [Getting started](#-getting-started) · [npm](https://www.npmjs.com/package/steady-kit) · [Issues](https://github.com/erfan-esmkhan/steady-kit/issues)

</div>

---

## ✨ What is SteadyKit?

SteadyKit helps JavaScript developers build applications that deal with APIs more confidently. It brings together a Fetch-based HTTP client, response contract validation, retry handling, circuit breaking, request insights, health checks, caching, and practical utility modules.

Instead of wiring the same reliability helpers into every project, you can use a small set of consistent, focused APIs. SteadyKit runs locally in your application: request metrics are kept in memory and are not sent to a hosted dashboard.

> **Project status:** SteadyKit is actively evolving. The API Platform is in early development; review the release notes and test it in your environment before relying on it in production.

## Why SteadyKit?

- **Reliability built in** — timeouts, retries, cancellation, and circuit breaking.
- **Know what your API is doing** — request counts, failures, latency, p95, and endpoint-level metrics.
- **Catch response drift early** — validate API responses against lightweight contracts.
- **Reduce unnecessary work** — de-duplicate concurrent GET requests and cache reusable results.
- **Use only what you need** — modular entry points for API, HTTP, cache, and utilities.
- **Keep your stack lean** — zero runtime dependencies and native platform APIs.

## 📦 Installation

```bash
npm install steady-kit
```

## 🚀 Getting started

Create an API client and make your first request:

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

## 🧭 Documentation

- [API Platform](#-api-platform)
- [Response contracts](#response-contracts)
- [Circuit breaker](#circuit-breaker)
- [Monitoring and insights](#monitoring--insights)
- [Health checks](#health-checks)
- [Request de-duplication](#request-de-duplication)
- [HTTP client](#http-client)
- [Cache](#cache)
- [Utility modules](#utility-modules)
- [TypeScript](#typescript)
- [Compatibility](#compatibility)
- [Development](#development)
- [Contributing](#contributing)
- [Support the project](#-support-the-project)

## 🛡️ API Platform

The API Platform is the higher-level interface for common API integration needs.

| Capability | What it does |
| --- | --- |
| HTTP methods | `get`, `post`, `put`, `patch`, `delete`, and generic `request` |
| Retry and timeout | Configures request retry behavior and time limits |
| Response contracts | Checks response types, required fields, nested properties, and allowed values |
| Circuit breaker | Prevents repeated calls while an upstream service is failing |
| Monitoring | Tracks request outcomes, durations, and endpoint summaries |
| Health checks | Evaluates failure rate, p95 latency, and circuit state |
| De-duplication | Shares matching in-flight GET requests when enabled |

### Response contracts

Define the response shape expected from an endpoint. A mismatch throws an `APIContractError` containing an endpoint and a list of validation issues.

```js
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
    console.error(error.endpoint, error.issues);
  }
}
```

Supported schema keywords: `type`, `nullable`, `enum`, `required`, `properties`, `items`, and `additionalProperties`. Property schemas may also use custom predicate functions. Contract keys use the exact method and path, such as `GET /users/12`.

### Circuit breaker

A circuit breaker temporarily stops requests after repeated failures. After the reset timeout, it allows a recovery probe.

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
  await api.get('/users');
} catch (error) {
  if (error.name === 'CircuitOpenError') {
    console.warn('The API is temporarily unavailable');
  }
}
```

The breaker is scoped to a client instance and supports `closed`, `open`, and `half-open` states. A successful recovery probe closes it; a failed probe opens it again.

### Monitoring & insights

```js
const report = api.insights();

console.log(report.requests);
console.log(report.successRate);
console.log(report.averageLatency);
console.log(report.p95Latency);
console.table(report.endpoints);
console.table(report.recentRequests);
```

Inspect one endpoint independently:

```js
const usersMetrics = api.endpointInsights('/users');
console.log(usersMetrics);
// null is returned when this endpoint has no recorded requests.
```

Metrics are kept in memory. The recent sample window is bounded by `monitoring.maxSamples` (default: `500`); aggregate request counters and endpoint summaries are maintained for the lifetime of the client until `api.resetInsights()` is called.

Subscribe to lifecycle events with `monitoring.onEvent`:

```js
const api = createAPI({
  monitoring: {
    onEvent(event) {
      console.log(event.type, event);
    }
  }
});
```

### Health checks

Evaluate the current client using its collected metrics:

```js
const health = api.health({
  maxFailureRate: 0.1,
  maxP95Latency: 800,
  minRequests: 5
});

if (health.status !== 'healthy') {
  console.warn('API health needs attention', health.checks);
}

// Use after investigating and addressing the upstream issue:
api.resetCircuitBreaker();
```

Health checks are local evaluations, not external network probes. Until `minRequests` have been recorded, failure-rate and latency checks remain non-blocking. An open or half-open circuit is always reported as unhealthy.

## 🌐 HTTP client

Use the lower-level HTTP module when you do not need the API Platform:

```js
import { createHttpClient } from 'steady-kit/http';

const http = createHttpClient({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retries: 2
});

const users = await http.get('/users');
```

The client supports JSON request and response handling, configurable timeouts, AbortSignal cancellation, structured `HttpError` objects, and retries for safe HTTP methods by default. Retrying unsafe methods is opt-in with `retryUnsafe: true`.

## 🗃️ Cache

```js
import { createCache } from 'steady-kit/cache';

const cache = createCache({ ttl: 30_000, maxEntries: 200 });

const config = await cache.remember('config', async () => {
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('Could not load config');
  return response.json();
});
```

The in-memory cache supports TTL expiration, LRU eviction, statistics, per-entry TTL, and de-duplication of concurrent loads for the same key.

## 🧰 Utility modules

Import focused modules instead of pulling every helper into your application.

| Module | Import path | Includes |
| --- | --- | --- |
| API Platform | `steady-kit/api` | Contracts, circuit breaker, insights, health checks |
| HTTP | `steady-kit/http` | Fetch client, timeout, retry, HTTP errors |
| Cache | `steady-kit/cache` | TTL/LRU cache and load de-duplication |
| Async | `steady-kit/async` | Retry, timeout, concurrency, debounce, throttle |
| Array | `steady-kit/array` | Grouping, chunking, partitioning, flattening |
| Object | `steady-kit/object` | Nested paths, pick/omit, deep comparison |
| String | `steady-kit/string` | Slugs, case conversion, escaping |
| Number | `steady-kit/number` | Clamping, rounding, ranges, statistics |
| Validation | `steady-kit/validation` | Common value and format checks |
| Browser | `steady-kit/browser` | Clipboard, storage, downloads, URL parameters |
| Node.js | `steady-kit/node` | File and directory helpers |

The `steady-kit/node` entry point uses Node.js built-ins and should not be imported into browser bundles.

## 🔷 TypeScript

Type declarations are included in the package.

```ts
import { createAPI } from 'steady-kit';

const api = createAPI({ baseURL: 'https://api.example.com' });
const users = await api.get<Array<{ id: number; name: string }>>('/users');

const endpointStats = api.endpointInsights('/users');
const health = api.health({ maxFailureRate: 0.05 });
```

API Platform types include `APIOptions`, `APIClient`, `APIInsights`, `APIHealthOptions`, `APIHealthReport`, `APIContractSchema`, `APIContractError`, and `CircuitOpenError`.

## Compatibility

- Node.js 18 or newer.
- Modern browsers with Fetch, AbortController, Headers, and Response support.
- ESM and CommonJS builds.
- TypeScript declarations included.
- Zero runtime dependencies.

## Development

```bash
git clone https://github.com/erfan-esmkhan/steady-kit.git
cd steady-kit
npm install
npm test
npm run build
npm run release:check
```

The build script invokes the locally installed TypeScript compiler through Node.js, including on Windows.

## Contributing

Bug reports, ideas, and pull requests are welcome. For behavior changes, please add or update tests. Before submitting a pull request, run:

```bash
npm test
npm run build
```

Please describe the motivation, behavior change, and any compatibility impact in your pull request.

## ⭐ Support the project

If SteadyKit is useful to you, the best way to support its development is to **give the repository a GitHub star**. It costs nothing, helps more developers discover the project, and motivates continued improvements.

**Your star is the donation that keeps this project moving.** ⭐

[⭐ Give SteadyKit a star on GitHub](https://github.com/erfan-esmkhan/steady-kit)

You can also help by reporting bugs, suggesting features, sharing the package, or contributing code.

## License

MIT — see [LICENSE](./LICENSE).
