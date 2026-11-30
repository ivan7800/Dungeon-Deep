# Dungeon Deep 4.0 — Reborn RC1

Revisión gráfica original de la edición 3.0. Mantiene campañas clásica (8 regiones) y ampliada (12), armas, hechizos, recetas, historia, comercio, puertas y guardados.

**Cambios:** 32 materiales de 128 × 128, geometría de arcos y pilares, suavizado de normales, cuatro jefes remodelados, iluminación y armas 2D revisadas. Ver PREVIA-3D.png y COMPARATIVA-3D.jpg para evaluar el resultado. No es una migración a Three.js: no estaba disponible en el entorno de ejecución. El objetivo artístico premium queda pendiente.

## Jugar
Windows: ejecuta Jugar-Windows.bat. Linux: `bash jugar-linux.sh`. Requiere Python 3; abre http://localhost:8080. No abrir index.html directamente con file://.

## Pruebas y publicación
Node 22: `npm test` y `npm run build`. GitHub Pages mediante los workflows existentes; no se ha publicado. Las pruebas nativas son independientes del navegador y no certifican FPS ni manejo físico. Consulta QA.md.

## Manual heredado
El manual completo de la edición anterior, con mecánicas y controles vigentes, se conserva en README-v3.0.md. Sus referencias de versión y gráficos son históricas.
