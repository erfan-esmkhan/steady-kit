export function clamp(value, min, max) {
  assertFinite(value, 'value'); assertFinite(min, 'min'); assertFinite(max, 'max');
  if (min > max) throw new RangeError('min must be less than or equal to max');
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value, decimals = 0) {
  assertFinite(value, 'value');
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 100) throw new RangeError('decimals must be an integer from 0 to 100');
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function randomInt(min, max, random = Math.random) {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) throw new RangeError('min and max must be safe integers, with min <= max');
  if (typeof random !== 'function') throw new TypeError('random must be a function');
  const range = max - min + 1;
  if (range <= 0 || range > Number.MAX_SAFE_INTEGER) throw new RangeError('range is too large');
  const sample = random();
  if (!(sample >= 0 && sample < 1)) throw new RangeError('random must return a number in [0, 1)');
  return min + Math.floor(sample * range);
}

export function inRange(value, min, max, options = {}) {
  assertFinite(value, 'value'); assertFinite(min, 'min'); assertFinite(max, 'max');
  if (min > max) throw new RangeError('min must be less than or equal to max');
  const { inclusive = true } = options;
  return inclusive ? value >= min && value <= max : value > min && value < max;
}

export function sum(values) {
  assertNumberArray(values);
  return values.reduce((total, value) => total + value, 0);
}

export function average(values) {
  assertNumberArray(values);
  return values.length ? sum(values) / values.length : NaN;
}

export function median(values) {
  assertNumberArray(values);
  if (!values.length) return NaN;
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function assertFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be a finite number`);
}
function assertNumberArray(values) {
  if (!Array.isArray(values) || values.some(value => typeof value !== 'number' || !Number.isFinite(value))) {
    throw new TypeError('values must be an array of finite numbers');
  }
}
