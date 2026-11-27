# MuseoAR Platform · Plataforma Espacial WebAR, Arqueología y Comercio 360°

Plataforma profesional de **Realidad Aumentada en navegador (WebAR)**, turismo georreferenciado 360° y comercio local para **museos, iglesias patrimoniales, piezas arqueológicas y ciudades** (Barquisimeto, Coro y Venezuela).

Diseñada bajo sistema visual arquitectónico (**Architectural Light `#F4F5F8` + Spatial Dark `#0B0E14`**) y estándar de **5 Versiones sin Servidores Locales Zombies**: cero procesos Node en segundo plano en el día a día.

---

## Arquitectura del Sistema (4 Experiencias + Estudio AR)

| Módulo | Archivo | Función Principal |
| :--- | :--- | :--- |
| **Portal Principal** | `public/index.html` | Selector inmediato de museos/piezas (incluye **Yumá Kastí**), patrocinantes rotativos, acceso PWA, tarjeta GPS y acceso al Estudio. |
| **Escáner WebAR (MindAR + Shaders)** | `public/ar.html` & `public/js/ar-viewer.js` | Seguimiento rígido con `.mind`, shader GLSL **Luma-Key / Chroma-Key (`holo-transparent-video`)** para proyectar videos flotando sin fondo en bucle, animaciones IA, audioguía multi-idioma, subtítulos WebVTT y Modo Silencio Litúrgico. |
| **Estudio AR & Superadmin** | `public/superadmin.html` & `public/js/superadmin.js` | Panel profesional (PIN `7777`): captura de cámara con GPS + brújula, auto-recorte 1:1, detector de bordes/esquinas Harris-Sobel, animador IA en Canvas + grabador `.webm`, previsualizador alfa y **compilador real `mind-ar@1.2.5` multizona** en navegador. |
| **Cazador de Promos 360°** | `public/cazador.html` & `public/js/cazador.js` | Radar en el cielo por GPS real y brújula estabilizada; máximo 5 ofertas simultáneas anti-solapamiento, filtro por rubros/distancia y pedidos directos vía **MiPedidoDigital.online**, **WhatsApp** y **PagoMaster**. |
| **Qué Hacer en Barquisimeto** | `public/que-hacer.html` & `public/js/que-hacer.js` | Radar 360° de monumentos, parques, esculturas cinéticas, templos y centros de salud con horarios, accesibilidad y rutas Maps/Waze. |
| **Mapa Ciudad & Paquetes Wi-Fi** | `public/map.html` & `public/js/map.js` | Mapa Leaflet con marcado por clic, importador KML (Google My Maps) / GeoJSON y descarga offline por museo/sala. |
| **Backend Serverless + Neon Postgres** | `api/*.ts` & `api/_lib/db.ts` | Web Standard `Request`/`Response` en Node Fluid Compute (`iad1`), inicialización lazy (`getSql()`), auto-creación idempotente de tablas PostgreSQL y fallback limpio con semilla precargada (`offline-seed.js`) + `IndexedDB`. |

---

## Caso Destacado: Pieza Arqueológica Yumá Kastí (Sol y Luna)

- **Sitio precargado #1:** `museo-arqueologia-yuma-kasti` (`Pieza Arqueológica Yumá Kastí · Sol y Luna`).
- **Objetivo compilado:** `public/demo/yuma-kasti.mind` (compilado con `mind-ar@1.2.5`, 2 ángulos: medallón aislado neutral + encuadre real sobre mesa, 365 puntos clave verificados).
- **Video holográfico sin fondo:** `public/demo/yuma-kasti-loop.mp4` renderizado en bucle continuo rotando en perspectiva sobre la pieza (`renderConfig: { videoKeyMode: 'black', motionMode: 'spin-float' }`) mediante el shader transparente GLSL `holo-transparent-video` (`smoothstep(0.025, 0.125, signal)`).
- **Prueba directa:**
  - En producción web: `https://museo-ar-platform.vercel.app/ar.html?museumId=museo-arqueologia-yuma-kasti`
  - En modo simulador (sin cámara física): añade `&sim=1`.

---

## Guía Paso a Paso: Uso, Carga, Actualización y Despliegue

### 1. Acceso al Panel de Superadministrador y Estudio AR
1. Abre **`/superadmin.html`** (en Vercel, App Mac o navegador local).
2. Ingresa el PIN maestro **`7777`** y pulsa **Desbloquear Panel**.
3. Verifica en la barra superior el indicador de almacenamiento:
   - Verde (**Neon Postgres · En vivo**): guardado persistente en la nube para todos los visitantes.
   - Amarillo (**Modo Fallback / IndexedDB local**): cambios guardados en la base binaria `IndexedDB` (`MuseoARMediaDB`) y `localStorage` del dispositivo hasta conectar `DATABASE_URL`.

### 2. Escanear un Cuadro o Pieza Nueva y Generar Experiencia IA / Holograma
1. En **Estudio AR (.mind & IA)** elige entre:
   - **Cámara en Vivo:** apunta al cuadro o pieza física y pulsa el disparador (congela GPS, brújula e inclinación).
   - **Subir Archivo** o botones de muestra rápida (**Cargar Yumá Kastí** / **Muestra Promo**).
