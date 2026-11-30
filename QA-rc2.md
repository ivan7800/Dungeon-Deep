# Auditoría adversarial — Dungeon Deep 1.0.0-rc.2

## Alcance y procedencia
Base exacta: Dungeon-Deep-v1.0-rc.1.zip, SHA-256 34ed1bc818547b1216740a14ecb857ae3c55e71e6bae5437caeb35e3c92. Extraída a un directorio separado; original no modificado. HTML/CSS, JS ES modules, WebGL, Web Audio, service worker; Node 22.16.0 y Python/Playwright disponibles. Documentación CLI e instalación REA consultada; no hay ejecutable REA y no se analizó ni ejecutó el juego comercial. Análisis de código propio.

## Hallazgos / acciones
| Hallazgo | Evidencia / cambio | Estado |
|---|---|---|
| Barras HUD congeladas | game.js actualizaba cuatro indicadores solo al cambiar la cadena de detalle; meterKey independiente y prueba de regresión | Corregido en código; DOM real pendiente |
| Movimiento IA rozando esquinas | combat.mjs usaba línea central como ruta para cuerpos de radio .19; clearBody y recentrado cuando falta margen | Corregido para caso geométrico reproducido |
| Reglas de visibilidad divergentes | world.mjs usaba ray march + tolerancia; ahora comparte clear con combate | Corregido |
| Entradas NaN/infinito y movimiento tras muerte | playerMove comprueba estado y finitud; attack rechaza fin de expedición | Corregido |
| Guardado con centro válido pero cuerpo incrustado | save.mjs verifica radio de jugador y enemigos activos en v7 | Corregido; guardados normales y fixture v6 pasan |
| Recompensa superior al tope 999 | story.mjs incrementaba food/wood directamente; ahora utiliza grant | Corregido |
| Riesgo al regresar a una pestaña | pausa explícita al ocultarse; libera guardia al perder captura | Cambio de código; pendiente prueba UI |
| Geometría excesivamente cúbica | renderer.mjs: mallas facetadas, perfiles variables, ajuste de marcha/ataque, avisos de área, luz y niebla | Geometría y normales comprobadas; estética visual no certificada |
| Servidor local exponía fuentes y QA | lanzadores restringidos a dist/, bind 127.0.0.1, URL localhost conservada | Código revisado; Windows no ejecutado |

## Evidencia de pruebas
- Baseline RC1: npm test correcto.
- RC2: 144 comprobaciones específicas heredadas, nueve adversariales nuevas y cuatro recorridos de campaña; 157 comprobaciones específicas en total, además de test.mjs y test-renderer.mjs.
- Campañas: dawn, silence, witness y hollow. 8101 pasos de 0,05 s por ruta (405,05 s simulados), 32404 pasos en total. Todas derrotan a los ocho jefes y demás enemigos, recogen recursos, fabrican, entrenan, usan magia, curación y movimiento real con colisiones. El agente lee el estado interno como oráculo y asigna el ángulo de cámara como entrada, usa respuestas correctas conocidas cuando corresponde, no teletransporta, edita estadísticas, ni desactiva enemigos. Prueba encode/decode al atravesar cada sello, no carga entre ellos. No es un jugador humano ni una prueba en navegador.
- Vida al activar cada sello: 100 en las cuatro rutas. Esto y la duración de 405 s indican que el alcance y dificultad son limitados para un agente óptimo; no permiten estimar tiempo humano ni certificar equilibrio. No se modificaron estadísticas de enemigos arbitrariamente.
- npm run build: 23 archivos; node --check; bash -n; py_compile. Contextos simulados para WebGL, audio y SW.
- Chromium real: ERR_BLOCKED_BY_ADMINISTRATOR en Page.goto antes de cargar; no se modificaron políticas. Sin capturas, audio real, GPU/FPS ni mando físico. Los workflows de GitHub no se han ejecutado aquí; no se ha publicado.

## Reproducir
`npm test`, `npm run test:campaign`, `npm run build`. Para navegador: `python -m pip install playwright==1.57.0`, `python -m playwright install chromium`, `python smoke-browser.py`. Consultar TEST-RESULTS.txt para salida de lógica y build. El despliegue CI mantiene esta prueba como puerta de calidad.

## Dictamen
Candidata funcional en simulación, no 1.0 estable certificada. Campaña secuencial de ocho mapas, 28 encuentros; no cooperativo, sin NPC 3D, arte geométrico y no premium acreditado, duración comercial no demostrada. Falta revisión humana visual/acústica, de mando, rendimiento, equilibrio, y prueba del despliegue. Mantener RC2 hasta completar estas verificaciones.
