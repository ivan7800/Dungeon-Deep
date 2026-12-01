# Fase 6 — Certificación de la candidata 7.0

## Base comprobada
La fase 5 (8a43505) terminó con Quality, Deploy GitHub Pages y pages build and deployment en verde. La suite contiene simulaciones completas de ambas campañas, 4 finales, dificultad Abismo, viajes, guardados y economía; no son partidas humanas.

## Puertas añadidas
- Catálogo dual estricto: 32 criaturas, 19 armas, 32 superficies. Los 28 conjuntos restantes son mapas procedurales originales de 256×256 generados al compilar (84 PNG). Se conservan cuatro conjuntos de imagen a 512×512, y los 51 GLB. Catálogo fuente y catálogo de salida son distintos deliberadamente.
- Prueba de firma, CRC, decodificación y comparación de píxeles, normal unitaria, reproducibilidad y conservación de originales. El build comprueba los GLB con el loader oficial.
- Chromium requiere todos los materiales online, offline y al cambiar de motor. Las pruebas conservan la exportación/importación y guardado v7. El modo clásico no requiere Three.js.
- El despliegue depende de npm test, build dual estricto y smoke. Consultar Actions del commit; este documento no afirma que el nuevo CI haya terminado.

## Límites / cierre manual
GPU real y Steam Deck, mando físico y latencia, Chrome/Edge/Firefox/Safari, partida humana completa, percepción de animaciones, acústica con auriculares, accesibilidad y rendimiento sostenido. No se garantiza 9,5 artístico ni ausencia absoluta de bugs. Three.js sigue experimental y WebGL predeterminado. Mantener etiqueta RC1 hasta disponer de evidencias manuales. Exportar las partidas antes de cambiar de origen. Sin cambios en campaña, balance o esquema de guardado.
