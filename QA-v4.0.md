# QA — Dungeon Deep 4.0.0-rc.1 Reborn

## Alcance y resultados
- Fuente: copia del ZIP Dungeon-Deep-v3.0-rc.1.zip; SHA-256 f47089ef862ede06c624d355ad6c861694248f4e503b5701085950e48b9db0ca. Original intacto.
- 234 comprobaciones heredadas y 5 nuevas superadas, más los 12 recorridos de campaña. El registro de npm test contiene los doce desenlaces correctos; la llamada de supervisión expiró antes de recoger su código de salida. Los dos últimos recorridos se repitieron por separado y devolvieron código 0. Véase TEST-RESULTS.txt.
- Prueba gráfica independiente: 6/6 escenas con Mesa EGL/GLES, a 1280 × 720, shaders y atlas del runtime; sin error GL. No es una captura de navegador.
- Chromium: ERR_BLOCKED_BY_ADMINISTRATOR antes de cargar el juego. No se ha intentado cambiar esta restricción.
- Node 22.16.0; REA no disponible. Consultado cli.md (análisis de aplicación JavaScript). No se ejecutó REA. Three.js no disponible en caché, sistema ni registro npm (EAI_AGAIN). No se ha realizado la migración a Three.js.

## Cambios verificados
- Atlas RGBA 1024 × 512 con 32 materiales de 128 × 128, filtrado lineal y microrelieve a partir de albedo. Materiales de criaturas separados de los de la arquitectura. No son mapas PBR completos.
- Mallas con normales interpoladas y cuatro nuevos modelos procedurales de jefe. Los otros 28 perfiles conservan su topología básica y reciben nuevos materiales/normales. No hay GLB ni rig esquelético.
- Arcos y pilares, raíles y raíces, estanterías, iluminación, niebla y contraste. El mapa de colisiones no cambia. Límite estático probado de 110.000 triángulos por región en estado inicial; no equivale a rendimiento certificado. Las escenas incluyen además geometría dinámica.
- 19 armas mantienen siluetas y reciben gradientes de metal y empuñadura en Canvas 2D; no son modelos 3D de primera persona.
- CSS revisado; guardados y lógica de juego sin cambios. Caché PWA versionada y distribución web de 32 archivos.

## Calidad y límites
Las imágenes comparativas reales muestran una mejora de materiales y siluetas, pero todavía se aprecia geometría procedural, repetición arquitectónica y un acabado artístico rudimentario. No se certifica como producto premium. Faltan mallas modeladas por artistas, UV y materiales por objeto, rigging, sombras proyectadas y posprocesado avanzado; no se ha cambiado el motor a Three.js ni el diseño de campaña. No se han medido FPS, probado mando físico, sonido, juego completo manual ni despliegue. Los archivos históricos se conservan como referencia, no como certificación de esta edición.

## Reproducción
```
npm test
npm run build
python3 smoke-native-gl.py native-captures
python3 smoke-browser.py
```
La prueba nativa requiere Linux, Mesa libEGL/libGLESv2, Node y Pillow. La prueba Chromium requiere Playwright; los workflows instalan dependencias para probar antes de desplegar. PREVIA-3D.png y COMPARATIVA-3D.jpg se elaboraron sin retocar las imágenes renderizadas, salvo escalado y composición de la lámina.
