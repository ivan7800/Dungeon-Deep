# DUNGEON DEEP — Las raíces del abismo
## Definitive Edition 3.0.0-rc.1
Candidata de un dungeon crawler original de horror medieval para navegador. Sin dependencias de ejecución externas ni recursos del juego comercial. No es una versión comercial certificada.

### Novedades 3.0 — Definitive Edition
- Doce atajos físicos, uno por región ampliada (ocho en campaña clásica iniciada con los mapas ampliados). Las dos palancas abren el relicario y una puerta de piedra. El mapa [M] muestra la puerta dorada si está cerrada y verde cuando se abre. El diario [J] aporta una pista de su historia. Los pasos son opcionales y no bloquean la ruta original.
- Colisiones, visibilidad, navegación enemiga y renderizado comparten la misma proyección de la puerta. El mapa base permanece intacto; el estado `living` persistente gobierna la apertura. Guardado dentro del paso abierto permitido; dentro de una puerta cerrada, rechazado. No se crean atajos en los mapas históricos sin anexo.
- Cuatro jefes remodelados individualmente, extremidades articuladas mediante geometría orientada entre dos juntas, lámparas murales con luz cálida y selección de dos focos visibles cercanos. Se mantienen los 32 perfiles de criaturas, las estadísticas y el motor WebGL propio. No se trata de modelos profesionales con skinning esquelético.
- Corregida incompatibilidad de precisión de shaders: el enlazador GLSL ES de Mesa rechazaba `camera` por calificadores diferentes en vertex/fragment. Se declaran explícitamente los mismos calificadores y los varyings compatibles.
- Interfaz y legibilidad revisadas; doce notas ambientales adicionales. No se añaden regiones ni se cambia la historia principal o las condiciones de sus finales.
- Prueba nativa EGL/GLES: seis escenas generadas por el código real de geometría, texturas y shaders, renderizadas por llvmpipe. No equivale al navegador completo. Ver `PREVIA-3D.png` y `QA.md`.
- Compatibilidad de guardados 2.5 conservada (esquema v7 y mismas ranuras). Exporta antes de actualizar: una partida guardada dentro de un nuevo atajo no debe abrirse con un motor anterior.

### Novedades 2.5 — Masterpiece Edition (histórico)
- Óbolos: 6 por enemigo normal y 22 por jefe. En una hoguera segura abre la mochila [I] y compra o vende diez artículos. La compra tiene existencias limitadas por región; la venta paga la mitad del precio de compra, redondeada hacia abajo, y no repone existencias. El monedero y el stock se conservan al regresar y al cargar JSON.
- Cuatro reliquias de jefe sin receta de fabricación: Mandíbula de la forja (Minas), Luz de la garganta (Abismo), Colmillo del Leviatán (Océano) y Meridiano roto (Observatorio). Equípalas en la mochila. Las partidas antiguas conservan lo ya obtenido; no se conceden retroactivamente reliquias ni monedas de enemigos ya vencidos.
- Cuatro puzles ambientales adicionales, opcionales, en los reinos IX–XII. Lee las pistas en el diario [J]. Requieren manuscrito, testimonio, ofrendas de materiales o inscripción descifrada, respectivamente, además de activar las dos palancas en orden. En 2.5 no añadían puertas de colisión física; las incorpora la 3.0.
- Segunda fase de los cuatro jefes ampliados con patrones y alcances distintos, sin cambiar un ataque ya anunciado; perfil compartido por IA, impacto y representación visual.
- Materiales de NPC corregidos en regiones IX–XII; contador de jefes adaptable a la campaña; interfaz de comercio y etiquetas de reliquias.
- 19 armas (15 fabricables/iniciales + 4 reliquias), 40 recetas, 12 hechizos, 12 puzles ambientales y 12 inscripciones en la campaña ampliada. En 2.5 no se ampliaban los mapas.
- Mantiene el formato v7 y las ranuras previas. Exporta una copia antes de actualizar. No se garantiza lectura inversa en 2.4. En esa versión no había validación gráfica/acústica real ni duración humana acreditada.

