#!/bin/bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$DIR/../.." && pwd)"
APP_PATH="$REPO_ROOT/dist/mac-arm64/MuseoAR Studio.app"

if [ ! -d "$APP_PATH" ]; then
  echo "App compilada no encontrada en: $APP_PATH"
  echo "Ejecuta primero en la raíz del proyecto: npm run app:build:mac"
  exit 1
fi

xattr -cr "$APP_PATH" 2>/dev/null || true
open "$APP_PATH"
