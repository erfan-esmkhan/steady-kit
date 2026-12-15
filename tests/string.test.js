import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify, truncate, capitalize, toCamelCase, toKebabCase, normalizeWhitespace, escapeHTML } from '../src/string/index.js';

test('slugify normalizes text and supports custom separators', () => {
  assert.equal(slugify('Crème Brûlée & JavaScript!'), 'creme-brulee-javascript');
  assert.equal(slugify('Hello World', { separator: '_' }), 'hello_world');
});

test('truncate respects maximum length', () => {
  assert.equal(truncate('JavaScript utilities', 12), 'JavaScript …');
  assert.equal(truncate('short', 10), 'short');
});

test('case helpers convert common naming styles', () => {
  assert.equal(capitalize('steady'), 'Steady');
  assert.equal(toCamelCase('hello-world_again'), 'helloWorldAgain');
  assert.equal(toKebabCase('helloWorld Again'), 'hello-world-again');
});

test('normalizeWhitespace and escapeHTML handle text safely', () => {
  assert.equal(normalizeWhitespace('  one\n\t two   three  '), 'one two three');
  assert.equal(escapeHTML(`<a title="x">'&</a>`), '&lt;a title=&quot;x&quot;&gt;&#39;&amp;&lt;/a&gt;');
});
