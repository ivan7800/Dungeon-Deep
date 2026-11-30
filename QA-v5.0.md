# QA — Graphics Preview

## Evidencia de esta ejecución
- Original 4.0 ZIP intacto (SHA-256 `324e0f2725f9cd8dec45ce01c528d95f2e2ae0bfe1730b7bc37b1bbdbf93145b`). Análisis local de módulos JS, siguiendo el procedimiento de inspección de la documentación REA (`cli.md`). REA no estaba instalado ni fue ejecutado.
- `node --check` de los nuevos módulos: correcto.
- 12/12 pruebas puras del contrato Three: conversión de mallas de los doce reinos, material, orientación, catálogo, GLB, estados de animación y conservación de avisos de ataque. No son pruebas de Three.js en GPU.
- `npm test`: todos los grupos específicos anteriores a `test:campaign` finalizaron sin errores (249 líneas OK, más dos líneas OK: de mapas y geometría). Cinco campañas clásicas finalizaron y la sexta alcanzó la región 6 antes del timeout de 200 s. Las campañas ampliadas de esta ejecución no terminaron porque no se llegó a ejecutarlas. No se afirma una regresión completa; los informes anteriores son históricos.
- `npm run build`: correcto (32 archivos de distribución clásica).
- `npm run build:three`: bloqueado explícitamente por falta de Three.js. No se generó dist-three. npm/registro no resuelve DNS; transferencia directa de GitHub también falló. No se afirma ejecución del motor alternativo, compilación exitosa ni prueba visual.
- No se descargaron materiales ni modelos; catálogo vacío, 83 ranuras pendientes. No se ha probado la calidad de la nueva iluminación, sombras, carga GLB, animaciones, FPS, hardware o navegador. Las capturas incluidas pertenecen a la versión 4.0.

## Decisiones
- Mantener la distribución y versión de base 4.0, añadir perfil separado `dist-three` con Three.js r180 (pin exacto, no se generó lockfile por falta de red), WebGL 2, sombras de foco, PBR y carga GLB. No reemplazar el perfil clásico hasta pasar navegador y auditoría visual.
- Se mantiene geometría del mundo y colisiones originales. Los modelos sustituyen solo la representación visual de criaturas con GLB y los avisos de ataque se conservan; las armas cargadas usan cámara separada. No se ha implementado arquitectura modular GLB ni posprocesado cinematográfico. Las mallas previas sirven de fallback explícito de preview, no arte final.
- Las pruebas actuales validan formato y contratos, no el runtime de Three.js. El workflow manual de CI intenta instalación, compilación y smoke real. No se ejecutó ni se publicó en GitHub.