### Novedades 2.4 — The Lost Kingdoms (histórico)
- Nueva expedición ampliada de 12 regiones (seleccionada por defecto) o clásica de 8. Las partidas previas siguen siendo clásicas; exporta un JSON antes de iniciar otra partida. Las ranuras se comparten.
- Cuatro reinos artesanales después de la Garganta: Reino de los ciegos, Océano bajo la piedra, Necrópolis de cristal y Observatorio imposible. 2.275 casillas transitables, 57 encuentros (45 normales y 12 jefes), 20 tipos de enemigos normales y 12 jefes. Los mapas nuevos no tienen anexos independientes ni puzles de palancas.
- 17 enemigos adicionales y 4 jefes con parámetros, estilos y comportamientos diferenciados en cinco familias de IA; mallas originales facetadas, reutilizando cinco arquetipos de anatomía. 4 capítulos, personajes estacionarios, manuscritos, encargos y puzles narrativos nuevos. 4 temas y motivos musicales adicionales. Conserva los cuatro finales y el umbral de cuatro inscripciones descifradas.
- En la expedición ampliada el octavo sello da acceso al noveno reino; el final ocurre tras el duodécimo. Se mantienen los 8 anexos previos, los viajes y el arsenal. No incluye mercaderes ni economía.

### Novedades 2.3 — Arsenal ampliado (heredadas)

- 15 armas (12 nuevas), 8 opciones de protección (7 armaduras y sin armadura), 12 hechizos y 40 recetas.
- En la mochila (I), consulta estadísticas, fabrica junto a un campamento seguro y equipa armas poseídas. Las armas nuevas no requieren fabricar todas las anteriores. Los hechizos se desbloquean al vencer jefes; G lanza, T cambia el hechizo.
- Exporta una copia JSON antes de actualizar. Las partidas 2.2 se migran al cargar; no se garantiza lectura inversa de partidas con equipo nuevo.
- La versión 2.3 conservaba ocho regiones; la 2.4 incorpora la ampliación opcional. Sin verificación visual en navegador.

### Novedades 2.2 — Living World (heredadas)
- Ocho habitantes tridimensionales junto a los campamentos, orientados hacia el jugador y con animación de reposo. V o cruceta derecha permite hablar y recuperar el manuscrito; el diario conserva el diálogo textual. No son NPC autónomos.
- Ocho puzles opcionales, dos palancas por anexo, un relicario que se abre al recoger la recompensa y una vasija rompible. La pista está en J después de hablar con el habitante. V activa el elemento más cercano a menos de 1,10 celdas con línea de visión; no funciona si hay un enemigo visible a menos de tres celdas. En 2.2, los mecanismos no bloqueaban la ruta principal ni modificaban colisiones; en 3.0 abren pasos opcionales.
- Regreso por el paso de entrada, avance por el sello ya abierto: acércate y pulsa V. Solo rutas archivadas, sin enemigos visibles próximos al origen o llegada, y antes de decidir el final. Se conserva el viaje rápido desde campamento. Son transiciones entre mapas, no un mundo continuo sin cargas.
- Mapa: contornos dorados para habitantes y mecanismos, azul para pasos. HUD contextual indica el elemento al alcance. Estado de mecanismos independiente por región, validado y persistente en el guardado v7.
- Se conservan los ocho mapas, once modelos de criaturas, tres armas, dieciséis materiales y las estadísticas de 2.1. No se amplía la superficie ni se añaden armas, hechizos o enemigos en esta revisión.

### Jugar
- Windows: descomprime y ejecuta `Jugar-Windows.bat` (Python 3 con lanzador `py`).
- Linux: `bash jugar-linux.sh` (Python 3).
- Abre http://localhost:8080. No abras el HTML directamente: utiliza módulos ES. El servidor escucha solo en loopback y sirve `dist/`.
- Elige Peregrino (equilibrio anterior) o Abismo (daño enemigo ×1,45, anticipación ×0,88, recuperación enemiga ×0,80, hambre 0,23/s frente a 0,12/s). La elección se conserva en la partida.

