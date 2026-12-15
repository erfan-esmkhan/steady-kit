export async function copyText(value) {
  if (typeof value !== 'string') throw new TypeError('value must be a string');
  if (globalThis.navigator?.clipboard?.writeText) {
    await globalThis.navigator.clipboard.writeText(value);
    return true;
  }
  throw new Error('Clipboard API is unavailable. Use HTTPS or a supported browser context.');
}

export function getStorage(type = 'local') {
  if (type !== 'local' && type !== 'session') throw new TypeError("type must be 'local' or 'session'");
  try {
    if (typeof window === 'undefined') return null;
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function downloadBlob(blob, filename) {
  if (typeof Blob === 'undefined' || !(blob instanceof Blob)) throw new TypeError('blob must be a Blob');
  if (typeof filename !== 'string' || !filename.trim()) throw new TypeError('filename must be a non-empty string');
  if (typeof document === 'undefined' || typeof globalThis.URL?.createObjectURL !== 'function') throw new Error('Download APIs are unavailable in this environment');
  const url = globalThis.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => globalThis.URL.revokeObjectURL(url), 0);
}

export function getQueryParams(search = globalThis.location?.search ?? '') {
  if (typeof search !== 'string') throw new TypeError('search must be a string');
  return new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
}
