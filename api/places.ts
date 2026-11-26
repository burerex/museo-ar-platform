import { getSql, hasDatabase, jsonResponse } from './_lib/db.js';

export type PlaceCategory =
  | 'monumentos'
  | 'parques'
  | 'arte_cultura'
  | 'comida_tipica'
  | 'animales'
  | 'iglesias'
  | 'casco_historico'
  | 'gobierno'
  | 'salud';

export interface PlaceRecord {
  id: string;
  name: string;
  category: PlaceCategory;
  headline: string;
  description: string;
  neighborhood: string;
  city: string;
  lat: number;
  lng: number;
  altitudeMeters: number;
  iconEmoji: string;
  pinColor: string;
  model3DType: string;
  imageUrl: string | null;
  scheduleText: string;
  isOpenNow: boolean;
  costType: 'gratis' | 'pago' | 'reserva';
  costDetail: string;
  wheelchairAccessible: boolean;
  hasFood: boolean;
  hasParking: boolean;
  hasRestrooms: boolean;
  activities: string[];
  requiresBooking: boolean;
  bookingUrl?: string | null;
  googleMapsUrl: string;
  verifiedGoogleMaps: boolean;
  active: boolean;
}

// Catálogo de Lugares Reales de Barquisimeto (Google Maps)
export function getSeedPlaces(): PlaceRecord[] {
  return [
    {
      id: 'place-manto-maria',
      name: 'Monumento Manto de María Divina Pastora',
      category: 'monumentos',
      headline: 'MIRADOR 360° · ESCULTURA CINÉTICA',
      description: 'El monumento mariano más alto del mundo (62m) y escultura cinética transitable. Ofrece una vista panorámica incomparable de Barquisimeto y el Valle del Turbio.',
      neighborhood: 'Colina del Viento, Sector Veragacha',
      city: 'Barquisimeto',
      lat: 10.0580,
      lng: -69.2620,
      altitudeMeters: 62,
      iconEmoji: '👑',
      pinColor: '#007AFF',
      model3DType: 'manto',
      imageUrl: null,
      scheduleText: 'Jueves a Domingo: 10:00 AM - 6:30 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Acceso gratuito (colaboración voluntaria para mantenimiento)',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Mirador 360° en las alturas', 'Sesiones fotográficas', 'Recorrido guiado mariano', 'Cafetería y souvenirs'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Monumento+Manto+de+Maria+Divina+Pastora',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-obelisco',
      name: 'Monumento al Obelisco de Barquisimeto',
      category: 'monumentos',
      headline: 'SÍMBOLO CUATRICENTENARIO (75 METROS)',
      description: 'Erigido en 1952 para celebrar los 400 años de Barquisimeto. Posee ascensor interno que conduce a un mirador con reloj gigante y plaza deportiva y recreativa.',
      neighborhood: 'Redoma del Obelisco, Av. Pedro León Torres',
      city: 'Barquisimeto',
      lat: 10.0640,
      lng: -69.3510,
      altitudeMeters: 75,
      iconEmoji: '🗿',
      pinColor: '#F59E0B',
      model3DType: 'obelisco',
      imageUrl: null,
      scheduleText: 'Plaza abierta 24h · Mirador: Jueves a Domingo 3:00 PM - 9:00 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Plaza gratis · Ascensor al mirador: Bs. simbólico',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Mirador panorámico con ascensor', 'Pista de patinaje y trote', 'Puestos de comida rápida y helados', 'Eventos culturales nocturnos'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Obelisco+de+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-sol-naciente',
      name: 'Monumento al Sol Naciente (Carlos Cruz-Diez)',
      category: 'arte_cultura',
      headline: 'OBRA CINÉTICA DE CLASE MUNDIAL',
      description: 'Magistral obra de arte cinético del maestro Carlos Cruz-Diez instalada en 1989. Compuesta por 32 paneles giratorios que transforman la luz solar según el movimiento.',
      neighborhood: 'Intersección Av. Los Leones con Av. Libertador',
      city: 'Barquisimeto',
      lat: 10.0768,
      lng: -69.2880,
      altitudeMeters: 30,
      iconEmoji: '☀️',
      pinColor: '#FF6B2C',
      model3DType: 'sol_naciente',
      imageUrl: null,
      scheduleText: 'Abierto al público 24 Horas (Espacio Urbano)',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Espacio público de libre acceso',
      wheelchairAccessible: true,
      hasFood: false,
      hasParking: false,
      hasRestrooms: false,
      activities: ['Apreciación de arte cinético', 'Fotografía urbana', 'Punto de encuentro este'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Monumento+al+Sol+Naciente+Cruz-Diez',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-flor-venezuela',
      name: 'La Flor de Venezuela (Fruto Vivas)',
      category: 'arte_cultura',
      headline: 'PÉTALOS MÓVILES & BIODIVERSIDAD',
      description: 'Monumento concebido por Fruto Vivas para la Expo Hannover 2000. Sus pétalos hidráulicos se abren y cierran con la luz del sol. Alberga peceras, flora y anfiteatro.',
      neighborhood: 'Av. Venezuela con Av. Bracamonte',
      city: 'Barquisimeto',
      lat: 10.0765,
      lng: -69.2840,
      altitudeMeters: 34,
      iconEmoji: '🌸',
      pinColor: '#EC4899',
      model3DType: 'flor',
      imageUrl: null,
      scheduleText: 'Martes a Domingo: 9:00 AM - 7:00 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Entrada gratuita a jardines y niveles de exposición',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Apertura y cierre de pétalos', 'Exposiciones de arte', 'Acuarios y peces continentales', 'Café y gastronomía larense'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Flor+de+Venezuela+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-santa-rosa',
      name: 'Santuario & Museo de Santa Rosa',
      category: 'iglesias',
      headline: 'HOGAR DE LA DIVINA PASTORA',
      description: 'Pueblo colonial y santuario donde descansa la imagen de la Divina Pastora. Cuenta con museo mariano de vestidos, mirador al Valle del Turbio y restaurantes típicos.',
      neighborhood: 'Plaza Bolívar de Santa Rosa',
      city: 'Barquisimeto',
      lat: 10.0645,
      lng: -69.2885,
      altitudeMeters: 32,
      iconEmoji: '⛪',
      pinColor: '#8B5CF6',
      model3DType: 'iglesia',
      imageUrl: null,
      scheduleText: 'Lunes a Domingo: 7:00 AM - 7:00 PM (Misas diarias)',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Templo gratis · Museo Mariano: colaboración voluntaria',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Visita mariana y museo de vestidos', 'Modo Ceremonia silencioso en la app', 'Restaurantes de comida tradicional larense', 'Mirador al Valle del Turbio'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Santuario+Santa+Rosa+Divina+Pastora',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-parque-este',
      name: 'Parque del Este (José María Ochoa Pile)',
      category: 'parques',
      headline: 'PULMÓN VEGETAL & LAGUNAS ARTIFICIALES',
      description: 'El parque urbano más extenso del este de Barquisimeto. Amplias caminerías arboladas, canchas de tenis, básquet, fútbol, laguna artificial con aves y zona de picnic.',
      neighborhood: 'Av. Bracamonte entre Av. Lara y Av. Libertador',
      city: 'Barquisimeto',
      lat: 10.0770,
      lng: -69.2810,
      altitudeMeters: 28,
      iconEmoji: '🌳',
      pinColor: '#10B981',
      model3DType: 'parque',
      imageUrl: null,
      scheduleText: 'Lunes a Domingo: 6:00 AM - 6:00 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Entrada libre gratuita',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Caminata y running arbolado', 'Alquiler de bicicletas', 'Zona infantil de juegos', 'Avistamiento de aves en laguna'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Parque+del+Este+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-zoologico-bararida',
      name: 'Parque Zoológico y Botánico Bararida',
      category: 'animales',
      headline: 'FAUNA SILVESTRE, MANATÍES & BOTÁNICA',
      description: 'Uno de los zoológicos más importantes de Venezuela. Reconocido internacionalmente por su exitoso programa de reproducción del Manatí antillano y felinos autóctonos.',
      neighborhood: 'Av. Los Abogados con Calle 13',
      city: 'Barquisimeto',
      lat: 10.0715,
      lng: -69.3090,
      altitudeMeters: 26,
      iconEmoji: '🦁',
      pinColor: '#D97706',
      model3DType: 'animal',
      imageUrl: null,
      scheduleText: 'Martes a Domingo: 9:00 AM - 4:30 PM',
      isOpenNow: true,
      costType: 'pago',
      costDetail: 'Entrada general: $2 USD · Niños y adultos mayores gratis',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Mirador submarino de manatíes', 'Paseo en botes a pedal en el lago', 'Safari de fauna autóctona y africana', 'Senderos botánicos guiados'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Parque+Zoologico+Bararida+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-catedral-bqto',
      name: 'Catedral Metropolitana de Barquisimeto',
      category: 'iglesias',
      headline: 'ARQUITECTURA HIPERBÓLICA VANGUARDISTA',
      description: 'Diseñada por el arquitecto Jahn Bergkamp en 1968. Su techo en forma de flor invertida o campana de paraboloide hiperbólico permite que la luz solar ilumine el altar.',
      neighborhood: 'Av. Venezuela con Calle 30',
      city: 'Barquisimeto',
      lat: 10.0685,
      lng: -69.3240,
      altitudeMeters: 30,
      iconEmoji: '⛪',
      pinColor: '#6366F1',
      model3DType: 'iglesia',
      imageUrl: null,
      scheduleText: 'Lunes a Domingo: 8:00 AM - 6:00 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Acceso libre',
      wheelchairAccessible: true,
      hasFood: false,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Fotografía de arquitectura moderna', 'Misas y celebraciones litúrgicas', 'Vitrales contemporáneos'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Catedral+de+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-teatro-juares',
      name: 'Teatro Juares',
      category: 'arte_cultura',
      headline: 'PATRIMONIO CENTENARIO DE LAS ARTES (1905)',
      description: 'El escenario cultural por excelencia de Lara. Fachada neoclásica, butacas de terciopelo, acústica privilegiada y cúpula con vitrales artísticos.',
      neighborhood: 'Carrera 19 con Calle 25, Centro Histórico',
      city: 'Barquisimeto',
      lat: 10.0660,
      lng: -69.3175,
      altitudeMeters: 28,
      iconEmoji: '🎭',
      pinColor: '#DC2626',
      model3DType: 'museo',
      imageUrl: null,
      scheduleText: 'Oficinas: 9:00 AM - 4:00 PM · Funciones según cartelera',
      isOpenNow: true,
      costType: 'reserva',
      costDetail: 'Eventos con entrada / Recorridos patrimoniales guiados',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: false,
      hasRestrooms: true,
      activities: ['Conciertos sinfónicos y ópera', 'Obras de teatro nacionales e internacionales', 'Visitas históricas guiadas'],
      requiresBooking: true,
      bookingUrl: 'https://teatrojuares.com',
      googleMapsUrl: 'https://maps.google.com/?q=Teatro+Juares+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-mubarq',
      name: 'Museo de Barquisimeto (MUBARQ)',
      category: 'arte_cultura',
      headline: 'ARTE PREHISPÁNICO, COLONIAL & CONTEMPORÁNEO',
      description: 'Edificio patrimonial del siglo XIX (antiguo Hospital San Lázaro). Cuenta con 10 salas de exhibición, arqueología larense, patio colonial y café cultural.',
      neighborhood: 'Carrera 15 entre Calles 25 y 26',
      city: 'Barquisimeto',
      lat: 10.0658,
      lng: -69.3135,
      altitudeMeters: 26,
      iconEmoji: '🏛️',
      pinColor: '#0284C7',
      model3DType: 'museo',
      imageUrl: null,
      scheduleText: 'Martes a Sábado: 9:00 AM - 4:00 PM',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Entrada gratuita a todas las salas de exposición',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: false,
      hasRestrooms: true,
      activities: ['Audioguía AR interactiva con la app', 'Talleres de cerámica y pintura', 'Patio central para eventos y lectura'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Museo+de+Barquisimeto+MUBARQ',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-comida-tipica',
      name: 'Ruta Gastronómica El Manteco & Santa Rosa',
      category: 'comida_tipica',
      headline: 'TOSTADAS CAROREÑAS, CHIVO & SUERO DE LARA',
      description: 'El corazón del sabor guaro. Restaurantes y puestos tradicionales con tostadas caroreñas con chicharrón, arepas de maíz pelado con nata, lomo prensado y chivo en coco.',
      neighborhood: 'Calle 31 con Carrera 22 / Pueblo de Santa Rosa',
      city: 'Barquisimeto',
      lat: 10.0670,
      lng: -69.3210,
      altitudeMeters: 25,
      iconEmoji: '🍲',
      pinColor: '#EA580C',
      model3DType: 'comida',
      imageUrl: null,
      scheduleText: 'Abierto todos los días: 7:00 AM - 10:00 PM',
      isOpenNow: true,
      costType: 'pago',
      costDetail: 'Platos tradicionales desde $4 a $10 USD · PagoMaster disponible',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Degustación de Tostadas Caroreñas', 'Quesos de cabra artesanales y suero larense', 'Dulces criollos de El Tocuyo'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=El+Manteco+Barquisimeto+Comida+Tipica',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-bosque-macuto',
      name: 'Parque Temático Bosque Macuto',
      category: 'parques',
      headline: 'NATURALEZA TROPICAL, TIROLINA & CABALLOS',
      description: 'Reserva forestal y parque ecológico a orillas del Río Turbio. Senderos de selva de galería, serpentario, laguna con canoas, tirolina y cabalgatas familiares.',
      neighborhood: 'Sector Macuto, Ribera sur del Río Turbio',
      city: 'Barquisimeto',
      lat: 10.0450,
      lng: -69.3120,
      altitudeMeters: 22,
      iconEmoji: '🌿',
      pinColor: '#059669',
      model3DType: 'parque',
      imageUrl: null,
      scheduleText: 'Jueves a Domingo y Feriados: 9:00 AM - 5:00 PM',
      isOpenNow: true,
      costType: 'pago',
      costDetail: 'Entrada $1.5 USD · Atracciones individuales',
      wheelchairAccessible: false,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Tirolesa sobre el bosque', 'Paseos a caballo guiados', 'Serpentario interactivo', 'Restaurante campestre con cachapas'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Bosque+Macuto+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-casco-historico',
      name: 'Plaza Lara & Casco Histórico Colonial',
      category: 'casco_historico',
      headline: 'ARQUITECTURA COLONIAL & PLAZA LARA',
      description: 'El rincón colonial más antiguo de la ciudad. Rodeado de faroles de época, la iglesia San Francisco de Asís (antigua Catedral), casas con tejas rojas y el Ateneo.',
      neighborhood: 'Carrera 17 entre Calles 22 y 24',
      city: 'Barquisimeto',
      lat: 10.0655,
      lng: -69.3155,
      altitudeMeters: 27,
      iconEmoji: '🏛️',
      pinColor: '#7C3AED',
      model3DType: 'museo',
      imageUrl: null,
      scheduleText: 'Espacio público abierto 24 Horas',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Libre acceso público',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: false,
      hasRestrooms: false,
      activities: ['Paseo peatonal fotográfico colonial', 'Visita a la Iglesia San Francisco de Asís', 'Cafés bohemios nocturnos'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Plaza+Lara+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-hospital-central',
      name: 'Hospital Central Universitario Antonio María Pineda (HCAMP)',
      category: 'salud',
      headline: 'CENTRO HOSPITALARIO PRINCIPAL · URGENCIAS 24H',
      description: 'El mayor centro de salud pública y referencia médica de la región centro-occidental. Servicio de emergencias médicas de adultos, traumatología y banco de sangre.',
      neighborhood: 'Av. Las Palmas con Av. Vargas',
      city: 'Barquisimeto',
      lat: 10.0710,
      lng: -69.3170,
      altitudeMeters: 29,
      iconEmoji: '🏥',
      pinColor: '#EF4444',
      model3DType: 'salud',
      imageUrl: null,
      scheduleText: 'Emergencias: 24 Horas / 365 Días',
      isOpenNow: true,
      costType: 'gratis',
      costDetail: 'Atención pública de salud',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Emergencias médicas 24 horas', 'Acceso para ambulancias y sillas de ruedas', 'Farmacias asistenciales adyacentes'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Hospital+Central+Antonio+Maria+Pineda+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    },
    {
      id: 'place-clinica-canabal',
      name: 'Policlínica Barquisimeto & Clínica Canabal',
      category: 'salud',
      headline: 'CENTRO MÉDICO PRIVADO & FARMACIA 24H',
      description: 'Centros médicos privados de alta tecnología ubicados en el este y centro de la ciudad. Emergencias pediátricas y de adultos, laboratorios y resonancia magnética.',
      neighborhood: 'Av. Lara con Calle 10 / Av. 20',
      city: 'Barquisimeto',
      lat: 10.0730,
      lng: -69.2965,
      altitudeMeters: 33,
      iconEmoji: '🩺',
      pinColor: '#0EA5E9',
      model3DType: 'salud',
      imageUrl: null,
      scheduleText: 'Emergencias y Hospitalización: 24 Horas',
      isOpenNow: true,
      costType: 'pago',
      costDetail: 'Servicios médicos privados · Admisión de seguros',
      wheelchairAccessible: true,
      hasFood: true,
      hasParking: true,
      hasRestrooms: true,
      activities: ['Emergencias 24h con laboratorio', 'Farmacia y cafetín interno', 'Rampas y ascensores para camillas'],
      requiresBooking: false,
      bookingUrl: null,
      googleMapsUrl: 'https://maps.google.com/?q=Policlinica+Barquisimeto',
      verifiedGoogleMaps: true,
      active: true
    }
  ];
}

// Generador de cluster local en caso de que el usuario pruebe desde otra ciudad o GPS
function generateGeolocatedPlaces(userLat: number, userLng: number): PlaceRecord[] {
  const seeds = getSeedPlaces();
  const offsets = [
    { dLat: 0.0025, dLng: 0.0008, dist: '280m Norte' },
    { dLat: 0.0012, dLng: 0.0035, dist: '410m Noreste' },
    { dLat: -0.0018, dLng: 0.0024, dist: '320m Sureste' },
    { dLat: -0.0030, dLng: -0.0012, dist: '350m Sur' },
    { dLat: -0.0008, dLng: -0.0038, dist: '420m Oeste' },
    { dLat: 0.0022, dLng: -0.0025, dist: '360m Noroeste' }
  ];

  return seeds.slice(0, 6).map((s, idx) => ({
    ...s,
    id: `place-geo-${idx}`,
    neighborhood: `Tu zona cercana (${offsets[idx].dist})`,
    city: 'Mi Ubicación Actual',
    lat: userLat + offsets[idx].dLat,
    lng: userLng + offsets[idx].dLng
  }));
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

let placesSchemaReady: Promise<void> | null = null;

async function ensurePlacesSchema(): Promise<void> {
  if (!hasDatabase()) return;
  if (placesSchemaReady) return placesSchemaReady;

  placesSchemaReady = (async () => {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS places (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'monumentos',
        headline TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        neighborhood TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT 'Barquisimeto',
        lat DOUBLE PRECISION NOT NULL,
        lng DOUBLE PRECISION NOT NULL,
        altitude_meters INTEGER NOT NULL DEFAULT 30,
        icon_emoji TEXT NOT NULL DEFAULT '📍',
        pin_color TEXT NOT NULL DEFAULT '#007AFF',
        model_3d_type TEXT NOT NULL DEFAULT 'monumento',
        image_url TEXT,
        schedule_text TEXT NOT NULL DEFAULT 'Abierto al público',
        is_open_now BOOLEAN NOT NULL DEFAULT TRUE,
        cost_type TEXT NOT NULL DEFAULT 'gratis',
        cost_detail TEXT NOT NULL DEFAULT 'Entrada libre',
        wheelchair_accessible BOOLEAN NOT NULL DEFAULT TRUE,
        has_food BOOLEAN NOT NULL DEFAULT FALSE,
        has_parking BOOLEAN NOT NULL DEFAULT FALSE,
        has_restrooms BOOLEAN NOT NULL DEFAULT FALSE,
        activities JSONB NOT NULL DEFAULT '[]'::jsonb,
        requires_booking BOOLEAN NOT NULL DEFAULT FALSE,
        booking_url TEXT,
        google_maps_url TEXT NOT NULL DEFAULT 'https://maps.google.com',
        verified_google_maps BOOLEAN NOT NULL DEFAULT TRUE,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    const countRows = await sql`SELECT COUNT(*)::int AS count FROM places`;
    if (Number(countRows[0]?.count ?? 0) === 0) {
      for (const p of getSeedPlaces()) {
        await sql`
          INSERT INTO places (
            id, name, category, headline, description, neighborhood, city, lat, lng,
            altitude_meters, icon_emoji, pin_color, model_3d_type, image_url,
            schedule_text, is_open_now, cost_type, cost_detail, wheelchair_accessible,
            has_food, has_parking, has_restrooms, activities, requires_booking,
            booking_url, google_maps_url, verified_google_maps, active
          ) VALUES (
            ${p.id}, ${p.name}, ${p.category}, ${p.headline}, ${p.description}, ${p.neighborhood},
            ${p.city}, ${p.lat}, ${p.lng}, ${p.altitudeMeters}, ${p.iconEmoji}, ${p.pinColor},
            ${p.model3DType}, ${p.imageUrl || null}, ${p.scheduleText}, ${p.isOpenNow},
            ${p.costType}, ${p.costDetail}, ${p.wheelchairAccessible}, ${p.hasFood},
            ${p.hasParking}, ${p.hasRestrooms}, ${JSON.stringify(p.activities)}::jsonb,
            ${p.requiresBooking}, ${p.bookingUrl || null}, ${p.googleMapsUrl}, ${p.verifiedGoogleMaps}, ${p.active}
          )
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    placesSchemaReady = null;
    throw err;
  });

  return placesSchemaReady;
}

function mapPlaceRow(row: Record<string, unknown>): PlaceRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    category: (row.category as PlaceCategory) || 'monumentos',
    headline: String(row.headline || ''),
    description: String(row.description || ''),
    neighborhood: String(row.neighborhood || ''),
    city: String(row.city || 'Barquisimeto'),
    lat: Number(row.lat),
    lng: Number(row.lng),
    altitudeMeters: Number(row.altitude_meters ?? 30),
    iconEmoji: String(row.icon_emoji || '📍'),
    pinColor: String(row.pin_color || '#007AFF'),
    model3DType: String(row.model_3d_type || 'monumento'),
    imageUrl: row.image_url ? String(row.image_url) : null,
    scheduleText: String(row.schedule_text || 'Abierto al público'),
    isOpenNow: Boolean(row.is_open_now),
    costType: (row.cost_type as 'gratis' | 'pago' | 'reserva') || 'gratis',
    costDetail: String(row.cost_detail || 'Entrada libre'),
    wheelchairAccessible: Boolean(row.wheelchair_accessible),
    hasFood: Boolean(row.has_food),
    hasParking: Boolean(row.has_parking),
    hasRestrooms: Boolean(row.has_restrooms),
    activities: Array.isArray(row.activities) ? (row.activities as string[]) : [],
    requiresBooking: Boolean(row.requires_booking),
    bookingUrl: row.booking_url ? String(row.booking_url) : null,
    googleMapsUrl: String(row.google_maps_url || 'https://maps.google.com'),
    verifiedGoogleMaps: Boolean(row.verified_google_maps),
    active: Boolean(row.active)
  };
}

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const userLat = url.searchParams.has('lat') ? Number(url.searchParams.get('lat')) : null;
    const userLng = url.searchParams.has('lng') ? Number(url.searchParams.get('lng')) : null;

    let places: PlaceRecord[];
    if (!hasDatabase()) {
      places = getSeedPlaces();
    } else {
      await ensurePlacesSchema();
      const sql = getSql();
      const rows = await sql`SELECT * FROM places WHERE active = TRUE`;
      places = rows.map(mapPlaceRow);
    }

    // Si el usuario nos envía su geolocalización satelital real y está lejos de Barquisimeto (> 15 km),
    // proyectar sitios a su alrededor para pruebas en cualquier parte del mundo
    if (userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)) {
      const distToBqto = haversineMeters(userLat, userLng, 10.0704, -69.2991);
      if (distToBqto > 15000) {
        const localCluster = generateGeolocatedPlaces(userLat, userLng);
        places = [...localCluster, ...places];
      }
    }

    if (category && category !== 'todos') {
      places = places.filter((p) => p.category === category);
    }

    return jsonResponse(places);
  } catch (err) {
    console.error('[api/places GET] Error:', err);
    return jsonResponse({ error: 'Error al consultar sitios turísticos.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!hasDatabase()) {
      return jsonResponse({ error: 'Base de datos Neon no conectada.', fallback: true }, 503);
    }
    await ensurePlacesSchema();
    const sql = getSql();
    const body = (await request.json().catch(() => ({}))) as Partial<PlaceRecord>;
    if (!body.name || !body.headline) {
      return jsonResponse({ error: 'Nombre del sitio y titular son obligatorios.' }, 400);
    }

    const id = body.id || `place-${Date.now().toString(36)}`;
    const inserted = await sql`
      INSERT INTO places (
        id, name, category, headline, description, neighborhood, city, lat, lng,
        altitude_meters, icon_emoji, pin_color, model_3d_type, image_url,
        schedule_text, is_open_now, cost_type, cost_detail, wheelchair_accessible,
        has_food, has_parking, has_restrooms, activities, requires_booking,
        booking_url, google_maps_url, verified_google_maps, active
      ) VALUES (
        ${id}, ${body.name.trim()}, ${body.category || 'monumentos'}, ${body.headline.trim()},
        ${(body.description || '').trim()}, ${(body.neighborhood || 'Barquisimeto').trim()},
        ${(body.city || 'Barquisimeto').trim()}, ${Number(body.lat ?? 10.07)}, ${Number(body.lng ?? -69.30)},
        ${Number(body.altitudeMeters ?? 30)}, ${body.iconEmoji || '📍'}, ${body.pinColor || '#007AFF'},
        ${body.model3DType || 'monumento'}, ${body.imageUrl || null},
        ${body.scheduleText || 'Abierto al público'}, ${body.isOpenNow ?? true},
        ${body.costType || 'gratis'}, ${body.costDetail || 'Entrada libre'},
        ${body.wheelchairAccessible ?? true}, ${body.hasFood ?? false},
        ${body.hasParking ?? false}, ${body.hasRestrooms ?? false},
        ${JSON.stringify(body.activities || [])}::jsonb, ${body.requiresBooking ?? false},
        ${body.bookingUrl || null}, ${body.googleMapsUrl || 'https://maps.google.com'},
        ${body.verifiedGoogleMaps ?? true}, ${body.active ?? true}
      )
      RETURNING *
    `;

    return jsonResponse({ success: true, place: mapPlaceRow(inserted[0]) }, 201);
  } catch (err) {
    console.error('[api/places POST] Error:', err);
    return jsonResponse({ error: 'Error al registrar el lugar.' }, 500);
  }
}
