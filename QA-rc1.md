# QA — Dungeon Deep 1.0.0-rc.1

## Evidencia y alcance
Base: ZIP v0.9 extraído en directorio independiente. No se modificó el original. Aplicación estática HTML/CSS, JavaScript ES modules, WebGL, Web Audio y service worker. Node v22.16.0, Python y Playwright 1.57.0 disponibles. Se consultó la guía CLI de REA del proyecto; no hay ejecutable `rea` y no se ha analizado ni ejecutado el juego comercial de referencia. La auditoría se realiza sobre código propio.

- Baseline: `npm test` v0.9 exitoso.
- Candidata: 144 pruebas específicas (126 heredadas + 18 nuevas), además de los scripts generales `test.mjs` y `test-renderer.mjs`.
- Nuevas pruebas: guardado portátil y aislamiento de ranuras, validación de JSON, estado de slots, culling conservador, normalización de ángulo, HUD, inventario de publicación, y navegación con el código de movimiento y colisiones hasta el sello de cada una de las ocho regiones. En estas últimas se desactivan enemigos expresamente para aislar navegación; no son partidas completas.
- Regresiones de los cuatro finales son simulaciones (reposicionamiento y control directo de temporizadores); no acreditan dificultad real.
- `npm run build`: 23 archivos de runtime. `node --check` sobre JS/MJS; sintaxis Python verificada. Cache versionada, recursos visuales incluidos. El ZIP contiene fuentes, tests, documentación y build `dist/` listo para alojar.
- Mejoras visuales originales: portada vectorial, menú con jerarquía y arte integrado, HUD con cuatro indicadores, iluminación de relieve, detalles geométricos en enemigos y jefes. No se certifica arte premium ni FPS.
- Culling por profundidad de cámara: conserva margen para geometría que atraviesa el plano de recorte; no se ha medido ahorro real. Se conservan mapas, reglas y dificultad.

## Bloqueo de navegador
Intento con Chromium/Playwright y servidor local sobre `dist/`: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` antes de cargar la aplicación. No se modificaron políticas. No hay capturas reales de juego, ni prueba auditiva, de GPU, de mando físico, ni una partida manual completa. Los contextos simulados de WebGL, audio y service worker no prueban su funcionamiento real.

Se incluye `smoke-browser.py` y se añade como puerta de calidad a los workflows Quality y Deploy GitHub Pages. El script comprueba arranque, acciones de UI, exportación/importación, configuración y recarga offline usando Chromium con renderizado software. El workflow nuevo no se ha ejecutado en GitHub ni se ha publicado el juego. No debe darse por superado hasta observarlo en verde.

## Antes de etiquetar 1.0 estable
1. `npm test && npm run build`; ejecutar `python smoke-browser.py` en entorno autorizado con Playwright y Chromium.
2. Probar campaña completa sin manipular estado: combate, cocina, rutas, ocho jefes, cuatro desenlaces, recuperación y cambios de nivel.
3. Probar WebGL real, mando Xbox/Steam Deck, Windows/Linux, audio, rendimiento y modo offline. Verificar que la actualización no mezcla versiones.
4. Revisar estética y equilibrio con feedback real. El juego sigue siendo individual, secuencial y geométrico; NPC textuales, no cooperativo ni campaña de 15–25 h comprobada.
5. Ejecutar workflows del repositorio y verificar la URL pública. No marcar 1.0 estable sin completar los criterios pertinentes.
