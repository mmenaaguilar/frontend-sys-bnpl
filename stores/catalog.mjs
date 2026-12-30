/** Las dos tiendas. `id` es su nombre en `environment.ts`. */
export const STORES = [
  {
    name: 'Zapatería Andina',
    id: 'zapateria',
    color: '#8a3b12',
    products: [
      { id: 'urbanas', name: 'Zapatillas urbanas', cents: 159_00 },
      { id: 'botines', name: 'Botines de cuero', cents: 299_90 },
      { id: 'trekking', name: 'Botas de trekking', cents: 420_00 },
    ],
  },
  {
    name: 'Tecno Sur',
    id: 'tecno',
    color: '#0a5c63',
    products: [
      { id: 'audifonos', name: 'Audífonos inalámbricos', cents: 189_00 },
      { id: 'teclado', name: 'Teclado mecánico', cents: 259_00 },
      { id: 'tableta', name: 'Tableta de 11 pulgadas', cents: 899_00 },
    ],
  },
];
