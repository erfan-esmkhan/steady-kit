import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../src/cache/index.js';

test('cache stores values and expires them using TTL', () => {
  let time = 100;
  const cache = createCache({ ttl: 50, now: () => time });
  cache.set('token', 'abc');
  assert.equal(cache.get('token'), 'abc');
  time = 151;
  assert.equal(cache.get('token'), undefined);
  assert.equal(cache.size, 0);
});

test('cache evicts least recently used entries at capacity', () => {
  const cache = createCache({ maxEntries: 2 });
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a');
  cache.set('c', 3);
  assert.equal(cache.has('b'), false);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('c'), 3);
});

test('remember deduplicates concurrent loaders', async () => {
  const cache = createCache();
  let calls = 0;
  const loader = async () => {
    calls += 1;
    await Promise.resolve();
    return { ready: true };
  };
  const [first, second] = await Promise.all([
    cache.remember('config', loader),
    cache.remember('config', loader)
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(first, second);
});

test('cache reports useful statistics and clears state', () => {
  const cache = createCache();
  cache.set('x', 1);
  cache.get('x');
  cache.get('missing');
  assert.deepEqual(cache.stats(), { hits: 1, misses: 1, size: 1, pending: 0 });
  cache.clear();
  assert.equal(cache.size, 0);
});

test('clearing cache does not detach a newer in-flight loader', async () => {
  const cache = createCache();
  let resolveFirst;
  let calls = 0;
  const first = cache.remember('key', () => {
    calls += 1;
    return new Promise(resolve => { resolveFirst = resolve; });
  });
  await Promise.resolve();
  cache.clear();
  const second = cache.remember('key', async () => {
    calls += 1;
    return 'new';
  });
  assert.equal(await second, 'new');
  resolveFirst('old');
  assert.equal(await first, 'old');
  assert.equal(cache.get('key'), 'new');
  assert.equal(calls, 2);
});
