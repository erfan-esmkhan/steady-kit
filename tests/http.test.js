import test from 'node:test';
import assert from 'node:assert/strict';
import { createHttpClient, HttpError } from '../src/http/index.js';

test('HTTP client parses JSON and joins base URLs', async () => {
  const client = createHttpClient({
    baseURL: 'https://api.example.test/v1/',
    fetchImpl: async url => {
      assert.equal(url, 'https://api.example.test/v1/users');
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'content-type': 'application/json' }
      });
    }
  });
  assert.deepEqual(await client.get('/users'), { ok: true });
});

test('HTTP client serializes object bodies as JSON', async () => {
  const client = createHttpClient({
    fetchImpl: async (_url, init) => {
      assert.equal(init.headers.get('content-type'), 'application/json');
      assert.deepEqual(JSON.parse(init.body), { name: 'Ada' });
      return new Response(null, { status: 204 });
    }
  });
  assert.equal(await client.post('/users', { name: 'Ada' }), null);
});

test('HTTP errors expose status and parsed response data', async () => {
  const client = createHttpClient({
    fetchImpl: async () => new Response(JSON.stringify({ message: 'No access' }), {
      status: 403, headers: { 'content-type': 'application/json' }
    })
  });
  await assert.rejects(client.get('/private'), error => {
    assert.ok(error instanceof HttpError);
    assert.equal(error.status, 403);
    assert.equal(error.data.message, 'No access');
    return true;
  });
});

test('safe requests retry retryable server responses', async () => {
  let calls = 0;
  const client = createHttpClient({
    retries: 1, retryDelay: 0,
    fetchImpl: async () => {
      calls += 1;
      return calls === 1
        ? new Response('temporary', { status: 503 })
        : new Response('ready');
    }
  });
  assert.equal(await client.get('/health'), 'ready');
  assert.equal(calls, 2);
});

test('unsafe requests are not retried by default', async () => {
  let calls = 0;
  const client = createHttpClient({
    retries: 2, retryDelay: 0,
    fetchImpl: async () => { calls += 1; return new Response('failure', { status: 503 }); }
  });
  await assert.rejects(client.post('/payments', {}), HttpError);
  assert.equal(calls, 1);
});
