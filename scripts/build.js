import { spawnSync } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });

function compile(config) {
  const command = process.platform === 'win32' ? 'tsc.cmd' : 'tsc';
  const result = spawnSync(command, ['--project', config], {
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

compile('tsconfig.esm.json');
compile('tsconfig.cjs.json');
await mkdir('dist/cjs', { recursive: true });
await writeFile('dist/cjs/package.json', '{"type":"commonjs"}\n');
console.log('Built ESM and CommonJS outputs for all public entry points.');
