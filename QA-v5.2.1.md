# QA — Graphics Preflight 5.2.1

Base original, sin alterar: Dungeon-Deep-v5.2-materials.zip SHA256 5f5a5a8715409b8aacb85db9b175697db5e280b5b3ce0366b23f4687b5e90486.

- 12 aserciones de preparación con fixtures temporales; no prueban una instalación real.
- 12 pruebas de contrato Three, incluidas las mallas de las 12 regiones.
- Pruebas originales de 4 materiales y 12 PNG; pipeline de arte y renderer Reborn: ver log.
- Build clásico: 33 archivos. No existe dist-three porque falta Three.js.
- La prueba offline devuelve ENOTCACHED y conserva dist clásico. npm online EAI_AGAIN. No se modifican DNS ni restricciones.
- Browser smoke clásico bloqueado antes de navegar. No se ejecutó el nuevo motor ni la prueba de GLB real. No se repitieron campañas completas. No hay Blender ni REA ejecutado.
- No hay nuevos recursos visuales ni certificación de calidad. La versión 6.0 queda pendiente.
- La preparación y los lanzadores no se han probado en Windows físico. CI propuesta no ejecutada.

Resultados: TEST-RESULTS-PREFLIGHT.txt. Instrucciones: GRAPHICS-PREFLIGHT.md.
