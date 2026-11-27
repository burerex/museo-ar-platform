# Bitácora Técnica y Operativa · MuseoAR Platform

## 1. Ficha Técnica del Proyecto
- **Nombre del proyecto:** `museo-ar-platform` (MuseoAR Studio)
- **Propósito:** Plataforma WebAR de escaneo de piezas físicas/arqueológicas con hologramas sin fondo, Estudio AR in-browser para compilación `.mind` + animaciones IA, guía turística 360° (*Qué Hacer en Barquisimeto*) y radar comercial (*Cazador de Promos 360°*) integrado con **MiPedidoDigital.online**, **WhatsApp** y **PagoMaster**.
- **Última actualización:** 2026-11-26
- **Estándar aplicado:** 5 Versiones Estandarizadas + App Nativa Electron sin Servidores Zombies + Figma Architectural UI (`#F4F5F8` / `#0B0E14`).

## 2. Repositorios, Accesos y Entornos
- **Workspace local canonizado:** `~/.gemini/antigravity/scratch/museo-ar-platform`
- **Acceso directo en Escritorio (Finder):** `~/Desktop/MuseoAR_Proyecto` y `~/Desktop/ABRIR_WEBAPPS_MUSEOAR.command`
- **Acceso directo en Finder Projects:** `~/Projects/museo-ar-platform`
- **Panel de Accesos Directos en Carpeta:** [`ACCESOS_Y_ENLACES/`](./ACCESOS_Y_ENLACES/README.md) (Web Apps en Vercel, Página de Gestión `/superadmin.html`, Repositorio Git local `.git`, GitHub Web, Releases `.dmg`/`.exe` y lanzador por navegador)
- **Repositorio GitHub:** `https://github.com/burerex/museo-ar-platform` (rama maestra `main`)
- **Despliegue Producción Web (Vercel):** `https://museo-ar-platform.vercel.app` (scope `burerexs-projects`, región `iad1` Fluid Compute)
- **Página de Gestión Maestra (Estudio AR):** `https://museo-ar-platform.vercel.app/superadmin.html` (`PIN 7777`)

## 3. Estrategia Cero Servidor Local y Puertos
- **Auditoría de puertos:** Verificado mediante `lsof -i -P -n | grep LISTEN` — cero servidores Node del proyecto corriendo en segundo plano consumiendo RAM.
- **App Nativa macOS / Windows (Electron):** Opera exclusivamente sobre el protocolo privilegiado personalizado `app://museoar/` servido directamente desde disco por `electron/main.cjs` (con soporte `HTTP 206 Byte-Range` para reproducción en bucle de MP4s y streams binarios `.mind`). No abre puertos TCP y ejecuta `app.quit()` al cerrar la ventana.
- **Navegador Local Simple (`versiones/4-version-web-local-simple/`):** Toda la capa pública usa rutas relativas `./`, datos precargados (`public/js/offline-seed.js`) e `IndexedDB` (`MuseoARMediaDB`), funcionando sin backend en `file://`.
- **Servidor de desarrollo LAN opcional (`server/index.js`):** Desactivado por defecto; si se inicia manualmente (`npm start`), escucha por defecto en HTTP `3000` y HTTPS `3443` con fallback automático `port + 1` ante `EADDRINUSE`.

## 4. Hitos Cronológicos de Ingeniería

### Hito 1 — Base de Datos Neon Postgres & Funciones Serverless (`api/*.ts`)
- Migración de rutas a Vercel Functions Web Standard (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) bajo región `iad1`.
- Inicialización lazy `getSql()` leyendo `process.env.DATABASE_URL` y creación idempotente de tablas (`museums`, `zones`, `targets`, `users`, `visits`, `promos`, `places`, `sponsors`, `uploaded_blobs`), incluyendo columna JSONB `render_config` con `ALTER TABLE targets ADD COLUMN IF NOT EXISTS render_config`.
- Fallback automático completo a datos semilla + `localStorage`/`IndexedDB` cuando `DATABASE_URL` aún no está enlazada.

### Hito 2 — Turismo & Comercio Espacial 360° (`cazador.html` & `que-hacer.html`)
- Brújula con suavizado, línea de horizonte protegida sobre la cámara, auto-calibración inicial, límite **Top 5** para evitar saturación y escalonamiento angular anti-solapamiento.
- Integración de rubros comerciales, búsqueda por producto/distancia, mapa Leaflet modal en pantalla y flujos directos hacia **MiPedidoDigital.online**, **WhatsApp** y referencias **PagoMaster**.

