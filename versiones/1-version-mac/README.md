# 1. Versión Nativa para macOS (`MuseoAR Studio.app`)

Aplicación de escritorio nativa empaquetada con **Electron** y aceleración gráfica por hardware (`--enable-gpu-rasterization`, `--enable-zero-copy`, `--ignore-gpu-blocklist`).

## Arquitectura Cero Servidor Local
- Carga la interfaz directamente mediante el protocolo privilegiado `app://museoar/index.html` registrado en Electron.
- **No abre ningún puerto TCP** (ni 3000 ni 3443) y **no deja procesos Node corriendo en segundo plano**: al cerrar la ventana la app termina por completo (`app.quit()`).
- El protocolo seguro `app://` habilita WebGL, WebAudio, IndexedDB para archivos `.mind` compilados localmente, permisos de cámara para probar piezas como **Yumá Kastí** y carga offline completa.

## Cómo abrir
1. Haz doble clic en **`MuseoAR Studio.app`** (enlace simbólico directo a `../../dist/mac-arm64/MuseoAR Studio.app`) o en **`Iniciar-App-Mac.command`**.
2. Si macOS muestra aviso de desarrollador no identificado la primera vez, haz **clic derecho -> Abrir**, o ejecuta `Iniciar-App-Mac.command` (limpia atributos de cuarentena automáticamente).

## Atajos internos de la app Mac
- `Cmd + 1`: Portal Principal
- `Cmd + 2`: Estudio AR & Superadmin (escáner de cuadros, animador IA, compilador `.mind`)
- `Cmd + 3`: Escáner AR directo en pieza Yumá Kastí
- `Cmd + 4`: Cazador de Promos 360°
- `Cmd + 5`: Qué Hacer en Barquisimeto
- `Cmd + 6`: Mapa Interactivo

## Cómo recompilar desde cero
En la raíz del repositorio:
```bash
npm run app:build:mac
xattr -cr "dist/mac-arm64/MuseoAR Studio.app"
```
