# Dungeon Deep — 5.0 Graphics Preview (migración en desarrollo)

**No es una edición premium final.** La base jugable 4.0 se conserva y el código de un backend alternativo Three.js r180 se incorpora. El entorno de trabajo no ha permitido instalar Three.js ni descargar modelos profesionales. El nuevo backend no se ha ejecutado. La distribución clásica `dist/` sí está construida y conserva todas las mecánicas; no ha recibido un cambio artístico adicional. Las imágenes heredadas son de 4.0, no del nuevo backend.

## Ejecutar la versión existente

`Jugar-Windows.bat` o `bash jugar-linux.sh` (Python 3), http://localhost:8080.

## Compilar y probar Three.js en un equipo con Internet

Necesitas Node.js 22, npm, Python 3 y navegador con WebGL 2. Desde esta carpeta:

```sh
npm install --ignore-scripts --no-audit --no-fund
npm run test:three-contract
npm run build:three
```

También se puede usar `Preparar-Three-Windows.bat` o `bash preparar-three-linux.sh`. Después `Jugar-Three-Windows.bat` o `bash jugar-three-linux.sh`, y abrir http://localhost:8081. La versión experimental vive en `dist-three/`; no sobrescribe la distribución clásica. Exporta la partida de la 4.0 a JSON e impórtala: los puertos distintos tienen almacenamiento local distinto.

La compilación fija Three.js 0.180.0 y copia sus archivos y licencia localmente; no depende de un CDN durante el juego. La primera compilación sin modelos profesionales utilizará las mallas y texturas 4.0, con el nuevo renderizador. No es el salto artístico buscado. El archivo `GRAPHICS-BUILD.json` registra las ranuras que faltan.

## Arte

`assets-3d/README.md` y `PLAN-ARTE.json` explican el contrato de producción. `catalog.json` está vacío intencionadamente. Importar GLB originales o licenciados y materiales PBR, y compilar de nuevo. `npm run build:three:strict` bloquea una compilación con ranuras vacías. No se incluyen modelos ni texturas artísticas externos.

## Comprobaciones

```sh
npm test
python -m pip install playwright==1.57.0
python -m playwright install chromium
python smoke-browser.py --three
```

La prueba de navegador requiere que la compilación Three.js exista. La publicación Pages se mantiene en la versión clásica; la experimental se prueba mediante el workflow separado, no se despliega. Ver `QA.md`. Los controles y manual heredados están en `README-v3.0.md` y `README-v4.0.md`.
