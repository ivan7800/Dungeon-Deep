# QA 5.2 — Material Preview

## Procedencia y alcance

Base intermedia local 5.1 (ZIP SHA-256 42bc4c16d03136eb3ac1d9ee78d030b71eb61e82f8c45b5d89002a61d672efb2), derivada de 5.0 (b940ad28410c312b36cc7ed6e0f62b29c3d7190276042fc3e685e1751f9d344e). Los originales permanecen intactos. Se revisó `cli.md` de REA para análisis JS; REA no instalado ni ejecutado, Node 22.16.0. Blender no instalado. Sin cambios en la lógica de juego ni en los guardados.

## Evidencias

- Cuatro materiales originales generados con IA, recortados de una lámina, bordes mezclados. 12 PNG de 512×512 decodificados y comprobados mediante SHA-256. Normales y rugosidad estimadas, no medidas ni validadas visualmente en Three.js.
- Los cuatro mapas de color de 256×256 se insertan de forma síncrona en el atlas clásico; test pixel a pixel. Atlas de 2048×1024, 8 MiB RGBA; mayor coste de memoria que el atlas anterior de 2 MiB. Los otros 28 materiales mantienen la base procedural. No se han medido tiempos de inicio ni GPU física.
- Batería de `npm test` hasta `test:three-contract` inclusive (sin los comandos posteriores de campañas): salida 0, ver `evidence/tests.txt`. Incluye los 4 controles nuevos de recursos, los 12 grupos de contrato Three y 8 pruebas del descargador con red simulada. No se ejecutaron de nuevo los doce recorridos de campaña completos.
- `npm run build`: 33 archivos en dist. Se actualiza la versión de caché y el inventario incluye el módulo de recursos.
- `python smoke-native-gl.py evidence/native`: 6/6 escenas renderizadas en Mesa llvmpipe con shaders reales, sin errores GL; log y PNG originales. No valida HUD, navegador, audio, rendimiento ni mando. El resultado visual mejora superficies, no anatomías ni arquitectura modular.
- `npm run build:three:materials`: falla explícitamente por dependencia ausente. DNS de npm no resuelve; no hay dist-three ni ejecución del adaptador nuevo. `python smoke-browser.py --chromium /usr/bin/chromium`: ERR_BLOCKED_BY_ADMINISTRATOR antes de cargar HTML. No se han cambiado políticas del entorno.

## Pendiente

79 ranuras sin recursos (28 materiales, 32 criaturas/jefes y 19 armas GLB). Modelado profesional, animaciones esqueléticas, sombras Three.js y juego completo en navegador sin verificar. No hay publicación. Se decidió entregar una mejora de texturas verificable en vez de otra biblioteca vacía o una captura conceptual. No se certifica una calidad artística premium.
