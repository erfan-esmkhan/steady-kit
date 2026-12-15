import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, roundTo, randomInt, inRange, sum, average, median } from '../src/number/index.js';

test('clamp and roundTo handle boundaries', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-2, 0, 10), 0);
  assert.equal(roundTo(1.005, 2), 1.01);
  assert.throws(() => clamp(1, 5, 2), RangeError);
});

test('randomInt is inclusive and injectable', () => {
  assert.equal(randomInt(2, 4, () => 0), 2);
  assert.equal(randomInt(2, 4, () => 0.999999), 4);
  assert.throws(() => randomInt(1, 2, () => 1), RangeError);
});

test('inRange supports inclusive and exclusive bounds', () => {
  assert.equal(inRange(2, 2, 4), true);
  assert.equal(inRange(2, 2, 4, { inclusive: false }), false);
});

test('sum, average, and median calculate numeric summaries', () => {
  assert.equal(sum([1, 2, 3]), 6);
  assert.equal(average([1, 2, 3]), 2);
  assert.equal(average([]), Number.NaN);
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([1, 2, 3, 4]), 2.5);
});
