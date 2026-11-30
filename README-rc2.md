# Dungeon Deep — Las raíces del abismo · 1.0.0-rc.2

Juego de exploración en primera persona, horror medieval, combate táctico y supervivencia. Código, geometría y texturas originales; sin dependencias de ejecución externas ni recursos del juego comercial de referencia.


## Edición candidata 1.0 RC2

Esta es una candidata, no una certificación de lanzamiento. Incluye menú y portada originales, HUD de cuatro barras, guardado portátil JSON y mejoras de geometría/iluminación. Usa **Exportar partida actual** para hacer copia fuera del navegador; **Importar partida JSON** valida el contenido y carga en memoria. Pulsa K para conservarlo manualmente. El autoguardado posterior actúa normalmente. `poster.png` es la carátula promocional; `cover.svg` es el fondo integrado.

**Novedades RC2:** HUD independiente, pausa al ocultar la pestaña, navegación con comprobación del radio físico, visibilidad coherente, guardados sin posiciones incrustadas y recompensas acotadas. Mallas facetadas, animación de marcha/ataque y avisos de área de jefes. Cuatro recorridos automatizados de campaña con enemigos activos y acciones normales, sin teletransporte ni edición de estadísticas. El agente completa cada ruta en 405 segundos simulados; no es una medición humana. La campaña sigue siendo pequeña y no alcanza un objetivo demostrado de 15–25 horas.

**Validación:** `npm test`, `npm run build`. Para prueba real de navegador (dependencias solo de QA): `python -m pip install playwright==1.57.0`, `python -m playwright install chromium`, `python smoke-browser.py`. Linux puede requerir instalar dependencias de Chromium. La prueba de navegador local quedó bloqueada por política; ver QA.md. La CI requiere esta prueba antes de desplegar.

**Publicación:** sube el contenido del directorio (incluyendo `.github`) a un repositorio GitHub; Settings → Pages → Source → GitHub Actions. El flujo construye y publica `dist/` después de pasar las pruebas. También puedes alojar únicamente `dist/` en cualquier servidor HTTPS estático. No requiere backend. El modo offline necesita una primera carga completa y service worker activo. No se ha publicado desde este entorno.

## Arranque

- Windows: descomprimir el ZIP y ejecutar `Jugar-Windows.bat` (Python 3 y lanzador `py` instalados). Abre http://localhost:8080 cuando el servidor esté listo.
- Linux: `bash jugar-linux.sh`, abrir http://localhost:8080. Requiere Python 3.
- Alternativa: `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` (Windows: `py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist`). No abrir index.html mediante file://: usa módulos ES.
- Navegador moderno con WebGL. Publicación estática posible sin compilación; no se ha publicado ni comprobado en GitHub Pages.

## Campaña v0.7

Ocho mapas escritos a mano, 1.107 casillas transitables, 28 encuentros (20 enemigos normales y ocho jefes), ocho campamentos y ocho alijos. Las regiones se recorren secuencialmente; no hay regreso al nivel anterior. En cada región derrota a las criaturas y activa el sello (E). Ante el último sello, elige antes tu destino en el diario (J). No hay generación aleatoria de mapas.

| Región | Arquitectura | Recursos y peligro |
|---|---|---|
| Monasterio | Arcos y celdas | Madera, provisiones y hierbas |
| Catacumbas | Nichos funerarios | Sal y mineral |
| Bosque | Raíces y brotes | Hongos, hierbas, suelo tóxico |
| Minas | Vigas y galerías | Mineral oscuro |
| Ciudad sumergida | Columnas y plazas | Agua ralentiza marcha normal un 45 % |
| Biblioteca | Estanterías y libros | Hierbas, hongos y alijo |
| Catedral de carne | Costillas y tejido | Suelo tóxico |
| Corazón | Obeliscos y piedra púrpura | Jefe final de dos fases |

