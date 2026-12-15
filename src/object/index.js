export function pick(object, keys) {
  assertObject(object);
  const result = {};
  for (const key of keys) {
    if (Object.hasOwn(object, key)) Object.defineProperty(result, key, { value: object[key], enumerable: true, configurable: true, writable: true });
  }
  return result;
}

export function omit(object, keys) {
  assertObject(object);
  const excluded = new Set(keys);
  const result = {};
  for (const key of Reflect.ownKeys(object)) {
    if (!excluded.has(key)) Object.defineProperty(result, key, { value: object[key], enumerable: Object.prototype.propertyIsEnumerable.call(object, key), configurable: true, writable: true });
  }
  return result;
}

export function getPath(object, path, fallback) {
  if (path === '' || path === null || path === undefined) return object ?? fallback;
  const parts = Array.isArray(path) ? path : String(path).replace(/\[(?:"([^"]+)"|'([^']+)'|(\d+))\]/g, '.$1$2$3').split('.').filter(Boolean);
  let current = object;
  for (const part of parts) {
    if (current === null || current === undefined || !Object.hasOwn(Object(current), part)) return fallback;
    current = current[part];
  }
  return current === undefined ? fallback : current;
}

export function setPath(object, path, value) {
  assertObject(object);
  const parts = Array.isArray(path) ? path.slice() : String(path).split('.').filter(Boolean);
  if (parts.length === 0) throw new TypeError('path must contain at least one key');
  if (parts.some(part => ['__proto__', 'prototype', 'constructor'].includes(String(part)))) {
    throw new TypeError('unsafe path segment');
  }
  const result = cloneContainer(object);
  let target = result;
  let source = object;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const sourceChild = source?.[key];
    const next = isPlainObject(sourceChild) ? { ...sourceChild } : Array.isArray(sourceChild) ? sourceChild.slice() : {};
    target[key] = next;
    target = next;
    source = sourceChild;
  }
  target[parts.at(-1)] = value;
  return result;
}

export function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function deepEqual(a, b, seen = new WeakMap()) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return b instanceof Date && a.getTime() === b.getTime();
  if (a instanceof RegExp) return b instanceof RegExp && a.source === b.source && a.flags === b.flags;
  if (seen.get(a) === b) return true;
  seen.set(a, b);
  const keysA = Reflect.ownKeys(a);
  const keysB = Reflect.ownKeys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.hasOwn(b, key) || !deepEqual(a[key], b[key], seen)) return false;
  }
  return true;
}

function assertObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('expected an object');
}

function cloneContainer(value) {
  return Array.isArray(value) ? value.slice() : { ...value };
}
