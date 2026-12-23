# Changelog

All notable changes to SteadyKit are documented in this file.

## [0.2.0]

- Added `createHttpClient`, a configurable Fetch-based HTTP client with JSON handling, timeouts, cancellation, and safe-method retries.
- Added `HttpError` for structured HTTP failure details.
- Added `createCache`, an in-memory cache with TTL expiration and LRU eviction.
- Added `remember()` for de-duplicating concurrent loads for the same cache key.
- Added cache statistics and per-entry TTL support.
- Added TypeScript declarations for the HTTP and Cache modules.
- Added automated tests for the HTTP and Cache modules.
- Updated package exports to expose `steady-kit/http` and `steady-kit/cache`.

## [0.1.0] - 2026-12-15

- Initial public-development release.
- Added array, object, string, number, async, validation, browser, and Node.js utilities.
- Added ESM and CommonJS builds, TypeScript declarations, and automated tests.
