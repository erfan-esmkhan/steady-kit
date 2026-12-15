import { access, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function fileExists(path) {
  if (typeof path !== 'string' || !path) throw new TypeError('path must be a non-empty string');
  try { await access(path); return true; } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') return false;
    throw error;
  }
}

export async function readJSON(path, options = {}) {
  if (typeof path !== 'string' || !path) throw new TypeError('path must be a non-empty string');
  const { encoding = 'utf8' } = options;
  const content = await readFile(path, { encoding });
  return JSON.parse(content);
}

export async function writeJSON(path, data, options = {}) {
  if (typeof path !== 'string' || !path) throw new TypeError('path must be a non-empty string');
  const { encoding = 'utf8', spaces = 2, createDirectory = false } = options;
  const serialized = JSON.stringify(data, null, spaces);
  if (serialized === undefined) throw new TypeError('data must be JSON-serializable');
  const content = `${serialized}\n`;
  if (createDirectory) await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, { encoding });
}

export async function getFileSize(path) {
  if (typeof path !== 'string' || !path) throw new TypeError('path must be a non-empty string');
  const info = await stat(path);
  return info.size;
}

export async function ensureDirectory(path) {
  if (typeof path !== 'string' || !path) throw new TypeError('path must be a non-empty string');
  await mkdir(path, { recursive: true });
  return path;
}
