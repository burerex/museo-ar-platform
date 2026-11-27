# Auditoría de Seguridad, Privacidad, Normativa Internacional y Cumplimiento Pre-Lanzamiento · MuseoAR Platform

**Fecha de auditoría:** 2026-11-26  
**Alcance revisado en código fuente real:** `api/*.ts`, `api/_lib/*.ts`, `public/*.html`, `public/js/*.js`, `electron/*.cjs`, `server/*.js`, `vercel.json`.  
**Estado general:** La plataforma funciona con arquitectura estable en modo demo / fallback local (`IndexedDB` + `offline-seed.js`) y usa consultas SQL parametrizadas con hashing `scrypt`, **pero NO debe abrirse comercialmente con Neon Postgres público en vivo ni procesar pagos reales hasta aplicar los refuerzos críticos y legales listados aquí**.

---

## 1. Mapa Completo de Rutas, Documentación y Páginas del Sistema

### A) Reglas Obligatorias (Global y Proyecto)
| Propósito | Ruta Completa en Disco |
| :--- | :--- |
| **Regla Global Obligatoria (todas tus apps futuras)** | `/Users/gustavoandueza/.gemini/GEMINI.md` |
| **Regla Raíz del Proyecto MuseoAR** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/GEMINI.md` |
| **Regla Modular Workspace** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/.agents/rules/prelaunch-security-privacy.md` |

### B) Documentación Maestra y Bitácoras
| Documento | Ruta Completa en Disco | Acceso en GitHub Web |
| :--- | :--- | :--- |
| **Auditoría Seguridad & Cumplimiento (este doc)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md` | https://github.com/burerex/museo-ar-platform/blob/main/AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md |
| **Bitácora Técnica y Cronológica** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/BITACORA.md` | https://github.com/burerex/museo-ar-platform/blob/main/BITACORA.md |
| **Manual Operativo Principal (`README`)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/README.md` | https://github.com/burerex/museo-ar-platform/blob/main/README.md |
| **Guía de Accesos Directos** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/ACCESOS_Y_ENLACES/README.md` | https://github.com/burerex/museo-ar-platform/blob/main/ACCESOS_Y_ENLACES/README.md |
| **Guía 5 Versiones Estándar** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/versiones/README.md` | https://github.com/burerex/museo-ar-platform/blob/main/versiones/README.md |
| **Manual Superadmin AR (Artefacto de sesión)** | `/Users/gustavoandueza/.gemini/antigravity/brain/706907f7-99b4-48df-acd5-701017df2ee7/manual_superadmin_ar.md` | — |

### C) Páginas Web en Producción (Vercel HTTPS), Escritorio y Archivos Locales
| Módulo / Vista | Ruta Local Completa | URL Pública Vercel |
| :--- | :--- | :--- |
| **Portal Principal & Afiliación** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/index.html` | https://museo-ar-platform.vercel.app/ |
| **Estudio AR & Superadmin (Gestión · PIN `7777`)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/superadmin.html` | https://museo-ar-platform.vercel.app/superadmin.html |
| **Admin CMS Clásico (Salas/Iglesias)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/admin.html` | https://museo-ar-platform.vercel.app/admin.html |
| **Escáner WebAR · Pieza Yumá Kastí** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/ar.html` | https://museo-ar-platform.vercel.app/ar.html?museumId=museo-arqueologia-yuma-kasti |
| **Cazador de Promos 360°** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/cazador.html` | https://museo-ar-platform.vercel.app/cazador.html |
| **Qué Hacer en Barquisimeto 360°** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/que-hacer.html` | https://museo-ar-platform.vercel.app/que-hacer.html |
| **Mapa Ciudad & Paquetes Wi-Fi** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/map.html` | https://museo-ar-platform.vercel.app/map.html |
| **Marcadores Imprimibles AR** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/markers.html` | https://museo-ar-platform.vercel.app/markers.html |
| **Lanzador Web Local Offline (1 clic)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/versiones/4-version-web-local-simple/abrir-en-navegador.html` | — (abre localmente con `file://`) |
| **App Nativa Mac (Cero Servidor `app://`)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/dist/mac-arm64/MuseoAR Studio.app` | — (enlace en `versiones/1-version-mac/`) |
| **Enlace Escritorio al Proyecto** | `/Users/gustavoandueza/Desktop/MuseoAR_Proyecto` | — |
| **Lanzador Multi-Navegador Escritorio** | `/Users/gustavoandueza/Desktop/ABRIR_WEBAPPS_MUSEOAR.command` | — |
| **Enlace Finder Projects** | `/Users/gustavoandueza/Projects/museo-ar-platform` | — |
| **Dashboard Vercel Proyecto** | — | https://vercel.com/burerexs-projects/museo-ar-platform |
| **Releases Mac/Windows (GitHub)** | `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/.github/workflows/build-releases.yml` | https://github.com/burerex/museo-ar-platform/releases |

---

## 2. Puntos Vulnerables Detectados en la Tecnología y Diseño Actual (Evidencia en Código)

### Hallazgos Críticos (Bloqueantes antes de producción comercial con BD en vivo)

1. **[CRÍTICO] Control de acceso administrativo solo en cliente (`SUPERADMIN_PIN = '7777'`)**
   - **Dónde ocurre:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/superadmin.js` (líneas 114–141) compara el PIN contra el texto literal `'7777'` en JavaScript descargado al navegador y desbloquea la vista usando `sessionStorage.setItem('superadmin_unlocked', 'true')`.
   - **Riesgo real:** Cualquier atacante puede ver el PIN en "Ver código fuente" / DevTools, saltarse el modal en consola o llamar directamente a las APIs sin pasar por la pantalla.
   - **Refuerzo obligatorio:** Autenticar administradores contra tabla `users` con `role = 'admin'` en Neon Postgres o credencial hash en servidor (`POST /api/admin/login`), emitir cookie `HttpOnly; Secure; SameSite=Lax` o JWT con rol firmado, y eliminar todo PIN fijo del frontend.

