# sys-bnpl: front

Tres proyectos en un repositorio: la aplicación (`sys-bnpl`, en Angular) y dos tiendas de prueba. La tienda envía a la aplicación al cliente, que acepta las cuotas, paga la primera y vuelve. Proyecto de portafolio: el dinero es siempre de prueba.
El plan está en `../plan.md`, sección 10. El backend está en `../backend-sys-bnpl`.

## Idioma
- Carpetas, archivos y código en inglés. Textos de pantalla, documentación y nombres de pruebas en español sencillo.

## Estructura
- `sys-bnpl/src/app/<screen>`: una carpeta por pantalla, cargada solo al abrirla.
- `sys-bnpl/src/app/layout`: lo común a todas las pantallas.
- `sys-bnpl/src/app/core`: peticiones al backend, sesión y formatos.
- `sys-bnpl/src/environments`: valores que cambian entre desarrollo y producción, como la dirección de la API (`apiUrl`).
- `zapateria-andina` y `tecno-sur`: tiendas de prueba, mínimas. Cada una tiene sus productos y su `environments/environment.ts` con sus claves, que Git ignora. La aplicación nunca lo importa.
- `scripts/store`: servidor común de las dos tiendas.
- `sys-bnpl/src/styles.css`: colores, medidas y botones.
- `sys-bnpl/proxy.conf.mjs`: envía `/api` al backend mientras se desarrolla.

## Reglas
- El backend decide y el front muestra: no calcula montos ni da por bueno un pago.
- Volver de la pasarela no prueba un pago; solo vale lo que confirma el backend.
- La sesión va en una cookie que solo lee el backend. No guardes nada de ella en `localStorage` ni `sessionStorage`.
- Ninguna clave secreta va en el front: todo lo que hay en `sys-bnpl/src` llega al navegador.
- Solo se redirige a direcciones que devuelve el backend.
- Sin comentarios de desarrollador. Solo se permite documentación `/** */` breve. `test/repository.test.mjs` lo comprueba.
- Componentes independientes con `signal`. Sin librerías de diseño.
- Accesible: teclado, foco visible, etiquetas y contraste suficiente. Desde 360 px de ancho.

## Dependencias
- Solo npm. Cada paquete nuevo se justifica y se acuerda con el usuario.
- No quites `min-release-age` ni `ignore-scripts` de `.npmrc`.

## Etapas
Una rama por etapa, desde `main`. Solo se integra con las pruebas pasando y con la aprobación del usuario. No envíes nada a GitHub sin preguntar antes.

## Guías por tarea (skills)
Lee la guía completa antes de empezar la tarea:
- `.agents/skills/new-screen/SKILL.md`: crear una pantalla.
- `.agents/skills/add-dependency/SKILL.md`: agregar o actualizar un paquete.
- `.agents/skills/close-phase/SKILL.md`: terminar una etapa.

El original está en `.claude/skills`; `.agents/skills` es una copia. Edita solo el original y ejecuta `npm run skills:sync`.
