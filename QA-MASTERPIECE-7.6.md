# 7.1 — Masterpiece Edition: cierre de implementación

## Base verificada
Commit `a2b9827570045e64a4dba2756725102ca398b870` (7.5): [Quality](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46621792204), [Deploy GitHub Pages](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46621792162) y [Pages build and deployment](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46621790189), todos success. El job de publicación confirma npm test, build dual, smoke de ambos motores y deploy.

## Alcance automatizado
- Campañas de 8 y 12 reinos, cuatro finales, Abismo, viajes, guardados y economía: agentes de simulación, no partida humana.
- 32 criaturas, 19 armas GLB, 160 clips, 800 poses muestreadas y 32 conjuntos PBR. 7.1 añade comprobación de piel y límites, 7.2 matriz de balance, 7.3 reutilización de buffers, 7.4 validación adversarial, 7.5 menú adaptable.
- Chromium con SwiftShader, arranque, controles de teclado, guardado/importación, PWA offline, cambio de motores y menú móvil emulado. No mide GPU física ni percepción artística.
- 7.6 añade gate de distribución y artefacto con informes de compilación. Su ejecución debe verificarse en Actions del commit correspondiente.

## Criterios manuales antes de retirar RC
| Prueba | Criterio | Estado |
|---|---|---|
| Partida humana 12 reinos | Terminar sin bloqueos de progreso, revisar jefes y finales | Pendiente |
| Arte y sonido | Inspeccionar geometría, siluetas, texturas, transiciones y escuchar con auriculares | Pendiente |
| Windows/Linux/Steam Deck | Registrar hardware, navegador, calidad, FPS y tiempos de fotograma durante combate y exploración | Pendiente |
| Mando físico | Navegar menú y campaña; pausa, desconexión y reconexión | Pendiente |
| Chrome/Edge/Firefox/Safari | Inicio, importación/exportación, pérdida de contexto y offline | Pendiente |
| Accesibilidad | Teclado, foco, contraste y reducción de movimiento | Pendiente |

## Decisión de cierre
Congelar nuevas funcionalidades. WebGL predeterminado; Three.js experimental. Guardado v7 sin migración nueva; exportar JSON antes de cambiar de origen. No afirmar 9,5 artístico, FPS garantizados ni ausencia absoluta de bugs. La etiqueta 7.1.0-rc.1 refleja que el desarrollo está cerrado y la aceptación manual sigue abierta. Corregir sólo defectos reproducibles.
