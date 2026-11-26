# Versiones Estandarizadas · MuseoAR Platform

Esta carpeta organiza el proyecto bajo el estándar de **5 versiones accesibles** y **cero servidores Node zombis en segundo plano**:

| Carpeta | Propósito | Cómo usar |
| :--- | :--- | :--- |
| `1-version-mac/` | App nativa de escritorio macOS (Apple Silicon) con protocolo seguro `app://museoar/` y aceleración GPU | Doble clic en `MuseoAR Studio.app` o `Iniciar-App-Mac.command` |
| `2-version-pc-windows/` | Instalador `.exe` (NSIS) y versión portable para Windows compilados en la nube | Descargar desde [GitHub Releases](https://github.com/burerex/museo-ar-platform/releases) |
| `3-version-web-produccion/` | Web App PWA pública en HTTPS (Vercel Fluid Compute `iad1` + Neon Postgres fallback) | Abrir `https://museo-ar-platform.vercel.app` o escanear QR desde iOS/Android |
| `4-version-web-local-simple/` | Apertura directa en navegador local (`file://`) sin levantar procesos Node | Abrir `abrir-en-navegador.html` o `abrir-en-navegador.command` |
| `5-version-principal-repo/` | Código fuente maestro sincronizado con `origin/main` | Clonar, desarrollar, compilar `.mind` y desplegar |
