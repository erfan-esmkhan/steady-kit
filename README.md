# SteadyKit

**Less Code. More Productivity.**

SteadyKit is a lightweight, modular JavaScript utility toolkit for modern browsers and Node.js. It provides practical helpers for arrays, objects, strings, numbers, asynchronous workflows, validation, browser APIs, and Node.js file operations.

> Current status: early development (`0.1.0`). Review the API and test it in your environment before adopting it in production.

## Features

- ESM and CommonJS entry points
- Browser-safe core entry point
- Separate `./browser` and `./node` subpaths
- No runtime dependencies
- TypeScript declaration files included
- Tree-shakeable modules and `sideEffects: false`
- Tests powered by Node.js' built-in test runner

## Install

```bash
npm install steady-kit
```

## Quick start

```js
import { chunk, uniqueBy, retry, slugify } from 'steady-kit';

const pages = chunk([1, 2, 3, 4, 5], 2);
const users = uniqueBy([
  { id: 1, name: 'Ada' },
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Grace' }
], user => user.id);

const slug = slugify('A Practical JavaScript Toolkit');

const response = await retry(
  ({ signal }) => fetch('https://example.com/api', { signal }),
  { retries: 2, delay: 250, backoff: 2 }
);
```

## Modules

Import from the root for environment-independent helpers:

```js
import { chunk, groupBy } from 'steady-kit';
```

Or import only the module you need:

```js
import { chunk } from 'steady-kit/array';
import { debounce } from 'steady-kit/async';
```

Browser-only helpers:

```js
import { copyText, getStorage, getQueryParams } from 'steady-kit/browser';
```

Node.js-only helpers:

```js
import { readJSON, writeJSON, ensureDirectory } from 'steady-kit/node';
```

CommonJS is supported too:

```js
const { chunk, slugify } = require('steady-kit');
```

## API overview

### Array

`chunk`, `uniqueBy`, `groupBy`, `partition`, `shuffle`, `compact`, `flatten`

### Object

`pick`, `omit`, `getPath`, `setPath`, `isPlainObject`, `deepEqual`

### String

`slugify`, `truncate`, `capitalize`, `toCamelCase`, `toKebabCase`, `normalizeWhitespace`, `escapeHTML`

### Number

`clamp`, `roundTo`, `randomInt`, `inRange`, `sum`, `average`, `median`

### Async

`sleep`, `retry`, `withTimeout`, `promisePool`, `debounce`, `throttle`

### Validation

`isEmail`, `isURL`, `isNumeric`, `isEmpty`, `isValidJSON`

### Browser (`steady-kit/browser`)

`copyText`, `getStorage`, `downloadBlob`, `getQueryParams`

### Node.js (`steady-kit/node`)

`fileExists`, `readJSON`, `writeJSON`, `getFileSize`, `ensureDirectory`

## Important behavior notes

- `chunk` requires a positive integer chunk size.
- `uniqueBy` and `groupBy` accept either a property key or a selector function.
- `groupBy` returns an object with a null prototype to safely support keys such as `__proto__`.
- `shuffle` returns a new array and does not mutate the input.
- `getPath` returns the fallback when the path cannot be resolved.
- `setPath` creates missing plain-object containers and returns a new object; it does not mutate the input.
- `randomInt` uses `Math.random` by default and accepts an injectable random function for deterministic tests; do not use it for security-sensitive token generation.
- `average` and `median` return `NaN` for empty arrays.
- `retry` passes `{ attempt, signal }` to the task. Retries use exponential backoff unless configured otherwise.
- `withTimeout` rejects on timeout and attempts to abort the supplied operation through an `AbortSignal`.
- `promisePool` preserves input order in its result array and stops scheduling new work after a worker rejects.
- Browser helpers return safe failure values or throw documented errors when the relevant browser API is unavailable.
- Node.js helpers are available only from `steady-kit/node`.

## Development

```bash
npm install
npm test
npm run build
npm run release:check
```

## Publishing checklist

1. Choose and verify an available npm package name.
2. Replace `YOUR_USERNAME` in `package.json` with the GitHub account/repository details.
3. Review the API, tests, and license.
4. Run `npm login` and `npm pack --dry-run`.
5. Publish with `npm publish --access public` (for an unscoped public package, `npm publish` is sufficient).

Do not publish until the package name, repository metadata, and ownership details have been confirmed.

## License

MIT
