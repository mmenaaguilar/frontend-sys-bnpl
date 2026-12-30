import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const app = join(import.meta.dirname, '../sys-bnpl/src/app');
const files = readdirSync(app, { recursive: true, encoding: 'utf8' })
  .map((path) => path.replaceAll('\\', '/'))
  .filter((path) => path.endsWith('.ts') && !path.includes('.spec'));
const read = (path) => readFileSync(join(app, path), 'utf8');

/** Archivos que importa cada uno, con su ruta desde `src/app`. */
const importsOf = (path) =>
  [...read(path).matchAll(/(?:from|import\()\s*'([^']+)'/g)].map(([, target]) => {
    if (target.startsWith('@shared/')) return target.replace('@shared', 'features/shared');
    if (target.startsWith('@core/')) return target.slice(1);
    return target.startsWith('.') ? join(path, '..', target).replaceAll('\\', '/') : target;
  });
/** Devuelve las importaciones prohibidas de una carpeta. */
const findForbidden = (folder, isForbidden) =>
  files
    .filter((path) => path.startsWith(folder))
    .flatMap((path) =>
      importsOf(path)
        .filter((target) => isForbidden(target, path))
        .map((target) => `${path} usa ${target}`),
    );

test('cada componente tiene su carpeta, su html y su prueba', () => {
  const components = files.filter(
    (path) => path.startsWith('features/') && /@Component\(/.test(read(path)),
  );

  assert.ok(components.length > 15);
  for (const path of components) {
    const [, folder, name] = /([^/]+)\/([^/]+)\.component\.ts$/.exec(path) ?? [];
    assert.ok(name && name === folder, `${path} no está en la carpeta de su nombre`);
    const base = path.replace(/\.ts$/, '');
    assert.ok(existsSync(join(app, `${base}.html`)), `${base}.html`);
    assert.ok(existsSync(join(app, `${base}.spec.ts`)), `${base}.spec.ts`);
    assert.doesNotMatch(
      read(path),
      /^\s+(template|styles): /m,
      `${path} lleva html o estilos dentro`,
    );
  }
});

test('solo los servicios hablan con el backend', () => {
  const found = findForbidden(
    '',
    (target, path) =>
      !path.endsWith('.service.ts') &&
      path !== 'app.config.ts' &&
      /api\.service$|HttpClient|common\/http$/.test(target) &&
      !/core\/(interceptors|utils)\//.test(path),
  );

  assert.deepEqual(found, []);
});

test('core no usa pantallas y shared tampoco', () => {
  assert.deepEqual(
    findForbidden('core/', (target) => target.startsWith('features/')),
    [],
  );
  assert.deepEqual(
    findForbidden('features/shared/', (target) => /^features\/(?!shared\/)/.test(target)),
    [],
  );
});

test('un genérico no conoce el negocio', () => {
  const found = findForbidden(
    'features/shared/components-generic/',
    (target) =>
      (/^core\//.test(target) && !/^core\/(utils\/|models\/form-field)/.test(target)) ||
      target.includes('components-bnpl'),
  );

  assert.deepEqual(found, []);
});

test('un área no entra en otra', () => {
  const areaOf = (path) => /^features\/(?:pages\/)?(?!shared\/|pages\/)([^/]+)\//.exec(path)?.[1];
  const found = findForbidden('features/', (target, path) => {
    const area = areaOf(target);
    return area !== undefined && area !== areaOf(path);
  });

  assert.deepEqual(found, []);
});
