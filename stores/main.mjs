import { stores } from '../src/environments/environment.ts';
import { STORES } from './catalog.mjs';
import { createStoreServer } from './store-server.mjs';

const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';

for (const { id, ...store } of STORES) {
  const { key, webhookSecret, url } = stores[id];
  if (!key || !webhookSecret) {
    console.log(`${store.name}: sin claves en environment.ts. Regístrala en el panel para usarla.`);
    continue;
  }
  const { origin, port } = new URL(url);
  createStoreServer({ ...store, key, webhookSecret, backendUrl, url: origin }).listen(
    Number(port),
    () => console.log(`${store.name}: ${origin}`),
  );
}
