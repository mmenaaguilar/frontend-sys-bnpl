/** Lo único que usa la aplicación. Llega al navegador: aquí nunca van claves. */
export const environment = {
  production: false,
  /** Dirección de la API. Es relativa para que el front y la API compartan dirección y cookie. */
  apiUrl: '/api',
};

/**
 * Claves de las tiendas de prueba, que se obtienen al registrarlas en el panel.
 * Solo las lee el servidor de `stores`. Si la aplicación las importara, llegarían al navegador.
 */
export const stores = {
  zapateria: { url: 'http://localhost:4300', key: '', webhookSecret: '' },
  tecno: { url: 'http://localhost:4301', key: '', webhookSecret: '' },
};
