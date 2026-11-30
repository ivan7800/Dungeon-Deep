# QA — Dungeon Deep v0.9

## Evidencias
Base: ZIP v0.8 extraído a un directorio nuevo, sin modificar el original. HTML/CSS, JavaScript ES modules, WebGL, Web Audio. Node v22.16.0. REA no está instalado (`command -v rea` sin resultado); se consultó la guía CLI del proyecto para distinguir análisis estático de aplicaciones JavaScript de análisis de binarios. No se ejecutó REA ni se inspeccionó software comercial.

`npm test` supera 103 pruebas específicas anteriores + 20 de pulido + 3 de caché de geometría = 126, además de los dos scripts generales `test.mjs` y `test-renderer.mjs`. `npm run build` genera 20 archivos públicos. `node --check` sobre JS/MJS correcto. Los resultados están en TEST-RESULTS.txt. Pruebas de WebGL, service worker y almacenamiento mediante simulaciones; no demuestran funcionamiento real del navegador ni la GPU. La prueba de audio heredada también usa un contexto simulado.

## Cambios y decisiones
- `polish.mjs`: gestión de ranuras, selección de calidad y flancos de mando estándar. `save.mjs`: rechazo adicional de guardados corruptos que pierden sellos/campamentos, inventario incoherente o tiempos de combate fuera de límites. Se conserva esquema v7. No se sobrescribe una partida perdida.
- `game.js`, `index.html`: selección de calidad, navegación de menús por mando, autoguardado, recuperación de contexto gráfico, dibujo condicionado al estado y limitación de actualizaciones de HUD. La música conserva la activación por interacción física exigida por el navegador; un mando por sí solo puede no habilitarla.
- `renderer.mjs`: buffers separados para recursos estáticos, mapa y criaturas. Las pruebas comprueban el número de cargas al buffer, no el rendimiento medido. No se han rehecho los recursos artísticos ni ajustado valores de daño o economía sin evidencia de partida real.
- `sw.js`, manifest, iconos, workflows: preparación de PWA y despliegue estático. Sin backend, dependencias de ejecución nuevas ni publicación efectiva en GitHub. Caché versionada limitada a la raíz de la aplicación. Las pruebas no verifican instalación en un navegador.

## Bloqueo
Intento real con Playwright/Chromium headless a `http://127.0.0.1:8765/`: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` antes de cargar la página. No se han modificado políticas. No se dispone de FPS, capturas, prueba auditiva, mando físico ni partida manual completa. El equilibrio y la estética no están certificados.

## Validación manual pendiente
1. Lanzar el juego, comenzar partida y comprobar movimiento, ataque, pausa, inventario y diario.
2. Cambiar entre calidades y comprobar FPS con herramientas del navegador. Verificar ausencia de defectos en geometría y HUD.
3. Guardar dos veces con distinta vida/posición; cargar manual, copia y autoguardado. Morir sin que el autoguardado se sustituya. Comprobar el cambio de región y los cuatro finales.
4. Conectar mando Xbox o Steam Deck en modo estándar, navegar por menús, combate y ajustes; probar desconexión/reconexión.
5. Comprobar audio, pérdida/restauración de contexto y modo offline tras primera carga completa; comprobar que no se mezclen versiones en una actualización.
6. Ejecutar Quality y Deploy GitHub Pages en el repositorio del usuario. No certificar 1.0 hasta completar las pruebas relevantes.
