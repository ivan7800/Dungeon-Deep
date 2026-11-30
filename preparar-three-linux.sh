#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
npm install --ignore-scripts --no-audit --no-fund
npm run build:three
