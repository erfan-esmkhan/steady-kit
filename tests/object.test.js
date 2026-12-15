import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, omit, getPath, setPath, isPlainObject, deepEqual } from '../src/object/index.js';

test('pick and omit create shallow copies', () => {
  const source = { a: 1, b: 2, c: 3 };
  assert.deepEqual(pick(source, ['a', 'c']), { a: 1, c: 3 });
  assert.deepEqual(omit(source, ['b']), { a: 1, c: 3 });
  assert.deepEqual(source, { a: 1, b: 2, c: 3 });
});

test('getPath supports dotted and bracket paths with fallback', () => {
  const value = { user: { profile: [{ name: 'Ada' }] } };
  assert.equal(getPath(value, 'user.profile[0].name'), 'Ada');
  assert.equal(getPath(value, ['user', 'missing'], 'fallback'), 'fallback');
});

test('setPath returns a copy and rejects unsafe path segments', () => {
  const source = { user: { name: 'Ada' } };
  const updated = setPath(source, 'user.role', 'admin');
  assert.deepEqual(updated, { user: { name: 'Ada', role: 'admin' } });
  assert.deepEqual(source, { user: { name: 'Ada' } });
  assert.throws(() => setPath(source, '__proto__.polluted', true), TypeError);
});

test('isPlainObject distinguishes ordinary objects', () => {
  assert.equal(isPlainObject({}), true);
  assert.equal(isPlainObject(Object.create(null)), true);
  assert.equal(isPlainObject([]), false);
  assert.equal(isPlainObject(new Date()), false);
});

test('deepEqual compares nested structures and cycles', () => {
  assert.equal(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(deepEqual({ a: 1 }, { a: 2 }), false);
  const a = {}; a.self = a;
  const b = {}; b.self = b;
  assert.equal(deepEqual(a, b), true);
});
