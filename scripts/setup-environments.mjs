import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Crea la configuración de desarrollo y de producción desde el ejemplo. No toca las que ya existen. */
export function setupEnvironments(folder) {
  const example = readFileSync(join(folder, 'environment.example.ts'), 'utf8');
  const files = {
    'environment.ts': example,
    'environment.production.ts': example.replace('production: false', 'production: true'),
  };
  const missing = Object.keys(files).filter((name) => !existsSync(join(folder, name)));
  for (const name of missing) writeFileSync(join(folder, name), files[name]);
  return missing;
}

if (import.meta.main) {
  const created = setupEnvironments(join(import.meta.dirname, '../src/environments'));
  console.log(created.length > 0 ? `Creados: ${created.join(', ')}.` : 'Ya existían los dos.');
}