Cada región tiene altura, materiales, color ambiental, plano y encuentros propios. Los elementos decorativos están adosados a paredes y no añaden obstáculos físicos independientes. El agua es superficial y no requiere nadar. El suelo tóxico renueva veneno si no hay protección; existe una ruta sin terreno peligroso hasta cada sello. Los alijos no aparecen en el minimapa, pero son visibles en 3D y se recogen con E. Los recursos tienen modelos geométricos específicos y recompensas fijas, una sola vez por expedición. No se ha añadido un sistema de minería por golpes, puzles físicos complejos ni arte comercial definitivo.

## Controles

WASD: mover; ratón o flechas izquierda/derecha: girar; clic en vista: capturar ratón. Espacio/clic izquierdo: ataque; Q: golpe fuerte; R/clic derecho: guardia; Shift: esquiva; E: interactuar; I: mochila; C: cocinar; F: comer; B: fabricar; K: guardar; M: mapa; Esc: pausa. Mando estándar: sticks, A interactuar, B cocinar, X atacar, Y comer, LB guardia, RB golpe fuerte, LT esquiva. Start: pausa; Back: diario; cruceta abajo: mochila. En menús cruceta arriba/abajo para seleccionar, A para activar y B para volver; izquierda/derecha para ajustar valores. No se ha probado mando físico. Los diálogos nativos del navegador pueden requerir teclado/ratón.

## Supervivencia y combate

Tres armas, dos armaduras, once perfiles de IA, ataques anticipados, bloqueo frontal, esquiva, resistencia y navegación BFS. Diez recetas (tres comidas, tres pociones, cuatro mejoras de equipo). Abre I junto a una hoguera segura para cocinar, preparar tónicos, forjar o descansar. Las recetas se descubren obteniendo ingredientes. La mochila pausa la simulación. Los enemigos de cada mapa se colocan manualmente por perfil.

## Jefes y magia (v0.6)

Cada región tiene un jefe obligatorio, con dos fases, perfil de ataque y geometría propia. Los ataques comparten la máquina de estados original y se diferencian por sus reglas y parámetros: corte amplio, onda de sal, marca venenosa, martillazo rompeguardia, marea circular, sello marcado, mordida que recupera vida y ataque circular en la segunda fase del jefe final. Las marcas requieren salir de la zona avisada; los ataques no atraviesan paredes. Los modelos son geométricos, no arte premium.

- G / RT: lanzar hechizo; T / cruceta arriba: recorrer hechizos desbloqueados. También se seleccionan en la mochila.
- Ascua: 18 maná, 22 daño, alcance 5. Disponible desde el inicio.
- Plegaria: 28 maná, 26 curación base. Desbloqueada tras el primer jefe.
- Raíces de hierro: 32 maná, 34 daño, alcance 4,2; aturde enemigos normales. Tras tres jefes.
- 60 maná inicial, regeneración 2,5/s. Derrotar a un jefe o descansar lo restaura.
- 20 XP por enemigo normal, 75 XP por jefe, un punto cada 100 XP. Entrena en una hoguera segura mediante I. Fuerza (+8 % daño físico), Voluntad (+10 maná máximo, +10 % daño mágico, +0,4 maná/s y +2 curación) y Temple (−4 % daño recibido), hasta cinco puntos por atributo.
- La campaña completa permite alcanzar rango 11 (1.000 XP) sin enemigos reaparecidos.

## Historia y diario (v0.7)

