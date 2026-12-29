# sys-bnpl: front

Checkout alojado para comprar hoy y pagar en 4 cuotas. Hecho con Angular 22. El dinero es siempre de prueba.

## Probar una compra
Necesitas Node.js 24.15 o superior, y `../backend-sys-bnpl` instalado y con su `.env`.

```bash
npm ci
npm run setup:demo
```

`setup:demo` pone las mismas claves de las tiendas en tu `.env` y en el del backend. Solo agrega las que faltan y no las muestra.

Después abre tres terminales:

1. En `../backend-sys-bnpl`: `npm run start:dev`
2. Aquí: `npm start`
3. Aquí: `npm run stores`

Entra a una tienda y elige un producto:
- Zapatería Andina: `http://localhost:4300`
- Tecno Sur: `http://localhost:4301`

Los clientes de prueba tienen un cupo de S/ 300 y una sola compra activa. El producto más caro de cada tienda supera ese cupo, para ver un rechazo. La tienda puede tardar hasta un minuto en recibir la confirmación. Al reiniciar el backend o las tiendas se borran los datos: reinicia los dos a la vez.

El front usa el backend en `http://localhost:3000`. Para usar otra dirección, define `BACKEND_URL` en la terminal antes de arrancar.

## Pantallas
- `/account`: datos de la cuenta y contraseña opcional.
- `/login`: entrar con un código al correo, con contraseña o con Google, si el backend lo tiene activo. La primera vez pide nombre y DNI. En desarrollo, el código aparece en la consola del backend.
- `/checkout/:orderId`: aceptar las cuotas y pagar la primera. Aquí envía la tienda al cliente.
- `/credits` y `/credits/:id`: compras del cliente, resultado del pago y cuotas 2 a 4.
- `/simulated-gateway/charges/:code`: página de pago de la pasarela simulada.

## Comandos
- `npm start`: desarrollo, con recarga automática.
- `npm run stores`: las dos tiendas de prueba.
- `npm test`: pruebas de las pantallas y de las reglas del proyecto.
- `npm run build`: versión final en `dist/`.
- `npm run format`: da formato al código.
- `npm run skills:sync`: copia las guías de `.claude/skills` a `.agents/skills`.

## Estado
Etapas 1 a 5 terminadas: el recorrido completo funciona desde una tienda. El inicio de sesión usa un código al correo, una contraseña o Google.
