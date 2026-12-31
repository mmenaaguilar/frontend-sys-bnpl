---
name: close-phase
description: Cierra una etapa del front de sys-bnpl con las comprobaciones, la revisión en el navegador, el commit y la petición de aprobación. Úsalo al terminar una etapa, antes de integrar en main o cuando el usuario pregunte si está lista.
---

# Cerrar una etapa

1. **Compara con el plan:** la sección 10 de `../plan.md`. Anota lo que falta o cambió.
2. **Ejecuta** `npm run format:check`, `npm test` y `npm run build`.
3. **Pruébala en el navegador** con el backend en marcha: el camino correcto, un rechazo, un error y el backend apagado. Mírala también a 360 px de ancho, de día y de noche.
   Si cambió algo de Docker, el arranque o las tiendas, repítelo con `docker compose up --build --watch`.
4. **Revisa los cambios** con `git status` y `git diff main`: sin claves ni archivos temporales.
5. **Actualiza** `README.md` si cambió cómo se usa el proyecto y, si algo cambió con acuerdo del usuario, `../plan.md`.
6. **Registra** el trabajo en la rama actual.
7. **Informa** en español sencillo: qué quedó hecho, resultado real de las pruebas, diferencias con el plan y pendientes.
8. **Pide aprobación y detente.** No integres ni empieces la etapa siguiente sin ella.

No envíes nada a GitHub sin preguntar antes. Si una prueba falla, corrige la causa; no la borres ni la debilites.
