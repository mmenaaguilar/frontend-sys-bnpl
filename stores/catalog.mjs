/** Las dos tiendas. `prefix` es el inicio de sus variables de entorno. */
export const STORES = [
  {
    name: 'Zapatería Andina',
    prefix: 'DEMO_MERCHANT',
    defaultUrl: 'http://localhost:4300',
    color: '#8a3b12',
    products: [
      { id: 'urbanas', name: 'Zapatillas urbanas', cents: 159_00 },
      { id: 'botines', name: 'Botines de cuero', cents: 299_90 },
      { id: 'trekking', name: 'Botas de trekking', cents: 420_00 },
    ],
  },
  {
    name: 'Tecno Sur',
    prefix: 'DEMO_MERCHANT_2',
    defaultUrl: 'http://localhost:4301',
    color: '#0a5c63',
    products: [
      { id: 'audifonos', name: 'Audífonos inalámbricos', cents: 189_00 },
      { id: 'teclado', name: 'Teclado mecánico', cents: 259_00 },
      { id: 'tableta', name: 'Tableta de 11 pulgadas', cents: 899_00 },
    ],
  },
];
