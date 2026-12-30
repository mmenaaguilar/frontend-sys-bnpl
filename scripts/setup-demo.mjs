import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

const NAMES = ['DEMO_MERCHANT', 'DEMO_MERCHANT_2'].flatMap((prefix) => [
  `${prefix}_KEY`,
  `${prefix}_WEBHOOK_SECRET`,
]);

/** Agrega las variables que faltan o están vacías, sin tocar las demás. */
function addMissing(path, values) {
  const text = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const current = parseEnv(text);
  const missing = NAMES.filter((name) => !current[name]);
  if (missing.length === 0) return missing;
  const kept = text
    .split(/\r?\n/)
    .filter((line) => !missing.some((name) => line.trim() === `${name}=`))
    .join('\n');
  writeFileSync(path, kept && !kept.endsWith('\n') ? `${kept}\n` : kept);
  appendFileSync(path, missing.map((name) => `${name}=${values[name]}\n`).join(''));
  return missing;
}

const readValues = (path) => (existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {});

/** Pone las mismas claves de las tiendas en los dos archivos, sin mostrarlas. */
export function setupDemo(backendPath, frontendPath) {
  const backend = readValues(backendPath);
  const frontend = readValues(frontendPath);
  const different = NAMES.filter(
    (name) => backend[name] && frontend[name] && backend[name] !== frontend[name],
  );
  if (different.length > 0) {
    throw new Error(`No coinciden en los dos archivos .env: ${different.join(', ')}.`);
  }
  const values = Object.fromEntries(
    NAMES.map((name) => [name, backend[name] || frontend[name] || randomBytes(32).toString('hex')]),
  );
  return {
    backend: addMissing(backendPath, values),
    frontend: addMissing(frontendPath, values),
  };
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const backendPath = join(root, '../backend-sys-bnpl/.env');
  if (!existsSync(backendPath)) {
    console.error('Falta ../backend-sys-bnpl/.env. Copia allí su .env.example primero.');
    process.exit(1);
  }
  const added = setupDemo(backendPath, join(root, 'stores/.env'));
  console.log(`Backend: ${added.backend.length} variables agregadas.`);
  console.log(`Front: ${added.frontend.length} variables agregadas.`);
}
