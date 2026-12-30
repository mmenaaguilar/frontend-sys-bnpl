import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setupEnvironments } from '../scripts/setup-environments.mjs';

const root = join(import.meta.dirname, '..');
const app = join(root, 'sys-bnpl/src/environments/environment.example.ts');
const stores = ['zapateria-andina', 'tecno-sur'].map((store) =>
  join(root, store, 'environments/environment.example.ts'),
);
const read = (path) => readFileSync(path, 'utf8');

test('crea lo que falta y conserva lo que ya existe', () => {
  const folder = mkdtempSync(join(tmpdir(), 'environments-'));
  try {
    writeFileSync(join(folder, 'environment.example.ts'), read(app));
    writeFileSync(join(folder, 'environment.ts'), 'mío');

    assert.deepEqual(setupEnvironments(folder), []);
    assert.deepEqual(setupEnvironments(folder, true), ['environment.production.ts']);
    assert.equal(read(join(folder, 'environment.ts')), 'mío');
    assert.match(read(join(folder, 'environment.production.ts')), /production: true/);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('los ejemplos de las tiendas no llevan claves', () => {
  for (const path of stores) {
    const values = [...read(path).matchAll(/(?:key|webhookSecret): '(.*?)'/g)];

    assert.equal(values.length, 2, path);
    assert.ok(
      values.every(([, value]) => value === ''),
      path,
    );
  }
});

test('la configuración de la aplicación no tiene claves ni usa la de una tienda', () => {
  assert.doesNotMatch(read(app), /key|secret/i);
  const source = join(root, 'sys-bnpl/src/app');
  for (const file of readdirSync(source, { recursive: true, encoding: 'utf8' })) {
    if (file.endsWith('.ts')) {
      assert.doesNotMatch(read(join(source, file)), /zapateria-andina|tecno-sur/, file);
    }
  }
});
