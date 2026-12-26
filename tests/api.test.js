import test from 'node:test';
import assert from 'node:assert/strict';
import { createAPI, APIContractError, CircuitOpenError } from '../src/api/index.js';

test('API client sends requests and exposes endpoint insights', async () => {
  const api = createAPI({
    baseURL: 'https://api.example.test',
    fetchImpl: async () => new Response(JSON.stringify([{ id: 1 }]), {
      headers: { 'content-type': 'application/json' }
    })
  });
  assert.deepEqual(await api.get('/users'), [{ id: 1 }]);
  const report = api.insights();
  assert.equal(report.requests, 1);
  assert.equal(report.successes, 1);
  assert.equal(report.endpoints[0].endpoint, 'GET /users');
  assert.equal(report.recentRequests[0].ok, true);
});

test('API contract guard reports missing and incorrectly typed fields', async () => {
  const api = createAPI({
    fetchImpl: async () => new Response(JSON.stringify({ id: '12' }), {
      headers: { 'content-type': 'application/json' }
    }),
    contract: {
      endpoints: {
        'GET /users/12': {
          type: 'object',
          required: ['id', 'active'],
          properties: { id: { type: 'integer' }, active: { type: 'boolean' } }
        }
      }
    }
  });
  await assert.rejects(api.get('/users/12'), error => {
    assert.ok(error instanceof APIContractError);
    assert.equal(error.issues.length, 2);
    return true;
  });
  assert.equal(api.insights().failures, 1);
});

test('circuit breaker opens after the configured number of failures', async () => {
  const api = createAPI({
    fetchImpl: async () => new Response('unavailable', { status: 503 }),
    circuitBreaker: { threshold: 2, resetTimeout: 60000 }
  });
  await assert.rejects(api.get('/health'));
  await assert.rejects(api.get('/health'));
  assert.equal(api.circuitState, 'open');
  await assert.rejects(api.get('/health'), CircuitOpenError);
  assert.equal(api.insights().requests, 2);
});

test('GET request de-duplication shares an in-flight request', async () => {
  let calls = 0;
  const api = createAPI({
    dedupe: true,
    fetchImpl: async () => {
      calls += 1;
      await new Promise(resolve => setTimeout(resolve, 5));
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'content-type': 'application/json' }
      });
    }
  });
  const [first, second] = await Promise.all([api.get('/shared'), api.get('/shared')]);
  assert.deepEqual(first, second);
  assert.equal(calls, 1);
  assert.equal(api.insights().requests, 1);
});

test('resetInsights clears metrics without changing client behavior', async () => {
  const api = createAPI({ fetchImpl: async () => new Response('ok') });
  await api.get('/health');
  api.resetInsights();
  assert.equal(api.insights().requests, 0);
});
