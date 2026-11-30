# Dungeon Deep 5.2.1 — Graphics Preflight

**El arte del juego es el mismo que en 5.2. No es la edición 6.0 ni una versión premium.** Consulta [GRAPHICS-PREFLIGHT.md](GRAPHICS-PREFLIGHT.md) para instalación, alternativa offline y pruebas.

# Dungeon Deep 5.2 — Material Preview

**No es una edición gráfica premium.** Esta revisión entrega materiales originales reales e integrados en el juego clásico, además de mapas preparados para la compilación experimental Three.js r180. Conserva la campaña, combate, guardado, economía, historia y controles de 4.0/5.0. No añade funcionalidades ni sustituye modelos de criaturas.

## Jugar (sin npm ni descargas de arte)

- Windows: descomprimir y ejecutar `Jugar-Windows.bat` (Python 3 instalado). Abrir http://localhost:8080.
- Linux: `bash jugar-linux.sh` (Python 3).
- La distribución `dist/` ya está construida. Para publicar estáticamente, servir su contenido. No abrir index.html con file://.
- Exportar partidas antiguas a JSON antes de probar otra instalación. El esquema y claves de guardado se mantienen.

## Materiales

Cuatro texturas originales generadas para este proyecto: piedra de sillería, losas de suelo, muro de mampostería y madera oscura. 512×512 de color, normales estimadas a partir de luminancia y rugosidad estimada, 12 PNG en total. No son escaneos ni materiales PBR calibrados. En el motor clásico se incorporan los cuatro colores en un atlas 2048×1024, con 256×256 por superficie. Los demás 28 materiales siguen siendo procedurales. La copia de origen está en `art-source/`. El script `prepare-original-materials.py` (Python, Pillow, numpy) vuelve a generar los cuatro recursos y sus hashes; ejecutarlo solo sobre una copia de trabajo, pues reemplaza esos archivos. No es necesario para jugar.

## Three.js experimental

En Windows con Internet, Node.js y npm, ejecutar `Preparar-Arte-Windows.bat` y después `Jugar-Three-Windows.bat`. En Linux, `bash preparar-arte-linux.sh` y `bash jugar-three-linux.sh`. El lanzador instala Three.js 0.180.0, valida los recursos originales y construye `dist-three/`. Alternativa manual:

```sh
npm install --ignore-scripts --no-audit --no-fund
npm run test:original-art
npm run build:three:materials
```

Esta compilación no ha podido ejecutarse aquí: DNS impide descargar Three.js. No se incluye `dist-three/` ni se afirma que sus materiales se hayan renderizado. El perfil estricto exige las 83 ranuras y debe fallar mientras falten modelos. El antiguo descargador Poly Haven sigue en el código como alternativa para un catálogo separado; no debe ejecutarse encima del catálogo original, porque las ranuras 0–2 están ocupadas y su política es no sobrescribir. No se han descargado materiales de Poly Haven.

## Evidencia

- `PREVIA-3D.png`: seis renders reales nativos de esta revisión, no partidas de navegador.
- `COMPARATIVA-3D.jpg`: mismas cámaras de 4.0 y 5.2; sin retoque visual.
- `evidence/`: capturas completas, pruebas específicas, validación de imágenes, logs de bloqueos.
- `QA.md`: alcance, decisiones y limitaciones.
