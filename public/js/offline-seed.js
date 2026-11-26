(() => {
  const now = new Date().toISOString();

  const YUMA_LANGS = {
    es: {
      title: 'Pieza Arqueológica Yumá Kastí · Sol y Luna',
      transcript:
        'Estás contemplando la pieza arqueológica Yumá Kastí, un medallón dual en relieve que representa la unión armónica entre la energía solar y la fase lunar nocturna. Sus trazos geométricos escalonados simbolizan el ciclo del tiempo, las cosechas y la astronomía ancestral.',
      audioUrl: null,
      vttUrl: null
    },
    en: {
      title: 'Yumá Kastí Archaeological Piece · Sun & Moon',
      transcript:
        'You are viewing the Yumá Kastí archaeological medallion, a dual relief sculpture depicting the balance between solar vitality and the nocturnal lunar cycle.',
      audioUrl: null,
      vttUrl: null
    },
    pt: {
      title: 'Peça Arqueológica Yumá Kastí · Sol e Lua',
      transcript:
        'Você está diante da peça arqueológica Yumá Kastí, um medalhão em relevo dual que simboliza o equilíbrio ancestral entre a luz solar e o ciclo lunar.',
      audioUrl: null,
      vttUrl: null
    }
  };

  const YUMA_MENU = [
    {
      label: 'Simbolismo Sol y Luna',
      detail: 'El hemisferio izquierdo dorado irradia rayos solares flamígeros; el derecho en pátina oscura enmarca estrellas y esferas celestes lunares.'
    },
    {
      label: 'Holograma Yumá Kastí en Loop',
      detail: 'Video flotante sin fondo proyectado con partículas orbitales continuas sobre la pieza física en mesa.'
    },
    {
      label: 'Conservación sobre Mesa',
      detail: 'Mapa binario .mind dual calibrado para mesas vitrina, pedestales e iluminación natural.'
    }
  ];

  window.OFFLINE_SEED = {
    museums: [
      {
        id: 'museo-arqueologia-yuma-kasti',
        name: 'Pieza Arqueológica Yumá Kastí · Sol y Luna',
        siteType: 'museum',
        city: 'Barquisimeto, Lara',
        lat: 10.0641,
        lng: -69.3183,
        description:
          'Medallón ceremonial precolombino Sol y Luna ("Yumá Kastí"). Apunta a la pieza sobre la mesa para activar el video holográfico sin fondo girando en bucle.',
        mindFileUrl: './demo/yuma-kasti.mind',
        mindUpdatedAt: now,
        mindOutdated: false,
        ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [
          {
            id: 'zona-yuma-mesa',
            name: 'Pieza Principal · Mesa de Exhibición',
            beaconId: 'BEACON-YK-01',
            mindFileUrl: './demo/yuma-kasti.mind',
            mindUpdatedAt: now
          }
        ],
        targetsCount: 2,
        createdAt: now
      },
      {
        id: 'iglesia-museo-santa-rosa',
        name: 'Iglesia y Museo Santa Rosa',
        siteType: 'church',
        city: 'Barquisimeto, Lara',
        lat: 10.0681,
        lng: -69.2775,
        description:
          'Santuario de la Divina Pastora y Museo Santa Rosa. Incluye control de Modo Ceremonia/Silencio, vitrales, esculturas y salas divididas por zonas.',
        mindFileUrl: './demo/santa-rosa-demo.mind',
        mindUpdatedAt: now,
        mindOutdated: false,
        ceremonyMode: {
          active: false,
          behavior: 'mute_only',
          message: 'Actividad religiosa en curso. Audio silenciado automáticamente; guía disponible en subtítulos.',
          quietHours: []
        },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [
          {
            id: 'zona-nave-vitrales',
            name: 'Nave Principal y Vitrales',
            beaconId: 'BEACON-SR-01',
            mindFileUrl: './demo/santa-rosa-demo.mind',
            mindUpdatedAt: now
          },
          {
            id: 'zona-museo-santa-rosa',
            name: 'Museo Santa Rosa (Piezas e Historia)',
            beaconId: 'BEACON-SR-02',
            mindFileUrl: null,
            mindUpdatedAt: null
          }
        ],
        targetsCount: 2,
        createdAt: now
      },
      {
        id: 'museo-de-barquisimeto',
        name: 'Museo de Barquisimeto (MUBARQ)',
        siteType: 'museum',
        city: 'Barquisimeto, Lara',
        lat: 10.0637,
        lng: -69.3183,
        description:
          'Antiguo Hospital La Caridad. Gran colección de artes visuales, piezas arqueológicas e historia regional dividida en salas.',
        mindFileUrl: null,
        mindUpdatedAt: null,
        mindOutdated: false,
        ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [
          { id: 'mubarq-sala-1', name: 'Sala 1 · Historia y Arqueología', beaconId: 'BEACON-MB-01', mindFileUrl: null },
          { id: 'mubarq-sala-2', name: 'Sala 2 · Arte Contemporáneo', beaconId: 'BEACON-MB-02', mindFileUrl: null }
        ],
        targetsCount: 0,
        createdAt: now
      },
      {
        id: 'manto-divina-pastora',
        name: 'Monumento Manto de María Divina Pastora',
        siteType: 'monument',
        city: 'Barquisimeto, Lara',
        lat: 10.088,
        lng: -69.2913,
        description:
          'Monumento mariano cinético en el sector Veragacha. Experiencia AR espacial en el aire y mirador panorámico.',
        mindFileUrl: null,
        mindUpdatedAt: null,
        mindOutdated: false,
        ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [{ id: 'manto-mirador', name: 'Mirador y Explanada', beaconId: null, mindFileUrl: null }],
        targetsCount: 1,
        createdAt: now
      },
      {
        id: 'obelisco-barquisimeto',
        name: 'Obelisco de Barquisimeto',
        siteType: 'monument',
        city: 'Barquisimeto, Lara',
        lat: 10.0677,
        lng: -69.3627,
        description:
          'Ícono arquitectónico de 75 metros al oeste de Barquisimeto preparado para AR espacial.',
        mindFileUrl: null,
        mindUpdatedAt: null,
        mindOutdated: false,
        ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [{ id: 'obelisco-plaza', name: 'Plaza del Obelisco', beaconId: null, mindFileUrl: null }],
        targetsCount: 1,
        createdAt: now
      },
      {
        id: 'museo-de-coro',
        name: 'Museo de Coro · Centro Histórico',
        siteType: 'museum',
        city: 'Coro, Falcón',
        lat: 11.4094,
        lng: -69.6796,
        description:
          'Patrimonio Cultural de la Humanidad UNESCO. Recorrido patrimonial colonial con audioguías multi-idioma.',
        mindFileUrl: null,
        mindUpdatedAt: null,
        mindOutdated: false,
        ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
        ceremonyStatus: { isQuietActive: false, reason: null, behavior: 'mute_only', message: '' },
        zones: [{ id: 'coro-sala-colonial', name: 'Sala Colonial y Arte Sacro', beaconId: 'BEACON-CO-01', mindFileUrl: null }],
        targetsCount: 0,
        createdAt: now
      }
    ],
    targets: [
      {
        id: 'target-yuma-kasti-0',
        museumId: 'museo-arqueologia-yuma-kasti',
        zoneId: 'zona-yuma-mesa',
        index: 0,
        name: 'Medallón Arqueológico Yumá Kastí (Pieza)',
        description: 'Video holográfico flotante sin fondo girando en bucle sobre la pieza física.',
        imagePath: './demo/yuma-kasti-target.jpg',
        contentType: 'video',
        mediaUrl: './demo/yuma-kasti-loop.mp4',
        scale: '1.35 1.35 1.35',
        rotation: '0 0 0',
        position: '0 0 0.22',
        renderConfig: { videoKeyMode: 'black', motionMode: 'spin-float', aiEffect: 'cosmic-gold', titleOverlay: 'YUMÁ KASTÍ' },
        menuItems: YUMA_MENU,
        languages: YUMA_LANGS,
        geo: { lat: 10.0641, lng: -69.3183, altitude: 560 },
        pointsReward: 100,
        createdAt: now
      },
      {
        id: 'target-yuma-kasti-1',
        museumId: 'museo-arqueologia-yuma-kasti',
        zoneId: 'zona-yuma-mesa',
        index: 1,
        name: 'Medallón Yumá Kastí (Vista Mesa)',
        description: 'Perfil auxiliar calibrado sobre mesa de exhibición.',
        imagePath: './demo/yuma-kasti-target.jpg',
        contentType: 'video',
        mediaUrl: './demo/yuma-kasti-loop.mp4',
        scale: '1.35 1.35 1.35',
        rotation: '0 0 0',
        position: '0 0 0.22',
        renderConfig: { videoKeyMode: 'black', motionMode: 'spin-float', aiEffect: 'cosmic-gold', titleOverlay: 'YUMÁ KASTÍ' },
        menuItems: YUMA_MENU,
        languages: YUMA_LANGS,
        geo: { lat: 10.0641, lng: -69.3183, altitude: 560 },
        pointsReward: 100,
        createdAt: now
      },
      {
        id: 'target-sr-vitral-1',
        museumId: 'iglesia-museo-santa-rosa',
        zoneId: 'zona-nave-vitrales',
        index: 0,
        name: 'Vitral Central · Divina Pastora',
        description: 'Pieza 3D interactiva y explicación histórica del Santuario de Santa Rosa.',
        imagePath: './demo/target-obra-1.svg',
        contentType: '3d',
        mediaUrl: 'builtin:sculpture',
        scale: '0.75 0.75 0.75',
        rotation: '0 0 0',
        position: '0 0 0.06',
        renderConfig: {},
        menuItems: [
          { label: 'Historia del Templo', detail: 'La Iglesia de Santa Rosa resguarda la venerada imagen de la Divina Pastora desde el siglo XVIII.' },
          { label: 'Simbolismo del Vitral', detail: 'Los tonos dorados y azules representan la luz crepuscular característica de Barquisimeto.' }
        ],
        languages: {
          es: { title: 'Vitral Central · Iglesia Santa Rosa', transcript: 'Bienvenido a la Iglesia Santa Rosa en Barquisimeto.', audioUrl: null, vttUrl: null },
          en: { title: 'Central Stained Glass · Santa Rosa Church', transcript: 'Welcome to Santa Rosa Church in Barquisimeto.', audioUrl: null, vttUrl: null },
          pt: { title: 'Vitral Central · Igreja Santa Rosa', transcript: 'Bem-vindo à Igreja Santa Rosa em Barquisimeto.', audioUrl: null, vttUrl: null }
        },
        geo: { lat: 10.0681, lng: -69.2775, altitude: null },
        pointsReward: 50,
        createdAt: now
      },
      {
        id: 'target-sr-menu-2',
        museumId: 'iglesia-museo-santa-rosa',
        zoneId: 'zona-nave-vitrales',
        index: 1,
        name: 'Recorrido Museo Santa Rosa (Menú AR)',
        description: 'Menú interactivo flotante con las estaciones del templo.',
        imagePath: './demo/target-obra-2.svg',
        contentType: 'menu',
        mediaUrl: null,
        scale: '1.1 1.1 1.1',
        rotation: '0 0 0',
        position: '0 0 0.08',
        renderConfig: {},
        menuItems: [
          { label: '14 de Enero (Procesión)', detail: 'Cada 14 de enero millones de devotos acompañan la peregrinación hasta la Catedral.' },
          { label: 'Colección de Vestidos', detail: 'En el Museo Santa Rosa se exhiben los trajes históricos ofrendados a la Divina Pastora.' }
        ],
        languages: {
          es: { title: 'Museo Santa Rosa · Menú Interactivo', transcript: 'Explora las tarjetas interactivas en la parte inferior.', audioUrl: null, vttUrl: null },
          en: { title: 'Santa Rosa Museum · Interactive Menu', transcript: 'Tap the interactive cards below.', audioUrl: null, vttUrl: null },
          pt: { title: 'Museu Santa Rosa · Menu Interativo', transcript: 'Toque nos cartões interativos abaixo.', audioUrl: null, vttUrl: null }
        },
        geo: { lat: 10.0682, lng: -69.2774, altitude: null },
        pointsReward: 50,
        createdAt: now
      }
    ],
    sponsors: [
      {
        id: 'sp-yuma-kasti',
        name: 'Exhibición Arqueológica Yumá Kastí',
        tagline: 'Pieza ceremonial Sol y Luna con holograma flotante sin fondo en AR',
        ctaText: 'Escanear Pieza AR',
        ctaUrl: './ar.html?museumId=museo-arqueologia-yuma-kasti',
        city: 'Barquisimeto',
        badge: 'ARQUEOLOGÍA AR',
        imageUrl: './demo/yuma-kasti-target.jpg'
      },
      {
        id: 'sp-pertutti',
        name: 'Hamburguesas Pertutti',
        tagline: '2x1 en Hamburguesas Doble Smash en Nueva Segovia · Pedido en línea',
        ctaText: 'Ver en Cazador',
        ctaUrl: './cazador.html',
        city: 'Barquisimeto',
        badge: 'DESTACADO',
        imageUrl: './demo/burger-clean.jpg'
      },
      {
        id: 'sp-mipedido',
        name: 'MiPedidoDigital.online',
        tagline: 'Carta digital y delivery autogestionado para comercios locales',
        ctaText: 'Visitar Sitio',
        ctaUrl: 'https://MiPedidoDigital.online',
        city: 'Barquisimeto',
        badge: 'COMERCIO'
      },
      {
        id: 'sp-pagomaster',
        name: 'PagoMaster',
        tagline: 'Pagos con Pago Móvil, Zelle y tarjetas integrados en pedidos AR',
        ctaText: 'Ver Comercios',
        ctaUrl: './cazador.html',
        city: 'Barquisimeto',
        badge: 'PAGOS'
      }
    ],
    promos: [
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
        priceUsd: 8.5,
        originalPriceUsd: 17.0,
        planTier: 'vip',
        pinColor: '#E11D48',
        iconEmoji: '🍔',
        imageUrl: './demo/burger-clean.jpg',
        menuItems: [
          { id: 'pt-1', name: 'Promo 2x1 Pertutti Clásica', description: '2 hamburguesas brioche con carne smash.', priceUsd: 8.5, tag: '2X1' }
        ],
        miPedidoUrl: 'https://MiPedidoDigital.online/pertutti',
        whatsappPhone: '584145550101',
        pagoMasterEnabled: true,
        active: true
      }
    ],
    places: [
      {
        id: 'place-manto-maria',
        name: 'Monumento Manto de María Divina Pastora',
        category: 'monumentos',
        headline: 'MIRADOR 360° · ESCULTURA CINÉTICA',
        description: 'Monumento mariano cinético en Colina del Viento con mirador panorámico de 62 metros.',
        neighborhood: 'Colina del Viento, Sector Veragacha',
        city: 'Barquisimeto',
        lat: 10.0580,
        lng: -69.2620,
        pinColor: '#007AFF',
        iconEmoji: '🗿',
        scheduleText: 'Jueves a Domingo: 10:00 AM - 6:30 PM',
        isOpenNow: true,
        costType: 'gratis',
        costDetail: 'Acceso gratuito',
        wheelchairAccessible: true,
        hasFood: true,
        hasParking: true,
        hasRestrooms: true,
        activities: ['Mirador 360°', 'Fotografía panorámica', 'Recorrido guiado'],
        googleMapsUrl: 'https://maps.google.com/?q=Monumento+Manto+de+Maria+Divina+Pastora'
      }
    ]
  };
})();
