# QA — Dungeon Deep v0.8

## Alcance y resultados
Base: ZIP v0.7 extraído a directorio nuevo; originales intactos. HTML/CSS, módulos JavaScript, WebGL y Web Audio. Node v22.16.0. Chromium/Playwright presentes; REA no disponible (`command -v rea` sin salida), consultada la documentación CLI del proyecto. No se han analizado binarios comerciales. Sin nuevas dependencias externas ni publicación en GitHub.

Pruebas ejecutadas: 20 combate + 22 supervivencia + 14 regiones + 21 RPG + 12 narrativa + 14 audio = 103 específicas. También pasan test.mjs y test-renderer.mjs. Sintaxis de game.js y audio.mjs comprobada con node --check. Ver TEST-RESULTS.txt. Las pruebas de audio usan un contexto simulado para comprobar la lógica, las conexiones, programación, ajustes y límites; no prueban salida acústica ni la API real del navegador.

La navegación normal con Playwright/Chromium a http://127.0.0.1:8765/ devolvió net::ERR_BLOCKED_BY_ADMINISTRATOR antes de cargar el juego. No se eludió la política. No se verificó la interfaz, la calidad auditiva, el rendimiento, el mando físico ni la partida manual.

## Reproducción
Ejecutar los ocho scripts test*.mjs enumerados en README.md. Abrir mediante lanzador y probar inicio, Sonido, volúmenes individuales, silencio, persistencia tras recarga, pausa, inventario, diario, pérdida de foco, cambio de región, combate y jefe. Escuchar con auriculares para comprobar atenuación y paneo; caminar sobre piedra, agua y terreno tóxico. Confirmar que un canal a cero no aporte sonido una vez decaída la reverberación. Las preferencias se guardan aparte del estado v7; no se requiere migración.

## Decisiones y límites
Síntesis en tiempo real, no grabaciones de voces ni música orquestal; los susurros son ruido filtrado. Oclusión por línea directa, no simulación de reflexiones geométricas. Transiciones por cambio de patrón con solapamiento natural de notas, no mezcla de pistas pregrabadas. Inventario, diario y pantallas de final silenciosos; no hay cinemáticas sonoras. El sonido de ataque de los enemigos usa perfiles generales de enemigo normal/jefe, no una biblioteca exclusiva por criatura. No se garantiza calidad premium ni funcionamiento acústico sin prueba de navegador.

## QA anterior (histórico)
# QA — Dungeon Deep v0.7

## Alcance y evidencia
Base: ZIP v0.6, extraído en directorio nuevo. No se modificó el original. Código JavaScript ES modules y HTML/CSS. Node v22.16.0, Chromium y Playwright disponibles. REA no está instalado; se consultó su documentación CLI para seleccionar un análisis estático de JavaScript, que no requiere proveedor nativo. Se ejecutaron las pruebas Node propias en vez de REA; no se inspeccionó el juego comercial. Sin nuevas dependencias de ejecución ni publicación en GitHub.

## Pruebas ejecutadas
20 de combate + 22 de supervivencia + 14 de regiones + 21 de RPG + 12 narrativas = 89 pruebas específicas. Se conservaron las pruebas anteriores, actualizando las expectativas de versión y añadiendo la elección explícita ante el último sello. Además, test.mjs comprueba reglas de campaña y test-renderer.mjs comprueba geometría, normales y materiales. Ver TEST-RESULTS.txt.

La prueba narrativa ejecuta las cuatro rutas completas, valida el guardado entre regiones, comprueba los umbrales de 3/4 testimonios y la ausencia de recompensas repetibles. La fixture fixtures/save-v6.json se produjo ejecutando el código original v0.6; demuestra migración de un guardado en región 2 con alijo recogido. Los escenarios automatizados colocan al jugador junto a los objetos y restablecen resistencia/enfriamiento: no son una partida real ni una prueba de dificultad.

## Limitaciones
Playwright/Chromium al navegar a http://127.0.0.1:8765/ devuelve net::ERR_BLOCKED_BY_ADMINISTRATOR antes de cargar el juego. No se intentó eludir la política. No se verificaron visualmente el diario, WebGL, FPS, audio ni mando físico. Los personajes son voces textuales, los puzles son preguntas de deducción y las misiones secundarias son encargos simples de alijo; no hay NPC 3D ni escenas cinematográficas. La geometría y los mapas secuenciales se conservan. Las elecciones de los encargos dan recursos y no determinan directamente el desenlace. Los finales dependen del conocimiento y una decisión final. No hay multijugador.

## Reproducción
Ejecutar desde la carpeta del juego: `node test-combat.mjs`, `node test-survival.mjs`, `node test-regions.mjs`, `node test-rpg.mjs`, `node test-story.mjs`, `node test.mjs`, `node test-renderer.mjs`. Abrir el juego con un lanzador, iniciar expedición, acercarse a la hoguera, abrir J, leer, cerrar J, recoger alijo, regresar para decidir, derrotar enemigos, abrir J junto al sello, responder y descender. Repetir y elegir destino en el último sello. Probar I/J, pausa y guardado. Los resultados reales de navegador quedan pendientes.
