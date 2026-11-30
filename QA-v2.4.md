# QA — Dungeon Deep 2.4.0-rc.1

## Alcance y evidencias
- Fuente: ZIP 2.3 RC1, extraído a una carpeta independiente; original sin modificación. SHA256 de origen: b3c86d2a555138f92da57e8aa1717fc6b2e874cafa155617465d445ea477f9fb.
- Node 22.16.0, Python y Chromium disponibles. REA no está instalado; se consultó la documentación de REA para distinguir evidencia, hipótesis y limitaciones. No se analizaron binarios comerciales.
- `npm test`: 210 grupos específicos aprobados, más 11 recorridos completos (146,725 pasos de simulación). Incluye seis recorridos clásicos y cinco ampliados, con cuatro desenlaces y modo Abismo; los recorridos con conocimiento alto de la ampliación descifran las doce inscripciones. Los recorridos usan el código de movimiento, colisiones, combate, magia, fabricación, recolección y guardado; el agente consulta el estado interno, no reproduce una experiencia humana.
- `npm run build`: 28 archivos de distribución, incluido lost.mjs y caché actualizada.
- 12 mapas rectangulares y conectados, 2275 celdas transitables y 57 encuentros (45 normales, 12 jefes). Las 32 clases están colocadas en el juego; no son solo catálogo.
- Nueve pruebas nuevas de reinos, cuatro casos adicionales de mapas y cuatro casos de jefes. Se preservan las seis campañas clásicas y se valida un guardado generado con 2.3.
- Mallas: 32 perfiles, geometría finita, materiales y normales válidos; cinco arquetipos procedurales nuevos con variaciones.
- Prueba de navegador: `python smoke-browser.py --chromium /usr/bin/chromium` devuelve `net::ERR_BLOCKED_BY_ADMINISTRATOR` al navegar a loopback antes de cargar HTML. No hay certificación de WebGL real, audio, FPS, mando físico, dificultad humana o calidad artística.

## Decisiones y pendientes
La nueva expedición tiene 12 regiones; la clásica conserva 8 y el final en la garganta. Las partidas previas no se convierten de forma automática; las ranuras son compartidas, se recomienda exportar JSON antes de comenzar. Los nuevos reinos no tienen anexos de palancas; sí manuscritos, puzles de deducción, alijos y personajes estacionarios. Los enemigos comparten familias de IA y no tienen 20 algoritmos independientes. La expansión no incluye comercio, mercaderes, modelos profesionales, cooperativo ni duración acreditada. No se publicó en GitHub.

## Reproducción
`npm test` / `npm run test:lost` / `npm run build`. Consulte TEST-RESULTS.txt para salida sin resumir.
