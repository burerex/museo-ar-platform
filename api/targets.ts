import crypto from 'node:crypto';
import {
  ensureSchema,
  getSql,
  hasDatabase,
  jsonResponse,
  mapMuseumRow,
  mapTargetRow,
  saveMediaAsset
} from './_lib/db.js';
import { getSeedTargets, type MenuItem, type RenderConfig, type SiteZone, type TargetRecord } from './_lib/seed.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const museumId = url.searchParams.get('museumId');
    const zoneId = url.searchParams.get('zoneId');

    if (!hasDatabase()) {
      let list = getSeedTargets();
      if (museumId) list = list.filter((t) => t.museumId === museumId);
      if (zoneId) list = list.filter((t) => t.zoneId === zoneId);
      list.sort((a, b) => a.index - b.index);
      return jsonResponse(list);
    }

    await ensureSchema();
    const sql = getSql();

    let rows: Record<string, unknown>[];
    if (museumId && zoneId) {
      rows = await sql`
        SELECT * FROM targets
        WHERE museum_id = ${museumId} AND zone_id = ${zoneId}
        ORDER BY target_index ASC
      `;
    } else if (museumId) {
      rows = await sql`
        SELECT * FROM targets
        WHERE museum_id = ${museumId}
        ORDER BY target_index ASC
      `;
    } else {
      rows = await sql`SELECT * FROM targets ORDER BY created_at ASC`;
    }

    return jsonResponse(rows.map(mapTargetRow));
  } catch (err) {
    console.error('[api/targets GET] Error:', err);
    return jsonResponse({ error: 'Error consultando objetivos.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      const body = (await request.json().catch(() => ({}))) as Partial<TargetRecord>;
      const fakeId = `target-${crypto.randomBytes(4).toString('hex')}`;
      return jsonResponse({
        success: true,
        fallback: true,
        target: {
          id: fakeId,
          museumId: body.museumId || 'museum-santa-rosa',
          zoneId: body.zoneId || 'principal',
          index: 0,
          name: body.name || 'Objetivo AR Local',
          description: body.description || '',
          imagePath: body.imagePath || '/demo/target-obra-1.svg',
          contentType: body.contentType || '3d',
          mediaUrl: body.mediaUrl || 'builtin:sculpture',
          scale: body.scale || '0.75 0.75 0.75',
          rotation: body.rotation || '0 0 0',
          position: body.position || '0 0 0.08',
          pointsReward: body.pointsReward || 50,
          menuItems: body.menuItems || [],
          languages: body.languages || {
            es: { title: body.name || 'Objetivo AR', transcript: body.description || '' },
            en: { title: body.name || 'AR Target', transcript: '' },
            pt: { title: body.name || 'Alvo AR', transcript: '' }
          },
          renderConfig: body.renderConfig || {},
          geo: body.geo || { lat: 10.0647, lng: -69.3228 },
          createdAt: new Date().toISOString()
        }
      }, 200);
    }

    await ensureSchema();
    const sql = getSql();
    const contentTypeHeader = request.headers.get('content-type') || '';

    let museumId = '';
    let zoneId = '';
    let name = '';
    let description = '';
    let contentType: TargetRecord['contentType'] = '3d';
    let imagePath = '/demo/target-obra-1.svg';
    let mediaUrl: string | null = 'builtin:sculpture';
    let scale = '0.75 0.75 0.75';
    let rotation = '0 0 0';
    let position = '0 0 0.08';
    let pointsReward = 50;
    let menuItems: MenuItem[] = [];
    let inputGeo: Record<string, unknown> | null = null;
    let renderConfig: RenderConfig = {};
    const languages: TargetRecord['languages'] = {
      es: { title: '', transcript: '', audioUrl: null, vttUrl: null },
      en: { title: '', transcript: '', audioUrl: null, vttUrl: null },
      pt: { title: '', transcript: '', audioUrl: null, vttUrl: null }
    };

    if (contentTypeHeader.includes('multipart/form-data')) {
      const formData = await request.formData();
      const getStr = (k: string, fallback = '') => {
        const val = formData.get(k);
        return typeof val === 'string' ? val.trim() : fallback;
      };

      museumId = getStr('museumId');
      zoneId = getStr('zoneId');
      name = getStr('name', 'Objetivo sin nombre');
      description = getStr('description');
      const rawType = getStr('contentType', '3d');
      contentType = ['3d', 'image', 'video', 'menu'].includes(rawType)
        ? (rawType as TargetRecord['contentType'])
        : '3d';
      scale = getStr('scale', contentType === '3d' ? '0.6 0.6 0.6' : '1 1 1');
      rotation = getStr('rotation', '0 0 0');
      position = getStr('position', '0 0 0.08');
      pointsReward = Math.max(10, Number(getStr('pointsReward', '50')) || 50);

      const geoRaw = getStr('geo');
      if (geoRaw) {
        try {
          const parsed = JSON.parse(geoRaw);
          if (parsed && typeof parsed === 'object') inputGeo = parsed as Record<string, unknown>;
        } catch {}
      }
      const rcRaw = getStr('renderConfig');
      if (rcRaw) {
        try {
          const parsed = JSON.parse(rcRaw);
          if (parsed && typeof parsed === 'object') renderConfig = parsed as RenderConfig;
        } catch {}
      }

      const imageFile = formData.get('imageFile');
      if (!(imageFile instanceof File) || imageFile.size === 0) {
        return jsonResponse({ error: 'Debes subir una imagen objetivo (JPG/PNG/SVG).' }, 400);
      }
      imagePath = await saveMediaAsset(imageFile, 'image/png');

      const mediaFile = formData.get('mediaFile');
      if (mediaFile instanceof File && mediaFile.size > 0) {
        mediaUrl = await saveMediaAsset(mediaFile);
      } else {
        mediaUrl = contentType === '3d' ? 'builtin:sculpture' : null;
      }

      const menuRaw = getStr('menuItems');
      if (menuRaw) {
        try {
          const parsed = JSON.parse(menuRaw);
          if (Array.isArray(parsed)) {
            menuItems = parsed
              .filter((item) => item && item.label)
              .map((item) => ({ label: String(item.label).trim(), detail: String(item.detail || '').trim() }));
          }
        } catch {
          menuItems = [];
        }
      }

      for (const code of ['es', 'en', 'pt'] as const) {
        const audioFile = formData.get(`audio_${code}`);
        const vttFile = formData.get(`vtt_${code}`);
        languages[code] = {
          title: getStr(`title_${code}`, name),
          transcript: getStr(`transcript_${code}`),
          audioUrl: audioFile instanceof File && audioFile.size > 0 ? await saveMediaAsset(audioFile, 'audio/mpeg') : null,
          vttUrl: vttFile instanceof File && vttFile.size > 0 ? await saveMediaAsset(vttFile, 'text/vtt') : null
        };
      }
    } else {
      const body = (await request.json().catch(() => ({}))) as Partial<TargetRecord>;
      museumId = body.museumId || '';
      zoneId = body.zoneId || '';
      name = (body.name || 'Objetivo sin nombre').trim();
      description = (body.description || '').trim();
      contentType = body.contentType || '3d';
      imagePath = body.imagePath || '/demo/target-obra-1.svg';
      mediaUrl = body.mediaUrl ?? (contentType === '3d' ? 'builtin:sculpture' : null);
      scale = body.scale || '0.75 0.75 0.75';
      rotation = body.rotation || '0 0 0';
      position = body.position || '0 0 0.08';
      pointsReward = body.pointsReward || 50;
      menuItems = Array.isArray(body.menuItems) ? body.menuItems : [];
      if (body.languages) {
        languages.es = body.languages.es || languages.es;
        languages.en = body.languages.en || languages.en;
        languages.pt = body.languages.pt || languages.pt;
      }
      if (body.geo && typeof body.geo === 'object') {
        inputGeo = body.geo as Record<string, unknown>;
      }
      if (body.renderConfig && typeof body.renderConfig === 'object') {
        renderConfig = body.renderConfig;
      }
    }

    const mRows = museumId
      ? await sql`SELECT * FROM museums WHERE id = ${museumId} LIMIT 1`
      : await sql`SELECT * FROM museums ORDER BY created_at ASC LIMIT 1`;
    if (!mRows[0]) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);

    const museum = mapMuseumRow(mRows[0]);
    const finalMuseumId = museum.id;
    const finalZoneId = zoneId || museum.zones?.[0]?.id || 'principal';

    const countRows = await sql`
      SELECT COUNT(*)::int AS count
      FROM targets
      WHERE museum_id = ${finalMuseumId} AND zone_id = ${finalZoneId}
    `;
    const nextIndex = Number(countRows[0]?.count ?? 0);
    const id = `target-${crypto.randomBytes(4).toString('hex')}`;
    const geo = { lat: museum.lat, lng: museum.lng, altitude: null, ...(inputGeo || {}) };

    const inserted = await sql`
      INSERT INTO targets (
        id, museum_id, zone_id, target_index, name, description, image_path,
        content_type, media_url, scale, rotation, position, menu_items,
        languages, geo, render_config, points_reward
      ) VALUES (
        ${id}, ${finalMuseumId}, ${finalZoneId}, ${nextIndex}, ${name}, ${description}, ${imagePath},
        ${contentType}, ${mediaUrl}, ${scale}, ${rotation}, ${position},
        ${JSON.stringify(menuItems)}::jsonb, ${JSON.stringify(languages)}::jsonb,
        ${JSON.stringify(geo)}::jsonb, ${JSON.stringify(renderConfig)}::jsonb, ${pointsReward}
      )
      RETURNING *
    `;

    // Marcar la zona como pendiente de compilación .mind
    const zones: SiteZone[] = [...(museum.zones || [])];
    const z = zones.find((item) => item.id === finalZoneId);
    if (z) z.mindOutdated = true;
    await sql`
      UPDATE museums
      SET mind_outdated = TRUE,
          zones = ${JSON.stringify(zones)}::jsonb
      WHERE id = ${finalMuseumId}
    `;

    return jsonResponse({ success: true, target: mapTargetRow(inserted[0]) }, 201);
  } catch (err) {
    console.error('[api/targets POST] Error:', err);
    return jsonResponse({ error: 'Error guardando objetivo en Neon Postgres.' }, 500);
  }
}

