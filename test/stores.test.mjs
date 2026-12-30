import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { afterEach, beforeEach, test } from 'node:test';
import { createStoreServer } from '../scripts/store/store-server.mjs';
import { isValidSignature } from '../scripts/store/webhook.mjs';
import { store as shop } from '../zapateria-andina/store.mjs';

const listen = (server) =>
  new Promise((resolve) => {
    server.listen(0, () => resolve(`http://localhost:${server.address().port}`));
  });
const sign = (body, secret = 'secret', date = new Date()) => {
  const timestamp = Math.floor(date.getTime() / 1_000);
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
};

let backend;
let store;
let url;
let received;
let status;

beforeEach(async () => {
  received = [];
  status = 200;
  backend = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    received.push({ key: request.headers['x-merchant-key'], ...JSON.parse(body) });
    response
      .writeHead(status, { 'content-type': 'application/json' })
      .end(JSON.stringify({ checkoutUrl: 'http://localhost:4200/checkout/1' }));
  });
  store = createStoreServer({
    ...shop,
    key: 'private-key',
    webhookSecret: 'secret',
    backendUrl: await listen(backend),
    url: 'http://localhost:4300',
  });
  url = await listen(store);
});

afterEach(() => {
  for (const server of [backend, store]) {
    server.close();
    server.closeAllConnections();
  }
});

const buy = (product = 'urbanas') =>
  fetch(`${url}/buy`, {
    method: 'POST',
    body: new URLSearchParams({ product }),
    redirect: 'manual',
  });
const notify = (type, signature) => {
  const body = JSON.stringify({ id: '1', type, merchantOrderId: received[0].merchantOrderId });
  return fetch(`${url}/webhooks/sys-bnpl`, {
    method: 'POST',
    headers: { 'x-sys-bnpl-signature': signature ?? sign(body) },
    body,
  });
};
const readOrder = async (query = '') =>
  (await fetch(`${url}/orders/${received[0].merchantOrderId}${query}`)).text();

test('registra el pedido desde el servidor y nunca muestra su clave', async () => {
  const response = await buy();

  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), 'http://localhost:4200/checkout/1');
  assert.equal(received[0].key, 'private-key');
  assert.equal(received[0].amountCents, 159_00);
  const pages = (await (await fetch(url)).text()) + (await readOrder());
  assert.doesNotMatch(pages, /private-key|secret/);
});

test('volver a la tienda no aprueba el pedido: solo el aviso firmado', async () => {
  await buy();
  assert.match(await readOrder(), /Esperando la confirmación/);
  assert.match(await readOrder('?result=cancelled'), /No terminaste la compra/);

  assert.equal((await notify('order.approved', sign('otro'))).status, 401);
  assert.equal((await notify('order.approved', '')).status, 401);
  assert.match(await readOrder(), /Esperando la confirmación/);

  assert.equal((await notify('order.approved')).status, 204);
  assert.match(await readOrder(), /Pedido aprobado/);
});

test('un aviso repetido o contrario no cambia un pedido terminado', async () => {
  await buy();
  await notify('order.cancelled');
  assert.equal((await notify('order.approved')).status, 204);

  assert.match(await readOrder(), /Pedido anulado/);
});

test('acepta el aviso de prueba, que no trae pedido', async () => {
  await buy();
  assert.equal((await notify('test')).status, 204);
  assert.equal((await notify('test', sign('otro'))).status, 401);
  assert.match(await readOrder(), /Esperando la confirmación/);
});

test('explica si sys-bnpl no responde o el producto no existe', async (context) => {
  context.mock.method(console, 'error', () => {});
  assert.equal((await buy('otro')).status, 404);
  status = 500;
  assert.equal((await buy()).status, 502);
});

test('rechaza un aviso antiguo o alterado', () => {
  const now = new Date('2026-01-10T12:00:00Z');
  const old = new Date(now.getTime() - 301_000);

  assert.ok(isValidSignature(sign('a', 'secret', now), 'a', 'secret', now));
  assert.ok(!isValidSignature(sign('a', 'secret', old), 'a', 'secret', now));
  assert.ok(!isValidSignature(sign('a', 'secret', now), 'b', 'secret', now));
  assert.ok(!isValidSignature(undefined, 'a', 'secret', now));
});
