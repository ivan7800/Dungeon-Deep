# QA 6.0 Web Edition RC1

**Alcance:** preflight local del paquete RC1, elaborado antes de subirlo al repositorio y activar GitHub Actions (30 de noviembre de 2026). Los resultados de la publicación remota se registran en Actions; este informe no los anticipa.

Origen: Dungeon-Deep-v5.2.1-graphics-preflight.zip, copia independiente. Procedimiento REA: inspección estática de archivos y contratos, límites de herramientas (REA no instalado; Node 22.16.0). No se afirma ejecución de REA. No se modificó el archivo original.

Cambios: ensamblador de web con modos en el mismo directorio; navegación confirmada y guardado Auto antes de alternar; caché compartida con revisión por hash; etiquetas coherentes; workflow Pages con gates de regresión, build y navegador. Compilación local WebGL; tests de ensamblado dual con fixtures, no con Three real. Se corrigió la prueba de versión Reborn que exigía una cadena antigua y la divergencia entre package/release/SW.

Evidencias: `evidence/web6/unit-tests.log` (la secuencia alcanzó y completó original-art; tiempo máximo del entorno antes de finalizar todos los scripts), `web-tests.log` (art-pipeline 8, three-contract 12, preparación 12, web 10, salida 0), `browser.log` (ERR_BLOCKED_BY_ADMINISTRATOR antes de cargar). No se repitieron campañas completas. El registro de npm confirma EAI_AGAIN. No se instaló Three.js ni se ejecutó su compilación real. Las 79 ranuras artísticas ausentes continúan pendientes. El modo doble no está contenido en el ZIP estático ni verificado en navegador. No se creó repositorio; la consulta GitHub 404 no prueba inexistencia absoluta (puede no ser accesible). No hay Pages publicado.

Decisiones: WebGL por defecto, Three.js experimental opcional, perfil classic manual explícito si dual falla. Ambos usan el mismo almacenamiento por origen; migrar entre orígenes mediante exportación JSON. La publicación automatizada se bloquea si el smoke falla, no se afirma que la publicación vaya a pasar sin comprobar el CI real.
