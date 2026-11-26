# 2. Versión PC Windows (`.exe` NSIS & Portable)

Para evitar sobrecargar el procesador y almacenamiento de la Mac compilando binarios Windows localmente, el ejecutable `.exe` se compila automáticamente en la nube gratuita de **GitHub Actions** (`windows-latest`).

## Descarga directa (1 clic)
- Visita la pestaña **Releases** o **Actions** del repositorio maestro:
  - Releases: https://github.com/burerex/museo-ar-platform/releases
  - Actions CI/CD: https://github.com/burerex/museo-ar-platform/actions

En cada release publicado con tag `v*` encontrarás:
- `MuseoAR Studio Setup <version>.exe` (instalador NSIS clásico con acceso directo en Escritorio y Menú Inicio)
- `MuseoAR Studio <version>.exe` (versión portable ejecutable sin instalación)

## Cómo disparar una nueva compilación automática
Desde la raíz del repositorio en Mac:
```bash
git tag v2.1.0
git push origin main --tags
```
Y en pocos minutos GitHub Actions compilará `.dmg`/`.zip` (macOS) y `.exe` (Windows) en paralelo usando `.github/workflows/build-releases.yml`.

## Compilar manualmente en una PC Windows
```powershell
npm install
npm run app:build:win
```
