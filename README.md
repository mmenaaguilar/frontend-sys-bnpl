# sys-bnpl: front

Checkout alojado para comprar hoy y pagar en 4 cuotas. Hecho con Angular 22. El dinero es siempre de prueba.

## Empezar
Necesitas Node.js 24.15 o superior y el backend en marcha (`../backend-sys-bnpl`).

```bash
npm ci
npm start
```

Abre `http://localhost:4200`. Lo que el front pide a `/api` llega al backend en `http://localhost:3000`; para usar otra dirección, define `BACKEND_URL` antes de arrancar.

## Comandos
- `npm start`: desarrollo, con recarga automática.
- `npm test`: pruebas de las pantallas y de las reglas del proyecto.
- `npm run build`: versión final en `dist/`.
- `npm run format`: da formato al código.
- `npm run skills:sync`: copia las guías de `.claude/skills` a `.agents/skills`.

## Estado
Etapa 1: base del proyecto, con página de inicio y conexión con el backend. Lo siguiente es el checkout.
