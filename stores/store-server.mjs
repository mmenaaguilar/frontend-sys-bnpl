import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { catalogPage, messagePage, orderPage } from './views.mjs';
import { isValidSignature } from './webhook.mjs';

const MAX_BODY_BYTES = 10_000;
const TIMEOUT_MS = 10_000;

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('La petición es demasiado grande.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString();
}

/**
 * Servidor de una tienda. Su clave se queda aquí: el navegador solo recibe
 * el enlace al checkout.
 */
export function createStoreServer(store) {
  const orders = new Map();

  /** Registra el pedido en sys-bnpl y devuelve el enlace al checkout. */
  async function registerOrder(id, product) {
    const response = await fetch(`${store.backendUrl}/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-merchant-key': store.key },
      body: JSON.stringify({
        merchantOrderId: id,
        amountCents: product.cents,
        description: product.name,
        successUrl: `${store.url}/orders/${id}`,
        cancelUrl: `${store.url}/orders/${id}?result=cancelled`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`sys-bnpl respondió ${response.status}`);
    return (await response.json()).checkoutUrl;
  }

  async function buy(request, reply) {
    const productId = new URLSearchParams(await readBody(request)).get('product');
    const product = store.products.find(({ id }) => id === productId);
    if (!product) return reply(404, messagePage(store, 'Producto no encontrado', 'Elige otro.'));
    const id = randomBytes(5).toString('hex').toUpperCase();
    try {
      const checkoutUrl = await registerOrder(id, product);
      orders.set(id, { id, product, checkoutUrl, status: 'pending' });
      return reply(303, '', { location: checkoutUrl });
    } catch (error) {
      console.error(`${store.name}: no se pudo registrar el pedido. ${error.message}`);
      return reply(
        502,
        messagePage(store, 'No pudimos abrir sys-bnpl', 'Inténtalo otra vez en un momento.'),
      );
    }
  }

  /** Único lugar que aprueba un pedido. Un aviso repetido no cambia nada. */
  async function receiveNotice(request, reply) {
    const body = await readBody(request);
    if (!isValidSignature(request.headers['x-sys-bnpl-signature'], body, store.webhookSecret)) {
      return reply(401);
    }
    const { type, merchantOrderId } = JSON.parse(body);
    if (type === 'test') return reply(204);
    const order = orders.get(merchantOrderId);
    if (!order) return reply(404);
    if (order.status === 'pending') {
      if (type === 'order.approved') order.status = 'approved';
      if (type === 'order.cancelled') order.status = 'cancelled';
      console.log(`${store.name}: pedido ${order.id} ${order.status}`);
    }
    return reply(204);
  }

  return createServer(async (request, response) => {
    const reply = (status, body = '', headers = {}) =>
      response
        .writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers })
        .end(body);
    try {
      const { pathname, searchParams } = new URL(request.url, store.url);
      const route = `${request.method} ${pathname}`;
      if (route === 'GET /') return reply(200, catalogPage(store));
      if (route === 'POST /buy') return await buy(request, reply);
      if (route === 'POST /webhooks/sys-bnpl') return await receiveNotice(request, reply);
      const order = orders.get(/^GET \/orders\/(\w+)$/.exec(route)?.[1]);
      return order
        ? reply(200, orderPage(store, order, searchParams.get('result') === 'cancelled'))
        : reply(
            404,
            messagePage(store, 'Página no encontrada', 'Los pedidos se borran al reiniciar.'),
          );
    } catch (error) {
      console.error(`${store.name}: ${error.message}`);
      return reply(400);
    }
  });
}
