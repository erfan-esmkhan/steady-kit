import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileExists, readJSON, writeJSON, getFileSize, ensureDirectory } from '../src/node/index.js';

test('Node file helpers create, read, inspect, and clean files', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'steady-kit-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const nested = join(directory, 'nested');
  const file = join(nested, 'data.json');
  assert.equal(await fileExists(file), false);
  await ensureDirectory(nested);
  await writeJSON(file, { ready: true });
  assert.deepEqual(await readJSON(file), { ready: true });
  assert.ok((await getFileSize(file)) > 0);
  assert.equal(await fileExists(file), true);
  await assert.rejects(writeJSON(join(directory, 'undefined.json'), undefined), /JSON-serializable/);
});
