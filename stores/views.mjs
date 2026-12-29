const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ENTITIES[char]);
const price = (cents) => `S/ ${(cents / 100).toFixed(2)}`;

const STYLES = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: #241f1b; background: #fff; }
  header { padding: 1rem; color: #fff; background: var(--store); }
  header a { font-size: 1.25rem; font-weight: 700; color: inherit; text-decoration: none; }
  main { max-width: 60rem; margin: 0 auto; padding: 2rem 1rem; }
  h1 { margin: 0 0 1.5rem; line-height: 1.2; }
  ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 1rem; margin: 0; padding: 0; list-style: none; }
  li { padding: 1.25rem; border: 1px solid #ddd6d0; border-radius: 10px; }
  h2 { margin: 0; font-size: 1.125rem; }
  li p { margin: 0.25rem 0 1rem; font-size: 1.25rem; }
  button, .button { display: inline-block; min-height: 2.75rem; padding: 0.6rem 1rem; border: 0; border-radius: 8px; font: inherit; font-weight: 600; color: #fff; text-decoration: none; background: var(--store); cursor: pointer; }
  :focus-visible { outline: 3px solid #241f1b; outline-offset: 2px; }
`;

function page(store, title, content, refresh = false) {
  return `<!doctype html>
<html lang="es" style="--store: ${store.color}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    ${refresh ? '<meta http-equiv="refresh" content="5">' : ''}
    <title>${escape(title)} | ${escape(store.name)}</title>
    <link rel="icon" href="data:,">
    <style>${STYLES}</style>
  </head>
  <body>
    <header><a href="/">${escape(store.name)}</a></header>
    <main>${content}</main>
  </body>
</html>`;
}

export function catalogPage(store) {
  const items = store.products.map(
    ({ id, name, cents }) => `<li>
      <h2>${escape(name)}</h2>
      <p>${price(cents)}</p>
      <form method="post" action="/buy">
        <input type="hidden" name="product" value="${escape(id)}">
        <button>Pagar en 4 cuotas</button>
      </form>
    </li>`,
  );
  return page(store, 'Productos', `<h1>Tienda de prueba</h1><ul>${items.join('')}</ul>`);
}

/** `isCancelled` indica que el cliente volvió sin terminar la compra. */
export function orderPage(store, order, isCancelled) {
  const detail = `<p>Pedido ${escape(order.id)}: ${escape(order.product.name)}, ${price(order.product.cents)}.</p>`;
  const catalog = '<a class="button" href="/">Seguir comprando</a>';
  if (order.status === 'approved') {
    return page(
      store,
      'Pedido aprobado',
      `<h1>Pedido aprobado</h1>${detail}<p>sys-bnpl confirmó tu compra. Ya preparamos tu envío.</p>${catalog}`,
    );
  }
  if (order.status === 'cancelled') {
    return page(
      store,
      'Pedido anulado',
      `<h1>Pedido anulado</h1>${detail}<p>No se completó el pago.</p>${catalog}`,
    );
  }
  if (isCancelled) {
    return page(
      store,
      'Compra sin terminar',
      `<h1>No terminaste la compra</h1>${detail}<p><a class="button" href="${escape(order.checkoutUrl)}">Volver a sys-bnpl</a></p><a href="/">Ver productos</a>`,
    );
  }
  return page(
    store,
    'Esperando confirmación',
    `<h1>Esperando la confirmación de sys-bnpl</h1>${detail}<p role="status">Puede tardar un minuto. Esta página se actualiza sola.</p>`,
    true,
  );
}

export const messagePage = (store, title, message) =>
  page(
    store,
    title,
    `<h1>${escape(title)}</h1><p>${escape(message)}</p><a class="button" href="/">Ver productos</a>`,
  );
