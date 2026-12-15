export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isURL(value, options = {}) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const url = new URL(value);
    const { protocols = ['http:', 'https:'], requireTld = true } = options;
    return protocols.includes(url.protocol) && (!requireTld || url.hostname.includes('.'));
  } catch {
    return false;
  }
}

export function isNumeric(value) {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'string' || value.trim() === '') return false;
  return Number.isFinite(Number(value));
}

export function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === 'object') return Reflect.ownKeys(value).length === 0;
  return false;
}

export function isValidJSON(value) {
  if (typeof value !== 'string') return false;
  try { JSON.parse(value); return true; } catch { return false; }
}
