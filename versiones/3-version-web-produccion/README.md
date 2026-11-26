# 3. Versión Web Producción (Vercel Cloud HTTPS + QR Móvil)

Versión pública optimizada para teléfonos iOS/Android (Safari, Chrome, Firefox Mobile), PWA instalable y acceso multiusuario desde cualquier red celular 4G/5G o Wi-Fi sin requerir servidor local.

## URL Pública de Producción
- **Portal principal:** https://museo-ar-platform.vercel.app
- **Escáner AR Pieza Yumá Kastí (sobre mesa):** https://museo-ar-platform.vercel.app/ar.html?museumId=museo-arqueologia-yuma-kasti
- **Estudio AR & Superadmin (escanear cuadros + compilador `.mind`):** https://museo-ar-platform.vercel.app/superadmin.html
- **Cazador de Promos 360° (cielo):** https://museo-ar-platform.vercel.app/cazador.html
- **Qué Hacer en Barquisimeto 360°:** https://museo-ar-platform.vercel.app/que-hacer.html
- **Mapa Interactivo de Sitios:** https://museo-ar-platform.vercel.app/map.html

## Infraestructura en Vercel
- Funciones Serverless en `/api/*.ts` ejecutadas en región `iad1` (Fluid Compute).
- Compatible con **Neon Postgres** mediante `process.env.DATABASE_URL` y inicialización lazy en `api/_lib/db.ts`.
- Cuando no hay `DATABASE_URL` conectada en el proyecto, los endpoints mantienen un fallback limpio con datos precargados (incluyendo Yumá Kastí, Santa Rosa, monumentos de Barquisimeto, MiPedidoDigital y PagoMaster) y almacenamiento local del navegador (`localStorage` + `IndexedDB`).

## Cómo desplegar una actualización
```bash
npm run build
npx --yes vercel --scope burerexs-projects deploy . --prod --yes
```
