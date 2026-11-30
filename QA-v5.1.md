# QA 5.1 — Art pipeline

- Fuente: ZIP 5.0, SHA-256 b940ad28410c312b36cc7ed6e0f62b29c3d7190276042fc3e685e1751f9d344e. Original preservado.
- Analizado código JS y contrato GLB conforme a CLI REA del proyecto. REA y Blender no instalados; no ejecutados. Node 22.16.0 (inferior al mínimo REA 22.19). No se modificaron las políticas del entorno.
- Implementación: fetch-art.mjs descarga 3 conjuntos de 3 mapas desde API/CDN oficiales, comprueba tamaño/MD5 y registra SHA-256 y procedencia, límites de tamaño y host, catálogo conservador, bloqueo y rollback ante fallos ordinarios. No es una transacción resistente a corte abrupto del sistema. El perfil de compilación exige el recibo y vuelve a comprobar hashes. La prueba de navegador exige los 3 materiales realmente asignados, no solo el catálogo.
- `test-art-pipeline.mjs`: 8/8 comprobaciones con HTTP simulado. Los bytes de prueba son sintéticos y no representan texturas decodificadas.
- `test:three-contract`: 12/12. `node --check` de módulos y compilación Python: correctos. `npm run build`: distribución clásica compilada, 32 archivos.
- Descarga real: `curl` a npm falla por DNS; `node fetch-art.mjs` falla con `fetch failed`. Intentos directos vía descarga del entorno también fallidos. `build:three:materials` se detiene por Three.js no instalado. Sin dist-three, sin materiales, sin capturas nuevas. La configuración de API se basa en documentación oficial, no en una respuesta real del endpoint de texturas en esta sesión.
- No se ejecutó el smoke del nuevo motor ni la campaña completa en esta ejecución. Sin pruebas de GPU real, audio, rendimiento ni mando. El clásico conserva los archivos de lógica y render anteriores. El workflow manual no se ha ejecutado ni publicado.
- Decisión: priorizar preparación reproducible de materiales sobre generar nuevas mallas procedurales. Se mantienen los modelos anteriores; 83 ranuras del catálogo siguen sin recursos físicos en el ZIP. No es una primera mazmorra de calidad premium.
