# 5. Código Fuente Maestro & Repositorio GitHub

Repositorio maestro sincronizado en la rama `main`:
- **Repositorio:** https://github.com/burerex/museo-ar-platform
- **Workspace Finder:** `~/Projects/museo-ar-platform` -> `~/.gemini/antigravity/scratch/museo-ar-platform`

## Mapa Completo del Proyecto
```text
museo-ar-platform/
├── api/                         # Vercel Serverless Functions (Node Fluid Compute iad1)
│   ├── _lib/db.ts               # Lazy getSql() + auto-migración idempotente Neon Postgres
│   ├── _lib/seed.ts             # Semilla inicial (Yumá Kastí, Santa Rosa, Coro, etc.)
│   ├── health.ts                # Estado real de BD (Neon vs fallback)
│   ├── museums.ts               # Sitios, salas, Modo Ceremonia y carga de .mind
│   ├── targets.ts               # Image targets + renderConfig holográfico IA
│   ├── media.ts                 # Subida binaria persistente / temporal
│   ├── promos.ts                # Comercios, rubros, MiPedidoDigital & PagoMaster
│   ├── places.ts                # Radar "Qué Hacer en Barquisimeto"
│   └── sponsors.ts              # Anunciantes rotativos geolocalizados
├── electron/
│   ├── main.cjs                 # Protocolo app://museoar/ sin puertos TCP abiertos
│   └── preload.cjs              # Bridge desktop seguro
├── public/                      # Frontend estático (SPA multi-vista, offline-ready con ./)
│   ├── index.html               # Portal Architectural Figma Light
│   ├── superadmin.html          # Estudio AR (Crop, CV, Animador IA, Compilador .mind)
│   ├── ar.html                  # Escáner MindAR + Shader Video Luma-Key Sin Fondo
│   ├── cazador.html             # Cazador de Promos 360° con brújula/horizonte estable
│   ├── que-hacer.html           # Guía Turística 360° de Barquisimeto
│   ├── map.html                 # Mapa Leaflet + importador KML/GeoJSON + Paquetes Wi-Fi
│   ├── markers.html             # Láminas imprimibles
│   ├── admin.html               # CMS clásico por salas/zonas
│   ├── css/styles.css           # Design System Architectural Light + Spatial Dark
│   └── demo/                    # Activos demo (yuma-kasti.mind, loop mp4 sin fondo, etc.)
├── server/                      # Servidor Express opcional SOLO para desarrollo LAN manual
├── .github/workflows/           # CI/CD macOS (.dmg/.zip) + Windows (.exe)
├── versiones/                   # Estructura estándar de 5 versiones accesibles
├── BITACORA.md                  # Registro técnico e hitos cronológicos
└── README.md                    # Manual integral de uso, carga, compilación y despliegue
```

## Flujo de Desarrollo Manual (Opcional)
> Nota: El proyecto está diseñado para trabajar **sin servidor local permanente** usando la App Nativa Mac (`app://`) o Vercel. Si deseas correr el servidor local opcional para pruebas HTTPS por Wi-Fi con teléfonos en tu LAN:
```bash
npm install
npm run build
npm start   # Usa puerto 3000 (y 3443 HTTPS) con fallback automático port + 1 si está ocupado
```
