import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Crea la configuración de un proyecto desde su ejemplo, sin tocar la que ya existe.
 * La aplicación tiene además la de producción.
 */
export function setupEnvironments(folder, hasProduction = false) {
  const example = readFileSync(join(folder, 'environment.example.ts'), 'utf8');
  const files = { 'environment.ts': example };
  if (hasProduction) {
    files['environment.production.ts'] = example
      .replace('de desarrollo', 'de producción')
      .replace('production: false', 'production: true');
  }
  const missing = Object.keys(files).filter((name) => !existsSync(join(folder, name)));
  for (const name of missing) writeFileSync(join(folder, name), files[name]);
  return missing;
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const projects = {
    'sys-bnpl/src/environments': true,
    'zapateria-andina/environments': false,
    'tecno-sur/environments': false,
  };
  for (const [folder, hasProduction] of Object.entries(projects)) {
    const created = setupEnvironments(join(root, folder), hasProduction);
    console.log(
      `${folder}: ${created.length > 0 ? `creados ${created.join(', ')}` : 'ya existía'}.`,
    );
  }
}
