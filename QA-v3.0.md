# QA — Dungeon Deep 3.0.0-rc.1

## Entrada y herramientas
- ZIP original `Dungeon-Deep-v2.5-rc.1.zip`, SHA256 `10360a3e082fd576466f49641a1424d995d8fc849aa6d892f090fdd5ddc1eef4`. Extraído a una copia independiente; integridad de entrada verificada y original intacto.
- Node.js 22.16.0, Python 3, Chromium/Playwright, EGL 1.5, Mesa 25.0.7-2, llvmpipe (LLVM 19.1.7), Pillow. Consultada documentación local REA; no instalado ni ejecutado, no se analizó software comercial.

## Resultados reproducibles
| Prueba | Resultado |
|---|---|
| `npm test` | exit 0; 234 casos específicos de 17 suites (incluye 12 nuevos), pruebas generales de mapas/geometría y 12 campañas simuladas |
| Campañas | 12/12; 162.126 pasos; cuatro finales, modo Abismo, compra y 42 impactos legendarios en la campaña de comercio |
| `node test-definitive.mjs` | 12/12; puertas abiertas/cerradas en los 12 reinos, colisión y movimiento, mapas base intactos, persistencia, guardados 2.5, mallas, normales, selección de luces, invalidación de caché estática |
| `python smoke-native-gl.py` | exit 0; seis escenas a 800 × 450, shaders compilados y enlazados, imágenes no uniformes ni repetidas, GL_NO_ERROR |
| `npm run build` | exit 0; 30 archivos de distribución |
| `node --check game.js`, `node --check renderer.mjs` | correctos |
| `python smoke-browser.py --chromium /usr/bin/chromium` | exit 1; `ERR_BLOCKED_BY_ADMINISTRATOR` antes de cargar HTML; no se eludió la política |

## Hallazgo gráfico real
El primer intento de prueba nativa compiló ambas etapas, pero falló en el enlazado con `error: declarations for uniform camera have mismatching precision qualifiers`. La declaración sin precisión explícita estaba también en la 2.5. Se corrigieron los calificadores de `camera` y los varyings en `renderer.mjs`. La prueba posterior enlaza y renderiza los shaders reales. Las pruebas WebGL simuladas anteriores no podían detectar este error. No se afirma que todas las implementaciones WebGL fallasen ni que el navegador real ya funcione.

## Diseño y límites
- Los atajos están en muros internos, no son nuevas salas. Se eligieron ubicaciones con un recorrido alternativo original. Se abren al resolver mecanismos existentes, no se cierran y no requieren introducir nuevas claves de guardado. El acceso a las doce rutas se prueba con acciones y movimiento reales en escenarios aislados, sin enemigos activos. Las campañas completas de regresión sí mantienen enemigos activos, pero no tienen por objetivo resolver los doce puzles ambientales. Los guardados dentro de puertas abiertas no son necesariamente compatibles hacia atrás. La partida de prueba 2.5 se generó ejecutando el código original; no pertenece a un usuario real.
- El render nativo usa el mismo código de mallas, atlas y shaders que el juego, en escenas preparadas (cámara y estado controlados). No prueba DOM, WebGL del navegador, HUD, controles ni audio. PREVIA-3D.png es una lámina de capturas nativas, no arte conceptual ni capturas de navegador. No se miden FPS ni latencia de hardware. Las luces son locales aproximadas, no sombras físicas; las extremidades son segmentos geométricos, no animación profesional con skinning.
- Se conservan las doce regiones, ocho anexos, 57 encuentros, 32 tipos de criaturas, 19 armas, ocho opciones de armadura, 40 recetas, 12 hechizos y cuatro finales. Se agregan 12 celdas opcionales desbloqueables, no nuevas regiones. NPC estacionarios, diálogos textuales y campaña individual. No se acreditan duración humana, equilibrio humano, compatibilidad física de mando/Steam Deck ni calidad comercial premium. Tampoco se modificó el sistema de audio ni la historia principal. GitHub no publicado.
- REA no se ejecutó. No se tocaron los originales. `QA-v2.5.md` conserva la auditoría histórica, no constituye prueba de la 3.0. Consulte `TEST-RESULTS.txt` para salida de comandos actuales.
