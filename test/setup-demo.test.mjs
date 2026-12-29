import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { parseEnv } from 'node:util';
import { setupDemo } from '../scripts/setup-demo.mjs';

let folder;
let backend;
let frontend;
const read = (path) => ({ ...parseEnv(readFileSync(path, 'utf8')) });

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'setup-demo-'));
  backend = join(folder, 'backend.env');
  frontend = join(folder, 'frontend.env');
});

afterEach(() => rmSync(folder, { recursive: true }));

test('pone las mismas claves en los dos archivos y conserva lo que había', () => {
  writeFileSync(backend, '# nota\nPORT=3000\nDEMO_MERCHANT_KEY=mi-tienda\nDEMO_MERCHANT_2_KEY=');
  setupDemo(backend, frontend);

  const { PORT, ...keys } = read(backend);
  assert.equal(PORT, '3000');
  assert.equal(keys.DEMO_MERCHANT_KEY, 'mi-tienda');
  assert.equal(keys.DEMO_MERCHANT_2_KEY.length, 64);
  assert.deepEqual(read(frontend), keys);
  assert.match(readFileSync(backend, 'utf8'), /^# nota\n/);
  assert.deepEqual(setupDemo(backend, frontend), { backend: [], frontend: [] });
});

test('no cambia nada si las claves no coinciden', () => {
  writeFileSync(backend, 'DEMO_MERCHANT_KEY=a\n');
  writeFileSync(frontend, 'DEMO_MERCHANT_KEY=b\n');

  assert.throws(() => setupDemo(backend, frontend), /DEMO_MERCHANT_KEY/);
  assert.equal(readFileSync(backend, 'utf8'), 'DEMO_MERCHANT_KEY=a\n');
});
