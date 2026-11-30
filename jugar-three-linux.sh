#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
test -f dist-three/GRAPHICS-BUILD.json || { echo 'Ejecuta bash preparar-three-linux.sh primero.' >&2; exit 1; }
echo 'Abre http://localhost:8081'
exec python3 -m http.server 8081 --bind 127.0.0.1 --directory dist-three
