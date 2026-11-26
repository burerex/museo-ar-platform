import { getSql, hasDatabase, jsonResponse } from './_lib/db.js';

export interface SponsorRecord {
  id: string;
  name: string;
  tagline: string;
  ctaText: string;
  ctaUrl: string;
  city: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  badge: string;
  logoEmoji: string;
  imageUrl?: string | null;
  active: boolean;
}

export function getSeedSponsors(): SponsorRecord[] {
  return [
    {
      id: 'sp-yuma-kasti',
      name: 'Exhibición Arqueológica Yumá Kastí',
      tagline: 'Pieza ceremonial Sol y Luna con holograma flotante sin fondo en AR',
      ctaText: 'Escanear Pieza AR',
      ctaUrl: './ar.html?museumId=museo-arqueologia-yuma-kasti',
      city: 'Barquisimeto',
      lat: 10.0641,
      lng: -69.3183,
      radiusMeters: 25000,
      badge: 'ARQUEOLOGÍA AR',
      logoEmoji: '',
      imageUrl: './demo/yuma-kasti-target.jpg',
      active: true
    },
    {
      id: 'sp-pertutti',
      name: 'Hamburguesas Pertutti',
      tagline: '2x1 en Hamburguesas Doble Smash en Nueva Segovia · Pedido en línea',
      ctaText: 'Ver en Cazador',
      ctaUrl: './cazador.html',
      city: 'Barquisimeto',
      lat: 10.0725,
      lng: -69.2990,
      radiusMeters: 10000,
      badge: 'DESTACADO',
      logoEmoji: '',
      imageUrl: './demo/burger-clean.jpg',
      active: true
    },
    {
      id: 'sp-santa-rosa',
      name: 'Iglesia y Museo Santa Rosa',
      tagline: 'Hogar de la Divina Pastora · Audioguía AR multi-idioma con modo silencio',
      ctaText: 'Abrir Guía AR',
      ctaUrl: './ar.html?museumId=iglesia-museo-santa-rosa',
      city: 'Barquisimeto',
      lat: 10.0681,
      lng: -69.2775,
      radiusMeters: 15000,
      badge: 'PATRIMONIO',
      logoEmoji: '',
      imageUrl: null,
      active: true
    },
    {
      id: 'sp-mipedido',
      name: 'MiPedidoDigital.online',
      tagline: 'Carta digital y delivery autogestionado para comercios locales',
      ctaText: 'Abrir Sitio',
      ctaUrl: 'https://MiPedidoDigital.online',
      city: 'Barquisimeto',
      lat: 10.0700,
      lng: -69.3000,
      radiusMeters: 50000,
      badge: 'COMERCIO',
      logoEmoji: '',
      imageUrl: null,
      active: true
    },
    {
      id: 'sp-pagomaster',
      name: 'PagoMaster',
      tagline: 'Pagos con Pago Móvil, Zelle y tarjetas integrados en pedidos AR',
      ctaText: 'Ver Comercios',
      ctaUrl: './cazador.html',
      city: 'Barquisimeto',
      lat: 10.0700,
      lng: -69.3000,
      radiusMeters: 50000,
      badge: 'PAGOS',
      logoEmoji: '',
      imageUrl: null,
      active: true
    },
    {
      id: 'sp-mubarq',
      name: 'Museo de Barquisimeto (MUBARQ)',
      tagline: 'Historia regional y arte larense con realidad aumentada espacial',
      ctaText: 'Explorar Sala',
      ctaUrl: './ar.html?museumId=museo-de-barquisimeto',
      city: 'Barquisimeto',
      lat: 10.0637,
      lng: -69.3183,
      radiusMeters: 12000,
      badge: 'CULTURA',
      logoEmoji: '',
      imageUrl: null,
      active: true
    },
    {
      id: 'sp-coro-colonial',
      name: 'Museo de Coro · Centro Histórico',
      tagline: 'Patrimonio Mundial UNESCO · Recorrido inmersivo bilingüe',
      ctaText: 'Ver en Coro',
      ctaUrl: './ar.html?museumId=museo-de-coro',
      city: 'Coro',
      lat: 11.4094,
      lng: -69.6796,
      radiusMeters: 20000,
      badge: 'UNESCO',
      logoEmoji: '',
      imageUrl: null,
      active: true
    }
  ];
}

let sponsorSchemaReady: Promise<void> | null = null;

