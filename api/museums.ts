import crypto from 'node:crypto';
import { safeSlug } from './_lib/auth.js';
import {
  ensureSchema,
  evaluateCeremonyStatus,
  getSql,
  hasDatabase,
  jsonResponse,
  mapMuseumRow,
  mapTargetRow,
  saveMediaAsset
} from './_lib/db.js';
import {
  getSeedMuseums,
  getSeedTargets,
  type CeremonyMode,
  type MuseumRecord,
  type SiteZone
} from './_lib/seed.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const id = url.searchParams.get('id');

    // Fallback seguro si DATABASE_URL todavía no existe
    if (!hasDatabase()) {
      const seedMuseums = getSeedMuseums();
      const seedTargets = getSeedTargets();

      if (action === 'offline-manifest' && id) {
        const m = seedMuseums.find((item) => item.id === id);
        if (!m) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);
        const siteTargets = seedTargets.filter((t) => t.museumId === m.id);
        return jsonResponse(buildOfflineManifest(m, siteTargets));
      }

      return jsonResponse(
        seedMuseums.map((m) => ({
          ...m,
          targetsCount: seedTargets.filter((t) => t.museumId === m.id).length,
          ceremonyStatus: evaluateCeremonyStatus(m)
        }))
      );
    }

    await ensureSchema();
    const sql = getSql();

    if (action === 'offline-manifest' && id) {
      const mRows = await sql`SELECT * FROM museums WHERE id = ${id} LIMIT 1`;
      if (!mRows[0]) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);
      const tRows = await sql`SELECT * FROM targets WHERE museum_id = ${id} ORDER BY target_index ASC`;
      const museum = mapMuseumRow(mRows[0], tRows.length);
      const targets = tRows.map(mapTargetRow);
      return jsonResponse(buildOfflineManifest(museum, targets));
    }

    const [mRows, countsRows] = await Promise.all([
      sql`SELECT * FROM museums ORDER BY created_at ASC`,
      sql`SELECT museum_id, COUNT(*)::int AS count FROM targets GROUP BY museum_id`
    ]);

    const countMap = new Map<string, number>();
    for (const r of countsRows) {
      countMap.set(String(r.museum_id), Number(r.count ?? 0));
    }

    const list = mRows.map((row) => mapMuseumRow(row, countMap.get(String(row.id)) ?? 0));
    return jsonResponse(list);
  } catch (err) {
    console.error('[api/museums GET] Error:', err);
    return jsonResponse({ error: 'Error cargando sitios.' }, 500);
  }
}

