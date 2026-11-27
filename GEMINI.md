# Reglas del Proyecto MuseoAR Platform

Este proyecto hereda las **Reglas Globales Obligatorias Pre-Lanzamiento** de `~/.gemini/GEMINI.md` y exige además verificar antes de cualquier despliegue comercial masivo en producción:

1. Leer obligatoriamente `AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md` antes de habilitar escritura pública en Neon Postgres, autenticación masiva o pasarelas de pago reales.
2. No habilitar `DATABASE_URL` con cuentas públicas sin remediar primero los hallazgos críticos **V1–V4** (eliminar verificación de PIN `7777` en cliente, exigir JWT con rol `admin` en rutas mutantes `/api/museums`, `/api/targets`, `/api/promos`, `/api/media`, definir `AR_TOKEN_SECRET` obligatorio y rate limiting).
3. Mantener arquitectura **Cero Servidor Local Zombie**: verificar con `lsof -i -P -n | grep LISTEN` que ningún servidor Node o Electron quede corriendo en segundo plano al entregar cambios.
4. Toda actualización en rutas, páginas o documentación debe quedar reflejada con rutas completas en `README.md`, `BITACORA.md`, `AUDITORIA_SEGURIDAD_Y_CUMPLIMIENTO.md` y `ACCESOS_Y_ENLACES/README.md`.