2. **[CRÍTICO] Endpoints de escritura/borrado sin verificación de sesión ni rol en servidor (`OWASP A01 - Broken Access Control`)**
   - **Dónde ocurre:**
     - `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/museums.ts` (`POST` para crear sitios, subir `.mind`, crear zonas o importar GeoJSON/KML, y `PATCH`/`PUT` incluido el Modo Ceremonia/Silencio de iglesias) no verifica ningún token `Authorization`.
     - `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/targets.ts` (`POST`, `PATCH`, `PUT`, `DELETE`) no exige autenticación ni rol administrador.
     - `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/promos.ts` (`POST /api/promos` y `DELETE /api/promos?id=...`) permiten crear o borrar promociones comerciales desde cualquier cliente externo.
     - `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/media.ts` (`POST /api/media`) permite subir binarios sin sesión.
   - **Riesgo real:** Al conectar `DATABASE_URL`, un bot o atacante externo podría llenar la BD con enlaces maliciosos, borrar promociones pagas o activar falsamente el silencio litúrgico en iglesias.
   - **Refuerzo obligatorio:** Crear un helper compartido `requireAdmin(request)` en `api/_lib/auth.ts` que verifique firma, expiración y `role === 'admin'` en TODAS las rutas `POST`/`PUT`/`PATCH`/`DELETE` administrativas y devolver `401`/`403` si falla.

3. **[ALTO] Secreto HMAC de tokens con fallback hardcodeado y sin expiración (`exp`)**
   - **Dónde ocurre:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/_lib/auth.ts` (líneas 3–45) usa `process.env.AR_TOKEN_SECRET || 'museo-ar-neon-fluid-secret-key'` y firma solo `{ userId, email }` sin fecha de expiración (`exp`) ni `iat`/`role`.
   - **Riesgo real:** Como el repositorio GitHub actual (`https://github.com/burerex/museo-ar-platform`) es público, si olvidaras definir `AR_TOKEN_SECRET` en Vercel un atacante conocería la clave secreta y podría forjar tokens de cualquier usuario sin caducidad.
   - **Refuerzo obligatorio:** Si `process.env.VERCEL_ENV === 'production'` y falta `AR_TOKEN_SECRET`, lanzar error (`throw new Error(...)`); agregar `role`, `iat` y `exp` (ej. 7 días visitante / 8 h admin) y validar `exp > now` dentro de `verifyToken()`.

