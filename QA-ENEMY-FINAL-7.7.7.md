# Dungeon Deep 7.7 — Enemy Authenticity RC1

## Base validada
Commit `bc5dcd7d9d0ade96a9fc53f2731d37afa05431ca`: [Quality](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46643811981), [Deploy](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46643812200) y [Pages](https://github.com/ivan7800/Dungeon-Deep/actions/runs/46643810199) completados correctamente. El job Deploy ejecutó npm test, build dual, verify:release, smoke dual y publicación.

## Cierre de implementación
- 32 esculturas originales (20 normales y 12 jefes) y 160 clips regenerados con 17 muestras por pista; seis familias de locomoción y 32 perfiles tácticos.
- Ocho superficies refinadas y nueve familias acústicas; 128 envolventes de contacto. Guardados v7, campañas, 12 reinos y 19 armas intactos.
- Se rechazan desplazamientos extremos (más de 32 celdas por llamada, o magnitud no finita) para evitar bucles no acotados, y esquivas de magnitud desbordada antes de gastar resistencia.
- El build dual audita nueve tiempos de cada uno de los 160 clips (1440 poses), registra límites y valida pesos y vértices; WebGL muestrea cada actor en su colocación inicial con cuatro orientaciones y cuatro estados, sin contar telegráfos de ataque. Presupuesto de 12000 triángulos por criatura/pose. ART-AUDIT.json registra vértices en celdas sólidas, sobre techo y bajo suelo. Son muestras de vértices, no intersecciones de triángulos completas ni certificación visual; los contactos se informan y no bloquean la publicación. No se altera el radio lógico para ocultar posibles solapamientos.

## Pendiente antes de retirar RC
Inspección visual en movimiento y en pasillos, revisión de siluetas y deformaciones, escucha real, partida humana completa, FPS en Windows/Linux/Steam Deck y mando físico. Las animaciones y superficies son procedurales, no animación artesanal ni IK. La nueva ejecución del CI debe verificarse por separado. WebGL predeterminado; Three experimental. Congelar contenido y corregir defectos reproducibles.
