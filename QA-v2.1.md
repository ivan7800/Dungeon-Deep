# Auditoría — Dungeon Deep 2.1.0-rc.1

## Procedencia y alcance
Base extraída sin modificar el original: `Dungeon-Deep-v2.0-rc.1.zip`, SHA-256 `5742a5be53a90c3ed593197365776cdb5eace5e83a2ec8974b5d9e12e6a987af`. Node 22.16.0, Chromium y Playwright disponibles. Se consultó la documentación REA del proyecto; no está instalado el CLI y la versión de Node disponible queda por debajo del mínimo documentado para REA. No se ejecutó REA ni se inspeccionó software comercial. El análisis se hizo sobre el código fuente propio.

## Cambios
- `art.mjs`: 16 texturas deterministas de 64 × 64 y 11 modelos con composición local original. Centinela acorazado, acechador cuadrúpedo, custodio corpulento; ocho jefes con perfiles y accesorios específicos. Animación procedural, no esqueletos ni mocap.
- `renderer.mjs`: integración del atlas y modelos, relieves murales espaciados, ajuste de iluminación/niebla; se conservan los indicadores de ataques de área y cachés. Las decoraciones no cambian la colisión lógica.
- `weapon-art.mjs`, `game.js`: tres diseños de espada, guardas y empuñaduras propias; animación de ataque y guardia existente. No se modifican estadísticas.
- `sw.js`, `package.json`, `release.mjs`, `index.html`: nueva versión coherente, precaché y publicación de módulos. Conservación del esquema y ranuras de partidas Premium 2.0.
- No se han modificado los archivos de reglas de combate, mundo, supervivencia, narrativa, audio o guardado. No se han ampliado los mapas ni la duración. Carátula conservada.

## Resultados de ejecución
`npm test` y `npm run build`: código de salida 0. 163 comprobaciones específicas heredadas, seis nuevas de arte y seis recorridos completos: 175 comprobaciones/recorridos contados, además de verificaciones de mapas y geometría. Las seis pruebas de arte comprueban materiales RGB, determinismo, correspondencia de tipos, mallas finitas con normales unitarias en cuatro estados, orientación, siluetas de armas y pila de dibujo equilibrada. Seis campañas: 70.570 pasos, cuatro finales, viaje y modo Abismo. Los recorridos son simulaciones con conocimiento del estado; no prueban calidad de juego humana. La distribución web contiene 25 archivos.

`python smoke-browser.py --chromium /usr/bin/chromium`: código 1; `ERR_BLOCKED_BY_ADMINISTRATOR` durante navegación a loopback, antes de cargar HTML. No se eludió la política. No se han obtenido capturas reales, ni comprobado la compilación de shaders en el navegador, calidad estética, FPS, audio acústico, mando físico o ejecución en Windows/Steam Deck. Las pruebas de WebGL/Canvas/Audio/Service Worker usan simulaciones. No se afirma calidad gráfica premium ni publicación en GitHub. Se conserva la puerta CI de navegador real.

Reproducir: `npm test`, `npm run build`, `python smoke-browser.py` con Playwright y Chromium instalados. Evidencia: `TEST-RESULTS.txt`; informe previo: `QA-v2.0.md`.