4. **[ALTO] Contraseñas débiles (`minlength="4"`), ausencia de Rate Limiting y protección anti-bot**
   - **Dónde ocurre:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/auth.ts` (línea 80) y `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/index.html` (línea 296). No hay límite de intentos por IP/cuenta ni verificación BotID/CAPTCHA.
   - **Riesgo real:** Ataques de fuerza bruta, *credential stuffing*, creación masiva de cuentas spam y abuso de almacenamiento en `media_assets` de Neon (base64 en BD).
   - **Refuerzo obligatorio:** Exigir mínimo 8–10 caracteres con complejidad básica, implementar *rate limiting* (p. ej. Upstash Redis o Vercel WAF Rate Limit Rules), restringir tamaño/MIME real (`magic bytes`) en `api/media.ts` y migrar binarios grandes (`.mp4`, `.glb`, `.mind`) de `BYTEA/base64` en Postgres hacia Vercel Blob o S3 con firma de subida.

### Hallazgos Medios (Recomendado reforzar)

5. **[MEDIO-ALTO] Riesgo de XSS almacenado (`Stored XSS`) vía `innerHTML` sin escape HTML**
   - **Dónde ocurre:** Interpolaciones directas de campos de negocio/usuario en `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/admin.js`, `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/map.js` y `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/superadmin.js`, sumado a guardar `ar_token` en `localStorage` (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/home.js`, línea 314).
   - **Refuerzo obligatorio:** Agregar helper global `escapeHtml(str)` en todas las vistas, preferir `textContent` para textos, validar esquemas URL (`/^https?:\/\//i`) en botones `ctaUrl`/`miPedidoUrl` y migrar sesiones sensibles a cookies `HttpOnly`.

6. **[MEDIO] Ausencia de cabeceras HTTP de seguridad en `vercel.json` y CORS abierto en `server/index.js`**
   - **Dónde ocurre:** `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/vercel.json` solo declara cabeceras para `.mind`, `.vtt` y `sw.js`; `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/server/index.js` (línea 20) usa `app.use(cors())` sin whitelist.
   - **Refuerzo obligatorio:** Añadir a `vercel.json` cabeceras globales para `"source": "/(.*)"`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (o `frame-ancestors 'none'`), `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, `Permissions-Policy: camera=(self), geolocation=(self), microphone=()` y una `Content-Security-Policy` adaptada a A-Frame/MindAR/Leaflet. Restringir `cors()` a orígenes explícitos.

7. **[MEDIO] Repositorio GitHub Público vs Propiedad Intelectual y `sandbox: false` en Electron**
   - **Dónde ocurre:** `https://github.com/burerex/museo-ar-platform` está en visibilidad pública (`private: false`); `/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/electron/main.cjs` usa `sandbox: false` (aunque mantiene correctamente `contextIsolation: true`, `nodeIntegration: false`, `webSecurity: true` y verificación contra path traversal).
   - **Refuerzo:** Si comercializarás la lógica propietaria del Estudio AR o filtros 360°, considera pasar el repo a **Private** en GitHub Settings; en Electron evalúa activar `sandbox: true` en `webPreferences`.

