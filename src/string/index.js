export function slugify(value, options = {}) {
  const { separator = '-', lowercase = true } = options;
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  let result = value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, separator)
    .replace(new RegExp(`^${escapeRegExp(separator)}+|${escapeRegExp(separator)}+$`, 'g'), '');
  if (lowercase) result = result.toLowerCase();
  return result;
}

export function truncate(value, maxLength, options = {}) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  if (!Number.isInteger(maxLength) || maxLength < 0) throw new RangeError('maxLength must be a non-negative integer');
  const { omission = '…', separator } = options;
  if (value.length <= maxLength) return value;
  if (maxLength <= omission.length) return omission.slice(0, maxLength);
  const limit = maxLength - omission.length;
  let head = value.slice(0, limit);
  if (separator) {
    const index = head.lastIndexOf(separator);
    if (index > 0) head = head.slice(0, index);
  }
  return head + omission;
}

export function capitalize(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  return value.length ? value[0].toLocaleUpperCase() + value.slice(1) : value;
}

export function toCamelCase(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  const words = value.trim().replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return words.map((word, index) => index === 0 ? word.toLocaleLowerCase() : capitalize(word.toLocaleLowerCase())).join('');
}

export function toKebabCase(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  return value.trim().replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase();
}

export function normalizeWhitespace(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  return value.replace(/\s+/gu, ' ').trim();
}

export function escapeHTML(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
