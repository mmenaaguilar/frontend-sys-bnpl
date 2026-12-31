---
name: new-screen
description: Crea o modifica una pantalla del front de sys-bnpl con su ruta, sus estados, su conexión con el backend y su prueba. Úsalo para páginas como el checkout, el resultado de un pago, mis compras o la pasarela simulada.
---

# Crear una pantalla

1. Lee su etapa en la sección 10 de `../plan.md` y sus rutas en `../backend-sys-bnpl/README.md`. Comprueba en el código del backend qué devuelve cada una; no lo supongas.
2. Crea su carpeta en el área que le toca, dentro de `sys-bnpl/src/app/features/pages`, con los archivos que describe `AGENTS.md`: componente, html, css, prueba, servicio, variables, columnas y formulario. El componente es independiente, sin `NgModule`.
3. Agrégala en las rutas de su área, o en `sys-bnpl/src/app/app.routes.ts` si va suelta, con `loadComponent` y un `title` en español. Los parámetros de la ruta llegan como `input()`.
4. Diseña todos sus estados: cargando, con datos, vacío, error y, si hay un pago, confirmado, rechazado y en espera.
5. Escribe su prueba con `render`, de `sys-bnpl/src/app/testing.spec-helper.ts`; si tiene un servicio nuevo, agrégalo allí. Ejecuta `npm test` y `npm run build`.

## Reglas
- **Genéricos:** antes de escribir un aviso, un formulario, una confirmación, un modal, un estado de carga, un menú, unas pestañas o una etiqueta de estado, usa el de `sys-bnpl/src/app/features/shared/components-generic`.
- **Estado:** con `signal` y `computed`. Plantillas con `@if` y `@for`.
- **Backend:** siempre por `ApiService`, desde un servicio y no desde el componente.
- **Dinero:** llega en céntimos. El front solo le da formato: no suma cuotas, moras ni totales.
- **Pagos:** volver de la pasarela no prueba nada. Muestra «en espera» hasta que el backend confirme.
- **Direcciones externas:** solo redirige a las que devuelve el backend, nunca a una que llegue en la URL.
- **Errores:** muestra el `message` del backend si responde 422. En otros casos, di qué pasó y qué puede hacer el cliente.
- **Modal:** `app-modal-generic` trae el título, la X, `cancel` y `accept`. Tú pones el contenido y decides cuándo quitarlo. Si el contenido es un formulario de Angular, ármalo con `app-input-generic`, ponle un `id` y pásalo en `form`.
- **Confirmar algo delicado:** `app-confirm-generic` abre la ventana con `title` y `accept`; el contenido dice qué pasa si acepta. Tú la quitas al terminar o con `rejected`. Pon dentro un `app-message-generic`, para que un error se lea con la ventana abierta.
- **Resultado de una acción:** con `MessagesService` (`success` o `error`), que lo muestra arriba a la derecha. Un estado que dura, como una tienda suspendida, va en la página con `app-notice-generic`.
- **Botones:** desactívalos mientras envían, para no repetir la acción.

## Diseño
- Usa las variables de `sys-bnpl/src/styles.css`; no escribas colores sueltos.
- Debe servir desde 360 px de ancho, con teclado y con foco visible. No comuniques un estado solo con color.
- Textos cortos y en español: un botón dice lo que hace, como «Pagar S/ 75.00».
