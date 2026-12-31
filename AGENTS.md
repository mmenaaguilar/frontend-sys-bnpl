# sys-bnpl: front

Tres proyectos en un repositorio: la aplicación (`sys-bnpl`, en Angular) y dos tiendas de prueba. La tienda envía a la aplicación al cliente, que acepta las cuotas, paga la primera y vuelve. Proyecto de portafolio: el dinero es siempre de prueba.
El plan está en `../plan.md`, sección 10. El backend está en `../backend-sys-bnpl`.

## Idioma

- Carpetas, archivos y código en inglés. Textos de pantalla, documentación y nombres de pruebas en español sencillo.

## Estructura

- `sys-bnpl/src/app/core`: lo que usa toda la aplicación: `guards`, `interceptors`, `models`, `pipes`, `services` y `utils`.
- `sys-bnpl/src/app/features/account`: entrar y cuenta propia.
- `sys-bnpl/src/app/features/layouts`: marco, cabecera y pie.
- `sys-bnpl/src/app/features/pages`: las demás pantallas, por área: `purchases`, `business` y `admin`, más las sueltas. Cada área con varias pantallas tiene sus rutas.
- `sys-bnpl/src/app/features/shared/components-generic`: piezas sin tema, que no conocen compras ni tiendas, como la tabla, el paginador, el modal o el selector. Cómo elegirlas y usarlas está en la guía `use-generics`.
- `sys-bnpl/src/app/features/shared/directives`: comportamientos reutilizables, como `appReveal`, que muestra algo al entrar en pantalla.
- Colores: solo variables de `sys-bnpl/src/styles.css`, con su valor para el modo noche y el modo luz.
- `sys-bnpl/src/app/features/shared/components-bnpl`: piezas del negocio que usan varias pantallas.
- `sys-bnpl/src/environments`: valores que cambian entre desarrollo y producción, como la dirección de la API (`apiUrl`).
- `zapateria-andina` y `tecno-sur`: tiendas de prueba, mínimas. Cada una tiene sus productos y su `environments/environment.ts` con sus claves, que Git ignora. La aplicación nunca lo importa.
- `scripts/store`: servidor común de las dos tiendas.
- `sys-bnpl/src/styles.css`: colores, medidas y botones.
- `sys-bnpl/proxy.conf.mjs`: envía `/api` al backend mientras se desarrolla.

## Carpeta de una pantalla

- `x.component.ts`, `.html`, `.css` y `.spec.ts`: lo que hace, lo que se ve, sus estilos y sus pruebas. Ni html ni estilos dentro del `.ts`.
- `x.service.ts`: sus peticiones al backend. Lo que piden varias pantallas va en `core/services`.
- `x.variable.ts`: sus rutas del backend y sus textos por estado.
- `x.columns.ts`: las columnas de su tabla, si usa `app-table-generic`. Nunca dentro de `x.variable.ts`.
- `x.form.ts`: los campos de su formulario, que muestra `app-form-generic`.
- Un archivo se crea solo si tiene contenido. Una parte propia de una pantalla va en una carpeta dentro de la suya.
- Se importa con `@core`, `@shared` y `@environments`; dentro de la misma área, con ruta relativa.
- `core` no usa pantallas, `shared` tampoco, y un área no entra en otra. `test/structure.test.mjs` lo comprueba.

## Reglas

- El backend decide y el front muestra: no calcula montos ni da por bueno un pago.
- Volver de la pasarela no prueba un pago; solo vale lo que confirma el backend.
- La sesión va en una cookie que solo lee el backend. No guardes nada de ella en `localStorage` ni `sessionStorage`.
- Ninguna clave secreta va en el front: todo lo que hay en `sys-bnpl/src` llega al navegador.
- Solo se redirige a direcciones que devuelve el backend.
- Sin comentarios de desarrollador. Solo se permite documentación `/** */` breve. `test/repository.test.mjs` lo comprueba.
- Componentes independientes con `signal`. Sin librerías de diseño, salvo dos, cada una dentro de su genérico: `flatpickr` en `app-date-generic` y `ng-select` en `app-select-generic`.
- Una lista que puede crecer va por páginas, y el backend entrega solo la que se ve.
- Accesible: teclado, foco visible, etiquetas y contraste suficiente. Desde 360 px de ancho.

## Levantar el proyecto

- Sin Docker: `npm start` (4200), `npm run zapateria` (4300) y `npm run tecno` (4301).
- Con Docker: `docker compose up --build --watch` abre los tres. El backend tiene el suyo en su repositorio.
- No uses las dos formas a la vez: comparten los puertos. Los pasos completos están en `README.md`.
- Los `environment.ts` nunca entran en Git ni en una imagen.

## Dependencias

- Solo npm. Cada paquete nuevo se justifica y se acuerda con el usuario.
- No quites `min-release-age` ni `ignore-scripts` de `.npmrc`.

## Etapas

Trabaja en la rama actual; crea otra solo si el usuario lo pide. Solo se integra en `main` con las pruebas pasando y con la aprobación del usuario. No envíes nada a GitHub sin preguntar antes.

## Guías por tarea (skills)

Lee la guía completa antes de empezar la tarea:

- `.agents/skills/new-screen/SKILL.md`: crear una pantalla.
- `.agents/skills/use-generics/SKILL.md`: elegir, usar o crear una pieza genérica.
- `.agents/skills/add-dependency/SKILL.md`: agregar o actualizar un paquete.
- `.agents/skills/close-phase/SKILL.md`: terminar una etapa.

El original está en `.claude/skills`; `.agents/skills` es una copia. Edita solo el original y ejecuta `npm run skills:sync`.
