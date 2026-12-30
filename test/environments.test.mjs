import assert from 'node:assert/strict';
import {
  copyFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setupEnvironments } from '../scripts/setup-environments.mjs';

const root = join(import.meta.dirname, '..');
const example = join(root, 'src/environments/environment.example.ts');

test('crea los dos archivos y conserva los que ya existen', () => {
  const folder = mkdtempSync(join(tmpdir(), 'environments-'));
  try {
    copyFileSync(example, join(folder, 'environment.example.ts'));
    writeFileSync(join(folder, 'environment.ts'), 'mío');

    assert.deepEqual(setupEnvironments(folder), ['environment.production.ts']);
    assert.equal(readFileSync(join(folder, 'environment.ts'), 'utf8'), 'mío');
    assert.match(
      readFileSync(join(folder, 'environment.production.ts'), 'utf8'),
      /production: true/,
    );
    assert.deepEqual(setupEnvironments(folder), []);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('el ejemplo no lleva claves', () => {
  const values = [...readFileSync(example, 'utf8').matchAll(/(?:key|webhookSecret): '(.*?)'/g)];

  assert.equal(values.length, 4);
  assert.ok(values.every(([, value]) => value === ''));
});

test('la aplicación importa solo environment, nunca las claves de las tiendas', () => {
  const app = join(root, 'src/app');
  for (const file of readdirSync(app, { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('.ts')) continue;
    const text = readFileSync(join(app, file), 'utf8');
    for (const [line] of text.matchAll(/^.*environments\/.*$/gm)) {
      assert.match(
        line,
        /^import \{ environment \} from '[./]+environments\/environment';\r?$/,
        file,
      );
    }
  }
});
