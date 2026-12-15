import test from 'node:test';
import assert from 'node:assert/strict';
import { getStorage, getQueryParams } from '../src/browser/index.js';

test('browser helpers are safe to import in Node and parse query strings', () => {
  assert.equal(getStorage('local'), null);
  const params = getQueryParams('?q=steady&n=2');
  assert.equal(params.get('q'), 'steady');
  assert.equal(params.get('n'), '2');
  assert.throws(() => getStorage('cookie'), TypeError);
});
