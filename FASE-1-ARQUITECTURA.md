# Fase 1 — Arquitectura de los doce reinos

## Alcance de esta iteración
- 12 perfiles de portal específicos; jambas y techo del vano continuos. Gálibo horizontal de 0,93 y remate superior limitado a H−0,29; no cambian la colisión, los mapas o los guardados.
- Las 12 salas existentes reciben una cornisa en el límite de la bóveda.
- Las 12 cámaras de jefe reciben una corona superior fija al spawn; las piezas exteriores se omiten cuando tocan paredes o umbrales. No altera el combate.
- Malla compartida por WebGL y Three.js. No se añaden recursos externos ni niveles.

## Comprobaciones
`node test-definitive.mjs`: regresiones nuevas de materiales, profundidad, gálibo, mallas, posición y presupuesto. El workflow de publicación ejecuta npm test, compilación dual y smoke de navegador. Consultar el resultado del commit en Actions; este documento no afirma una ejecución local de Node ni certifica el acabado visual.

## Pendiente
Recorrido manual por las doce regiones, capturas comparables de cada portal y cámara en ambos motores, revisión de intersecciones y percepción de proporciones con GPU real. No se ha modificado la altura lógica ni introducido escaleras físicas; requerirían un nuevo contrato de colisión y migración. No es una certificación artística 9,5.
