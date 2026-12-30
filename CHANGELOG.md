# Changelog

All notable changes to SteadyKit are documented in this file.

## [0.4.0] - Unreleased

- Added configurable API health reports for circuit state, failure rate, and p95 latency.
- Added manual circuit-breaker recovery through `resetCircuitBreaker()`.
- Added `endpointInsights(path, method)` for focused per-endpoint request statistics.
- Expanded the README with API examples, module guidance, compatibility notes, and a GitHub Star support section.
- Added TypeScript types and tests for health checks and manual recovery.

## [0.3.0]

- Added `createAPI`, a unified API platform built on the existing Fetch-based HTTP client.
- Added response contract validation with `APIContractError` and field-level validation issues.
- Added an optional circuit breaker with closed, open, and half-open states.
- Added bounded request telemetry with endpoint statistics, average latency, p95 latency, and recent request samples.
- Added optional in-flight GET request de-duplication.
- Added monitoring event hooks and metrics reset support.
- Added TypeScript declarations and automated tests for the API platform.
- Fixed the Windows build script to invoke the locally installed TypeScript compiler through Node.js.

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
