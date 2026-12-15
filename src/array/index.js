export function chunk(array, size) {
  assertArray(array);
  if (!Number.isInteger(size) || size <= 0) throw new RangeError('size must be a positive integer');
  const result = [];
  for (let i = 0; i < array.length; i += size) result.push(array.slice(i, i + size));
  return result;
}

export function uniqueBy(array, selector = value => value) {
  assertArray(array);
  const getKey = toSelector(selector);
  const seen = new Set();
  return array.filter((item, index) => {
    const key = getKey(item, index, array);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function groupBy(array, selector) {
  assertArray(array);
  const getKey = toSelector(selector);
  const groups = Object.create(null);
  array.forEach((item, index) => {
    const key = String(getKey(item, index, array));
    if (!Object.hasOwn(groups, key)) groups[key] = [];
    groups[key].push(item);
  });
  return groups;
}

export function partition(array, predicate) {
  assertArray(array);
  if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
  const matched = [];
  const unmatched = [];
  array.forEach((item, index) => (predicate(item, index, array) ? matched : unmatched).push(item));
  return [matched, unmatched];
}

export function shuffle(array, random = Math.random) {
  assertArray(array);
  if (typeof random !== 'function') throw new TypeError('random must be a function');
  const result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const sample = random();
    if (!(sample >= 0 && sample < 1)) throw new RangeError('random must return a number in [0, 1)');
    const j = Math.floor(sample * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function compact(array) {
  assertArray(array);
  return array.filter(Boolean);
}

export function flatten(array, depth = 1) {
  assertArray(array);
  if (depth !== Infinity && (!Number.isInteger(depth) || depth < 0)) {
    throw new RangeError('depth must be a non-negative integer or Infinity');
  }
  return array.flat(depth);
}

function assertArray(value) {
  if (!Array.isArray(value)) throw new TypeError('expected an array');
}

function toSelector(selector) {
  if (typeof selector === 'function') return selector;
  if (typeof selector === 'string' || typeof selector === 'number' || typeof selector === 'symbol') {
    return value => value?.[selector];
  }
  if (selector === undefined) return value => value;
  throw new TypeError('selector must be a function or property key');
}
