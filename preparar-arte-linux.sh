#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
npm run prepare:three -- "$@" 2>&1 | tee Preparacion-Three.log
