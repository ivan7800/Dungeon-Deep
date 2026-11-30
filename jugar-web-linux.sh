#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
command -v python3 >/dev/null || { echo 'Instala Python 3.' >&2; exit 1; }
test -f dist-web/index.html || { echo 'Falta dist-web. Ejecuta npm run build:web:classic.' >&2; exit 1; }
echo 'Abre http://localhost:8080 cuando el servidor esté listo.'
exec python3 -m http.server 8080 --bind 127.0.0.1 --directory dist-web
