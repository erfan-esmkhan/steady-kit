export function createCache({ ttl = 0, maxEntries = 500, now = Date.now } = {}) {
  if (!Number.isFinite(ttl) || ttl < 0) throw new RangeError('ttl must be a non-negative number');
  if (!Number.isInteger(maxEntries) || maxEntries < 1) throw new RangeError('maxEntries must be a positive integer');

  const entries = new Map();
  const pending = new Map();
  let hits = 0;
  let misses = 0;
  let generation = 0;

  function read(key) {
    const entry = entries.get(key);
    if (!entry) { misses += 1; return { found: false, value: undefined }; }
    if (entry.expiresAt !== 0 && entry.expiresAt <= now()) {
      entries.delete(key);
      misses += 1;
      return { found: false, value: undefined };
    }
    entries.delete(key);
    entries.set(key, entry);
    hits += 1;
    return { found: true, value: entry.value };
  }

  function set(key, value, options = {}) {
    const entryTTL = options.ttl ?? ttl;
    if (!Number.isFinite(entryTTL) || entryTTL < 0) throw new RangeError('ttl must be a non-negative number');
    entries.delete(key);
    entries.set(key, { value, expiresAt: entryTTL === 0 ? 0 : now() + entryTTL });
    while (entries.size > maxEntries) entries.delete(entries.keys().next().value);
    return value;
  }

  function get(key, fallback) {
    const result = read(key);
    return result.found ? result.value : fallback;
  }

  function has(key) {
    const result = read(key);
    return result.found;
  }

  function remember(key, loader, options = {}) {
    if (typeof loader !== 'function') throw new TypeError('loader must be a function');
    const cached = read(key);
    if (cached.found) return Promise.resolve(cached.value);
    if (pending.has(key)) return pending.get(key);

    const currentGeneration = generation;
    const task = Promise.resolve().then(loader).then(value => {
      if (currentGeneration === generation) set(key, value, options);
      return value;
    }).finally(() => {
      if (pending.get(key) === task) pending.delete(key);
    });
    pending.set(key, task);
    return task;
  }

  function clear() {
    generation += 1;
    entries.clear();
    pending.clear();
    hits = 0;
    misses = 0;
  }

  return Object.freeze({
    get,
    set,
    has,
    delete: key => entries.delete(key),
    clear,
    remember,
    get size() { return entries.size; },
    stats: () => ({ hits, misses, size: entries.size, pending: pending.size })
  });
}
