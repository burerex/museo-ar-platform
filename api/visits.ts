import crypto from 'node:crypto';
import { extractBearerToken, verifyToken } from './_lib/auth.js';
import { ensureSchema, getSql, hasDatabase, jsonResponse } from './_lib/db.js';

export async function GET(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ visits: [], provider: 'fallback' });
    }
    const payload = verifyToken(extractBearerToken(request));
    if (!payload) {
      return jsonResponse({ error: 'No autenticado.' }, 401);
    }
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, museum_id, target_id, points_awarded, created_at
      FROM visits
      WHERE user_id = ${payload.userId}
      ORDER BY created_at DESC
    `;
    return jsonResponse({ visits: rows, provider: 'neon' });
  } catch (err) {
    console.error('[api/visits GET] Error:', err);
    return jsonResponse({ error: 'Error consultando visitas.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      targetId?: string;
      museumId?: string;
    };
    if (!body.targetId) {
      return jsonResponse({ error: 'targetId es requerido.' }, 400);
    }

    if (!hasDatabase()) {
      return jsonResponse({
        success: true,
        pointsAwarded: 0,
        totalPoints: 0,
        provider: 'fallback'
      });
    }

    await ensureSchema();
    const sql = getSql();
    const targetRows = await sql`
      SELECT id, museum_id, points_reward FROM targets WHERE id = ${body.targetId} LIMIT 1
    `;
    const target = targetRows[0];
    if (!target) {
      return jsonResponse({ error: 'Objetivo no encontrado.' }, 404);
    }

    const payload = verifyToken(extractBearerToken(request));
    let pointsAwarded = 0;
    let totalPoints = 0;

    if (payload?.userId) {
      const visitId = crypto.randomUUID();
      const reward = Number(target.points_reward ?? 50);
      const inserted = await sql`
        INSERT INTO visits (id, user_id, museum_id, target_id, points_awarded)
        VALUES (${visitId}, ${payload.userId}, ${body.museumId || String(target.museum_id)}, ${body.targetId}, ${reward})
        ON CONFLICT (user_id, target_id) DO NOTHING
        RETURNING points_awarded
      `;

      if (inserted.length > 0) {
        pointsAwarded = Number(inserted[0].points_awarded ?? reward);
        const updated = await sql`
          UPDATE users
          SET points = points + ${pointsAwarded}
          WHERE id = ${payload.userId}
          RETURNING points
        `;
        totalPoints = Number(updated[0]?.points ?? pointsAwarded);
      } else {
        const userRows = await sql`SELECT points FROM users WHERE id = ${payload.userId} LIMIT 1`;
        totalPoints = Number(userRows[0]?.points ?? 0);
      }
    }

    return jsonResponse({ success: true, pointsAwarded, totalPoints, provider: 'neon' });
  } catch (err) {
    console.error('[api/visits POST] Error:', err);
    return jsonResponse({ error: 'Error registrando visita.' }, 500);
  }
}