async function ensureSponsorSchema(): Promise<void> {
  if (!hasDatabase()) return;
  if (sponsorSchemaReady) return sponsorSchemaReady;

  sponsorSchemaReady = (async () => {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS sponsors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        cta_text TEXT NOT NULL DEFAULT 'Ver Más',
        cta_url TEXT NOT NULL DEFAULT '/',
        city TEXT NOT NULL DEFAULT 'Barquisimeto',
        lat DOUBLE PRECISION NOT NULL DEFAULT 10.07,
        lng DOUBLE PRECISION NOT NULL DEFAULT -69.30,
        radius_meters INTEGER NOT NULL DEFAULT 15000,
        badge TEXT NOT NULL DEFAULT 'PATROCINANTE',
        logo_emoji TEXT NOT NULL DEFAULT '✨',
        image_url TEXT,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    const count = await sql`SELECT COUNT(*)::int AS count FROM sponsors`;
    if (Number(count[0]?.count ?? 0) === 0) {
      for (const s of getSeedSponsors()) {
        await sql`
          INSERT INTO sponsors (id, name, tagline, cta_text, cta_url, city, lat, lng, radius_meters, badge, logo_emoji, image_url, active)
          VALUES (${s.id}, ${s.name}, ${s.tagline}, ${s.ctaText}, ${s.ctaUrl}, ${s.city}, ${s.lat}, ${s.lng}, ${s.radiusMeters}, ${s.badge}, ${s.logoEmoji}, ${s.imageUrl || null}, ${s.active})
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    sponsorSchemaReady = null;
    throw err;
  });

  return sponsorSchemaReady;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const city = url.searchParams.get('city');

    let sponsors: SponsorRecord[];
    if (!hasDatabase()) {
      sponsors = getSeedSponsors();
    } else {
      await ensureSponsorSchema();
      const sql = getSql();
      const rows = await sql`SELECT * FROM sponsors WHERE active = TRUE`;
      sponsors = rows.map((r: Record<string, unknown>) => ({
        id: String(r.id),
        name: String(r.name),
        tagline: String(r.tagline),
        ctaText: String(r.cta_text || 'Ver Más'),
        ctaUrl: String(r.cta_url || '/'),
        city: String(r.city || 'Barquisimeto'),
        lat: Number(r.lat),
        lng: Number(r.lng),
        radiusMeters: Number(r.radius_meters || 15000),
        badge: String(r.badge || 'PATROCINANTE'),
        logoEmoji: String(r.logo_emoji || '✨'),
        imageUrl: r.image_url ? String(r.image_url) : null,
        active: Boolean(r.active)
      }));
    }

    if (city) {
      sponsors = sponsors.filter((s) => s.city.toLowerCase() === city.toLowerCase());
    }

    return jsonResponse(sponsors, 200);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: 'Error al obtener patrocinantes', details: msg }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const id = body.id || `sp-${Date.now().toString(36)}`;
    const newSponsor: SponsorRecord = {
      id,
      name: String(body.name || 'Patrocinante'),
      tagline: String(body.tagline || ''),
      ctaText: String(body.ctaText || 'Ver Más'),
      ctaUrl: String(body.ctaUrl || '/'),
      city: String(body.city || 'Barquisimeto'),
      lat: Number(body.lat || 10.07),
      lng: Number(body.lng || -69.30),
      radiusMeters: Number(body.radiusMeters || 15000),
      badge: String(body.badge || 'DESTACADO'),
      logoEmoji: String(body.logoEmoji || '✨'),
      imageUrl: body.imageUrl || null,
      active: body.active !== false
    };

    if (hasDatabase()) {
      await ensureSponsorSchema();
      const sql = getSql();
      await sql`
        INSERT INTO sponsors (id, name, tagline, cta_text, cta_url, city, lat, lng, radius_meters, badge, logo_emoji, image_url, active)
        VALUES (${newSponsor.id}, ${newSponsor.name}, ${newSponsor.tagline}, ${newSponsor.ctaText}, ${newSponsor.ctaUrl}, ${newSponsor.city}, ${newSponsor.lat}, ${newSponsor.lng}, ${newSponsor.radiusMeters}, ${newSponsor.badge}, ${newSponsor.logoEmoji}, ${newSponsor.imageUrl}, ${newSponsor.active})
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          tagline = EXCLUDED.tagline,
          cta_text = EXCLUDED.cta_text,
          cta_url = EXCLUDED.cta_url,
          city = EXCLUDED.city,
          lat = EXCLUDED.lat,
          lng = EXCLUDED.lng,
          radius_meters = EXCLUDED.radius_meters,
          badge = EXCLUDED.badge,
          logo_emoji = EXCLUDED.logo_emoji,
          image_url = EXCLUDED.image_url,
          active = EXCLUDED.active
      `;
    }

    return jsonResponse({ ok: true, sponsor: newSponsor }, 201);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: 'Error al registrar patrocinante', details: msg }, 500);
  }
}
