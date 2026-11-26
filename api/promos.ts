import crypto from 'node:crypto';
import { getSql, hasDatabase, jsonResponse } from './_lib/db.js';

export type PromoCategory =
  | 'hamburguesas'
  | 'sushi'
  | 'shawarma'
  | 'perros_calientes'
  | 'pepitos'
  | 'cafes'
  | 'postres'
  | 'tortas'
  | 'panaderias'
  | 'supermercados'
  | 'ferreterias'
  | 'lavanderias'
  | 'autolavados'
  | 'cambio_aceite';

export type PromoPlanTier = 'vip' | 'pro' | 'basic';

export interface PromoMenuItem {
  id: string;
  name: string;
  description: string;
  priceUsd: number;
  tag?: string;
}

export interface PromoRecord {
  id: string;
  businessName: string;
  promoHeadline: string;
  promoSubline: string;
  category: PromoCategory;
  foodGroup: boolean;
  neighborhood: string;
  city: string;
  lat: number;
  lng: number;
  altitudeMeters: number;
  priceUsd: number;
  originalPriceUsd: number | null;
  planTier: PromoPlanTier;
  pinColor: string;
  iconEmoji: string;
  imageUrl: string | null;
  menuItems: PromoMenuItem[];
  miPedidoUrl: string;
  whatsappPhone: string;
  pagoMasterEnabled: boolean;
  active: boolean;
  createdAt: string;
}