### Campaña
Expedición clásica: ocho regiones con ocho anexos, 1.665 casillas y 36 encuentros. Expedición ampliada: doce regiones, ocho anexos, 2.275 casillas base y 57 encuentros; hasta 2.287 casillas al abrir los doce atajos (1.673 en la clásica con los ocho atajos). Ambas: 40 recetas, 12 hechizos, catálogo de 19 armas (17 alcanzables en la clásica), ocho opciones de armadura y cuatro finales. Los anexos contienen encuentros obligatorios, recursos y un testimonio opcional por región. No se generan salas aleatoriamente. El juego es individual.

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
| Reino de los ciegos | — |
| Océano bajo la piedra | — |
| Necrópolis de cristal | — |
| Observatorio imposible | — |

Derrota las criaturas y activa el sello (E) para avanzar. El diario (J) muestra manuscritos, testimonios, encargos, puzles y decisiones. Recoge las nuevas notas con E; no modifican las condiciones de los finales. Cerca de un campamento seguro abre I y selecciona una ruta de campamento para volver a una región ya archivada o retornar al frente. No reaparecen criaturas ni recursos. Los sellos ya abiertos no se pueden activar dos veces. El viaje no es una transición física continua y no se permite tras tomar la decisión final. Los campamentos incluyen habitantes tridimensionales interactivos. Los diálogos siguen siendo textuales. Los pasos regionales se activan con V al llegar a la entrada o al sello abierto, sin requerir un campamento.

### Controles
WASD: movimiento; ratón o flechas: girar; clic en vista: capturar ratón; Espacio/clic izquierdo: ataque; Q: golpe fuerte; R/clic derecho: guardia; Shift: esquiva; E: interactuar con recursos y sellos; V: entorno, habitantes y pasos; I: mochila y viaje; J: diario; G: magia; T: cambiar hechizo; C: cocinar; F: comer; B: fabricar; K: guardar; M: mapa; Esc: pausa. Mando estándar: sticks, A interactuar, B cocinar, X atacar, Y comer, LB guardia, RB golpe fuerte, LT esquiva, RT magia, cruceta arriba hechizo, derecha entorno, abajo mochila, Back diario, Start pausa. En menús cruceta arriba/abajo, A aceptar, B volver, izquierda/derecha ajustar. Mando físico pendiente de validación.

### Guardados
La edición Premium escribe exclusivamente `dungeon-deep-premium-manual`, `dungeon-deep-premium-auto` y `dungeon-deep-premium-backup`. Lee las ranuras RC2 como alternativa si no existen las nuevas. Los guardados clásicos conservan el mapa actual anterior y progresan hacia mapas ampliados; no se inventan estados de zonas previamente abandonadas. Para experimentar los ocho anexos y archivar todas las regiones, inicia una expedición nueva. Los archivos JSON se pueden exportar e importar desde el juego. Se mantiene el esquema de base v7 con extensiones de archivo regional, dificultad e inventario; no se garantiza que RC2 pueda leer partidas Premium. Se mantienen las ranuras Premium 2.1 y las partidas se cargan sin mecanismos activados si no contienen la extensión `living`. Se recomienda exportar una copia JSON antes de actualizar. No se garantiza conservar los mecanismos al volver a una versión anterior. Los mapas clásicos no incorporan mecanismos de anexos que no existen. Las preferencias de audio y gráficos son compartidas. El almacenamiento depende del navegador y del origen. No se transmiten datos.

### Pruebas y publicación
Prueba gráfica independiente (Linux con Mesa EGL y Pillow): `python3 smoke-native-gl.py native-captures`. Usa los shaders y geometría reales, sin navegador; las capturas no incluyen HUD ni armas en primera persona. El comando requiere `libEGL.so.1`, Mesa con GLES disponible mediante EGL y Python con Pillow. Se han ejecutado 234 pruebas específicas, 12 campañas simuladas y seis escenas nativas. La prueba real de navegador permanece bloqueada en el entorno de creación.

`npm test` (Node 22), `npm run build`. El ZIP incluye `dist/` listo para servir. Para prueba de navegador: `python -m pip install playwright==1.57.0`, `python -m playwright install chromium`, `python smoke-browser.py`. GitHub: crear repositorio, subir contenido incluido `.github`, Settings > Pages > GitHub Actions. La CI exige pruebas y smoke real antes del despliegue. No se ha publicado desde aquí. Consulte `QA.md` y `TEST-RESULTS.txt`. La carátula y los iconos se conservan de RC2. `README-rc2.md` documenta mecanismos previos; sus cifras y ranuras antiguas no describen Premium.
