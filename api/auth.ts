import crypto from 'node:crypto';
import {
  extractBearerToken,
  hashPassword,
  signToken,
  verifyPassword,
  verifyToken
} from './_lib/auth.js';
import { ensureSchema, getSql, hasDatabase, jsonResponse } from './_lib/db.js';

function mapUserRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    preferredLang: String(row.preferred_lang || 'es'),
    accessibilitySubtitles: Boolean(row.accessibility_subtitles),
    subtitleSize: String(row.subtitle_size || 'large'),
    membershipTier: String(row.membership_tier || 'afiliado-free-first'),
    freeFirstVisitAvailable: Boolean(row.free_first_visit_available),
    points: Number(row.points ?? 0),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : new Date().toISOString()
  };
}

export async function GET(request: Request): Promise<Response> {
  try {
    const payload = verifyToken(extractBearerToken(request));
    if (!payload) {
      return jsonResponse({ error: 'No autenticado.' }, 401);
    }
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    await ensureSchema();
    const sql = getSql();
    const rows = await sql`SELECT * FROM users WHERE id = ${payload.userId} LIMIT 1`;
    if (!rows[0]) {
      return jsonResponse({ error: 'Usuario no encontrado.' }, 404);
    }
    const visits = await sql`SELECT target_id FROM visits WHERE user_id = ${payload.userId}`;
    return jsonResponse({
      user: mapUserRow(rows[0]),
      visitedTargetIds: visits.map((v) => String(v.target_id))
    });
  } catch (err) {
    console.error('[api/auth GET] Error:', err);
    return jsonResponse({ error: 'Error consultando sesión.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action') || 'login';
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      password?: string;
      preferredLang?: string;
      accessibilitySubtitles?: boolean;
    };

    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    await ensureSchema();
    const sql = getSql();

    if (action === 'register') {
      if (!body.name || !body.email || !body.password) {
        return jsonResponse({ error: 'Nombre, correo y contraseña son requeridos.' }, 400);
      }
      const normalizedEmail = body.email.trim().toLowerCase();
      if (!normalizedEmail.includes('@')) {
        return jsonResponse({ error: 'Ingresa un correo electrónico válido.' }, 400);
      }
      if (body.password.length < 4) {
        return jsonResponse({ error: 'La contraseña debe tener al menos 4 caracteres.' }, 400);
      }

      const existing = await sql`SELECT id FROM users WHERE email = ${normalizedEmail} LIMIT 1`;
      if (existing.length > 0) {
        return jsonResponse({ error: 'Este correo ya está afiliado. Inicia sesión.' }, 409);
      }

      const id = crypto.randomUUID();
      const lang = ['es', 'en', 'pt'].includes(body.preferredLang || '') ? body.preferredLang! : 'es';
      const subs = Boolean(body.accessibilitySubtitles);
      const passwordHash = hashPassword(body.password);

      const inserted = await sql`
        INSERT INTO users (id, name, email, password_hash, preferred_lang, accessibility_subtitles)
        VALUES (${id}, ${body.name.trim()}, ${normalizedEmail}, ${passwordHash}, ${lang}, ${subs})
        RETURNING *
      `;
      const user = mapUserRow(inserted[0]);
      const token = signToken({ userId: user.id, email: user.email });

      return jsonResponse(
        {
          token,
          user,
          message: '¡Afiliación exitosa en Neon Postgres! Tu primera conexión está incluida gratis.'
        },
        201
      );
    }

    // Login
    if (!body.email || !body.password) {
      return jsonResponse({ error: 'Correo y contraseña requeridos.' }, 400);
    }
    const normalizedEmail = body.email.trim().toLowerCase();
    const rows = await sql`SELECT * FROM users WHERE email = ${normalizedEmail} LIMIT 1`;
    const row = rows[0];
    if (!row || !verifyPassword(body.password, String(row.password_hash))) {
      return jsonResponse({ error: 'Credenciales inválidas.' }, 401);
    }

    const user = mapUserRow(row);
    const token = signToken({ userId: user.id, email: user.email });
    return jsonResponse({ token, user });
  } catch (err) {
    console.error('[api/auth POST] Error:', err);
    return jsonResponse({ error: 'Error en autenticación.' }, 500);
  }
}

async function updatePreferences(request: Request): Promise<Response> {
  try {
    const payload = verifyToken(extractBearerToken(request));
    if (!payload) {
      return jsonResponse({ error: 'No autenticado.' }, 401);
    }
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }

    const body = (await request.json().catch(() => ({}))) as {
      preferredLang?: string;
      accessibilitySubtitles?: boolean;
      subtitleSize?: string;
    };

    await ensureSchema();
    const sql = getSql();
    const currentRows = await sql`SELECT * FROM users WHERE id = ${payload.userId} LIMIT 1`;
    const current = currentRows[0];
    if (!current) {
      return jsonResponse({ error: 'Usuario no encontrado.' }, 404);
    }

    const nextLang =
      body.preferredLang && ['es', 'en', 'pt'].includes(body.preferredLang)
        ? body.preferredLang
        : String(current.preferred_lang);
    const nextSubs =
      typeof body.accessibilitySubtitles === 'boolean'
        ? body.accessibilitySubtitles
        : Boolean(current.accessibility_subtitles);
    const nextSize =
      body.subtitleSize && ['normal', 'large', 'xlarge'].includes(body.subtitleSize)
        ? body.subtitleSize
        : String(current.subtitle_size);

    const updated = await sql`
      UPDATE users
      SET preferred_lang = ${nextLang},
          accessibility_subtitles = ${nextSubs},
          subtitle_size = ${nextSize}
      WHERE id = ${payload.userId}
      RETURNING *
    `;

    return jsonResponse({ user: mapUserRow(updated[0]) });
  } catch (err) {
    console.error('[api/auth PATCH/PUT] Error:', err);
    return jsonResponse({ error: 'Error actualizando preferencias.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  return updatePreferences(request);
}

export async function PUT(request: Request): Promise<Response> {
  return updatePreferences(request);
}
