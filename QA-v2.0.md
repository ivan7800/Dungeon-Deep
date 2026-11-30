# Auditoría de Dungeon Deep Premium 2.0.0-rc.1

Base: ZIP Dungeon-Deep-v1.0-rc.2.zip SHA-256 `011583d12daf161c86547f73b27b58042f9cfe834c154c0932cfdb7d61c78968`. Extraído en copia independiente. Node 22.16.0, Chromium y Playwright disponibles. Documentación REA local de CLI, instalación y contratos consultada; REA no instalado ni ejecutado. No se ha analizado software comercial. La RC2 superó npm test antes de la modificación.

## Cambios y evidencia
- `regions.mjs`: ocho anexos de planos explícitos, 558 nuevas casillas, ocho nuevos encuentros normales, ocho testimonios. 1.665 casillas y 36 encuentros totales. Se mantiene el diseño de las regiones previas.
- `world.mjs`, `save.mjs`, `story.mjs`: archivo regional, viajes desde campamento, persistencia de enemigos/recursos/diario, validación del frente y regiones archivadas, rechazo de mapas manipulados. La exploración puede retroceder mediante viaje, no mediante pasillos entre mapas.
- `survival.mjs`: cuatro recetas nuevas con cuatro consumibles diferenciados. `rpg.mjs`: límite de XP ampliado (1.160 alcanzables en campaña nueva, rango 12).
- `combat.mjs`: modo Abismo opcional, más daño y menor tiempo de reacción/recuperación, hambre más rápida. No se certifica balance humano; el agente óptimo completa también este modo.
- `renderer.mjs`: relieve y variación de materiales, reflejos estilizados de agua, detalles de muros y jefes, figura decorativa en campamento y notas tridimensionales. No hay nuevos modelos de alta fidelidad ni NPC con IA propia; el arte sigue siendo geométrico.
- `game.js`, `index.html`, `release.css`: selección de dificultad, viajes en mochila, testimonios en diario y ajustes de presentación.
- `polish.mjs`, `release.mjs`: nuevas ranuras; lectura alternativa de RC2 sin sobrescribirla. Fixture de guardado generado por RC2, mapa original conservado; los estados previos no disponibles no se recrean. Carátula conservada.

## Resultados
`npm test`: salida 0. 153 comprobaciones específicas heredadas (algunas actualizadas al contenido nuevo), 10 Premium nuevas, seis recorridos de campaña: 169 comprobaciones/recorridos contados, además de test.mjs y test-renderer.mjs. Cuatro finales: 11.797 pasos cada uno. Viaje ida/vuelta durante toda la campaña con guardado/carga: 11.613 pasos. Modo Abismo: 11.769 pasos. Total 70.570 pasos de 0,05 s. Los cuatro recorridos normales duran 589,85 s simulados; el agente conoce posiciones y respuestas, no es jugador humano. No altera estadísticas ni teletransporta. Las pruebas unitarias de aislamiento sí preparan estados específicos. No se acredita duración de 15–25 horas ni equilibrio comercial.

Prueba real Chromium: ERR_BLOCKED_BY_ADMINISTRATOR al navegar a loopback antes de cargar HTML. No se eludió la política. Los tests de WebGL, audio y caché utilizan contextos simulados; no se verificaron shaders por GPU real, calidad artística, audio acústico, FPS, mando físico ni ejecución real en Windows. No se ha publicado ni ejecutado GitHub Actions. Se conserva puerta CI de navegador. La edición es RC, no lanzamiento certificado.

Reproducir: `npm test`, `npm run build`, `python smoke-browser.py` tras instalar Playwright y Chromium. Véase TEST-RESULTS.txt.
