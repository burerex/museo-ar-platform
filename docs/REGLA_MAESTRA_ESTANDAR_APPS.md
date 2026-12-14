# Regla Maestra Replicable para Todas las Apps (Estándar de Calidad, Velocidad, Móvil y Privacidad)

> Copia y pega esta regla en tus **User Rules de Antigravity**, **AI Studio**, **Lovable** o **Cursor** como norma obligatoria antes de dar cualquier app o cambio por listo.

---

## 1. Imágenes y Multimedia Estrictamente Optimizadas (`<= 100 KB` WebP)
- **Prohibido guardar o subir imágenes crudas/originales:** Toda fotografía, captura de pantalla, portada, avatar, QR o soporte de pago subido desde el navegador o móvil **DEBE** pasar por un compresor iterativo antes de enviarse o guardarse.
- **Formato y peso obligatorio:** Convertir automáticamente a **WebP** (con fallback JPEG solo si el navegador no soporta WebP) ajustando dimensiones máximas (`<= 1080px` / `720px` según uso) y calidad adaptativa hasta garantizar **`<= 100 KB` (`<= 98 KB`) con buena nitidez visual**.
- **Nunca guardar imágenes base64 pesadas dentro de tablas SQL:** Subirlas a Storage dedicado (`payment-receipts`, `sorteo-images` o equivalente) y almacenar únicamente la URL ligera en PostgreSQL.
- **Activos estáticos del repositorio (`public/`):** Ninguna imagen estática (banners, tarjetas, vistas previas) debe superar los `100 KB`.

## 2. Diseño 100% Responsive y Compartible en Redes (Prioridad WhatsApp)
- **Mobile-first real:** Todo formulario, modal, ticket, grilla de selección y panel debe verse y operarse sin scroll horizontal ni botones cortados desde pantallas de `320px–375px` hasta escritorio.
- **OpenGraph y WhatsApp Ready obligatorios en `index.html` y rutas públicas:**
  - `og:type`, `og:title`, `og:description`, `og:url`, `og:site_name`
  - `og:image` y `og:image:secure_url` apuntando a una imagen absoluta **JPG o PNG/WebP (`1200x630`, `< 100 KB`)** — nunca `.svg`, porque WhatsApp e iMessage no renderizan SVG en miniaturas de enlace.
  - `twitter:card="summary_large_image"` + `twitter:image`.
  - Botones de compartir directos para **WhatsApp** (`https://api.whatsapp.com/send?text=...` o `https://wa.me/?text=...`) con mensaje persuasivo y enlace limpio con previsualización.

## 3. Rendimiento Extremo, PWA y Prioridad Wi-Fi cuando esté Instalada
- **División de código (*Code Splitting*):** Configurar `manualChunks` en Vite/bundler (React, Supabase, Charts, Motion, UI) y *lazy loading* de rutas pesadas para minimizar el tiempo de arranque en navegadores móviles y WebView de WhatsApp.
- **Manifest + Service Worker PWA (`manifest.json` + `sw.js`):**
  - Estrategia *Cache-First* para bundles con hash (`/assets/*`) e imágenes estáticas optimizadas (`/uploads/*`, `/images/*`).
  - **Prioridad Wi-Fi / App instalada:** Usar `Network Information API` (`navigator.connection`: verificar `!saveData` y `type === 'wifi'` / `isStandalone`) para precargar vistas e imágenes clave en segundo plano **únicamente** bajo Wi-Fi o app instalada, evitando gastar datos móviles en redes lentas o con ahorro de datos activo.
  - Excluir siempre llamadas mutantes, APIs bancarias (`/api/*`) y consultas en vivo (`supabase.co`) del caché agresivo.

## 4. Seguridad, Protección de Datos Personales, Bases Independientes y Cuotas
- **Bases de datos independientes por proyecto:** Prohibido compartir una misma instancia gratuita entre apps distintas; vigilar consumo y alertar al alcanzar el **80%** de cuota en Vercel y Supabase.
- **Privacidad y seguridad (OWASP / GDPR / LOPDGDD / PCI-DSS / LECDI):**
  - Secretos (`GMAIL_APP_PASSWORD`, API keys, tokens) estrictamente en variables de entorno de servidor (Vercel), nunca en frontend ni columnas abiertas de BD.
  - Endpoints protegidos con validación JWT/rol en servidor, consultas parametrizadas, cabeceras de seguridad HTTP (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`), verificación de mayoría de edad (`>= 18` o autorizado bajo supervisión de representante legal), registro de consentimiento, opción de baja/olvido y **Términos y Condiciones + Política de Privacidad siempre actualizados** con la lógica real de comisiones, impuestos, apartados/revisión manual y envío de correos.
- **Replicación entre bitácoras y proyectos:** Guardar siempre esta regla dentro de la bitácora / documentación de cada proyecto para que cualquier IA (Antigravity, AI Studio, Lovable, Gemini) la aplique y pregunte antes de implementar subidas nuevas si debe replicar este mismo módulo estándar `<= 100 KB WebP`.
- **Resiliencia ante APIs externas:** Todo conector de pago o servicio externo que devuelva rechazos de credenciales/afiliación (`401`/`403`/`1001`) debe activar enfriamiento temporal (*circuit breaker*) y respaldo inmediato sin bloquear al usuario ni saturar llamadas repetidas.