async function updateTarget(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }
    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const body = (await request.json().catch(() => ({}))) as Partial<TargetRecord>;
    const id = url.searchParams.get('id') || body.id;
    if (!id) return jsonResponse({ error: 'ID del objetivo requerido.' }, 400);

    const existingRows = await sql`SELECT * FROM targets WHERE id = ${id} LIMIT 1`;
    if (!existingRows[0]) return jsonResponse({ error: 'Objetivo no encontrado.' }, 404);
    const current = mapTargetRow(existingRows[0]);

    const updated = await sql`
      UPDATE targets
      SET name = ${body.name?.trim() || current.name},
          description = ${typeof body.description === 'string' ? body.description.trim() : current.description},
          scale = ${body.scale || current.scale},
          rotation = ${body.rotation || current.rotation},
          points_reward = ${body.pointsReward ?? current.pointsReward}
      WHERE id = ${id}
      RETURNING *
    `;

    return jsonResponse({ success: true, target: mapTargetRow(updated[0]) });
  } catch (err) {
    console.error('[api/targets PATCH/PUT] Error:', err);
    return jsonResponse({ error: 'Error actualizando objetivo.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  return updateTarget(request);
}

export async function PUT(request: Request): Promise<Response> {
  return updateTarget(request);
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) return jsonResponse({ error: 'ID del objetivo requerido.' }, 400);

    const existingRows = await sql`SELECT * FROM targets WHERE id = ${id} LIMIT 1`;
    if (!existingRows[0]) return jsonResponse({ error: 'Objetivo no encontrado.' }, 404);

    const removed = mapTargetRow(existingRows[0]);
    await sql`DELETE FROM targets WHERE id = ${id}`;

    // Re-indexar consecutivamente los objetivos restantes en la misma zona
    const remaining = await sql`
      SELECT id FROM targets
      WHERE museum_id = ${removed.museumId} AND zone_id = ${removed.zoneId}
      ORDER BY target_index ASC
    `;
    for (let i = 0; i < remaining.length; i++) {
      await sql`UPDATE targets SET target_index = ${i} WHERE id = ${String(remaining[i].id)}`;
    }

    await sql`UPDATE museums SET mind_outdated = TRUE WHERE id = ${removed.museumId}`;
    return jsonResponse({ success: true, removedId: removed.id });
  } catch (err) {
    console.error('[api/targets DELETE] Error:', err);
    return jsonResponse({ error: 'Error eliminando objetivo.' }, 500);
  }
}
