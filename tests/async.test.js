import test from 'node:test';
import assert from 'node:assert/strict';
import { sleep, retry, withTimeout, promisePool, debounce, throttle } from '../src/async/index.js';

test('sleep resolves and can be aborted', async () => {
  await sleep(1);
  const controller = new AbortController();
  const pending = sleep(100, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

test('retry repeats failures and returns the successful result', async () => {
  let calls = 0;
  const result = await retry(async () => {
    calls++;
    if (calls < 3) throw new Error('temporary');
    return 'ok';
  }, { retries: 2, delay: 0 });
  assert.equal(result, 'ok');
  assert.equal(calls, 3);
});

test('withTimeout resolves or rejects on timeout', async () => {
  assert.equal(await withTimeout(Promise.resolve('done'), 50), 'done');
  await assert.rejects(withTimeout(() => new Promise(resolve => setTimeout(resolve, 50)), 2), { name: 'TimeoutError' });
});

test('promisePool preserves input order and caps worker concurrency', async () => {
  let active = 0;
  let peak = 0;
  const result = await promisePool([30, 5, 10, 1], async (delay, index) => {
    active++;
    peak = Math.max(peak, active);
    await sleep(delay);
    active--;
    return index;
  }, { concurrency: 2 });
  assert.deepEqual(result, [0, 1, 2, 3]);
  assert.equal(peak, 2);
});

test('debounce supports flush and cancel', async () => {
  let value = 0;
  const fn = debounce(input => { value = input; }, 20);
  fn(1); fn(2);
  fn.flush();
  assert.equal(value, 2);
  fn(3); fn.cancel();
  await sleep(25);
  assert.equal(value, 2);
});

test('throttle runs immediately and can cancel a trailing call', async () => {
  const values = [];
  const fn = throttle(value => values.push(value), 20);
  fn(1); fn(2); fn.cancel();
  await sleep(25);
  assert.deepEqual(values, [1]);
});

test('promisePool stops assigning new items after a worker rejects', async () => {
  let calls = 0;
  await assert.rejects(promisePool([1, 2, 3], async value => {
    calls++;
    if (value === 1) throw new Error('worker failed');
    return value;
  }, { concurrency: 1 }), /worker failed/);
  assert.equal(calls, 1);
});
