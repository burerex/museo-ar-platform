import { ensureSchema, getSql, hasDatabase, jsonResponse, saveMediaAsset } from './_lib/db.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return jsonResponse({ error: 'ID de archivo requerido.' }, 400);
    }

    if (!hasDatabase()) {
      return jsonResponse({ error: 'Almacenamiento Neon no conectado.' }, 503);
    }

    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT filename, content_type, data_base64
      FROM media_assets
      WHERE id = ${id}
      LIMIT 1
    `;

    const asset = rows[0];
    if (!asset) {
      return jsonResponse({ error: 'Archivo no encontrado.' }, 404);
    }

    const bytes = Buffer.from(String(asset.data_base64), 'base64');
    const filename = String(asset.filename || 'file.bin');
    let contentType = String(asset.content_type || 'application/octet-stream');
    if (filename.endsWith('.mind')) contentType = 'application/octet-stream';
    else if (filename.endsWith('.vtt')) contentType = 'text/vtt; charset=utf-8';

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  } catch (err) {
    console.error('[api/media GET] Error:', err);
    return jsonResponse({ error: 'Error sirviendo archivo.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }
    await ensureSchema();
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonResponse({ error: 'Adjunta un archivo en el campo "file".' }, 400);
    }
    const url = await saveMediaAsset(file);
    return jsonResponse({ success: true, url }, 201);
  } catch (err) {
    console.error('[api/media POST] Error:', err);
    return jsonResponse({ error: 'Error guardando archivo en Neon.' }, 500);
  }
}
