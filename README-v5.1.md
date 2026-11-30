# Dungeon Deep 5.1 — Art pipeline (NO es una edición gráfica terminada)

El juego clásico es la misma edición funcional 4.0 contenida en el ZIP 5.0. Este paquete agrega preparación automática de materiales PBR fotográficos de Poly Haven para la primera región, sobre el adaptador Three.js previo. No contiene Three.js instalado ni los recursos descargados. **No se ha producido una mejora visual verificada en esta ejecución.**

## Windows (Node.js 22 LTS, Python 3 e Internet)

1. Descomprime en una carpeta local; conserva el ZIP anterior y exporta tus guardados.
2. Ejecuta `Preparar-Arte-Windows.bat`. Instala Three.js 0.180.0 mediante npm, descarga 9 mapas PBR (2K), verifica el tamaño y MD5 publicado por el proveedor, registra SHA-256, autor y licencia y compila `dist-three`. Si falla, no se declara éxito ni se sustituye el perfil clásico.
3. Ejecuta `Jugar-Three-Windows.bat` y abre `http://localhost:8081`.
4. El juego anterior se inicia con `Jugar-Windows.bat` (puerto 8080). Son orígenes web distintos: exporta e importa JSON si quieres trasladar guardados.

## Linux

```sh
bash preparar-arte-linux.sh
bash jugar-three-linux.sh
```

## Materiales seleccionados (CC0-1.0; aún no descargados)

| Ranura | Material | Autor | Origen |
|---|---|---|---|
| 0 Limestone | Stone Brick Wall 001 | Dimitrios Savva / Rico Cilliers | https://polyhaven.com/a/stone_brick_wall_001 |
| 1 Flagstone | Cobblestone Floor 001 | Rob Tuytel | https://polyhaven.com/a/cobblestone_floor_001 |
| 2 Vault | Medieval Wall 02 | Rob Tuytel | https://polyhaven.com/a/medieval_wall_02 |

Cada conjunto contiene color, normal OpenGL y rugosidad. Los materiales se aplican a las ranuras compartidas del motor, no exclusivamente al monasterio. Se mantienen los otros 29 materiales de fallback. El instalador solo accede a API y CDN de Poly Haven y usa el User-Agent propio; no añade acceso a Internet en el juego. Licencia: https://polyhaven.com/license; API: https://polyhaven.com/our-api.

`npm run art:fetch` usa 2K; `node fetch-art.mjs --1k` permite una primera instalación 1K. No sobrescribe ranuras ya ocupadas por otros materiales. Si se desea cambiar resolución, usar una copia independiente del proyecto. Los recibos se guardan en `assets-3d/POLYHAVEN-RECEIPT.json`. No borrar bloqueos de instalación mientras haya un proceso activo.

## QA real en PC

```sh
npm run test:art-pipeline
npm run test:three-contract
npm run build:three:materials
python -m pip install playwright==1.57.0
python -m playwright install chromium
python smoke-browser.py --three --materials-slice --captures pbr-captures
```

La última orden exige que los mapas 0,1,2 se decodifiquen y asignen; guarda `monasterio-pbr.png`, más el smoke habitual. No garantiza por sí sola excelencia artística ni rendimiento físico. Se incluye workflow manual `Three.js - Monasterio PBR` para un repositorio propio: no publica Pages ni modifica main. Solo empaqueta la distribución experimental tras pasar el smoke. No se ha ejecutado dicho workflow aquí.

## Pendiente

Primera criatura y espada con mano, arquitectura modular, GLB originales riggeados, 29 materiales restantes, animación y arte premium. No se afirma que la primera sección esté terminada. No se requiere modificar la lógica de juego para este paso. Consulta `assets-3d/README.md` y `PROMPT-CODEX-ARTE.md` para los contratos de modelo y criterios posteriores. Las imágenes heredadas son de 4.0, no del nuevo perfil.
