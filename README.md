# sys-bnpl: front

Checkout alojado para comprar hoy y pagar en 4 cuotas. Hecho con Angular 22. El dinero es siempre de prueba.

## Empezar
Necesitas Node.js 24.15 o superior y el backend en marcha (`../backend-sys-bnpl`).

```bash
npm ci
npm start
```

Abre `http://localhost:4200`.

El front usa el backend en `http://localhost:3000`. Para usar otra dirección, define `BACKEND_URL` en la terminal antes de arrancar.

## Pantallas
- `/login`: elegir un cliente de prueba. Es provisional y no sirve para publicar.
- `/checkout/:orderId`: aceptar las cuotas y pagar la primera. Aquí envía la tienda al cliente.
- `/credits` y `/credits/:id`: compras del cliente, resultado del pago y cuotas 2 a 4.
- `/simulated-gateway/charges/:code`: página de pago de la pasarela simulada.

## Comandos
- `npm start`: desarrollo, con recarga automática.
- `npm test`: pruebas de las pantallas y de las reglas del proyecto.
- `npm run build`: versión final en `dist/`.
- `npm run format`: da formato al código.
- `npm run skills:sync`: copia las guías de `.claude/skills` a `.agents/skills`.

## Estado
Etapa 3: checkout, compras del cliente y página de la pasarela simulada.
