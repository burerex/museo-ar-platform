# Regla Obligatoria Pre-Lanzamiento: Seguridad, Privacidad, Consentimiento y Comisiones

Antes de lanzar a producción abierta cualquier actualización o nueva funcionalidad en `museo-ar-platform` (y en cualquier app derivada):

1. **Seguridad de Backend (`api/*.ts`):**
   - Nunca validar roles administrativos ni PINs solo en frontend (`public/js/*.js`).
   - Todas las rutas `POST`, `PUT`, `PATCH`, `DELETE` que alteren contenido de museos, promociones, archivos multimedia o configuración de iglesias deben validar token JWT firmado + rol `admin` en el servidor.
   - `AR_TOKEN_SECRET` debe configurarse en Vercel sin depender de secretos fallback públicos, y los tokens deben tener expiración (`exp`).
   - Escapar todo dato dinámico antes de insertarlo en `innerHTML` (o usar `textContent`) y validar esquema `https://` en URLs.
   - Aplicar cabeceras HTTP de seguridad globales en `vercel.json` (`CSP`, `HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Permissions-Policy`).

2. **Privacidad, Consentimiento, Mayoría de Edad y Borrado:**
   - Persistir en PostgreSQL evidencia auditable de aceptación (`terms_accepted`, `terms_version`, `terms_accepted_at`, `privacy_accepted_at`, `marketing_opt_in`, `marketing_opt_in_at`, `marketing_opt_out_at`, `age_verified`, `consent_ip_hash`).
   - Permitir exploración anónima sin registro y ofrecer baja inmediata de correos (`List-Unsubscribe` + endpoint `/api/privacy/unsubscribe`) y eliminación total de datos de cuenta (`DELETE /api/auth/me` + limpieza de `localStorage`/`IndexedDB`).
   - Validar mayoría de edad (`>= 18` para comercios/pagos y cumplimiento COPPA/GDPR/LOPNNA para registro).

3. **Términos y Transparencia de Gastos y Comisiones:**
   - Mantener accesibles `/terminos.html` y `/privacidad.html` y mostrar en checkout el desglose íntegro de subtotal, envío, comisiones de plataforma/pasarela e impuestos aplicables antes de confirmar pagos.

Referencia detallada y estado de auditoría actual en:
`AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md`