2. Ajusta el recorte automático **1:1** si hace falta e inspecciona en tiempo real el **Analizador de Visión Artificial (Sobel/Harris)** hasta obtener una puntuación recomendada ($\ge 75\%$).
3. En el **Paso 2**, selecciona qué verá el visitante al escanear:
   - **Animación IA Holográfica:** genera partículas orbitales, halo de profundidad o relieves luminosos directamente sobre la foto capturada. Marca **"Grabar clip WebM transparente"** si deseas exportar un video loop de 4 s.
   - **Video Sin Fondo (Luma/Chroma Key):** sube tu `.mp4`/`.webm` sobre fondo negro o verde croma y previsualízalo al instante sobre la retícula alfa; elige animación **Giro Orbital + Levitación**.
   - **Modelo 3D (.glb/.gltf)** o **Menú AR Interactivo**.
4. En el **Paso 3**, selecciona el **Sitio** y la **Sala/Zona** destino (ej. `Pieza Principal · Mesa de Exhibición`), escribe el título, narración multi-idioma y botones de acción.
5. Pulsa **Compilar .mind & Publicar**:
   - El sistema preserva todos los objetivos previos de esa sala, importa dinámicamente `mind-ar@1.2.5`, compila el archivo `.mind` en tu dispositivo (`0% -> 100%`) y lo guarda junto al objetivo en Neon / IndexedDB.
   - Usa el botón **Probar en Vivo en Cámara AR** que aparece al finalizar.

### 3. Cargar Puntos de Ciudad, Promos y Rutas desde Google Maps (KML/GeoJSON)
- En `/superadmin.html`:
  - Pestaña **Promos 360°**: crea comercios aliados con rubro, coordenadas GPS (botón **Tomar GPS Actual**), precio, enlace `MiPedidoDigital.online`, WhatsApp y **PagoMaster**.
  - Pestaña **Qué Hacer Bqto**: administra monumentos, parques, iglesias y clínicas.
  - Pestaña **Mapas KML Guides**: sube un archivo `.kml` exportado desde **Google My Maps** o `.geojson` para importar decenas de puntos en un solo paso.

### 4. Conectar Base de Datos Neon Postgres en Vercel (Si aún no está conectada)
```bash
vercel install neon --name museo-ar-db --billing-plan free_v3 --meta region=iad1 --meta auth=false --meta realtime=false --non-interactive --scope burerexs-projects
vercel env pull .env.local
```
`api/_lib/db.ts` creará automáticamente todas las tablas idempotentes en la primera petición (`CREATE TABLE IF NOT EXISTS`).

### 5. Actualizar Código, Recompilar Apps y Desplegar
```bash
# 1. Verificar TypeScript y APIs
npm run build

# 2. Actualizar Web de Producción (Vercel)
npx --yes vercel --scope burerexs-projects deploy . --prod --yes

# 3. Recompilar App Nativa macOS (sin servidor local)
npm run app:build:mac

# 4. Guardar y disparar compilación Mac + Windows (.exe) en GitHub Actions
git add .
git commit -m "feat: actualización plataforma MuseoAR"
git push origin main
# Para publicar un Release descargable con .dmg y .exe:
git tag v2.1.0 && git push origin main --tags
```

---

## Estándar de 5 Versiones (`versiones/`)

Consulta [versiones/README.md](./versiones/README.md) para acceder a cada presentación:
1. **`versiones/1-version-mac/`**: App nativa Apple Silicon (`MuseoAR Studio.app` con protocolo `app://museoar/` y 0 puertos abiertos).
2. **`versiones/2-version-pc-windows/`**: Instalador `.exe` NSIS & Portable vía GitHub Actions (`windows-latest`).
3. **`versiones/3-version-web-produccion/`**: Web App HTTPS pública en Vercel + PWA instalable.
4. **`versiones/4-version-web-local-simple/`**: Apertura directa estática (`abrir-en-navegador.html`) con cero procesos Node.
5. **`versiones/5-version-principal-repo/`**: Código fuente maestro sincronizado con `origin/main` y enlace en Finder `~/Projects/museo-ar-platform`.

---

## Accesos Directos desde Escritorio y Carpeta del Proyecto

- **Enlace directo en Escritorio (`~/Desktop/MuseoAR_Proyecto`)**: abre directamente la carpeta maestra del proyecto en Finder.
- **Lanzador con selector de navegador (`ABRIR_WEBAPPS_MUSEOAR.command`, también accesible en Escritorio)**: te permite elegir el navegador (**Google Chrome**, **Firefox**, **Safari**, **Brave Browser** o **Microsoft Edge**) y abrir en pestañas todas las Web Apps o cualquiera individual (Portal, Yumá Kastí AR, Gestión Superadmin/Estudio AR, Admin CMS, Cazador 360°, Qué Hacer Barquisimeto, Mapa, Web Local Offline o GitHub + Vercel).
- **Carpeta documentada [`ACCESOS_Y_ENLACES/`](./ACCESOS_Y_ENLACES/README.md)**: contiene accesos directos `.webloc` de 1 clic para cada Web App, versión Cloud Vercel, página de gestión Superadmin (`PIN 7777`), Panel Vercel, Repositorio GitHub en la web, Releases `.dmg`/`.exe` y enlaces locales al repositorio Git (`.git` y script `14_Ver_Estado_Git_Local.command`).

---

## Seguridad, Privacidad, Cumplimiento Normativo y Gastos Pre-Lanzamiento

Antes de habilitar Neon Postgres públicamente o recibir pagos reales de usuarios y comercios, consulta obligatoriamente la auditoría verificada del código actual y el checklist internacional en:
- **[AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md](./AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md)** (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md`)
- **Regla Global Obligatoria (todas tus apps):** `/Users/gustavoandueza/.gemini/GEMINI.md`
- **Reglas del Proyecto:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/GEMINI.md` y `.agents/rules/prelaunch-security-privacy.md`
- **Bitácora Cronológica Completa:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/BITACORA.md`

