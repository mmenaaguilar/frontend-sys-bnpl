import { createStoreServer } from './store-server.mjs';

/**
 * Pone en marcha una tienda de prueba, si ya tiene sus claves.
 * `BACKEND_URL` reemplaza la dirección de sys-bnpl, como en la aplicación.
 */
export function startStore(store) {
  if (!store.key || !store.webhookSecret) {
    console.log(
      `${store.name}: sin claves en su environment.ts. Regístrala en el panel para usarla.`,
    );
    return;
  }
  const { origin, port } = new URL(store.url);
  const backendUrl = process.env.BACKEND_URL || store.backendUrl;
  createStoreServer({ ...store, backendUrl, url: origin }).listen(Number(port), () =>
    console.log(`${store.name}: ${origin}`),
  );
}