### Puntos Positivos ya Presentes en la Arquitectura Actual
- Hashing de contraseñas visitante con `crypto.scryptSync` + salt aleatorio de 16 bytes + `crypto.timingSafeEqual` (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/_lib/auth.ts`).
- Consultas SQL 100% parametrizadas con `@neondatabase/serverless` (protección nativa contra SQL Injection).
- Protocolo privilegiado Electron `app://museoar/` sin puertos TCP abiertos ni servidores locales zombis (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/electron/main.cjs`).

---

## 3. Normas Internacionales, Tratamiento de Datos y Estado Actual Exacto

### Resumen de Brechas Legales / Privacidad en el Diseño Actual

| Requisito | Estado Actual Verificado en Código | Qué Falta Implementar Antes de Lanzar |
| :--- | :--- | :--- |
| **¿Consentimiento queda marcado en BD?** | **NO.** Tabla `users` (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/api/_lib/db.ts`, L90–103) solo guarda preferencias (`preferred_lang`, `accessibility_subtitles`), **sin** flags de Términos, Privacidad ni Marketing. | Añadir columnas booleanas `terms_accepted`, `privacy_accepted`, `marketing_opt_in`, `age_verified` y checkboxes explícitos (NO pre-marcados) en `#registerForm`. |
| **¿Queda registrada fecha y hora del consentimiento?** | **NO.** Solo existe `created_at` de la fila del usuario, no marca temporal específica del consentimiento ni versión aceptada del texto legal. | Guardar `terms_version`, `terms_accepted_at TIMESTAMPTZ`, `privacy_accepted_at TIMESTAMPTZ`, `marketing_opt_in_at TIMESTAMPTZ`, `consent_ip_hash` (SHA-256 con salt, nunca IP plana innecesaria). |
| **¿Manera de remover / darse de baja en suscripción?** | **NO existe.** No hay campo `marketing_opt_in`, enlace `unsubscribe`, ni cabecera `List-Unsubscribe`. | Crear estado `marketing_opt_in` / `marketing_opt_out_at`, enlace firmado `GET /api/privacy/unsubscribe?token=...` (RFC 8058 1-clic en emails) y toggle dentro del perfil. |
| **¿Eliminación de datos ("Derecho al Olvido")?** | **NO existe para usuarios.** Solo hay botón `Cerrar Sesión` en `#authLoggedIn` (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/index.html`, L326) sin `DELETE` en `/api/auth`. | Implementar `DELETE /api/auth/me` (borra usuario + cascada `visits`, revoca sesión) + botón **"Eliminar mi cuenta y datos locales"** que además limpie `localStorage`, `IndexedDB` (`MuseoARMediaDB`) y cachés PWA; publicar guía web de borrado (obligatorio en Apple App Store 5.1.1(v) y Google Play). |
| **Correos y suscripción con o sin registro del visitante** | **Parcial:** Explorar AR (`ar.html`, `cazador.html`, `que-hacer.html`) ya funciona **sin registro** (positivo); crear pase sí obliga correo + contraseña, y no hay suscripción independiente sin contraseña. | Mantener los 3 carriles claros: **(1) Visitante anónimo** (0 PII); **(2) Alerta/Newsletter solo con email** (doble opt-in confirmatorio, sin contraseña); **(3) Cuenta completa** con panel de privacidad. |
| **Mayoría de edad** | **NO validada.** El formulario `#registerForm` no pregunta edad ni fecha de nacimiento. | Exigir verificación **`>= 18 años`** para cuentas comerciales, compras, delivery y pagos; aplicar regla de consentimiento parental para menores (`< 13` COPPA / `< 14–16` GDPR / LOPNNA). |
| **Términos y Condiciones + Política de Privacidad** | **NO existen páginas legales publicadas.** Solo hay un aviso informativo sobre el certificado/GPS dentro de modales. | Crear `/public/terminos.html` y `/public/privacidad.html` con alcance claro, rol de plataforma intermediaria, cláusula de **seguridad física en AR** (no mirar cámara cruzando calles), propiedad intelectual y soporte. |
| **Tratamiento de Cámara, GPS y Brújula** | Cámara y giroscopio procesan localmente en dispositivo; GPS (`?lat=&lng=`) se envía en consultas GET a `/api/promos` y `/api/places`. | Declarar en Política de Privacidad y en pantalla de permiso que la cámara WebAR no graba ni envía video a servidores, y que la ubicación es efímera para ordenar cercanía (o georreferenciar piezas en Admin). |

### Marco Normativo Internacional y Local Aplicable
1. **GDPR (Unión Europea 2016/679) / LOPDGDD (España) / LGPD (Brasil) / CCPA-CPRA (California):** exige base legal explícita, prueba fechada del consentimiento (`audit trail`), minimización, portabilidad y supresión.
2. **CAN-SPAM Act (EE. UU.) & Directiva ePrivacy (UE):** obliga a incluir dirección postal física o contacto del responsable, asunto honesto y baja efectiva inmediata.
3. **COPPA (EE. UU.) & LOPNNA (Venezuela):** protección de datos de niños y adolescentes; restricción de perfilamiento publicitario a menores.
4. **Venezuela — Ley Especial contra los Delitos Informáticos (LECDI) y Ley sobre Mensajes de Datos y Firmas Electrónicas:** respalda la validez probatoria de registros electrónicos fechados de aceptación y sanciona accesos indebidos / violación de privacidad de datos.
5. **PCI-DSS:** si integras cobro directo con tarjeta dentro de PagoMaster/web, nunca recibas `PAN`/`CVV` en tu backend Node/Vercel; utiliza formularios tokenizados/iframe hospedado o redirección certificada (`SAQ A`).
6. **Tiendas Móviles (Apple App Store & Google Play):** si empaquetas con Capacitor/Cordova para tiendas:
   - Declaración exacta en *App Privacy / Data Safety*.
   - Botón obligatorio de eliminación de cuenta dentro de la app + enlace web público.
   - Cumplimiento de **Apple Guideline 3.1.5**: entregas de comida, compras físicas y servicios presenciales **deben** usar pasarelas externas (0% comisión de Apple/Google); nunca usar In-App Purchase para comida o reservas físicas.

---

## 4. Transparencia Obligatoria de Gastos, Comisiones e Impuestos

En el estado actual del código (`/Users/gustavoandueza/.gemini/antigravity/scratch/museo-ar-platform/public/js/cazador.js`, líneas 694–696), el resumen previo a **PagoMaster** muestra únicamente el monto total en USD y la referencia generada (`PM-XXXXXX`) antes de abrir WhatsApp.

Para cumplir normas de protección al consumidor (SUNDDE / prácticas internacionales de comercio electrónico) y evitar disputas entre usuario, comercio y plataforma, **toda pantalla de pago o resumen de orden debe detallar antes de confirmar**:

1. **Subtotal del Comercio:** precio unitario × cantidad de productos/entradas (ej. `$8.50 USD`).
2. **Costo de Envío / Delivery (si aplica):** tarifa exacta o "Retiro en local ($0.00)" / "Por confirmar zona antes de despachar".
3. **Gastos de Plataforma / Servicio (`MiPedidoDigital.online` / `MuseoAR`):** indicar si la comisión comercial es asumida por el local afiliado ("Incluido en el precio, $0.00 recargo al cliente") o el monto/porcentaje exacto si existe cargo por servicio digital.
4. **Comisiones de Pasarela de Pago (`PagoMaster` y aliados bancarios/internacionales):**
   - Detallar si el método seleccionado (Pago Móvil Bs., transferencia nacional, Zelle, tarjeta de débito/crédito nacional o procesador internacional) tiene recargo bancario/procesamiento explícito o está exento de comisión adicional para el comprador.
   - Si convierte a Bolívares, mostrar la **tasa oficial BCV vigente con fecha y hora de referencia** y el equivalente exacto en Bs.
5. **Impuestos Aplicables:**
   - **IVA (16% en Venezuela)** desglosado cuando el comercio sea contribuyente formal y emita factura fiscal.
   - **IGTF (3% en Venezuela)** únicamente si el instrumento de pago califica legalmente como pago en divisa fuera del sistema bancario exento y el comercio es sujeto pasivo especial — siempre mostrado en línea separada antes de pagar, jamás como sorpresa posterior.
6. **Costos de Distribución de la Plataforma (Para tu contabilidad interna como operador):**
   - **Google Play Console:** `$25 USD` pago único vitalicio (cubre múltiples apps en la misma cuenta).
   - **Apple Developer Program:** `$99 USD/año` (cubre múltiples apps en la misma cuenta).
   - **Comisión tiendas Apple/Google por ventas físicas/delivery (`MiPedidoDigital` / `PagoMaster`):** **0%** (Regla 3.1.5 App Store / política equivalente Google Play). Solo aplicaría 15%–30% IAP si vendieras bienes digitales consumibles dentro de una app nativa publicada en tienda.
   - **Infraestructura Web / BD:** Vercel + Neon Postgres (`free_v3` inicial en región `iad1`, escalable según consumo).

---

## 5. Esquema SQL Recomendado para Llevar a Producción Segura (Referencia Replicable)

Al activar Neon Postgres en este proyecto o cualquier app futura de tu ecosistema, ampliar la tabla `users` y el control de consentimientos con:
```sql
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'visitor',
  ADD COLUMN IF NOT EXISTS birth_year INTEGER,
  ADD COLUMN IF NOT EXISTS age_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS age_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS terms_version TEXT,
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS marketing_opt_in_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS marketing_opt_out_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_ip_hash TEXT,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS newsletter_leads (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source_app TEXT NOT NULL,
  double_opt_in_verified BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
  consent_version TEXT NOT NULL,
  consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ,
  consent_ip_hash TEXT
);
```
