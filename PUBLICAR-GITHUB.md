# Publicar Dungeon Deep en GitHub Pages

Repositorio: [`ivan7800/Dungeon-Deep`](https://github.com/ivan7800/Dungeon-Deep). La web se publica en [https://ivan7800.github.io/Dungeon-Deep/](https://ivan7800.github.io/Dungeon-Deep/).

## Publicación automática

Cada push a `main` inicia `.github/workflows/pages.yml`. El workflow ejecuta la regresión, compila las variantes web, instala Chromium, realiza comprobaciones de navegador y despliega `dist-web/` si todos los pasos requeridos terminan bien. El perfil predeterminado es `dual` (WebGL y Three.js experimental). Para iniciar manualmente una compilación desde GitHub, abre **Actions → Deploy GitHub Pages → Run workflow** y elige `dual` o `classic`.

Los directorios `dist/` y `dist-web/` se generan durante el build y están excluidos del control de versiones. No se debe subir una copia precompilada para activar la publicación normal.

## Si el despliegue no arranca

1. Abre **Actions** y revisa el workflow `Deploy GitHub Pages`.
2. Si GitHub informa que Pages no está habilitado, abre **Settings → Pages** y elige **GitHub Actions** como fuente; vuelve a ejecutar el workflow.
3. Si falla un paso de build o smoke, consulta los logs y el artefacto `browser-captures`; el job `deploy` solo se ejecuta después de superar esos gates.
4. Comprueba la URL del entorno `github-pages` en el job de despliegue.

## Pruebas manuales tras publicar

- Abre la URL HTTPS; inicia una expedición y comprueba movimiento, inventario, diario, audio, guardado y carga.
- Exporta e importa una partida.
- En modo dual, cambia desde Gráficos a Three.js experimental y vuelve a WebGL.
- Comprueba el funcionamiento offline tras cargar el sitio y valida mandos físicos y Steam Deck antes de afirmar compatibilidad.

La versión 8.0.0 no certifica compatibilidad de Steam Deck, todos los navegadores, GPU, mandos ni modo offline. Three.js es experimental y opcional; WebGL es el motor predeterminado.
