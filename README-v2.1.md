# DUNGEON DEEP — Las raíces del abismo
## Art & Immersion 2.1.0-rc.1
Candidata de un dungeon crawler original de horror medieval para navegador. Sin dependencias de ejecución externas ni recursos del juego comercial. No es una versión comercial certificada.

### Novedades artísticas 2.1
- Once modelos facetados originales de criaturas, incluyendo ocho jefes: anatomías, armas, vestiduras y siluetas diferenciadas. Animación procedural de marcha, anticipación y recuperación según el perfil; no son modelos con esqueleto profesional.
- Tres armas en primera persona con siluetas, guardas y detalles diferentes. Las estadísticas son las de 2.0.
- Atlas determinista de 16 materiales pixelados de 64 × 64, ornamentos de muros, contraste e iluminación ambiental revisados.
- Se mantienen mapas, campaña, sistema de guardado v7, dificultad y sonido. No se añaden dependencias de ejecución.
- La prueba gráfica en Chromium está bloqueada por la política del entorno. No se certifica fidelidad visual ni FPS.

### Jugar
- Windows: descomprime y ejecuta `Jugar-Windows.bat` (Python 3 con lanzador `py`).
- Linux: `bash jugar-linux.sh` (Python 3).
- Abre http://localhost:8080. No abras el HTML directamente: utiliza módulos ES. El servidor escucha solo en loopback y sirve `dist/`.
- Elige Peregrino (equilibrio anterior) o Abismo (daño enemigo ×1,45, anticipación ×0,88, recuperación enemiga ×0,80, hambre 0,23/s frente a 0,12/s). La elección se conserva en la partida.

### Campaña
Ocho regiones artesanales, ampliadas mediante ocho anexos, 1.665 casillas transitables, 36 encuentros (28 normales y ocho jefes), 14 recetas y tres hechizos. Cuatro finales. Los anexos contienen encuentros obligatorios, recursos y un testimonio opcional por región. No se generan salas aleatoriamente. El juego es individual.

| Región | Anexo |
|---|---|
| Monasterio | Claustro de las velas |
| Catacumbas | Cripta de los juramentos |
| Bosque | Vivero invertido |
| Minas | Fundición clausurada |
| Ciudad sumergida | Baños de la marea |
| Biblioteca | Archivo de los tachados |
| Catedral de carne | Sacristía palpitante |
| Corazón | Cámara de los ecos |

Derrota las criaturas y activa el sello (E) para avanzar. El diario (J) muestra manuscritos, testimonios, encargos, puzles y decisiones. Recoge las nuevas notas con E; no modifican las condiciones de los finales. Cerca de un campamento seguro abre I y selecciona una ruta de campamento para volver a una región ya archivada o retornar al frente. No reaparecen criaturas ni recursos. Los sellos ya abiertos no se pueden activar dos veces. El viaje no es una transición física continua y no se permite tras tomar la decisión final. Los campamentos incluyen una figura tridimensional decorativa; los diálogos siguen siendo textuales.

### Controles
WASD: movimiento; ratón o flechas: girar; clic en vista: capturar ratón; Espacio/clic izquierdo: ataque; Q: golpe fuerte; R/clic derecho: guardia; Shift: esquiva; E: interactuar; I: mochila y viaje; J: diario; G: magia; T: cambiar hechizo; C: cocinar; F: comer; B: fabricar; K: guardar; M: mapa; Esc: pausa. Mando estándar: sticks, A interactuar, B cocinar, X atacar, Y comer, LB guardia, RB golpe fuerte, LT esquiva, RT magia, cruceta arriba hechizo, abajo mochila, Back diario, Start pausa. En menús cruceta arriba/abajo, A aceptar, B volver, izquierda/derecha ajustar. Mando físico pendiente de validación.

### Guardados
La edición Premium escribe exclusivamente `dungeon-deep-premium-manual`, `dungeon-deep-premium-auto` y `dungeon-deep-premium-backup`. Lee las ranuras RC2 como alternativa si no existen las nuevas. Los guardados clásicos conservan el mapa actual anterior y progresan hacia mapas ampliados; no se inventan estados de zonas previamente abandonadas. Para experimentar los ocho anexos y archivar todas las regiones, inicia una expedición nueva. Los archivos JSON se pueden exportar e importar desde el juego. Se mantiene el esquema de base v7 con extensiones de archivo regional, dificultad e inventario; no se garantiza que RC2 pueda leer partidas Premium. Las preferencias de audio y gráficos son compartidas. El almacenamiento depende del navegador y del origen. No se transmiten datos.

### Pruebas y publicación
`npm test` (Node 22), `npm run build`. El ZIP incluye `dist/` listo para servir. Para prueba de navegador: `python -m pip install playwright==1.57.0`, `python -m playwright install chromium`, `python smoke-browser.py`. GitHub: crear repositorio, subir contenido incluido `.github`, Settings > Pages > GitHub Actions. La CI exige pruebas y smoke real antes del despliegue. No se ha publicado desde aquí. Consulte `QA.md` y `TEST-RESULTS.txt`. La carátula y los iconos se conservan de RC2. `README-rc2.md` documenta mecanismos previos; sus cifras y ranuras antiguas no describen Premium.
