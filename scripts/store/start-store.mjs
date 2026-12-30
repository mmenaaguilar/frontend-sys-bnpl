import { createStoreServer } from './store-server.mjs';

/** Pone en marcha una tienda de prueba, si ya tiene sus claves. */
export function startStore(store) {
  if (!store.key || !store.webhookSecret) {
    console.log(
      `${store.name}: sin claves en su environment.ts. Regístrala en el panel para usarla.`,
    );
    return;
  }
  const { origin, port } = new URL(store.url);
  createStoreServer({ ...store, url: origin }).listen(Number(port), () =>
    console.log(`${store.name}: ${origin}`),
  );
}
