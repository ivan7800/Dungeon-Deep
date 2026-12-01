# Dungeon Deep 8.0.0 — Masterpiece Edition

Edición para GitHub Pages de Dungeon Deep. El juego es HTML/JavaScript estático, sin backend. Conserva los 12 reinos, campaña clásica, 4 finales, 32 criaturas/jefes, 19 armas, economía, combate, audio y guardado v7. Mantiene los recursos originales de 5.2.1 y añade mejoras de arquitectura, patrullas, jefes, respuesta de armas y materiales derivados. Los 32 modelos de criaturas y 19 armas GLB tienen catálogo completo; son arte procedimental original, pendiente de revisión visual.

**Jugar online:** https://ivan7800.github.io/Dungeon-Deep/

Consulta [QA-ARCHITECTURE.md](QA-ARCHITECTURE.md) y [FASE-1-ARQUITECTURA.md](FASE-1-ARQUITECTURA.md), [FASE-2-IDENTIDAD-VISUAL.md](FASE-2-IDENTIDAD-VISUAL.md), [FASE-3-CRIATURAS.md](FASE-3-CRIATURAS.md) y [FASE-4-COMBATE.md](FASE-4-COMBATE.md) y [FASE-5-AUDIO.md](FASE-5-AUDIO.md) y [FASE-6-CERTIFICACION.md](FASE-6-CERTIFICACION.md) para los cambios recientes y sus límites.

## Jugar localmente

Desde la carpeta del proyecto, compila la versión que quieras y arranca un servidor local:

```sh
npm run build:web:classic     # WebGL, sin dependencias externas
npm install --ignore-scripts --no-audit --no-fund
npm run build:web             # variante dual; requiere Three.js oficial
python3 -m http.server 8080 --directory dist-web
```

Abre http://localhost:8080. No abras el HTML con `file://`. En Windows puedes ejecutar `Jugar-Web-Windows.bat` después de compilar.

## Publicación

Este repositorio es `ivan7800/Dungeon-Deep`. El workflow de GitHub Actions compila y publica en GitHub Pages después de superar la regresión y las comprobaciones de navegador. El modo predeterminado es dual; también admite publicar WebGL solamente mediante selección explícita `classic`. Si alguna comprobación falla, el despliegue no se ejecuta.

Consulta [PUBLICAR-GITHUB.md](PUBLICAR-GITHUB.md) para el flujo y la URL del sitio.

### Compilar

```sh
npm run build:web:classic
npm install --ignore-scripts --no-audit --no-fund
npm run build:web
```

La variante doble usa `index.html` y `three.html` en la misma carpeta, mismos guardados y service worker. Gráficos permite alternar; cuando hay una expedición activa pide confirmación y guarda en Auto antes de navegar. Cargar «Continuar autoguardado» para retomar. Si falla el guardado, no cambia. Exportar a JSON antes de cambiar de dominio/dispositivo: el navegador no comparte almacenamiento entre localhost y GitHub Pages.

### Pruebas

```sh
npm run test:web
npm test
python -m pip install playwright==1.57.0
python -m playwright install chromium
python smoke-browser.py --web --switch-engines --full-pbr
python smoke-browser.py --web --three --full-pbr
```

Para compilación clásica: `python smoke-browser.py --web`. `--switch-engines` requiere ambas variantes. El ensamblador rechaza un directorio de salida ajeno y no reemplaza la distribución anterior si la compilación falla. La caché se revisa por hash; ambas variantes quedan en el mismo ámbito PWA. No se carga Three.js desde un CDN al jugar.

## Versión 8.0.0

Consulta [MASTERPIECE-8.0-ROADMAP.md](MASTERPIECE-8.0-ROADMAP.md) para los cambios y la evidencia de CI. La versión 8.0.0 conserva los guardados v7. La candidata superó Quality 46749365545 y el gate dual 46749365679. El cierre de desarrollo y la promoción definitiva han sido aprobados por el propietario; los controles de distribución se mantienen. No se certifica una aceptación audiovisual o física que no se haya ejecutado.

## Certificación 7.7 (histórica)

[QA-ENEMY-FINAL-7.7.7.md](QA-ENEMY-FINAL-7.7.7.md) reúne la evidencia de renovación de las 32 criaturas, sus clips, tácticas y materiales. La distribución dual añade un informe de contactos de geometría en las ubicaciones iniciales de los 12 reinos y 1440 poses esqueléticas muestreadas. La aceptación visual y física permanece pendiente.

## Certificación 7.1 (histórica)

Consulta [QA-MASTERPIECE-7.6.md](QA-MASTERPIECE-7.6.md) para la evidencia de CI, los criterios de aceptación manual y el cierre de desarrollo. El nuevo gate `npm run verify:release` comprueba la distribución compilada. La etiqueta histórica de esa edición era candidata; véanse los límites de aceptación de 8.0.0.

## Estado y límites

- Three.js experimental: la compatibilidad gráfica real debe valorarse con navegador, GPU y mando del usuario.
- La compatibilidad con Steam Deck, mandos físicos y funcionamiento offline en distintos navegadores requiere validación manual.
- Catálogo de publicación estricto: 32 criaturas, 19 armas y 32 conjuntos PBR (4 originales de imagen y 28 procedurales horneados al compilar). REA no ejecutado por no estar disponible.
- [QA.md](QA.md) registra el preflight local que acompañaba al RC1, antes de esta publicación.
