# Auditoría — Dungeon Deep 2.2.0-rc.1

## Procedencia y herramientas
Base: `Dungeon-Deep-v2.1-rc.1.zip`, SHA-256 `392de707ac15ab4a8572b80a9829bfbcdc25e8e6c3b3d39a8d77e865192608b7`. Extraída en un directorio nuevo. Node 22.16.0, Python, Playwright y Chromium disponibles. Documentación REA del proyecto consultada; CLI rea no disponible y Node inferior al mínimo documentado para REA. No se ejecutó REA ni se analizaron binarios comerciales. Análisis estático de código propio y pruebas locales.

## Archivos y cambios
- `living.mjs`: coordenadas explícitas de 32 elementos, estado opcional por región, secuencias de palancas, recompensas acotadas mediante `grant`, NPC y pasos derivados del estado real. Sin modificar IDs ni mapas anteriores.
- `world.mjs`: interacción `world`, pasos junto a entradas/sellos; no se habilitan destinos inéditos ni en situación insegura; preserva archivo regional, inventario y atributos. Conserva mecanismos al abrir sello. El sello original y viaje rápido mantienen su comportamiento.
- `save.mjs`: validación de extensión `living` (región existente, valores exactos, no recompensa sin resolución). La validación recursiva de un archivo regional no mezcla estados de otras regiones. El esquema v7 se conserva. No se altera el formato original de mapas. Se mantiene almacenamiento Premium; exportar copia antes de actualizar.
- `renderer.mjs`: mallas de habitantes, palancas, relicarios, vasijas y arcos de paso; animación procedural, orientación, estado de palancas y apertura de tapa. Integración en buffer dinámico y culling existente; no se midió coste GPU. Los objetos no bloquean físicamente el movimiento.
- `game.js`, `index.html`: control V, cruceta derecha, botón Entorno, HUD contextual, mapa y diario; auto guardado y reinicio de audio al cambiar de región.
- `package.json`, `release.mjs`, `sw.js`: versión 2.2.0-rc.1, inventario de distribución y caché coherentes. `test-living.mjs`: 12 pruebas nuevas.

## Evidencia ejecutada
- `npm test`: exit 0; 12 pruebas nuevas de Living World, más la batería heredada. Contabilidad siguiendo la QA anterior: 169 comprobaciones específicas previas + 12 nuevas + 6 recorridos = 187 comprobaciones/recorridos. Las verificaciones de geometría/mapa sin contador también pasan.
- Seis campañas simuladas, 70.570 pasos, cuatro desenlaces, viaje entre campamentos y Abismo. En estos recorridos los enemigos están activos y se emplean acciones normales; el agente conoce el estado interno. Las pruebas unitarias nuevas sí preparan estados aislados con enemigos derrotados y posicionamiento directo; una de ellas recorre dos palancas y un relicario usando `move` y búsqueda de rutas.
- `npm run build`: exit 0, 26 archivos de distribución.
- `python smoke-browser.py --chromium /usr/bin/chromium --captures /tmp/dd22-captures`: exit 1, `ERR_BLOCKED_BY_ADMINISTRATOR` antes de cargar HTML. No se eludió la política. No hay capturas, FPS, evaluación visual/acústica ni mando físico. Pruebas WebGL simuladas y validación de mallas no prueban calidad artística.

## Límites y pendientes
NPC estacionarios con orientación e interacción de diálogo textual, sin rutinas autónomas. Dos palancas por región con una de dos secuencias, no ocho mecánicas de puzle distintas. Relicarios cerrados y vasijas rompibles, no puertas físicas, ascensores o geometría destructible general. Pasos con cambio de mapa, no conexión espacial continua. No se amplió el terreno ni se añadieron enemigos, armas, armaduras, recetas o hechizos. No se ha acreditado duración ni calidad comercial, ni se ha publicado en GitHub. El ZIP base no se ha modificado.

Reproducir: `npm test`, `npm run build`, `python smoke-browser.py` con Playwright y Chromium. Evidencia completa en `TEST-RESULTS.txt`.
