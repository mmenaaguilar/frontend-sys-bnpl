---
name: use-generics
description: Explica las piezas genéricas del front de sys-bnpl (tabla, paginador, modal, confirmación, formularios, selector, calendario, íconos, avisos y más), cuál elegir, cómo usarlas y cuándo crear otra. Úsalo antes de escribir en una pantalla una lista, un botón de fila, una ventana, un campo, un mensaje o un estado de carga.
---

# Usar los genéricos

Están en `sys-bnpl/src/app/features/shared/components-generic`, cada uno en su carpeta. Las entradas y salidas de cada pieza están documentadas en su `.component.ts`: léelo antes de usarla.

**La pieza pone la forma y la pantalla pone el contenido.** Una genérica no llama al backend, no conoce compras ni tiendas y no decide cuándo quitarse.

## Cuál elegir

| Necesitas | Pieza |
|---|---|
| Lista con columnas, filtros y páginas | `app-table-generic` |
| Páginas de una lista de tarjetas | `app-pagination-generic` con `isSimple` |
| Acción de una fila, solo con ícono | `app-icon-button-generic` |
| Estado de algo, como «Activa» | `app-badge-generic` |
| Inicial de una persona o tienda | `app-avatar-generic` |
| Ventana con contenido propio | `app-modal-generic` |
| Preguntar antes de algo delicado | `app-confirm-generic` |
| Formulario sencillo, solo con una lista de campos | `app-form-generic` |
| Campo de un formulario de Angular | `app-input-generic` |
| Elegir una opción de una lista | `app-select-generic` |
| Elegir un día | `app-date-generic` |
| Elegir un número deslizando | `app-range-generic` |
| Cambiar entre partes de una pantalla | `app-tabs-generic` |
| Botón que abre una lista de opciones | `app-menu-generic` |
| Cargando, o no se pudo cargar | `app-state-generic` |
| Aviso que se queda en la página | `app-notice-generic` |
| Resultado de una acción, que se va solo | `MessagesService`; lo dibuja `app-message-generic` |
| Preguntas frecuentes | `app-questions-generic` |

## Tabla
```html
<app-table-generic
  title="Últimos pedidos"
  items="pedidos"
  empty="Aún no hay pedidos."
  [columns]="columns"
  [rows]="page?.orders"
  [isLoading]="found.isLoading()"
  [error]="found.error()"
  [page]="page?.page ?? 1"
  [size]="page?.size ?? size()"
  [total]="page?.total ?? 0"
  (pageChange)="choose({ page: $event })"
  (sizeChange)="choose({ size: $event })"
  (refresh)="found.reload()"
>
  <app-select-generic selectId="status" label="Estado" [options]="options" [(value)]="filter" />
  <ng-template appTableCell="amount" [appTableCellOf]="orders()" let-order>
    {{ order.amount | money }}
  </ng-template>
</app-table-generic>
```

- Las columnas van en `x.columns.ts`, en el orden en que se ven: `{ id: 'amount', title: 'Monto', align: 'end' }`. Los montos llevan `align: 'end'`.
- Cada columna necesita su `ng-template` con el mismo `id` en `appTableCell`. Sin él, sale vacía.
- Los filtros van sueltos dentro de la tabla y aparecen junto al título.
- `rows` sin valor muestra que está cargando; vacío muestra `empty`. La tabla ya trae el error, el paginador y el botón de actualizar: no los repitas.
- «Estado» va al final, y después solo «Acciones».
- Ejemplo completo: `sys-bnpl/src/app/features/pages/business/merchant-detail/merchant-orders`.

## Páginas
- **El backend entrega solo la página que se ve**, con el total. No traigas todo para cortarlo en el front.
- La página va en la dirección, para volver a ella o compartirla.
- Mientras llega otra página se sigue viendo la anterior, y si la pedida ya no existe se trae la última.
- Ejemplo con tarjetas: `sys-bnpl/src/app/features/pages/purchases/credits`.

## Modal y confirmación
Aparecen con un `@if`, y la pantalla los quita al terminar o al cerrar:

```html
@if (suspending(); as merchant) {
  <app-confirm-generic
    [title]="'¿Suspender ' + merchant.name + '?'"
    accept="Sí, suspenderla"
    [isSending]="isSending()"
    (accepted)="suspend(merchant)"
    (rejected)="suspending.set(undefined)"
  >
    No podrá vender hasta que la reactives.
    <app-message-generic [message]="messages.message()" (closed)="messages.clear()" />
  </app-confirm-generic>
}
```

- La confirmación usa el modal por dentro. El contenido dice qué pasa si acepta.
- En un modal, sin `accept` no hay botón principal. Atiende `cancelled` (el otro botón) y `dismissed` (la X o Escape).
- Para enviar un formulario, ponle un `id` y pásalo en `form`: el botón principal lo envía.
- Pon dentro un `app-message-generic`, para que un error se lea con la ventana abierta.
- Se cierra sin preguntar, aunque haya datos escritos.
- Ejemplo con formulario: `sys-bnpl/src/app/features/pages/business/merchant-detail/merchant-team/invite-modal`.

## Formularios
- `app-form-generic` recibe `fields`, que van en `x.form.ts`, y entrega todo junto en `send`. A un campo de contraseña le pone el ojo para verla. Si guardar puede fallar, muestra el error con `MessagesService`.
- `app-input-generic` recibe un `FormControl` en `control`. Úsalo si el formulario va en un modal o necesita su propio orden.

## Botones de una fila
`app-icon-button-generic` pide `icon`, `hint` (lo que se lee al pasar el mouse) y `label` (la acción completa, como «Suspender Zapatería Andina»). El color dice qué tipo de acción es:

- `primary`: ver.
- `success`: aprobar o reactivar.
- `warning`: suspender.
- `danger`: quitar.
- `neutral`: lo demás.

Un ícono nuevo se agrega en `sys-bnpl/src/app/features/shared/components-generic/icon-button-generic/icon-button-generic.variable.ts`.

## Avisos
- **Terminó una acción:** `MessagesService`, con `success` o `error`. Sale arriba a la derecha y se va solo.
- **Un estado que dura**, como una tienda suspendida: `app-notice-generic` en la página, con `type`.
- **No cargó algo:** `app-state-generic` con `error` y `retry`.

## Crear otra pieza
1. Comprueba que ninguna sirva, ni agregándole una entrada opcional que no cambie a quienes ya la usan.
2. Créala solo si la van a usar varias pantallas. Si conoce compras o tiendas, va en `sys-bnpl/src/app/features/shared/components-bnpl`; si es de una sola pantalla, en la carpeta de esa pantalla.
3. Carpeta `x-generic` con `.component.ts`, `.html`, `.css` y `.spec.ts`. Datos con `input()`, avisos con `output()` y contenido con `ng-content`. Documenta cada entrada que no se explique sola.
4. No importa nada de `core`, salvo `core/utils` y el modelo de campos de formulario.
5. Colores solo de `sys-bnpl/src/styles.css`, para que sirva de día y de noche. Pruébala con teclado y a 360 px.
6. Agrégala a la tabla de esta guía y ejecuta `npm run skills:sync` y `npm test`.
