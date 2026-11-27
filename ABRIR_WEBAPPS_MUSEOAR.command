#!/bin/bash
# Resolver ruta real del script aunque se abra desde enlace simbólico en Escritorio
SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
  DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
  SOURCE="$(readlink "$SOURCE")"
  [[ $SOURCE != /* ]] && SOURCE="$DIR/$SOURCE"
done
PROJECT_DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"

PROD_BASE="https://museo-ar-platform.vercel.app"
GITHUB_WEB="https://github.com/burerex/museo-ar-platform"
VERCEL_DASH="https://vercel.com/burerexs-projects/museo-ar-platform"

clear
echo "================================================================"
echo "           LANZADOR DE WEB APPS · MUSEOAR PLATFORM              "
echo "================================================================"
echo ""
echo "Paso 1 · Selecciona el navegador para abrir:"
echo "  1) Google Chrome"
echo "  2) Firefox"
echo "  3) Safari"
echo "  4) Brave Browser"
echo "  5) Microsoft Edge"
echo "  6) Salir"
echo ""
read -p "Ingresa tu opción de navegador (1-6) [1]: " nav_opt
nav_opt="${nav_opt:-1}"

case "$nav_opt" in
  1) BROWSER="Google Chrome" ;;
  2) BROWSER="Firefox" ;;
  3) BROWSER="Safari" ;;
  4) BROWSER="Brave Browser" ;;
  5) BROWSER="Microsoft Edge" ;;
  6) echo "Operación cancelada."; exit 0 ;;
  *) echo "Opción no válida. Usando Google Chrome."; BROWSER="Google Chrome" ;;
esac

echo ""
echo "Navegador elegido: $BROWSER"
echo ""
echo "Paso 2 · Elige qué Web App o recurso abrir:"
echo "  1) TODAS las Web Apps Principales (Producción Vercel)"
echo "  2) Portal Principal ($PROD_BASE)"
echo "  3) Escáner AR · Pieza Yumá Kastí ($PROD_BASE/ar.html?museumId=museo-arqueologia-yuma-kasti)"
echo "  4) Página de Gestión · Superadmin & Estudio AR (PIN 7777) ($PROD_BASE/superadmin.html)"
echo "  5) Admin CMS Clásico · Salas e Iglesias ($PROD_BASE/admin.html)"
echo "  6) Cazador de Promos 360° ($PROD_BASE/cazador.html)"
echo "  7) Qué Hacer en Barquisimeto 360° ($PROD_BASE/que-hacer.html)"
echo "  8) Mapa Interactivo Ciudad & Offline ($PROD_BASE/map.html)"
echo "  9) Marcadores Imprimibles ($PROD_BASE/markers.html)"
echo " 10) Versión Web Local Estática Offline (sin servidor Node)"
echo " 11) Gestión Técnica: GitHub Web + Releases + Panel Vercel"
echo ""
read -p "Ingresa tu opción de destino (1-11) [1]: " dest_opt
dest_opt="${dest_opt:-1}"

open_url() {
  open -a "$BROWSER" "$1"
}

echo ""
echo "Abriendo con $BROWSER..."
case "$dest_opt" in
  1)
    open_url "$PROD_BASE"
    open_url "$PROD_BASE/ar.html?museumId=museo-arqueologia-yuma-kasti"
    open_url "$PROD_BASE/cazador.html"
    open_url "$PROD_BASE/que-hacer.html"
    open_url "$PROD_BASE/map.html"
    open_url "$PROD_BASE/superadmin.html"
    ;;
  2) open_url "$PROD_BASE" ;;
  3) open_url "$PROD_BASE/ar.html?museumId=museo-arqueologia-yuma-kasti" ;;
  4) open_url "$PROD_BASE/superadmin.html" ;;
  5) open_url "$PROD_BASE/admin.html" ;;
  6) open_url "$PROD_BASE/cazador.html" ;;
  7) open_url "$PROD_BASE/que-hacer.html" ;;
  8) open_url "$PROD_BASE/map.html" ;;
  9) open_url "$PROD_BASE/markers.html" ;;
  10) open -a "$BROWSER" "$PROJECT_DIR/versiones/4-version-web-local-simple/abrir-en-navegador.html" ;;
  11)
    open_url "$GITHUB_WEB"
    open_url "$GITHUB_WEB/releases"
    open_url "$VERCEL_DASH"
    open_url "$PROD_BASE/superadmin.html"
    ;;
  *)
    echo "Opción no reconocida. Abriendo portal principal..."
    open_url "$PROD_BASE"
    ;;
esac

echo "¡Listo! Pestañas abiertas en $BROWSER."
