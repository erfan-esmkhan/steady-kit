import test from 'node:test';
import assert from 'node:assert/strict';
import { chunk, uniqueBy, groupBy, partition, shuffle, compact, flatten } from '../src/array/index.js';

test('chunk splits arrays and validates size', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunk([], 2), []);
  assert.throws(() => chunk([1], 0), RangeError);
});

test('uniqueBy keeps the first item for each selected key', () => {
  assert.deepEqual(uniqueBy([{ id: 1 }, { id: 1 }, { id: 2 }], 'id'), [{ id: 1 }, { id: 2 }]);
  assert.deepEqual(uniqueBy([1, 1, 2]), [1, 2]);
});

test('groupBy groups safely, including special object keys', () => {
  const grouped = groupBy(['a', '__proto__', 'a'], value => value);
  assert.deepEqual(grouped.a, ['a', 'a']);
  assert.deepEqual(grouped.__proto__, ['__proto__']);
  assert.equal(Object.getPrototypeOf(grouped), null);
});

test('partition separates matching and non-matching values', () => {
  assert.deepEqual(partition([1, 2, 3, 4], value => value % 2 === 0), [[2, 4], [1, 3]]);
});

test('shuffle returns a new array and supports deterministic randomness', () => {
  const input = [1, 2, 3];
  const result = shuffle(input, () => 0);
  assert.deepEqual(result, [2, 3, 1]);
  assert.deepEqual(input, [1, 2, 3]);
  assert.throws(() => shuffle(input, () => 1), RangeError);
});

test('compact removes falsy values and flatten honors depth', () => {
  assert.deepEqual(compact([0, 1, false, 2, '', null, undefined]), [1, 2]);
  assert.deepEqual(flatten([1, [2, [3]]]), [1, 2, [3]]);
  assert.deepEqual(flatten([1, [2, [3]]], Infinity), [1, 2, 3]);
});