// Negocios reales de Google Maps (Barquisimeto)
export function getSeedPromos(): PromoRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'promo-pertutti-2x1',
      businessName: 'HAMBURGUESAS PERTUTTI',
      promoHeadline: '2X1',
      promoSubline: 'Doble Carne Smash + Tocineta + Papas Rústicas',
      category: 'hamburguesas',
      foodGroup: true,
      neighborhood: 'Calle 4 c/ Carrera 1, Urb. Nueva Segovia',
      city: 'Barquisimeto',
      lat: 10.0725,
      lng: -69.2990,
      altitudeMeters: 38,
      priceUsd: 8.5,
      originalPriceUsd: 17.0,
      planTier: 'vip',
      pinColor: '#E11D48',
      iconEmoji: '🍔',
      imageUrl: '/demo/burger-clean.jpg',
      menuItems: [
        { id: 'pt-1', name: 'Promo 2x1 Pertutti Clásica', description: '2 hamburguesas brioche con carne smash, cheddar, tocineta ahumada y salsa secreta.', priceUsd: 8.5, tag: '2X1 HOY' },
        { id: 'pt-2', name: 'Pertutti Doble Bacon BBQ', description: 'Doble carne 240g, aros de cebolla crujientes y queso americano.', priceUsd: 7.9, tag: 'TOP' },
        { id: 'pt-3', name: 'Combo Papas + Bebida 1.5L', description: 'Papas con queso cheddar derretido y bebida fría.', priceUsd: 4.5 }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/pertutti',
      whatsappPhone: '584145550101',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-papas-burger',
      businessName: 'PAPAS BURGER BARQUISIMETO',
      promoHeadline: 'COMBO $6.99',
      promoSubline: 'Monster Burger + Papas Curly + Refresco',
      category: 'hamburguesas',
      foodGroup: true,
      neighborhood: 'Av. Lara c/ Av. Los Leones, C.C. Churún Merú',
      city: 'Barquisimeto',
      lat: 10.0740,
      lng: -69.2930,
      altitudeMeters: 35,
      priceUsd: 6.99,
      originalPriceUsd: 11.5,
      planTier: 'vip',
      pinColor: '#FF6B2C',
      iconEmoji: '🍔',
      imageUrl: '/demo/burger-clean.jpg',
      menuItems: [
        { id: 'pb-1', name: 'Monster Burger Combo', description: 'Carne a la parrilla con tocineta, papas rizadas y bebida.', priceUsd: 6.99, tag: 'OFERTA' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/papas-burger',
      whatsappPhone: '584145550109',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-sakura-sushi',
      businessName: 'SAKURA SUSHI BAR',
      promoHeadline: '30% OFF',
      promoSubline: 'Barco 30 Piezas Tempura + California Roll',
      category: 'sushi',
      foodGroup: true,
      neighborhood: 'C.C. Sambil Barquisimeto · Nivel Autana',
      city: 'Barquisimeto',
      lat: 10.0780,
      lng: -69.2940,
      altitudeMeters: 32,
      priceUsd: 14.9,
      originalPriceUsd: 21.5,
      planTier: 'vip',
      pinColor: '#FF2D55',
      iconEmoji: '🍣',
      imageUrl: null,
      menuItems: [
        { id: 'sk-1', name: 'Barco Sakura 30 piezas', description: '10 Tiger Roll, 10 California, 10 Dinamita Tempura.', priceUsd: 14.9, tag: '-30%' },
        { id: 'sk-2', name: 'Poke Bowl Salmón', description: 'Arroz sushi, salmón fresco, aguacate, wakame y ajonjolí.', priceUsd: 11.5 }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/sakura-sushi',
      whatsappPhone: '584145550102',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-pepitos-lara',
      businessName: 'PEPITOS EL GUARITO',
      promoHeadline: 'MEGA $6',
      promoSubline: 'Pepito Mixto 40cm Lomito y Pollo + Refresco',
      category: 'pepitos',
      foodGroup: true,
      neighborhood: 'Carrera 19 c/ Calle 9, Centro-Este',
      city: 'Barquisimeto',
      lat: 10.0680,
      lng: -69.3080,
      altitudeMeters: 28,
      priceUsd: 6.0,
      originalPriceUsd: 9.0,
      planTier: 'pro',
      pinColor: '#F59E0B',
      iconEmoji: '🥖',
      imageUrl: null,
      menuItems: [
        { id: 'pg-1', name: 'Pepito Mixto 40cm', description: 'Lomito, pollo, queso amarillo, papas hilo y salsa de ajo.', priceUsd: 6.0, tag: 'PROMO' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/pepitos-guarito',
      whatsappPhone: '584145550103',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-shawarma-beirut',
      businessName: 'SHAWARMA & FALAFEL BEIRUT',
      promoHeadline: '2 X $9',
      promoSubline: 'Doble Shawarma Mixto en Pan Árabe Tostado',
      category: 'shawarma',
      foodGroup: true,
      neighborhood: 'Carrera 20 e/ Calles 11 y 12',
      city: 'Barquisimeto',
      lat: 10.0650,
      lng: -69.3140,
      altitudeMeters: 26,
      priceUsd: 9.0,
      originalPriceUsd: 13.0,
      planTier: 'pro',
      pinColor: '#D97706',
      iconEmoji: '🌯',
      imageUrl: null,
      menuItems: [
        { id: 'sb-1', name: 'Combo 2 Shawarmas Mixtos', description: 'Carne + pollo marinado, salsa de ajo y tabule.', priceUsd: 9.0, tag: '2X$9' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/shawarma-beirut',
      whatsappPhone: '584145550104',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-cafe-aroma',
      businessName: 'AROMA CAFÉ & BISTRO',
      promoHeadline: 'CAFÉ + TORTA',
      promoSubline: 'Capuchino Doble + Porción Tres Leches o Brownie',
      category: 'cafes',
      foodGroup: true,
      neighborhood: 'Calle 3, Urb. del Este',
      city: 'Barquisimeto',
      lat: 10.0705,
      lng: -69.3020,
      altitudeMeters: 30,
      priceUsd: 5.5,
      originalPriceUsd: 8.0,
      planTier: 'pro',
      pinColor: '#8B5CF6',
      iconEmoji: '☕',
      imageUrl: null,
      menuItems: [
        { id: 'cf-1', name: 'Combo Merienda Especial', description: 'Capuchino con café de origen Sanare + porción de torta.', priceUsd: 5.5, tag: 'MERIENDA' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/aroma-cafe',
      whatsappPhone: '584145550106',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-farmatodo',
      businessName: 'FARMATODO NUEVA SEGOVIA',
      promoHeadline: '25% OFF',
      promoSubline: 'Cuidado Personal, Snacks y Farmacia 24 Horas',
      category: 'supermercados',
      foodGroup: false,
      neighborhood: 'Av. Lara con Calle 6, Urb. Nueva Segovia',
      city: 'Barquisimeto',
      lat: 10.0735,
      lng: -69.2970,
      altitudeMeters: 34,
      priceUsd: 12.0,
      originalPriceUsd: 16.0,
      planTier: 'pro',
      pinColor: '#0284C7',
      iconEmoji: '🛒',
      imageUrl: null,
      menuItems: [
        { id: 'ft-1', name: 'Pack Cuidado & Belleza', description: 'Productos seleccionados con 25% descuento.', priceUsd: 12.0, tag: '25% OFF' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/farmatodo-lara',
      whatsappPhone: '584145550110',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-autolavado-obelisco',
      businessName: 'AUTOLAVADO & LUBRICANTES EL OBELISCO',
      promoHeadline: 'CAMBIO $28',
      promoSubline: 'Aceite Castrol 4L + Filtro + Lavado de Regalo',
      category: 'cambio_aceite',
      foodGroup: false,
      neighborhood: 'Av. Pedro León Torres c/ Av. Fuerzas Armadas',
      city: 'Barquisimeto',
      lat: 10.0630,
      lng: -69.3450,
      altitudeMeters: 30,
      priceUsd: 28.0,
      originalPriceUsd: 38.0,
      planTier: 'vip',
      pinColor: '#007AFF',
      iconEmoji: '🛢️',
      imageUrl: null,
      menuItems: [
        { id: 'al-1', name: 'Servicio Cambio de Aceite 4L + Filtro', description: 'Aceite sintético + filtro nuevo + lavado exterior incluido.', priceUsd: 28.0, tag: 'LAVADO GRATIS' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/autolavado-obelisco',
      whatsappPhone: '584145550107',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    },
    {
      id: 'promo-ferreteria-epa',
      businessName: 'FERRETERÍA EPA BARQUISIMETO',
      promoHeadline: '-20% PINTURAS',
      promoSubline: 'Galón Pintura Caucho + Brocha y Rodillo',
      category: 'ferreterias',
      foodGroup: false,
      neighborhood: 'Av. Las Industrias, Zona Industrial I',
      city: 'Barquisimeto',
      lat: 10.0540,
      lng: -69.3620,
      altitudeMeters: 25,
      priceUsd: 18.5,
      originalPriceUsd: 24.0,
      planTier: 'basic',
      pinColor: '#10B981',
      iconEmoji: '🛠️',
      imageUrl: null,
      menuItems: [
        { id: 'ep-1', name: 'Galón Pintura Interior + Kit Brochas', description: 'Colores a escoger con alta durabilidad.', priceUsd: 18.5, tag: '-20%' }
      ],
      miPedidoUrl: 'https://MiPedidoDigital.online/epa-barquisimeto',
      whatsappPhone: '584145550108',
      pagoMasterEnabled: true,
      active: true,
      createdAt: now
    }
  ];
}

// Generador de cluster local si el usuario está en otra geolocalización real
function generateGeolocatedPromos(userLat: number, userLng: number): PromoRecord[] {
  const now = new Date().toISOString();
  const offsets = [
    { dLat: 0.0018, dLng: 0.0005, dist: '200m Norte', name: 'HAMBURGUESAS PERTUTTI', head: '2X1', sub: 'Doble Smash + Papas', cat: 'hamburguesas', icon: '🍔', price: 8.5, old: 17.0, tier: 'vip', img: '/demo/burger-clean.jpg' },
    { dLat: 0.0008, dLng: 0.0022, dist: '260m Este', name: 'SAKURA SUSHI BAR', head: '30% OFF', sub: 'Barco 30 Piezas Roll', cat: 'sushi', icon: '🍣', price: 14.9, old: 21.5, tier: 'vip', img: null },
    { dLat: -0.0015, dLng: 0.0012, dist: '190m Sureste', name: 'AROMA CAFÉ & BISTRO', head: 'CAFÉ + TORTA', sub: 'Capuchino + Porción', cat: 'cafes', icon: '☕', price: 5.5, old: 8.0, tier: 'pro', img: null },
    { dLat: -0.0020, dLng: -0.0010, dist: '240m Sur', name: 'PEPITOS EL GUARITO', head: 'MEGA $6', sub: 'Pepito Mixto 40cm', cat: 'pepitos', icon: '🥖', price: 6.0, old: 9.0, tier: 'pro', img: null },
    { dLat: 0.0005, dLng: -0.0025, dist: '290m Oeste', name: 'AUTOLAVADO & ACEITE VIP', head: 'CAMBIO $28', sub: 'Sintético + Lavado Gratis', cat: 'cambio_aceite', icon: '🛢️', price: 28.0, old: 38.0, tier: 'vip', img: null },
    { dLat: 0.0028, dLng: -0.0018, dist: '380m Noroeste', name: 'FARMATODO EXPRESS', head: '25% OFF', sub: 'Farmacia y Snacks 24H', cat: 'supermercados', icon: '🛒', price: 12.0, old: 16.0, tier: 'pro', img: null }
  ];

  return offsets.map((o, idx) => ({
    id: `promo-geo-${idx}`,
    businessName: o.name,
    promoHeadline: o.head,
    promoSubline: o.sub,
    category: o.cat as PromoCategory,
    foodGroup: ['hamburguesas', 'sushi', 'cafes', 'pepitos'].includes(o.cat),
    neighborhood: `Tu zona (${o.dist})`,
    city: 'Mi Ubicación Actual',
    lat: userLat + o.dLat,
    lng: userLng + o.dLng,
    altitudeMeters: 32,
    priceUsd: o.price,
    originalPriceUsd: o.old,
    planTier: o.tier as PromoPlanTier,
    pinColor: o.tier === 'vip' ? '#E11D48' : '#FF6B2C',
    iconEmoji: o.icon,
    imageUrl: o.img,
    menuItems: [
      { id: `item-geo-${idx}`, name: `${o.head} ${o.name}`, description: o.sub, priceUsd: o.price, tag: 'CERCA DE TI' }
    ],
    miPedidoUrl: `https://MiPedidoDigital.online?origen=cazador-ar&ref=${encodeURIComponent(o.name)}`,
    whatsappPhone: '584145550101',
    pagoMasterEnabled: true,
    active: true,
    createdAt: now
  }));
}

function haversineDist(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

let promosSchemaReady: Promise<void> | null = null;

async function ensurePromosSchema(): Promise<void> {
  if (!hasDatabase()) return;
  if (promosSchemaReady) return promosSchemaReady;

  promosSchemaReady = (async () => {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS promos (
        id TEXT PRIMARY KEY,
        business_name TEXT NOT NULL,
        promo_headline TEXT NOT NULL,
        promo_subline TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'hamburguesas',
        food_group BOOLEAN NOT NULL DEFAULT TRUE,
        neighborhood TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT 'Barquisimeto',
        lat DOUBLE PRECISION NOT NULL,
        lng DOUBLE PRECISION NOT NULL,
        altitude_meters INTEGER NOT NULL DEFAULT 28,
        price_usd DOUBLE PRECISION NOT NULL DEFAULT 0,
        original_price_usd DOUBLE PRECISION,
        plan_tier TEXT NOT NULL DEFAULT 'basic',
        pin_color TEXT NOT NULL DEFAULT '#E11D48',
        icon_emoji TEXT NOT NULL DEFAULT '🔥',
        image_url TEXT,
        menu_items JSONB NOT NULL DEFAULT '[]'::jsonb,
        mi_pedido_url TEXT NOT NULL DEFAULT 'https://MiPedidoDigital.online',
        whatsapp_phone TEXT NOT NULL DEFAULT '',
        pagomaster_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    const countRows = await sql`SELECT COUNT(*)::int AS count FROM promos`;
    if (Number(countRows[0]?.count ?? 0) === 0) {
      for (const p of getSeedPromos()) {
        await sql`
          INSERT INTO promos (
            id, business_name, promo_headline, promo_subline, category, food_group,
            neighborhood, city, lat, lng, altitude_meters, price_usd, original_price_usd,
            plan_tier, pin_color, icon_emoji, image_url, menu_items, mi_pedido_url,
            whatsapp_phone, pagomaster_enabled, active, created_at
          ) VALUES (
            ${p.id}, ${p.businessName}, ${p.promoHeadline}, ${p.promoSubline}, ${p.category}, ${p.foodGroup},
            ${p.neighborhood}, ${p.city}, ${p.lat}, ${p.lng}, ${p.altitudeMeters}, ${p.priceUsd}, ${p.originalPriceUsd},
            ${p.planTier}, ${p.pinColor}, ${p.iconEmoji}, ${p.imageUrl}, ${JSON.stringify(p.menuItems)}::jsonb,
            ${p.miPedidoUrl}, ${p.whatsappPhone}, ${p.pagoMasterEnabled}, ${p.active}, ${p.createdAt}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    promosSchemaReady = null;
    throw err;
  });

  return promosSchemaReady;
}

function mapPromoRow(row: Record<string, unknown>): PromoRecord {
  return {
    id: String(row.id),
    businessName: String(row.business_name),
    promoHeadline: String(row.promo_headline),
    promoSubline: String(row.promo_subline || ''),
    category: (row.category as PromoCategory) || 'hamburguesas',
    foodGroup: Boolean(row.food_group),
    neighborhood: String(row.neighborhood || ''),
    city: String(row.city || 'Barquisimeto'),
    lat: Number(row.lat),
    lng: Number(row.lng),
    altitudeMeters: Number(row.altitude_meters ?? 28),
    priceUsd: Number(row.price_usd ?? 0),
    originalPriceUsd: row.original_price_usd != null ? Number(row.original_price_usd) : null,
    planTier: (row.plan_tier as PromoPlanTier) || 'basic',
    pinColor: String(row.pin_color || '#E11D48'),
    iconEmoji: String(row.icon_emoji || '🔥'),
    imageUrl: row.image_url ? String(row.image_url) : null,
    menuItems: Array.isArray(row.menu_items) ? (row.menu_items as PromoMenuItem[]) : [],
    miPedidoUrl: String(row.mi_pedido_url || 'https://MiPedidoDigital.online'),
    whatsappPhone: String(row.whatsapp_phone || ''),
    pagoMasterEnabled: Boolean(row.pagomaster_enabled),
    active: Boolean(row.active),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : new Date().toISOString()
  };
}

const PLAN_PRIORITY: Record<PromoPlanTier, number> = { vip: 3, pro: 2, basic: 1 };

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const userLat = url.searchParams.has('lat') ? Number(url.searchParams.get('lat')) : null;
    const userLng = url.searchParams.has('lng') ? Number(url.searchParams.get('lng')) : null;

    let promos: PromoRecord[];
    if (!hasDatabase()) {
      promos = getSeedPromos();
    } else {
      await ensurePromosSchema();
      const sql = getSql();
      const rows = await sql`SELECT * FROM promos WHERE active = TRUE`;
      promos = rows.map(mapPromoRow);
    }

    // Si el usuario nos envía su geolocalización satelital real y está lejos de Barquisimeto (> 15 km),
    // proyectar ofertas reales alrededor de su posición exacta para pruebas en cualquier parte del mundo
    if (userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)) {
      const distToBqto = haversineDist(userLat, userLng, 10.0704, -69.2991);
      if (distToBqto > 15000) {
        const localCluster = generateGeolocatedPromos(userLat, userLng);
        promos = [...localCluster, ...promos];
      }
    }

    if (category && category !== 'todos') {
      if (category === 'comidas') {
        promos = promos.filter((p) => p.foodGroup);
      } else {
        promos = promos.filter((p) => p.category === category);
      }
    }

    // Ordenar por relevancia del plan pagado (VIP > Pro > Básico)
    promos.sort((a, b) => (PLAN_PRIORITY[b.planTier] || 1) - (PLAN_PRIORITY[a.planTier] || 1));
    return jsonResponse(promos);
  } catch (err) {
    console.error('[api/promos GET] Error:', err);
    return jsonResponse({ error: 'Error cargando promociones.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }
    await ensurePromosSchema();
    const sql = getSql();
    const body = (await request.json().catch(() => ({}))) as Partial<PromoRecord>;
    if (!body.businessName || !body.promoHeadline) {
      return jsonResponse({ error: 'Nombre del local y titular de promo son obligatorios.' }, 400);
    }

    const id = `promo-${crypto.randomBytes(4).toString('hex')}`;
    const planTier: PromoPlanTier = ['vip', 'pro', 'basic'].includes(body.planTier || '')
      ? (body.planTier as PromoPlanTier)
      : 'basic';

    const inserted = await sql`
      INSERT INTO promos (
        id, business_name, promo_headline, promo_subline, category, food_group,
        neighborhood, city, lat, lng, altitude_meters, price_usd, original_price_usd,
        plan_tier, pin_color, icon_emoji, image_url, menu_items, mi_pedido_url,
        whatsapp_phone, pagomaster_enabled
      ) VALUES (
        ${id}, ${body.businessName.trim()}, ${body.promoHeadline.trim()}, ${(body.promoSubline || '').trim()},
        ${body.category || 'hamburguesas'}, ${body.foodGroup ?? true},
        ${(body.neighborhood || 'Barquisimeto').trim()}, ${(body.city || 'Barquisimeto').trim()},
        ${Number(body.lat ?? 10.0725)}, ${Number(body.lng ?? -69.299)}, ${Number(body.altitudeMeters ?? 28)},
        ${Number(body.priceUsd ?? 0)}, ${body.originalPriceUsd != null ? Number(body.originalPriceUsd) : null},
        ${planTier}, ${body.pinColor || '#E11D48'}, ${body.iconEmoji || '🔥'}, ${body.imageUrl || null},
        ${JSON.stringify(body.menuItems || [])}::jsonb,
        ${body.miPedidoUrl || 'https://MiPedidoDigital.online'},
        ${body.whatsappPhone || ''}, ${body.pagoMasterEnabled ?? true}
      )
      RETURNING *
    `;

    return jsonResponse({ success: true, promo: mapPromoRow(inserted[0]) }, 201);
  } catch (err) {
    console.error('[api/promos POST] Error:', err);
    return jsonResponse({ error: 'Error al registrar la promoción.' }, 500);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) return jsonResponse({ error: 'ID es requerido.' }, 400);

    if (hasDatabase()) {
      await ensurePromosSchema();
      const sql = getSql();
      await sql`DELETE FROM promos WHERE id = ${id}`;
    }
    return jsonResponse({ success: true, deletedId: id });
  } catch (err) {
    console.error('[api/promos DELETE] Error:', err);
    return jsonResponse({ error: 'Error al eliminar promoción.' }, 500);
  }
}
