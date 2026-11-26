import crypto from 'node:crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import {
  getSeedMuseums,
  getSeedTargets,
  type CeremonyMode,
  type CeremonyStatus,
  type MuseumRecord,
  type SiteZone,
  type TargetRecord
} from './seed.js';

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getDatabaseUrl(): string | null {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || null;
}

export function hasDatabase(): boolean {
  return Boolean(getDatabaseUrl());
}

/**
 * Inicialización lazy del cliente Neon Serverless.
 * Nunca se evalúa en tiempo de build; solo se instancia en tiempo de ejecución
 * cuando una Serverless Function necesita consultar PostgreSQL.
 */
export function getSql(): NeonQueryFunction<false, false> {
  if (cachedSql) return cachedSql;
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error('DATABASE_URL no configurada. Usando modo fallback.');
  }
  cachedSql = neon(url);
  return cachedSql;
}

export async function ensureSchema(): Promise<void> {
  if (!hasDatabase()) return;
  if (schemaReadyPromise) return schemaReadyPromise;

  schemaReadyPromise = (async () => {
    const sql = getSql();

    await sql`
      CREATE TABLE IF NOT EXISTS museums (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        site_type TEXT NOT NULL DEFAULT 'museum',
        city TEXT NOT NULL DEFAULT 'Barquisimeto, Lara',
        lat DOUBLE PRECISION,
        lng DOUBLE PRECISION,
        description TEXT NOT NULL DEFAULT '',
        mind_file_url TEXT,
        mind_updated_at TIMESTAMPTZ,
        mind_outdated BOOLEAN NOT NULL DEFAULT FALSE,
        ceremony_mode JSONB NOT NULL DEFAULT '{}'::jsonb,
        zones JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS targets (
        id TEXT PRIMARY KEY,
        museum_id TEXT NOT NULL REFERENCES museums(id) ON DELETE CASCADE,
        zone_id TEXT NOT NULL DEFAULT 'principal',
        target_index INTEGER NOT NULL DEFAULT 0,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        image_path TEXT NOT NULL,
        content_type TEXT NOT NULL DEFAULT '3d',
        media_url TEXT,
        scale TEXT NOT NULL DEFAULT '0.75 0.75 0.75',
        rotation TEXT NOT NULL DEFAULT '0 0 0',
        position TEXT NOT NULL DEFAULT '0 0 0.08',
        menu_items JSONB NOT NULL DEFAULT '[]'::jsonb,
        languages JSONB NOT NULL DEFAULT '{}'::jsonb,
        geo JSONB NOT NULL DEFAULT '{}'::jsonb,
        render_config JSONB NOT NULL DEFAULT '{}'::jsonb,
        points_reward INTEGER NOT NULL DEFAULT 50,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`ALTER TABLE targets ADD COLUMN IF NOT EXISTS render_config JSONB NOT NULL DEFAULT '{}'::jsonb`;

    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        preferred_lang TEXT NOT NULL DEFAULT 'es',
        accessibility_subtitles BOOLEAN NOT NULL DEFAULT TRUE,
        subtitle_size TEXT NOT NULL DEFAULT 'large',
        membership_tier TEXT NOT NULL DEFAULT 'afiliado-free-first',
        free_first_visit_available BOOLEAN NOT NULL DEFAULT TRUE,
        points INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS visits (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        museum_id TEXT NOT NULL,
        target_id TEXT NOT NULL,
        points_awarded INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (user_id, target_id)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS media_assets (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        content_type TEXT NOT NULL DEFAULT 'application/octet-stream',
        data_base64 TEXT NOT NULL,
        size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    // Seeding idempotente (garantiza que los museos base y la pieza Yumá Kastí existan siempre)
    const countRows = await sql`SELECT COUNT(*)::int AS count FROM museums`;
    const count = Number(countRows[0]?.count ?? 0);
    const hasYuma = count > 0 ? await sql`SELECT 1 FROM museums WHERE id = 'museo-arqueologia-yuma-kasti' LIMIT 1` : [];
    if (count === 0 || hasYuma.length === 0) {
      for (const m of getSeedMuseums()) {
        if (count > 0 && m.id !== 'museo-arqueologia-yuma-kasti') continue;
        await sql`
          INSERT INTO museums (
            id, name, site_type, city, lat, lng, description,
            mind_file_url, mind_updated_at, mind_outdated, ceremony_mode, zones, created_at
          ) VALUES (
            ${m.id}, ${m.name}, ${m.siteType}, ${m.city}, ${m.lat}, ${m.lng}, ${m.description},
            ${m.mindFileUrl}, ${m.mindUpdatedAt}, ${Boolean(m.mindOutdated)},
            ${JSON.stringify(m.ceremonyMode)}::jsonb, ${JSON.stringify(m.zones)}::jsonb, ${m.createdAt}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }

      for (const t of getSeedTargets()) {
        if (count > 0 && t.museumId !== 'museo-arqueologia-yuma-kasti') continue;
        await sql`
          INSERT INTO targets (
            id, museum_id, zone_id, target_index, name, description, image_path,
            content_type, media_url, scale, rotation, position, menu_items,
            languages, geo, render_config, points_reward, created_at
          ) VALUES (
            ${t.id}, ${t.museumId}, ${t.zoneId}, ${t.index}, ${t.name}, ${t.description}, ${t.imagePath},
            ${t.contentType}, ${t.mediaUrl}, ${t.scale}, ${t.rotation}, ${t.position},
            ${JSON.stringify(t.menuItems)}::jsonb, ${JSON.stringify(t.languages)}::jsonb,
            ${JSON.stringify(t.geo)}::jsonb, ${JSON.stringify(t.renderConfig || {})}::jsonb,
            ${t.pointsReward}, ${t.createdAt}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });

  return schemaReadyPromise;
}

export function evaluateCeremonyStatus(museum: { ceremonyMode?: Partial<CeremonyMode> }): CeremonyStatus {
  const cfg = museum?.ceremonyMode || {};
  const behavior = cfg.behavior === 'pause_ar' ? 'pause_ar' : 'mute_only';

  if (cfg.active) {
    return {
      isQuietActive: true,
      reason: 'manual',
      behavior,
      message:
        cfg.message || 'Modo silencio / actividad religiosa activa. Audio suprimido automáticamente.'
    };
  }

  const quietHours = Array.isArray(cfg.quietHours) ? cfg.quietHours : [];
  const now = new Date();
  const day = now.getDay();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  for (const slot of quietHours) {
    const days = Array.isArray(slot.days) ? slot.days : [0, 1, 2, 3, 4, 5, 6];
    if (days.includes(day) && slot.start && slot.end && hhmm >= slot.start && hhmm <= slot.end) {
      return {
        isQuietActive: true,
        reason: 'schedule',
        scheduleLabel: slot.label || 'Actividad programada',
        behavior,
        message:
          cfg.message ||
          `${slot.label || 'Actividad en curso'} (${slot.start}–${slot.end}). Audio silenciado automáticamente.`
      };
    }
  }

  return {
    isQuietActive: false,
    reason: null,
    behavior,
    message: ''
  };
}

export function mapMuseumRow(row: Record<string, unknown>, targetsCount = 0): MuseumRecord {
  const ceremonyMode = (row.ceremony_mode as CeremonyMode) || {
    active: false,
    behavior: 'mute_only',
    message: '',
    quietHours: []
  };
  const zones = (Array.isArray(row.zones) ? row.zones : []) as SiteZone[];
  const record: MuseumRecord = {
    id: String(row.id),
    name: String(row.name),
    siteType: (row.site_type as MuseumRecord['siteType']) || 'museum',
    city: String(row.city || ''),
    lat: row.lat != null ? Number(row.lat) : null,
    lng: row.lng != null ? Number(row.lng) : null,
    description: String(row.description || ''),
    mindFileUrl: row.mind_file_url ? String(row.mind_file_url) : null,
    mindUpdatedAt: row.mind_updated_at ? new Date(String(row.mind_updated_at)).toISOString() : null,
    mindOutdated: Boolean(row.mind_outdated),
    ceremonyMode,
    zones,
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : new Date().toISOString(),
    targetsCount
  };
  record.ceremonyStatus = evaluateCeremonyStatus(record);
  return record;
}

export function mapTargetRow(row: Record<string, unknown>): TargetRecord {
  return {
    id: String(row.id),
    museumId: String(row.museum_id),
    zoneId: String(row.zone_id || 'principal'),
    index: Number(row.target_index ?? 0),
    name: String(row.name),
    description: String(row.description || ''),
    imagePath: String(row.image_path),
    contentType: (row.content_type as TargetRecord['contentType']) || '3d',
    mediaUrl: row.media_url ? String(row.media_url) : null,
    scale: String(row.scale || '0.75 0.75 0.75'),
    rotation: String(row.rotation || '0 0 0'),
    position: String(row.position || '0 0 0.08'),
    renderConfig: (row.render_config as TargetRecord['renderConfig']) || {},
    menuItems: Array.isArray(row.menu_items) ? (row.menu_items as TargetRecord['menuItems']) : [],
    languages: (row.languages as TargetRecord['languages']) || {
      es: { title: String(row.name), transcript: '', audioUrl: null, vttUrl: null },
      en: { title: String(row.name), transcript: '', audioUrl: null, vttUrl: null },
      pt: { title: String(row.name), transcript: '', audioUrl: null, vttUrl: null }
    },
    geo: (row.geo as TargetRecord['geo']) || { lat: null, lng: null, altitude: null },
    pointsReward: Number(row.points_reward ?? 50),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : new Date().toISOString()
  };
}

export async function saveMediaAsset(
  file: File,
  fallbackMime = 'application/octet-stream'
): Promise<string> {
  const sql = getSql();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const id = `asset-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const filename = file.name || `${id}.bin`;
  const contentType = file.type || fallbackMime;

  await sql`
    INSERT INTO media_assets (id, filename, content_type, data_base64, size_bytes)
    VALUES (${id}, ${filename}, ${contentType}, ${buffer.toString('base64')}, ${buffer.length})
  `;
  return `/api/media/${id}`;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
