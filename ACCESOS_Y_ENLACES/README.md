# Accesos Directos y Documentación Rápida · MuseoAR Platform

Esta carpeta concentra en un solo lugar todos los accesos directos para abrir el proyecto desde el **Escritorio (`~/Desktop/MuseoAR_Proyecto`)**, **`~/Projects/museo-ar-platform`** o la raíz del repositorio sin encender servidores Node locales.

---

## 1. Selector de Navegador (Recomendado)
- **`Abrir_Web_Apps_Elegir_Navegador.command`** (enlace a `../ABRIR_WEBAPPS_MUSEOAR.command`, también disponible directo en tu Escritorio como `ABRIR_WEBAPPS_MUSEOAR.command`):
  1. Haz doble clic.
  2. Elige el navegador con un número: **Google Chrome (`1`)**, **Firefox (`2`)**, **Safari (`3`)**, **Brave Browser (`4`)** o **Microsoft Edge (`5`)**.
  3. Elige abrir **todas las Web Apps juntas** (`1`), cualquiera individual (`2`–`10`), o los enlaces técnicos de **GitHub + Vercel (`11`)**.

---

## 2. Mapa de Enlaces Incluidos en esta Carpeta (`ACCESOS_Y_ENLACES/`)

### A) Web Apps en Producción Cloud (Vercel HTTPS)
| Archivo Acceso | Función | URL |
| :--- | :--- | :--- |
| `01_Vercel_Portal_Produccion.webloc` | Portal principal WebAR, selector de museos y PWA | `https://museo-ar-platform.vercel.app` |
| `02_Vercel_Gestion_Superadmin_EstudioAR.webloc` | **Página de Gestión Maestra** (PIN `7777`): Estudio AR, captura de cuadros, animador IA, compilador `.mind`, Promos y Barquisimeto | `https://museo-ar-platform.vercel.app/superadmin.html` |
| `03_Vercel_Gestion_Admin_CMS.webloc` | Panel clásico por salas, zonas BLE y Modo Silencio Litúrgico | `https://museo-ar-platform.vercel.app/admin.html` |
| `04_WebApp_Escaner_Yuma_Kasti_AR.webloc` | Visor WebAR directo en la pieza arqueológica **Yumá Kastí** (holograma en loop sin fondo) | `https://museo-ar-platform.vercel.app/ar.html?museumId=museo-arqueologia-yuma-kasti` |
| `05_WebApp_Cazador_Promos_360.webloc` | Cazador de Promos en el cielo 360° (MiPedidoDigital + WhatsApp + PagoMaster) | `https://museo-ar-platform.vercel.app/cazador.html` |
| `06_WebApp_Que_Hacer_Barquisimeto_360.webloc` | Radar turístico 360° de monumentos, parques y servicios en Barquisimeto | `https://museo-ar-platform.vercel.app/que-hacer.html` |
| `07_WebApp_Mapa_Ciudad.webloc` | Mapa Leaflet con marcado GPS, importador KML/GeoJSON y descargas Wi-Fi | `https://museo-ar-platform.vercel.app/map.html` |
| `08_WebApp_Marcadores_AR.webloc` | Láminas e imágenes objetivo listas para imprimir/escanear | `https://museo-ar-platform.vercel.app/markers.html` |

### B) Gestión Cloud, Repositorio GitHub Web y Git Local
| Archivo Acceso | Función | Destino |
| :--- | :--- | :--- |
| `09_Panel_Vercel_Proyecto.webloc` | Dashboard del proyecto en Vercel (deploys, logs y variables Neon Postgres) | `https://vercel.com/burerexs-projects/museo-ar-platform` |
| `10_GitHub_Repositorio_Web.webloc` | Repositorio fuente maestro en GitHub | `https://github.com/burerex/museo-ar-platform` |
| `11_GitHub_Releases_Mac_Windows.webloc` | Descargas e instaladores `.dmg` / `.exe` compilados en Actions | `https://github.com/burerex/museo-ar-platform/releases` |
| `12_Carpeta_Raiz_Repositorio` | Enlace simbólico directo al directorio raíz del proyecto local | `~/.gemini/antigravity/scratch/museo-ar-platform` |
| `13_Base_Git_Local` | Enlace simbólico a la base Git local oculta (`.git`) | `~/.gemini/antigravity/scratch/museo-ar-platform/.git` |
| `14_Ver_Estado_Git_Local.command` | Terminal rápida para consultar `git remote -v`, últimos commits y `git status` | Local (`origin -> burerex/museo-ar-platform`) |
| `15_Web_Local_Offline` | Acceso a la versión web estática local (`abrir-en-navegador.html`, 0 servidores) | `../versiones/4-version-web-local-simple` |
| `16_App_Nativa_Mac` | Acceso directo a `MuseoAR Studio.app` (Electron `app://museoar/`) | `../versiones/1-version-mac` |
| `17_Auditoria_Seguridad_Cumplimiento.md` | **Auditoría real de vulnerabilidades, normas internacionales, consentimiento, edad y comisiones** | `../AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md` |

---

## 3. Accesos Directos Creados en el Escritorio (`~/Desktop`)
- **`/Users/gustavoandueza/Desktop/MuseoAR_Proyecto`** -> Enlace directo a toda la carpeta maestra del proyecto (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform`).
- **`/Users/gustavoandueza/Desktop/ABRIR_WEBAPPS_MUSEOAR.command`** -> Lanzador directo en el Escritorio para elegir navegador y abrir al instante cualquier Web App o página de gestión.

---

## 4. Rutas Completas de Reglas Obligatorias y Documentación
- **Regla Global (todas las apps):** `/Users/gustavoandueza/.gemini/GEMINI.md`
- **Reglas del Proyecto:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/GEMINI.md` y `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/.agents/rules/prelaunch-security-privacy.md`
- **Auditoría de Seguridad & Cumplimiento:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md`
- **Bitácora Técnica:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/BITACORA.md`
- **Manual Principal (`README.md`):** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/README.md`
- **Manual Superadmin AR (artefacto):** `/Users/gustavoandueza/.gemini/antigravity/brain/706907f7-99b4-48df-acd5-701017df2ee7/manual_superadmin_ar.md`
