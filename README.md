<div align="center">

# SteadyKit

### Less Code. More Productivity.

A lightweight, modular JavaScript toolkit for everyday utilities and application reliability — built for modern Node.js and browsers.

[![npm version](https://img.shields.io/npm/v/steady-kit?color=cb3837&label=npm)](https://www.npmjs.com/package/steady-kit)
[![npm downloads](https://img.shields.io/npm/dm/steady-kit)](https://www.npmjs.com/package/steady-kit)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](./package.json)

[**Documentation**](#table-of-contents) · [**npm**](https://www.npmjs.com/package/steady-kit) · [**GitHub**](https://github.com/erfan-esmkhan/steady-kit) · [**Report an issue**](https://github.com/erfan-esmkhan/steady-kit/issues)

</div>

---

## Overview

SteadyKit brings frequently repeated JavaScript tasks together in one small, consistent, modular package. It helps you work with collections, objects, strings, asynchronous operations, HTTP requests, caching, validation, and environment-specific APIs without adding runtime dependencies.

Use the root package for general-purpose utilities, or import a focused module when you only need a specific capability.

> **Project status:** SteadyKit is under active early-stage development. The public API may evolve before version 1.0.0. Review the behavior notes and test the package in your target environment before adopting it in production.

## Table of contents

- [Why SteadyKit](#why-steadykit)
- [Features](#features)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Modules](#modules)
- [API overview](#api-overview)
- [Practical examples](#practical-examples)
- [HTTP client](#http-client)
- [Cache](#cache)
- [Behavior notes](#behavior-notes)
- [TypeScript](#typescript)
- [Compatibility](#compatibility)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## Why SteadyKit?

Most applications end up reimplementing the same small helpers: grouping records, normalizing text, retrying asynchronous work, validating input, or handling browser and file-system APIs.

SteadyKit gives these recurring tasks a focused home:

- **Less repetition:** reusable helpers for common application code.
- **Small surface area:** import only the modules you need.
- **Environment-aware:** browser and Node.js APIs live in dedicated entry points.
- **Reliability primitives:** built-in HTTP retry behavior and an in-memory cache.
- **Dependency-light:** zero runtime dependencies.

## Features

- 10 focused modules for arrays, objects, strings, numbers, async workflows, HTTP, caching, validation, browsers, and Node.js.
- ESM and CommonJS support.
- TypeScript declarations included.
- Zero runtime dependencies.
- Modular subpath exports.
- Automated tests with Node.js' built-in test runner.
- Node.js 18 or newer.

## Installation

Install SteadyKit from npm:

```bash
npm install steady-kit
```

Other package managers:

```bash
pnpm add steady-kit
# or
yarn add steady-kit
# or
bun add steady-kit
```

## Quick start

### ES modules

```js
import { chunk, uniqueBy, slugify } from 'steady-kit';

const pages = chunk([1, 2, 3, 4, 5], 2);
// [[1, 2], [3, 4], [5]]

const users = uniqueBy(
  [
    { id: 1, name: 'Ada' },
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Grace' }
  ],
  'id'
);
// Keeps the first item for each id.

const slug = slugify('A Practical JavaScript Toolkit');
// 'a-practical-javascript-toolkit'
```

### CommonJS

```js
const { chunk, slugify } = require('steady-kit');

console.log(chunk([1, 2, 3, 4, 5], 2));
console.log(slugify('Hello, SteadyKit!'));
```

## Modules

SteadyKit provides dedicated entry points so you can keep imports focused.

| Module | Import | What it provides |
| --- | --- | --- |
| Array | `steady-kit/array` | Chunking, grouping, partitioning, shuffling and flattening |
| Object | `steady-kit/object` | Picking, omitting, nested paths and deep comparison |
| String | `steady-kit/string` | Slugs, case conversion, truncation and HTML escaping |
| Number | `steady-kit/number` | Clamping, rounding, ranges and basic statistics |
| Async | `steady-kit/async` | Retries, timeouts, concurrency, debounce and throttle |
| HTTP | `steady-kit/http` | Fetch-based client, timeouts, retries and HTTP errors |
| Cache | `steady-kit/cache` | In-memory TTL/LRU cache and request de-duplication |
| Validation | `steady-kit/validation` | Common value and format checks |
| Browser | `steady-kit/browser` | Clipboard, storage, downloads and URL parameters |
| Node.js | `steady-kit/node` | File checks, JSON files, file sizes and directories |

Import from a module directly:

```js
import { groupBy } from 'steady-kit/array';
import { retry, promisePool } from 'steady-kit/async';
import { createHttpClient } from 'steady-kit/http';
import { createCache } from 'steady-kit/cache';
```

The root entry point also exports the environment-independent utilities, including the HTTP and Cache APIs. Use the dedicated `/browser` and `/node` entry points for environment-specific helpers.

## API overview

| Module | Exports |
| --- | --- |
| **Array** | `chunk`, `uniqueBy`, `groupBy`, `partition`, `shuffle`, `compact`, `flatten` |
| **Object** | `pick`, `omit`, `getPath`, `setPath`, `isPlainObject`, `deepEqual` |
| **String** | `slugify`, `truncate`, `capitalize`, `toCamelCase`, `toKebabCase`, `normalizeWhitespace`, `escapeHTML` |
| **Number** | `clamp`, `roundTo`, `randomInt`, `inRange`, `sum`, `average`, `median` |
| **Async** | `sleep`, `retry`, `withTimeout`, `promisePool`, `debounce`, `throttle` |
| **HTTP** | `createHttpClient`, `HttpError` |
| **Cache** | `createCache` |
| **Validation** | `isEmail`, `isURL`, `isNumeric`, `isEmpty`, `isValidJSON` |
| **Browser** | `copyText`, `getStorage`, `downloadBlob`, `getQueryParams` |
| **Node.js** | `fileExists`, `readJSON`, `writeJSON`, `getFileSize`, `ensureDirectory` |

## Practical examples

### Group records

```js
import { groupBy } from 'steady-kit/array';

const people = [
  { name: 'Ada', team: 'engineering' },
  { name: 'Grace', team: 'engineering' },
  { name: 'Linus', team: 'operations' }
];

const byTeam = groupBy(people, 'team');
```

### Safely read a nested value

```js
import { getPath } from 'steady-kit/object';

const user = {
  profile: {
    contact: { email: 'ada@example.com' }
  }
};

const email = getPath(
  user,
  'profile.contact.email',
  'unknown@example.com'
);
```

### Control asynchronous concurrency

```js
import { promisePool } from 'steady-kit/async';

const urls = ['/api/a', '/api/b', '/api/c', '/api/d'];

const responses = await promisePool(
  urls,
  url => fetch(url),
  { concurrency: 2 }
);
```

### Use browser helpers

```js
import {
  copyText,
  getStorage,
  getQueryParams
} from 'steady-kit/browser';

await copyText('Copied from SteadyKit');

const storage = getStorage('local');
const params = getQueryParams('?page=2&sort=latest');

console.log(params.get('page')); // '2'
```

Browser helpers require the relevant browser APIs and permissions. The Clipboard API, for example, generally requires a secure context such as HTTPS.

### Use Node.js file helpers

```js
import {
  ensureDirectory,
  readJSON,
  writeJSON
} from 'steady-kit/node';

await ensureDirectory('./data');
await writeJSON('./data/settings.json', { theme: 'dark' });

const settings = await readJSON('./data/settings.json');
console.log(settings.theme);
```

The `steady-kit/node` entry point uses Node.js built-in file-system modules. Do not import it into browser applications.

## HTTP client

The HTTP module provides a small Fetch-based client with shared configuration, JSON handling, timeouts, cancellation, and retry behavior.

```js
import { createHttpClient } from 'steady-kit/http';

const api = createHttpClient({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retries: 2,
  retryDelay: 300
});

const users = await api.get('/users');
const created = await api.post('/users', { name: 'Ada' });
```

The client parses JSON responses, serializes plain-object request bodies, and throws `HttpError` with the HTTP status and response data. It supports `AbortSignal` cancellation.

Retries use exponential backoff and are limited to safe HTTP methods by default. Enable retries for other methods only when the server operation is idempotent. A timeout aborts the request signal; the underlying operation must honor that signal to stop promptly.

## Cache

The Cache module provides an in-memory TTL/LRU cache and de-duplicates concurrent requests for the same key with `remember()`.

```js
import { createCache } from 'steady-kit/cache';

const cache = createCache({
  ttl: 30_000,
  maxEntries: 200
});

const settings = await cache.remember('settings', async () => {
  const response = await fetch('/api/settings');

  if (!response.ok) {
    throw new Error('Could not load settings');
  }

  return response.json();
});
```

The cache supports per-entry TTL, least-recently-used eviction, statistics, and in-flight request de-duplication. A TTL of `0` means entries do not expire automatically.

**Note:** this cache is process-local. It is not a replacement for Redis or another shared distributed cache.

## Behavior notes

A few implementation details are useful to know:

- **Array:** `uniqueBy` keeps the first item for each selected key. `groupBy` accepts a property key or selector function and returns an object with a null prototype. `shuffle` does not mutate the input. `flatten` defaults to a depth of `1`.
- **Object:** `getPath` supports dot paths, bracket notation, and path arrays; it returns the fallback when a path is missing or resolves to `undefined`. `setPath` returns a new top-level object and does not mutate the input. `deepEqual` supports common structures, arrays, `Date`, `RegExp`, and circular references, but is not a universal comparator for every built-in type.
- **String:** `slugify` uses Unicode-aware character handling. `truncate` includes the omission string within the requested maximum length.
- **Number:** `randomInt(min, max)` includes both endpoints and uses `Math.random` by default. It is not suitable for security-sensitive randomness. `average` and `median` return `NaN` for empty arrays.
- **Async:** `retry` performs up to `retries + 1` attempts; the attempt counter starts at `0`. `promisePool` preserves input order and stops scheduling new work after a worker rejects, although already-running workers may continue. `debounce` exposes `cancel()` and `flush()`; `throttle` exposes `cancel()`.
- **Validation:** `isEmail` is a practical format check, not full RFC validation. `isURL` uses the platform `URL` parser and defaults to `http:` and `https:`.
- **Browser:** `getStorage` returns `null` when storage is unavailable or access is blocked. `copyText` requires a supported Clipboard API and the relevant browser permission/context.
- **Node.js:** file helpers are asynchronous. `readJSON` propagates file-system and JSON parsing errors. `writeJSON` can create the parent directory when `createDirectory: true` is provided.

## TypeScript

TypeScript declaration files are included and resolve automatically when the package is installed in a TypeScript project.

```ts
import { chunk, uniqueBy } from 'steady-kit';

const pages: number[][] = chunk([1, 2, 3, 4], 2);

const uniqueUsers = uniqueBy(
  [{ id: 1 }, { id: 1 }, { id: 2 }],
  'id'
);
```

Environment-specific declarations are available through the matching subpaths:

```ts
import { getStorage } from 'steady-kit/browser';
import { readJSON } from 'steady-kit/node';
```

## Compatibility

| Environment | Support |
| --- | --- |
| Node.js | 18 or newer |
| Browsers | Modern browsers supporting ES modules and the native APIs used by the selected helper |
| Module formats | ESM and CommonJS |
| TypeScript | Declaration files included |

The root entry point is intended for environment-independent utilities. Import `steady-kit/browser` only in browser code and `steady-kit/node` only in Node.js code.

## Development

Clone the repository and install development dependencies:

```bash
git clone https://github.com/erfan-esmkhan/steady-kit.git
cd steady-kit
npm install
```

Available scripts:

| Command | Description |
| --- | --- |
| `npm test` | Run the test suite |
| `npm run test:coverage` | Run tests with Node.js coverage output |
| `npm run build` | Build ESM and CommonJS outputs |
| `npm run release:check` | Preview the files included in the npm package |

The GitHub Actions workflow runs tests and builds the package on Node.js 18, 20, and 22 for pushes and pull requests targeting `main` or `master`.

## Contributing

Contributions, bug reports, and improvement ideas are welcome.

1. Open an issue to report a bug or discuss a proposed change.
2. Create a focused branch for your work.
3. Add or update tests for changed behavior.
4. Run `npm test` and `npm run build` locally.
5. Open a pull request with a clear summary and relevant context.

Please keep changes focused and maintain compatibility across supported Node.js versions.

## License

SteadyKit is released under the [MIT License](./LICENSE).
