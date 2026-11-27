#!/bin/bash
SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
  DIR="$(cd -P "$(dirname "$SOURCE")" >/dev/null 2>&1 && pwd)"
  SOURCE="$(readlink "$SOURCE")"
  [[ $SOURCE != /* ]] && SOURCE="$DIR/$SOURCE"
done
PROJECT_DIR="$(cd -P "$(dirname "$SOURCE")/.." >/dev/null 2>&1 && pwd)"

cd "$PROJECT_DIR" || exit 1
clear
echo "================================================================"
echo "        REPOSITORIO GIT LOCAL & REMOTO · MUSEOAR PLATFORM       "
echo "================================================================"
echo "Carpeta local : $PROJECT_DIR"
echo "Base Git (.git): $PROJECT_DIR/.git"
echo "Remoto GitHub : https://github.com/burerex/museo-ar-platform"
echo "Vercel Live   : https://museo-ar-platform.vercel.app"
echo "Gestión AR    : https://museo-ar-platform.vercel.app/superadmin.html"
echo ""
git remote -v
echo ""
echo "--- Últimos commits ---"
git log -n 5 --oneline
echo ""
echo "--- Estado actual del árbol de trabajo ---"
git status -s
echo ""
read -p "Pulsa [Enter] para cerrar o escribe 'web' para abrir el repo en GitHub: " ans
if [ "$ans" = "web" ]; then
  open "https://github.com/burerex/museo-ar-platform"
fi