Pulsa J (o el botón Diario) para abrir el diario y pausar la simulación. En cada región:
1. Acércate a la hoguera segura y lee el manuscrito; un personaje aparece como voz textual asociada al campamento (no es un NPC 3D).
2. Recupera el alijo oculto si quieres completar el encargo opcional. Regresa a la hoguera y decide cómo tratar el testimonio. Recibes una provisión o una madera, una sola vez; las decisiones se anotan.
3. Derrota a las criaturas. Ante el sello, abre el diario y responde a la inscripción con la información del manuscrito. Los ocho puzles son de deducción textual, no de manipulación de geometría. Puedes reintentar; no son obligatorios.
4. Activa el sello con E. El diario conserva los documentos, revelaciones y decisiones previas. No puedes regresar a una región ya abandonada.
5. En el último sello, elige cerrar la garganta o permanecer en el umbral, luego pulsa E. Hay cuatro desenlaces: cada elección cambia según hayas descifrado al menos cuatro inscripciones. Las decisiones de encargos no cambian por sí mismas el final. Guarda con K o el botón Guardar tras la victoria si quieres conservarlo (el teclado puede depender del foco del menú).

El códice muestra los perfiles de la región actual y los jefes derrotados. La interfaz narrativa se maneja con teclado y ratón. Los personajes, textos e historia son originales. No hay voces grabadas ni NPC tridimensionales, ni misiones de múltiples etapas.

## Sonido del abismo (v0.8)

Pulsa **Sonido** en la cabecera para abrir los ajustes. El juego se pausa mientras el diálogo esté abierto. Ajusta el volumen general, música, ambiente y efectos, o silencia todos los canales; las preferencias se conservan en `dungeon-deep-audio-v1` (localStorage). No se modifica el formato de partida v0.7 ni su clave de almacenamiento.

- Ocho temas originales sintetizados en tiempo real y ocho motivos de jefe. El tempo, las capas y la instrumentación varían entre exploración, combate y jefe; no hay pistas grabadas ni música de terceros.
- Ocho texturas ambientales y acentos: campanas, granos, susurros sintéticos, metal, gotas, papel, pulsos y vibración grave. Reverberación generada por región.
- Sonido estéreo de criaturas y hogueras con atenuación por distancia y filtro cuando una pared interrumpe la línea directa. No simula acústica física completa ni sonido 3D binaural.
- Pisadas según desplazamiento real y terreno (piedra, agua, tóxico), ataques, magia, impacto, esquiva, daño y recursos. Las acciones de inventario/diario permanecen silenciosas mientras se pausa el mundo.
- El motor se activa con interacción de teclado o ratón. Si Web Audio no está disponible, se puede jugar sin audio. Límite de 48 voces simultáneas y limpieza al finalizar cada voz. Pausa y pestaña oculta detienen la programación; no se recuperan notas atrasadas.

## Partidas anteriores

Las versiones v0.7, v0.8 y v0.9 comparten el mismo formato de estado. El guardado usa `dungeon-deep-v7` en localStorage y valida el mapa, los objetos y el diario. Cargar partida lee primero v0.7 y, si no existe, migra v0.6 conservando campaña, inventario y XP; los capítulos previos quedan sin testimonios retroactivos. En una partida v0.6 ya completada se asigna el final de sellado sin testimonios. El original v0.6 no se sobrescribe. Si el guardado v0.7 existe pero está dañado, se informa del error sin sustituirlo automáticamente. El botón «Importar equipo de v0.1–0.5 (reinicia campaña)» lee `dungeon-deep-v5` o, si no existe, `dungeon-deep-v1` sin sobrescribirlo. Conserva inventario, equipamiento y recetas conocidas; reinicia posición, sellos, vida, hambre, efectos y progresión RPG. Pulsa K para guardar la nueva expedición. Requiere mismo navegador y origen (esquema, host y puerto). No se importan estados de mapas antiguos como si pertenecieran a los nuevos. Si falta el almacenamiento antiguo no se crea un guardado ficticio. Carga e importación no transmiten datos.

## Arquitectura

