import { STORES } from './catalog.mjs';
import { createStoreServer } from './store-server.mjs';

const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';

for (const { prefix, defaultUrl, ...store } of STORES) {
  const key = process.env[`${prefix}_KEY`];
  const webhookSecret = process.env[`${prefix}_WEBHOOK_SECRET`];
  if (!key || !webhookSecret) {
    console.error(`${store.name}: faltan sus claves en stores/.env. Ejecuta npm run setup:demo.`);
    process.exitCode = 1;
    continue;
  }
  const { origin, port } = new URL(process.env[`${prefix}_URL`] || defaultUrl);
  createStoreServer({ ...store, key, webhookSecret, backendUrl, url: origin }).listen(
    Number(port),
    () => console.log(`${store.name}: ${origin}`),
  );
}
