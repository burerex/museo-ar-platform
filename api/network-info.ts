import { jsonResponse } from './_lib/db.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const origin = `${url.protocol}//${url.host}`;
    return jsonResponse({
      httpPort: null,
      httpsPort: 443,
      ips: [],
      mobileUrls: [origin],
      mobileArUrls: [`${origin}/ar.html`]
    });
  } catch (err) {
    console.error('[api/network-info] Error:', err);
    return jsonResponse({ error: 'No se pudo obtener la información de red.' }, 500);
  }
}
