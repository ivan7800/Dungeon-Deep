# Dungeon Deep 2.3.0-rc.1 — auditoría de expansión del arsenal

## Procedencia y límites de herramientas
Base: Dungeon-Deep-v2.2-rc.1.zip, SHA-256 b4301d86d764ac97a4e4ae471b12d8ede71f608587c982e492b4c8a0e0984fcb. Extraído en directorio independiente; original intacto. Node 22.16.0, Python, Playwright y Chromium disponibles. Consultada la documentación REA del proyecto (README e instalación): análisis estático JavaScript sería el procedimiento adecuado, pero rea no está instalado y Node está por debajo del mínimo documentado. No se ha ejecutado REA ni inspeccionado software comercial.

## Cambios verificables
- arsenal.mjs: fuente única de estadísticas para 15 armas, 8 opciones de protección (incluida sin armadura), 9 consumibles adicionales y recetas derivadas. Los IDs originales permanecen estables. Equipo nuevo independiente de la antigua escalera de mejoras: propiedad explícita mediante arrays arsenal.weapon/armor.
- survival.mjs: 40 recetas, costes atómicos, prevención de duplicados, efectos de consumibles y selección de equipo. Conservación entre regiones. Nuevas recetas usan materiales existentes.
- combat.mjs / rpg.mjs: 12 hechizos (nueve nuevos), ataques con alcance, coste, daño y enfriamiento propios; protección de armadura por tabla, curación, absorción, aturdimiento, resistencia y antídotos mágicos. No se cambian los patrones de IA existentes.
- save.mjs: ampliación aditiva de esquema v7, relleno de nuevos campos en guardados sin arsenal, rechazo de IDs inválidos, duplicados y equipo no poseído. Se conservan claves locales Premium; exportar antes de actualizar. No se garantiza que la versión antigua pueda leer un guardado con equipo nuevo.
- weapon-art.mjs: 12 siluetas vectoriales adicionales; se reutilizan paletas y animación de ataque de base. No constituyen modelos profesionales 3D.
- game.js: menú de equipamiento, efectos de magia, estadísticas comparables. sw.js y release.mjs: caché y versión actualizadas. test-expansion.mjs: 12 grupos de pruebas adicionales. fixture save-v22.json generado por la versión 2.2 original.

## Evidencias ejecutadas
- npm test: exit 0. Contabilidad heredada: 181 comprobaciones específicas + 12 nuevas + 6 recorridos = 199 comprobaciones/recorridos. Otras validaciones sin contador pasan también. Se mantienen los cuatro finales. Seis recorridos: 70570 pasos de simulación; el agente conoce el estado interno y usa el equipamiento antiguo. Las pruebas nuevas sí comprueban las 15 armas, 8 protecciones, 12 hechizos, fabricación de las 40 recetas, 9 consumibles adicionales, persistencia y dibujos Canvas simulados. Algunos estados de pruebas se preparan directamente para aislar las reglas. No es una partida humana ni acredita balance de todas las combinaciones.
- npm run build: exit 0, 27 archivos en dist.
- python smoke-browser.py --chromium /usr/bin/chromium --captures /tmp/dd23-captures: exit 1; ERR_BLOCKED_BY_ADMINISTRATOR en navegación a localhost antes de cargar HTML. No se eludió la política. Sin validación visual/acústica, FPS o mando físico. El navegador no ha ejecutado la interfaz nueva.

## Pendientes
Se mantienen 8 regiones, 8 anexos, 3 tipos de enemigo normal, 8 jefes y 4 finales. No se han implementado las 4 regiones adicionales, 17 enemigos normales nuevos, 4 jefes nuevos, mercaderes o economía monetaria. Sin estimación acreditada de duración. Las 8 opciones de protección incluyen no llevar armadura (7 prendas). Los nuevos hechizos reutilizan efectos y animaciones del motor. No se ha publicado en GitHub. Es una candidata parcial de la expansión y no una certificación comercial.

Reproducir: npm test; npm run build; python smoke-browser.py (requiere Playwright y Chromium). Evidencias en TEST-RESULTS.txt.
