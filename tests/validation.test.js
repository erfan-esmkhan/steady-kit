import test from 'node:test';
import assert from 'node:assert/strict';
import { isEmail, isURL, isNumeric, isEmpty, isValidJSON } from '../src/validation/index.js';

test('email and URL validators accept valid values', () => {
  assert.equal(isEmail('person@example.com'), true);
  assert.equal(isEmail('not-an-email'), false);
  assert.equal(isURL('https://example.com'), true);
  assert.equal(isURL('javascript:alert(1)'), false);
});

test('numeric, empty, and JSON validators handle common inputs', () => {
  assert.equal(isNumeric('12.5'), true);
  assert.equal(isNumeric(' '), false);
  assert.equal(isEmpty([]), true);
  assert.equal(isEmpty({ a: 1 }), false);
  assert.equal(isValidJSON('{"ok":true}'), true);
  assert.equal(isValidJSON('{bad json}'), false);
});