- `audio.mjs`: síntesis, motivos musicales, mezcla, posición estéreo y reverberación.
- `story.mjs`: capítulos, testimonios, puzles, elecciones y finales.
- `regions.mjs`: mapas, terrenos, descripciones, temas y colocaciones explícitas.
- `world.mjs`: estado, interacción, progresión y peligro ambiental.
- `rpg.mjs`: perfiles de jefes, atributos, magia, experiencia y validación.
- `combat.mjs` / `survival.mjs`: combate, IA, recetas y equipo.
- `renderer.mjs`: geometría WebGL, atlas original de 16 materiales, niebla e iluminación.
- `game.js` / `index.html`: interfaz, entradas, minimapa y guardado.
- `save.mjs` / `legacy-save.mjs` / `legacy-world.mjs`: validación y migración explícita.

## Validación local

Node.js 22 recomendado; sin paquetes npm.

```
node test-combat.mjs
node test-survival.mjs
node test-regions.mjs
node test.mjs
node test-renderer.mjs
node test-rpg.mjs
node test-story.mjs
node test-audio.mjs
node test-polish.mjs
node test-webgl.mjs
```

Consulta QA.md. No se declara versión comercial final. Pendientes: prueba visual en navegador, rendimiento en hardware real, equilibrio de toda la campaña, control físico, ampliación narrativa y evaluación acústica de la síntesis.

## Pulido y publicación (v0.9)

- Tres calidades internas: 640×360 (30 FPS), 800×450 (60 FPS), 1280×720 (60 FPS). Son límites de dibujo, no FPS medidos. Se conservan el motor y los modelos anteriores. Dibujo en pausa solo al cambiar el estado; HUD actualizado hasta diez veces por segundo; geometría de recursos inmóviles en buffer separado. No se ha medido rendimiento de GPU real.
- Autoguardado cada 30 segundos de simulación, al cambiar de región, completar la campaña, ocultar la pestaña y perder el contexto gráfico. Se mantiene separado del manual; una muerte no sobrescribe partidas. La última partida manual válida distinta pasa a la copia de recuperación al guardar manualmente. No hay sincronización cloud. Cargar una ranura es una acción explícita. Guardados antiguos permanecen en el mismo origen; al cambiar de servidor o publicar en GitHub Pages no se trasladan automáticamente.
- La pérdida de WebGL pausa la partida e intenta guardar; cuando el navegador restaura el contexto, el motor se crea de nuevo. La recuperación no está comprobada en navegador real.
- Se añade manifest, iconos y service worker de alcance relativo. Tras una primera carga y activación correctas, puede funcionar offline. La actualización se activa al cerrar las pestañas de la versión anterior. No se interceptan solicitudes ajenas a los archivos del juego. Instalar depende del navegador y HTTPS/localhost; no está verificado en dispositivo.

### Pruebas y publicación en GitHub Pages

Desde la carpeta raíz, con Node 22:

```bash
npm test
npm run build
```

`dist/` contiene únicamente los 20 archivos públicos de ejecución (incluidos iconos, service worker y .nojekyll). No necesita npm install. Para publicar, crea tu repositorio `Dungeon-Deep`, copia el contenido del directorio raíz (incluyendo `.github`), sube a `main`, entra en Settings → Pages → Build and deployment → Source → GitHub Actions. El workflow Deploy GitHub Pages prueba el código antes de desplegar. Si no se lanzó al primer push, ejecuta el workflow manualmente desde Actions. La dirección esperada en un repositorio público normal es `https://TU-USUARIO.github.io/Dungeon-Deep/`. El workflow no se ha ejecutado en GitHub en esta entrega.

Para alojamiento estático alternativo sirve `dist/` por HTTPS. No hace falta backend. En local, abre mediante los lanzadores existentes (Python 3); no abras directamente con `file://`. El ZIP incluye código, pruebas y documentación; se puede regenerar `dist/` con el comando anterior.

## Pendientes de versión 1.0

Partida real de principio a fin, calidad visual y acústica, equilibrio de combate, FPS en Windows/Linux/Steam Deck, mando físico y confirmación del despliegue/instalación offline. No se considera una versión final certificada. No hay multijugador. El apartado gráfico no se ha rehecho a nivel premium.