### Hito 3 — Pieza Arqueológica Yumá Kastí + Shader Holográfico Sin Fondo
- Preparación de imagen objetivo calibrada (`public/demo/yuma-kasti-target.jpg`, `768x768`) y bucle multimedia H.264/AAC `faststart` (`public/demo/yuma-kasti-loop.mp4`).
- Compilación real de `public/demo/yuma-kasti.mind` (`1,389,128 B`, 2 vistas del medallón sobre mesa y neutral) validada con `MindAR Controller` (`365` feature points detectados y matrices positivas).
- Implementación en `public/js/ar-viewer.js` de shaders WebGL personalizados: `holo-transparent-video` (eliminación de fondo negro por luminancia `smoothstep(0.025, 0.125, signal)` y soporte Chroma-Key verde) y `holo-ai-painting`, flotando a `rotation="38 0 0"` sobre la pieza con aro orbital.

### Hito 4 — Reparación de Compilador `.mind` + Rediseño Figma Architectural
- Corrección de raíz en `public/superadmin.html`, `public/js/superadmin.js`, `public/admin.html` y `public/js/admin.js`: importación dinámica como **ES Module** de `mind-ar@1.2.5/dist/mindar-image.prod.js` y normalización de progreso (`0..100`) preservando objetivos previos de cada sala.
- Rediseño integral (`Architectural Light #F4F5F8` con grilla de puntos, tipografía `Inter` + `JetBrains Mono`, iconos SVG monocromáticos y viewports `#0B0E14`), eliminando gradientes saturados y selectores vacíos antes de hidratar datos.

### Hito 5 — Estandarización Universal (Electron + 5 Versiones + CI/CD)
- Empaquetado nativo con Electron (`electron/main.cjs`, `electron/preload.cjs`) + `electron-builder` en `dist/mac-arm64/`.
- Workflow `.github/workflows/build-releases.yml` con jobs en paralelo para `macos-latest` (`.dmg` + `.zip`) y `windows-latest` (`.exe` NSIS + portable) con publicación automática en Releases al etiquetar `v*`, agregando `--publish never` en scripts de empaquetado para evitar conflicto con detección implícita de CI.
- Estructuración completa de `versiones/1..5/`, enlaces simbólicos en Finder y documentación exhaustiva en `README.md`, `BITACORA.md` y `manual_superadmin_ar.md`.

### Hito 6 — Accesos Directos de Escritorio, Lanzador Multi-Navegador y Carpeta `ACCESOS_Y_ENLACES/`
- Creación de enlaces directos en Escritorio (`~/Desktop/MuseoAR_Proyecto` y `~/Desktop/ABRIR_WEBAPPS_MUSEOAR.command`).
- Lanzador interactivo [`ABRIR_WEBAPPS_MUSEOAR.command`](./ABRIR_WEBAPPS_MUSEOAR.command) con selector explícito de navegador (`Google Chrome`, `Firefox`, `Safari`, `Brave Browser`, `Microsoft Edge`) y menú por Web App o paquete completo.
- Creación y documentación de [`ACCESOS_Y_ENLACES/`](./ACCESOS_Y_ENLACES/README.md) con archivos `.webloc` validados (`plutil -lint`), acceso al repositorio Git local (`12_Carpeta_Raiz_Repositorio`, `13_Base_Git_Local`, `14_Ver_Estado_Git_Local.command`), GitHub Web, Vercel Cloud, Superadmin (`PIN 7777`) y Admin CMS.

### Hito 7 — Auditoría de Seguridad, Reglas Obligatorias y Cumplimiento Pre-Lanzamiento
- **Regla Global Obligatoria (todas tus apps):** registrada en `/Users/gustavoandueza/.gemini/GEMINI.md` para auditar y reforzar obligatoriamente antes de cualquier lanzamiento: control de acceso backend, cero PINs/secretos hardcoded, SQL parametrizado, anti-XSS/CSP, normas internacionales (`GDPR`, `CCPA`, `LGPD`, `CAN-SPAM`, `COPPA`, `PCI-DSS`, `Apple 5.1.1 / 3.1.5`, `Google Play`, leyes venezolanas `LECDI`/`LOPNNA`/`SENIAT`), consentimiento auditable con fecha/hora UTC, opt-out en 1 clic, borrado total de cuenta/datos, visitantes anónimos vs suscripción doble opt-in, verificación de mayoría de edad y desglose íntegro de gastos, comisiones e impuestos.
- **Reglas del Proyecto:** versionadas en `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/GEMINI.md` y `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/.agents/rules/prelaunch-security-privacy.md`.
- **Auditoría Técnica Completa y Brechas Verificadas:** documentadas línea a línea en `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md` (hallazgos críticos V1–V4 sobre rutas mutantes abiertas/PIN en cliente/token sin expiración/`minlength=4` + hallazgos V5–V7 + brechas de consentimiento/baja/eliminación/edad/T&C/comisiones).
