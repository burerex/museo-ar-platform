import { ensureSchema, getSql, hasDatabase, jsonResponse } from './_lib/db.js';
import { getSeedMuseums, getSeedTargets } from './_lib/seed.js';

export async function GET(): Promise<Response> {
  const region = process.env.VERCEL_REGION || 'iad1';

  if (!hasDatabase()) {
    return jsonResponse({
      ok: true,
      dbConnected: false,
      provider: 'fallback',
      region,
      latencyMs: 0,
      stats: {
        museums: getSeedMuseums().length,
        targets: getSeedTargets().length,
        users: 0
      },
      timestamp: new Date().toISOString()
    });
  }

  const startedAt = Date.now();
  try {
    await ensureSchema();
    const sql = getSql();
    const [mRows, tRows, uRows] = await Promise.all([
      sql`SELECT COUNT(*)::int AS count FROM museums`,
      sql`SELECT COUNT(*)::int AS count FROM targets`,
      sql`SELECT COUNT(*)::int AS count FROM users`
    ]);

    return jsonResponse({
      ok: true,
      dbConnected: true,
      provider: 'neon',
      region,
      latencyMs: Date.now() - startedAt,
      stats: {
        museums: Number(mRows[0]?.count ?? 0),
        targets: Number(tRows[0]?.count ?? 0),
        users: Number(uRows[0]?.count ?? 0)
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('[api/health] Neon Postgres check failed:', err);
    return jsonResponse(
      {
        ok: true,
        dbConnected: false,
        provider: 'fallback',
        region,
        error: err instanceof Error ? err.message : 'Error conectando con Neon Postgres',
        timestamp: new Date().toISOString()
      },
      200
    );
  }
}
