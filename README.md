<div align="center">
  <h1>SteadyKit</h1>
  <p><strong>Less Code. More Productivity.</strong></p>
  <p>A lightweight, modular JavaScript utility toolkit for modern browsers and Node.js.</p>
  <p>
    <img alt="Pre-release" src="https://img.shields.io/badge/status-pre--release-orange" />
    <img alt="Node.js 18 or newer" src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white" />
    <img alt="ESM and CommonJS" src="https://img.shields.io/badge/modules-ESM%20%2B%20CommonJS-blue" />
    <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green" />
    <img alt="No runtime dependencies" src="https://img.shields.io/badge/runtime%20dependencies-none-brightgreen" />
  </p>
</div>

---

> **Project status:** SteadyKit `0.2.0` is an early-development release. Its API may change before a stable `1.0.0` release. Review the behavior notes and test it in your target environment before using it in production.

## Table of contents

- [Why SteadyKit?](#why-steadykit)
- [Features](#features)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Module imports](#module-imports)
- [API overview](#api-overview)
- [Behavior and compatibility notes](#behavior-and-compatibility-notes)
- [TypeScript](#typescript)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## Why SteadyKit?

JavaScript projects often repeat the same small operations: grouping records, normalizing text, retrying asynchronous work, validating values, and handling environment-specific APIs. SteadyKit collects these everyday helpers behind a consistent, modular API.

The goal is to keep common tasks readable without adding a large runtime dependency to your application.

## Features

- **10 focused modules** covering everyday utilities, HTTP reliability and caching.
- **Browser and Node.js support**, with environment-specific helpers kept in separate entry points.
- **ES modules and CommonJS** entry points.
- **TypeScript declarations** included in the package.
- **No runtime dependencies.**
- **Modular imports** so applications can import only the functionality they need.
- **Automated tests** using Node.js' built-in test runner.

## Installation

The `0.2.0` source is available on GitHub. The package is not yet published to the public npm registry, so `npm install steady-kit` will work only after the first npm release.

To work with the source in the meantime:

```bash
git clone https://github.com/erfan-esmkhan/steady-kit.git
cd steady-kit
npm install
```

## Quick start

### ESM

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
// [{ id: 1, name: 'Ada' }, { id: 2, name: 'Grace' }]

const slug = slugify('A Practical JavaScript Toolkit');
// 'a-practical-javascript-toolkit'
```

### CommonJS

```js
const { chunk, slugify } = require('steady-kit');

console.log(chunk([1, 2, 3, 4, 5], 2));
console.log(slugify('Hello, SteadyKit!'));
```

## Module imports

The root entry point contains environment-independent utilities. Browser and Node.js helpers are intentionally exposed through separate subpaths.

| Module | Import path | Use it for |
| --- | --- | --- |
| Array | `steady-kit/array` | Chunking, grouping, filtering and flattening arrays |
| Object | `steady-kit/object` | Selecting keys, nested paths and object comparison |
| String | `steady-kit/string` | Slugs, case conversion, truncation and HTML escaping |
| Number | `steady-kit/number` | Numeric bounds, rounding and basic statistics |
| Async | `steady-kit/async` | Retries, timeouts, concurrency and rate control |
| HTTP | `steady-kit/http` | Resilient Fetch client, timeouts, safe retries and HTTP errors |
| Cache | `steady-kit/cache` | TTL/LRU memory cache and in-flight request de-duplication |
| Validation | `steady-kit/validation` | Common value and format checks |
| Browser | `steady-kit/browser` | Clipboard, storage, downloads and URL parameters |
| Node.js | `steady-kit/node` | File checks, JSON files and directory creation |

Import only what you need:

```js
import { chunk } from 'steady-kit/array';
import { retry, promisePool } from 'steady-kit/async';
```

### Browser utilities

```js
import { copyText, getStorage, getQueryParams } from 'steady-kit/browser';

await copyText('Copied from SteadyKit');

const storage = getStorage('local');
const params = getQueryParams('?page=2&sort=latest');

console.log(params.get('page')); // '2'
```

Browser helpers require the corresponding browser APIs and permissions. For example, the Clipboard API generally requires a secure context such as HTTPS.

### Node.js utilities

```js
import { readJSON, writeJSON, ensureDirectory } from 'steady-kit/node';

await ensureDirectory('./data');
await writeJSON('./data/settings.json', { theme: 'dark' });

const settings = await readJSON('./data/settings.json');
console.log(settings.theme); // 'dark'
```

The `steady-kit/node` entry point uses Node.js built-in file-system modules and must not be imported into browser applications.

### Asynchronous utilities

```js
import { retry, promisePool, withTimeout } from 'steady-kit/async';

const response = await retry(
  ({ signal }) => fetch('https://example.com/api', { signal }),
  {
    retries: 2,
    delay: 250,
    backoff: 2
  }
);

const results = await promisePool(
  [1, 2, 3, 4, 5],
  async value => value * 2,
  { concurrency: 2 }
);

const result = await withTimeout(
  ({ signal }) => fetch('https://example.com/api', { signal }),
  3000
);
```

`withTimeout` can signal cancellation through an `AbortSignal`. The task must observe that signal for its underlying operation to stop promptly.

## API overview

The following table lists the functions currently exported by each module.

| Module | Exports |
| --- | --- |
| **Array** | `chunk`, `uniqueBy`, `groupBy`, `partition`, `shuffle`, `compact`, `flatten` |
| **Object** | `pick`, `omit`, `getPath`, `setPath`, `isPlainObject`, `deepEqual` |
| **String** | `slugify`, `truncate`, `capitalize`, `toCamelCase`, `toKebabCase`, `normalizeWhitespace`, `escapeHTML` |
| **Number** | `clamp`, `roundTo`, `randomInt`, `inRange`, `sum`, `average`, `median` |
| **Async** | `sleep`, `retry`, `withTimeout`, `promisePool`, `debounce`, `throttle` |
| **Validation** | `isEmail`, `isURL`, `isNumeric`, `isEmpty`, `isValidJSON` |
| **HTTP** | `createHttpClient`, `HttpError` |
| **Cache** | `createCache` |
| **Browser** | `copyText`, `getStorage`, `downloadBlob`, `getQueryParams` |
| **Node.js** | `fileExists`, `readJSON`, `writeJSON`, `getFileSize`, `ensureDirectory` |

### A few practical examples

**Group records by a property**

```js
import { groupBy } from 'steady-kit/array';

const people = [
  { name: 'Ada', team: 'engineering' },
  { name: 'Grace', team: 'engineering' },
  { name: 'Linus', team: 'operations' }
];

const byTeam = groupBy(people, 'team');
```

**Read a nested value safely**

```js
import { getPath } from 'steady-kit/object';

const user = { profile: { contact: { email: 'ada@example.com' } } };
const email = getPath(user, 'profile.contact.email', 'unknown@example.com');
```

**Limit concurrent asynchronous work**

```js
import { promisePool } from 'steady-kit/async';

const urls = ['/api/a', '/api/b', '/api/c', '/api/d'];

const responses = await promisePool(
  urls,
  url => fetch(url),
  { concurrency: 2 }
);
```

## Behavior and compatibility notes

A few details are worth knowing before using the helpers:

- **Array:** `uniqueBy` keeps the first item for each selected key. `groupBy` accepts a property key or selector function and returns an object with a null prototype. `shuffle` returns a new array without mutating the input. `flatten` defaults to a depth of `1`.
- **Object:** `getPath` supports dot paths, bracket notation and path arrays; it returns the supplied fallback when a path is missing or resolves to `undefined`. `setPath` returns a new top-level object and creates new containers along the specified path; it does not mutate the input object. `deepEqual` supports common object structures, arrays, `Date`, `RegExp` and circular references; it is not intended as a universal comparator for every built-in JavaScript type.
- **String:** `slugify` uses Unicode-aware character handling and defaults to a lowercase, hyphen-separated slug. `truncate` includes the omission string within the requested maximum length.
- **Number:** `randomInt(min, max)` includes both endpoints. It uses `Math.random` by default and is **not suitable for security-sensitive randomness**. `average` and `median` return `NaN` for empty arrays.
- **Async:** `retry` makes up to `retries + 1` total attempts; the `attempt` value passed to the task starts at `0`. `promisePool` preserves input order and stops scheduling new work after a worker rejects, although already-running workers may continue. `debounce` exposes `cancel()` and `flush()`; `throttle` exposes `cancel()`.
- **Validation:** `isEmail` is a practical format check, not full RFC validation. `isURL` uses the platform `URL` parser and defaults to `http:` and `https:` protocols.
- **Browser:** `getStorage` returns `null` when storage is unavailable or access is blocked. `copyText` requires a supported Clipboard API and the relevant browser permission/context.
- **Node.js:** file helpers are asynchronous. `readJSON` propagates file-system and JSON parsing errors. `writeJSON` can create the parent directory when `createDirectory: true` is provided.



## Reliability modules

SteadyKit also includes small production-minded primitives for two recurring application problems: unreliable network requests and repeated expensive work.

### HTTP client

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

The client parses JSON responses, serializes plain-object request bodies, throws `HttpError` with the HTTP status and response data, and supports AbortSignal cancellation. Retries use exponential backoff and are limited to safe HTTP methods by default; opt into retrying other methods only when the server operation is idempotent. A timeout aborts the request signal, but the underlying operation must honor it to stop promptly.

### TTL and LRU cache

```js
import { createCache } from 'steady-kit/cache';

const cache = createCache({ ttl: 30_000, maxEntries: 200 });

const settings = await cache.remember('settings', async () => {
  const response = await fetch('/api/settings');
  if (!response.ok) throw new Error('Could not load settings');
  return response.json();
});
```

The cache supports per-entry TTL, least-recently-used eviction, statistics and in-flight request de-duplication. A TTL of `0` means entries do not expire automatically. This cache is process-local and is not a replacement for a shared distributed cache.

## TypeScript

TypeScript declaration files are included. Types are resolved automatically when the package is installed in a TypeScript project.

```ts
import { chunk, uniqueBy } from 'steady-kit';

const pages: number[][] = chunk([1, 2, 3, 4], 2);
const uniqueUsers = uniqueBy(
  [{ id: 1 }, { id: 1 }, { id: 2 }],
  'id'
);
```

Environment-specific types are available through the matching subpaths:

```ts
import { getStorage } from 'steady-kit/browser';
import { readJSON } from 'steady-kit/node';
```

## Compatibility

- **Node.js:** version 18 or newer.
- **Browsers:** modern browsers that support ES modules and the native APIs used by the selected helpers.
- **Module formats:** ESM and CommonJS.

The root entry point is designed for environment-independent helpers. Import `steady-kit/browser` only in browser code and `steady-kit/node` only in Node.js code.

## Development

Clone the repository and install its development dependencies:

```bash
git clone https://github.com/erfan-esmkhan/steady-kit.git
cd steady-kit
npm install
```

Run the available scripts:

```bash
npm test                 # Run the test suite
npm run test:coverage    # Run tests with Node.js coverage output
npm run build            # Build ESM and CommonJS outputs
npm run release:check    # Preview the npm package contents
```

The GitHub Actions workflow is configured to run tests and build the package on Node.js 18, 20 and 22 for pushes and pull requests targeting `main` or `master`.

## Contributing

Contributions, bug reports and improvement ideas are welcome.

1. Open an issue to describe a bug or discuss a proposed change.
2. Create a focused branch for your change.
3. Add or update tests for changed behavior.
4. Run `npm test` and `npm run build` locally.
5. Open a pull request with a clear summary and any relevant context.

Please keep changes focused and maintain compatibility across the supported Node.js versions.

## License

SteadyKit is released under the [MIT License](./LICENSE).
