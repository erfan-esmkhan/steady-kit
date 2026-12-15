export function sleep(milliseconds, options = {}) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return Promise.reject(new RangeError('milliseconds must be a non-negative finite number'));
  const { signal } = options;
  if (signal?.aborted) return Promise.reject(signal.reason ?? createAbortError());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(done, milliseconds);
    function cleanup() { signal?.removeEventListener('abort', abort); }
    function done() { cleanup(); resolve(); }
    function abort() { clearTimeout(timer); cleanup(); reject(signal.reason ?? createAbortError()); }
    signal?.addEventListener('abort', abort, { once: true });
  });
}

export async function retry(task, options = {}) {
  if (typeof task !== 'function') throw new TypeError('task must be a function');
  const { retries = 3, delay = 100, backoff = 2, maxDelay = Infinity, shouldRetry = () => true, signal } = options;
  if (!Number.isInteger(retries) || retries < 0) throw new RangeError('retries must be a non-negative integer');
  if (!Number.isFinite(delay) || delay < 0 || !Number.isFinite(backoff) || backoff < 0 || !(maxDelay === Infinity || (Number.isFinite(maxDelay) && maxDelay >= 0))) {
    throw new RangeError('delay and backoff must be non-negative finite numbers; maxDelay must be non-negative or Infinity');
  }
  for (let attempt = 0; ; attempt++) {
    if (signal?.aborted) throw signal.reason ?? createAbortError();
    try {
      return await task({ attempt, signal });
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error, attempt)) throw error;
      await sleep(Math.min(delay * (backoff ** attempt), maxDelay), { signal });
    }
  }
}

export function withTimeout(task, milliseconds, options = {}) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return Promise.reject(new RangeError('milliseconds must be a non-negative finite number'));
  const { signal: parentSignal } = options;
  if (parentSignal?.aborted) return Promise.reject(parentSignal.reason ?? createAbortError());
  const controller = new AbortController();
  const onParentAbort = () => controller.abort(parentSignal.reason ?? createAbortError());
  parentSignal?.addEventListener('abort', onParentAbort, { once: true });
  let timer;
  const work = Promise.resolve().then(() => typeof task === 'function' ? task({ signal: controller.signal }) : task);
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`Operation timed out after ${milliseconds} ms`);
      error.name = 'TimeoutError';
      controller.abort(error);
      reject(error);
    }, milliseconds);
  });
  return Promise.race([work, timeout]).finally(() => {
    clearTimeout(timer);
    parentSignal?.removeEventListener('abort', onParentAbort);
  });
}

export async function promisePool(items, worker, options = {}) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  if (typeof worker !== 'function') throw new TypeError('worker must be a function');
  const { concurrency = 4, signal } = options;
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new RangeError('concurrency must be a positive integer');
  const results = new Array(items.length);
  let nextIndex = 0;
  let stopped = false;
  async function runWorker() {
    while (!stopped) {
      if (signal?.aborted) { stopped = true; throw signal.reason ?? createAbortError(); }
      const index = nextIndex++;
      if (index >= items.length) return;
      try {
        results[index] = await worker(items[index], index, { signal });
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runWorker));
  return results;
}

export function debounce(callback, wait = 0) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  if (!Number.isFinite(wait) || wait < 0) throw new RangeError('wait must be a non-negative finite number');
  let timer;
  let lastArgs;
  let lastThis;
  const debounced = function (...args) {
    lastArgs = args;
    lastThis = this;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = undefined; callback.apply(lastThis, lastArgs); }, wait);
  };
  debounced.cancel = () => { clearTimeout(timer); timer = undefined; lastArgs = lastThis = undefined; };
  debounced.flush = () => {
    if (timer === undefined) return;
    clearTimeout(timer); timer = undefined;
    const result = callback.apply(lastThis, lastArgs);
    lastArgs = lastThis = undefined;
    return result;
  };
  return debounced;
}

export function throttle(callback, wait = 0) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  if (!Number.isFinite(wait) || wait < 0) throw new RangeError('wait must be a non-negative finite number');
  let lastRun = 0;
  let timer;
  let lastArgs;
  let lastThis;
  const throttled = function (...args) {
    const now = Date.now();
    lastArgs = args;
    lastThis = this;
    const remaining = wait - (now - lastRun);
    if (remaining <= 0 || lastRun === 0) {
      clearTimeout(timer); timer = undefined; lastRun = now;
      callback.apply(lastThis, lastArgs);
      lastArgs = lastThis = undefined;
    } else if (timer === undefined) {
      timer = setTimeout(() => {
        timer = undefined; lastRun = Date.now();
        callback.apply(lastThis, lastArgs);
        lastArgs = lastThis = undefined;
      }, remaining);
    }
  };
  throttled.cancel = () => { clearTimeout(timer); timer = undefined; lastRun = 0; lastArgs = lastThis = undefined; };
  return throttled;
}

function createAbortError() {
  const error = new Error('The operation was aborted');
  error.name = 'AbortError';
  return error;
}