function buildOfflineManifest(museum: MuseumRecord, siteTargets: ReturnType<typeof getSeedTargets>) {
  const urls = new Set<string>([
    '/',
    '/ar.html',
    '/map.html',
    '/markers.html',
    '/css/styles.css',
    '/js/data-client.js',
    '/js/home.js',
    '/js/ar-viewer.js',
    '/js/map.js',
    '/js/offline-manager.js',
    '/api/museums',
    `/api/targets?museumId=${encodeURIComponent(museum.id)}`
  ]);

  if (museum.mindFileUrl) urls.add(museum.mindFileUrl);
  for (const z of museum.zones || []) {
    if (z.mindFileUrl) urls.add(z.mindFileUrl);
    urls.add(`/api/targets?museumId=${encodeURIComponent(museum.id)}&zoneId=${encodeURIComponent(z.id)}`);
  }

  for (const t of siteTargets) {
    if (t.imagePath) urls.add(t.imagePath);
    if (t.mediaUrl && !t.mediaUrl.startsWith('builtin:')) urls.add(t.mediaUrl);
    for (const lang of Object.values(t.languages || {})) {
      if (lang?.audioUrl) urls.add(lang.audioUrl);
      if (lang?.vttUrl) urls.add(lang.vttUrl);
    }
  }

  return {
    museumId: museum.id,
    museumName: museum.name,
    targetsCount: siteTargets.length,
    assets: [...urls]
  };
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const id = url.searchParams.get('id');

    // 1) Subir archivo .mind compilado para un sitio o zona
    if (action === 'mind' && id) {
      const mRows = await sql`SELECT * FROM museums WHERE id = ${id} LIMIT 1`;
      if (!mRows[0]) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);

      const formData = await request.formData();
      const mindFile = formData.get('mindFile');
      if (!(mindFile instanceof File)) {
        return jsonResponse({ error: 'Archivo .mind faltante.' }, 400);
      }

      const assetUrl = await saveMediaAsset(mindFile, 'application/octet-stream');
      const updatedAt = new Date().toISOString();
      const zoneId = url.searchParams.get('zoneId');
      const museum = mapMuseumRow(mRows[0]);
      const zones: SiteZone[] = [...(museum.zones || [])];

      let nextMindUrl = museum.mindFileUrl;
      let nextMindUpdatedAt = museum.mindUpdatedAt;
      let nextMindOutdated = Boolean(museum.mindOutdated);

      if (zoneId) {
        const z = zones.find((item) => item.id === zoneId);
        if (z) {
          z.mindFileUrl = assetUrl;
          z.mindUpdatedAt = updatedAt;
          z.mindOutdated = false;
        }
        if (!nextMindUrl || zones[0]?.id === zoneId) {
          nextMindUrl = assetUrl;
          nextMindUpdatedAt = updatedAt;
          nextMindOutdated = false;
        }
      } else {
        nextMindUrl = assetUrl;
        nextMindUpdatedAt = updatedAt;
        nextMindOutdated = false;
      }

      await sql`
        UPDATE museums
        SET mind_file_url = ${nextMindUrl},
            mind_updated_at = ${nextMindUpdatedAt},
            mind_outdated = ${nextMindOutdated},
            zones = ${JSON.stringify(zones)}::jsonb
        WHERE id = ${id}
      `;

      return jsonResponse({
        success: true,
        mindFileUrl: assetUrl,
        mindUpdatedAt: updatedAt,
        zoneId
      });
    }

    // 2) Crear nueva Sala / Zona + Beacon BLE
    if (action === 'zone' && id) {
      const mRows = await sql`SELECT * FROM museums WHERE id = ${id} LIMIT 1`;
      if (!mRows[0]) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);

      const body = (await request.json().catch(() => ({}))) as { name?: string; beaconId?: string };
      if (!body.name?.trim()) {
        return jsonResponse({ error: 'El nombre de la zona/sala es obligatorio.' }, 400);
      }

      const museum = mapMuseumRow(mRows[0]);
      const newZone: SiteZone = {
        id: `zona-${safeSlug(body.name)}-${crypto.randomBytes(2).toString('hex')}`,
        name: body.name.trim(),
        beaconId: body.beaconId?.trim() || null,
        mindFileUrl: null,
        mindUpdatedAt: null
      };
      const updatedZones = [...(museum.zones || []), newZone];

      await sql`
        UPDATE museums
        SET zones = ${JSON.stringify(updatedZones)}::jsonb
        WHERE id = ${id}
      `;

      return jsonResponse({ success: true, zone: newZone, zones: updatedZones }, 201);
    }

    // 3) Importar múltiples puntos KML / GeoJSON (Google Local Guide)
    if (action === 'import-geo') {
      const body = (await request.json().catch(() => ({}))) as {
        points?: Array<{
          name?: string;
          siteType?: string;
          city?: string;
          description?: string;
          lat?: number;
          lng?: number;
        }>;
      };
      const points = Array.isArray(body.points) ? body.points : [];
      if (points.length === 0) {
        return jsonResponse({ error: 'Envía una lista de puntos válidos.' }, 400);
      }

      const created: MuseumRecord[] = [];
      for (const pt of points) {
        if (!pt.name) continue;
        const lat = Number(pt.lat);
        const lng = Number(pt.lng);
        if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

        const siteId = `${safeSlug(pt.name)}-${crypto.randomBytes(2).toString('hex')}`;
        const validType: MuseumRecord['siteType'] = ['museum', 'church', 'monument', 'partner'].includes(
          pt.siteType || ''
        )
          ? (pt.siteType as MuseumRecord['siteType'])
          : 'monument';
        const ceremonyMode: CeremonyMode = { active: false, behavior: 'mute_only', message: '', quietHours: [] };
        const zones: SiteZone[] = [{ id: `${siteId}-zona-1`, name: 'Zona Principal', beaconId: null, mindFileUrl: null }];

        const inserted = await sql`
          INSERT INTO museums (id, name, site_type, city, lat, lng, description, ceremony_mode, zones)
          VALUES (
            ${siteId}, ${pt.name.trim()}, ${validType}, ${(pt.city || 'Importado desde Mapa').trim()},
            ${lat}, ${lng}, ${(pt.description || 'Punto importado desde mapa interactivo.').trim()},
            ${JSON.stringify(ceremonyMode)}::jsonb, ${JSON.stringify(zones)}::jsonb
          )
          RETURNING *
        `;
        created.push(mapMuseumRow(inserted[0], 0));
      }

      return jsonResponse({ success: true, importedCount: created.length, sites: created }, 201);
    }

    // 4) Crear nuevo museo / iglesia / monumento
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      siteType?: string;
      city?: string;
      description?: string;
      lat?: number | string | null;
      lng?: number | string | null;
    };

    if (!body.name?.trim()) {
      return jsonResponse({ error: 'El nombre del sitio es obligatorio.' }, 400);
    }

    const siteId = `${safeSlug(body.name)}-${crypto.randomBytes(2).toString('hex')}`;
    const validType: MuseumRecord['siteType'] = ['museum', 'church', 'monument', 'partner'].includes(
      body.siteType || ''
    )
      ? (body.siteType as MuseumRecord['siteType'])
      : 'museum';

    const lat = body.lat !== null && body.lat !== undefined && body.lat !== '' ? Number(body.lat) : 10.0647;
    const lng = body.lng !== null && body.lng !== undefined && body.lng !== '' ? Number(body.lng) : -69.3228;
    const ceremonyMode: CeremonyMode = {
      active: false,
      behavior: 'mute_only',
      message:
        validType === 'church'
          ? 'Actividad religiosa en curso. Audio silenciado automáticamente; sigue la experiencia en subtítulos.'
          : 'Modo silencio activo en este espacio.',
      quietHours: []
    };
    const zones: SiteZone[] = [
      {
        id: `${siteId}-zona-1`,
        name: validType === 'church' ? 'Nave Principal' : 'Sala / Zona Principal',
        beaconId: null,
        mindFileUrl: null
      }
    ];

    const inserted = await sql`
      INSERT INTO museums (id, name, site_type, city, lat, lng, description, ceremony_mode, zones)
      VALUES (
        ${siteId}, ${body.name.trim()}, ${validType}, ${(body.city || 'Barquisimeto').trim()},
        ${lat}, ${lng}, ${(body.description || '').trim()},
        ${JSON.stringify(ceremonyMode)}::jsonb, ${JSON.stringify(zones)}::jsonb
      )
      RETURNING *
    `;

    return jsonResponse(mapMuseumRow(inserted[0], 0), 201);
  } catch (err) {
    console.error('[api/museums POST] Error:', err);
    return jsonResponse({ error: 'Error guardando sitio en Neon Postgres.' }, 500);
  }
}

