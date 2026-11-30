# Dungeon Deep 6.0 — Web Edition RC1

Edición para GitHub Pages de Dungeon Deep. El juego es HTML/JavaScript estático, sin backend. Conserva los 12 reinos, campaña clásica, 4 finales, 32 criaturas/jefes, 19 armas, economía, combate, audio y guardado v7. **No es una actualización artística:** mantiene los recursos de 5.2.1.

## Jugar localmente

`dist-web/` incluido contiene WebGL clásico. Ejecutar `Jugar-Web-Windows.bat` o `bash jugar-web-linux.sh` (Python 3). Abrir http://localhost:8080. No abrir HTML con file://. Cuando esté publicado, el jugador solo necesita navegador compatible y acceso al sitio.

## Publicación

Este repositorio es `ivan7800/Dungeon-Deep`. El workflow de GitHub Actions compila y publica en GitHub Pages después de superar la regresión y las comprobaciones de navegador. El modo predeterminado es dual; también admite publicar WebGL solamente mediante selección explícita `classic`. Si alguna comprobación falla, el despliegue no se ejecuta.

Ver [PUBLICAR-GITHUB.md](PUBLICAR-GITHUB.md) para el flujo de publicación.

### Compilar

```sh
npm run build:web:classic     # sin dependencias externas
npm install --ignore-scripts --no-audit --no-fund
npm run build:web             # ambos motores; requiere Three oficial
```

La variante doble usa `index.html` y `three.html` en la misma carpeta, mismos guardados y service worker. Gráficos permite alternar; cuando hay una expedición activa pide confirmación y guarda en Auto antes de navegar. Cargar «Continuar autoguardado» para retomar. Si falla el guardado, no cambia. Exportar a JSON antes de cambiar de dominio/dispositivo: el navegador no comparte almacenamiento entre localhost y GitHub Pages.

### Pruebas

```sh
npm run test:web
npm test
python -m pip install playwright==1.57.0
python -m playwright install chromium
python smoke-browser.py --web --switch-engines
python smoke-browser.py --web --three --materials-slice
```

Para compilación clásica: `python smoke-browser.py --web`. `--switch-engines` requiere ambas variantes. El ensamblador rechaza un directorio de salida ajeno y no reemplaza la distribución anterior si la compilación falla. La caché se revisa por hash; ambas variantes quedan en el mismo ámbito PWA. No se carga Three.js desde un CDN al jugar.

## Estado y límites

- `dist-web/` de este ZIP: solo WebGL, construido localmente.
- Three.js experimental: código existente y compilación dual preparada; su compatibilidad gráfica real debe valorarse con el navegador, GPU y mando del usuario.
- La compatibilidad con Steam Deck, mandos físicos y funcionamiento offline en distintos navegadores requiere validación manual.
- Sin nuevos modelos ni nuevas texturas. REA no ejecutado por no estar disponible.
- [QA.md](QA.md), `evidence/web6/` y documentación histórica conservada.
