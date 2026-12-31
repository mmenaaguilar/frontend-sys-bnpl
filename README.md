# sys-bnpl: front

Checkout alojado para comprar hoy y pagar en 4 cuotas. El dinero es siempre de prueba.

Son tres proyectos en un repositorio, con una sola instalación:
- `sys-bnpl`: la aplicación, hecha con Angular 22. Usa el puerto 4200.
- `zapateria-andina`: tienda de prueba, en el 4300.
- `tecno-sur`: tienda de prueba, en el 4301.

## Probar una compra
Necesitas Node.js 24.15 o superior, y `../backend-sys-bnpl` instalado y con su `.env`.

```bash
npm ci
npm run setup
```

`setup` crea los archivos `environment` de cada proyecto desde su ejemplo, sin tocar los que ya existen.

Para usar una tienda de prueba, regístrala en `/business/register`, pide al administrador que la apruebe y copia sus dos claves en `environments/environment.ts` de su carpeta.

Después abre tres terminales:

1. En `../backend-sys-bnpl`: `npm run start:dev`
2. Aquí: `npm start`
3. Aquí: `npm run zapateria` o `npm run tecno`

O usa Docker, como se explica abajo. Entra a una tienda y elige un producto:
- Zapatería Andina: `http://localhost:4300`
- Tecno Sur: `http://localhost:4301`

Los clientes de prueba tienen un cupo de S/ 300 y una sola compra activa. El producto más caro de cada tienda supera ese cupo, para ver un rechazo. La tienda recibe la confirmación al momento. Los pedidos que muestra la tienda se borran al reiniciarla; las compras se conservan si el backend usa PostgreSQL.

## Con Docker (opcional)
Abre la aplicación y las dos tiendas, sin instalar Node.js. Con Docker Desktop abierto y el backend encendido (tiene su propio Docker):

```bash
docker compose up --build --watch
```

- Para abrir solo una parte: `docker compose up --build tecno-sur`. También valen `zapateria-andina` y `sys-bnpl`.
- Las direcciones son las mismas, y al guardar un archivo se actualiza solo.
- Cada tienda lee su `environment.ts` de tu carpeta, y nunca se copia a la imagen. Si no existe, se crea sin claves: esa tienda avisa y se cierra. Al poner las claves, ejecuta `docker compose restart tecno-sur`.
- Es para desarrollar, no para publicar.

## Conexión con el backend
- `sys-bnpl/src/environments` tiene `environment.ts` (desarrollo), `environment.production.ts` (producción) y `environment.example.ts` (muestra). Git ignora los dos primeros. `apiUrl` dice a qué dirección llama la aplicación, hoy `/api`. Llegan al navegador, así que nunca llevan claves.
- Cada tienda tiene sus claves en su `environments/environment.ts`, que Git ignora. Solo lo lee su servidor, como haría un comercio en el suyo.
- `sys-bnpl/proxy.conf.mjs` envía `/api` al backend mientras se desarrolla, por defecto a `http://localhost:3000`. Para usar otro, define `BACKEND_URL` en la terminal antes de arrancar. También vale para las tiendas.
- En producción, el servidor que publique el front debe hacer lo mismo que el proxy. Con una dirección completa en `apiUrl`, el backend tendría que admitir CORS y la cookie de sesión dejaría de ser de la misma dirección.

## Pantallas
- `/account`: datos de la cuenta y contraseña opcional.
- `/login`: entrar con un código al correo, con contraseña o con Google, si el backend lo tiene activo. La primera vez pide nombre y DNI. En desarrollo, el código aparece en la consola del backend.
- `/checkout/:orderId`: aceptar las cuotas y pagar la primera. Aquí envía la tienda al cliente.
- `/credits` y `/credits/:id`: compras del cliente, resultado del pago y cuotas 2 a 4.
- `/business/register`: registrarse como dueño, con los datos de la empresa y de la tienda. Las claves se muestran una sola vez.
- `/business`: tiendas propias. Quien aún no tiene pasa a registrarse.
- `/business/:id`: ventas, avisos, direcciones, claves y empresa de una tienda, con la guía para conectarla y la opción de desvincularla.
- `/invitations/:id`: aceptar la invitación para colaborar en una tienda.
- `/admin`: resumen del negocio y aprobación de tiendas. Solo entra el correo de `ADMIN_EMAIL` del backend.
- `/simulated-gateway/charges/:code`: página de pago de la pasarela simulada.

## Comandos
- `npm start`: desarrollo, con recarga automática.
- `npm run zapateria` y `npm run tecno`: las tiendas de prueba.
- `npm test`: pruebas de las pantallas y de las reglas del proyecto.
- `npm run build`: versión final en `dist/`.
- `npm run format`: da formato al código.
- `npm run skills:sync`: copia las guías de `.claude/skills` a `.agents/skills`.

## Estado
Etapas 1 a 5 terminadas: el recorrido completo funciona desde una tienda. El inicio de sesión usa un código al correo, una contraseña o Google.