async function handleUpdate(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    const id = url.searchParams.get('id');

    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      active?: boolean;
      behavior?: 'mute_only' | 'pause_ar';
      message?: string;
      quietHours?: CeremonyMode['quietHours'];
      name?: string;
      description?: string;
      city?: string;
    };

    const targetId = id || body.id;
    if (!targetId) {
      return jsonResponse({ error: 'ID del sitio requerido.' }, 400);
    }

    const rows = await sql`SELECT * FROM museums WHERE id = ${targetId} LIMIT 1`;
    if (!rows[0]) return jsonResponse({ error: 'Sitio no encontrado.' }, 404);
    const museum = mapMuseumRow(rows[0]);

    if (action === 'ceremony' || typeof body.active === 'boolean' || body.behavior) {
      const nextCeremony: CeremonyMode = {
        active: typeof body.active === 'boolean' ? body.active : Boolean(museum.ceremonyMode?.active),
        behavior:
          body.behavior === 'pause_ar' || body.behavior === 'mute_only'
            ? body.behavior
            : museum.ceremonyMode?.behavior || 'mute_only',
        message: typeof body.message === 'string' ? body.message.trim() : museum.ceremonyMode?.message || '',
        quietHours: Array.isArray(body.quietHours)
          ? body.quietHours
          : museum.ceremonyMode?.quietHours || []
      };

      await sql`
        UPDATE museums
        SET ceremony_mode = ${JSON.stringify(nextCeremony)}::jsonb
        WHERE id = ${targetId}
      `;

      return jsonResponse({
        success: true,
        ceremonyMode: nextCeremony,
        ceremonyStatus: evaluateCeremonyStatus({ ceremonyMode: nextCeremony })
      });
    }

    const updated = await sql`
      UPDATE museums
      SET name = ${body.name?.trim() || museum.name},
          city = ${body.city?.trim() || museum.city},
          description = ${typeof body.description === 'string' ? body.description.trim() : museum.description}
      WHERE id = ${targetId}
      RETURNING *
    `;

    return jsonResponse({ success: true, museum: mapMuseumRow(updated[0]) });
  } catch (err) {
    console.error('[api/museums PATCH/PUT] Error:', err);
    return jsonResponse({ error: 'Error actualizando sitio en Neon Postgres.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  return handleUpdate(request);
}

export async function PUT(request: Request): Promise<Response> {
  return handleUpdate(request);
}
