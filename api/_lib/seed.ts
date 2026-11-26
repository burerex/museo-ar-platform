export interface QuietSlot {
  label: string;
  days: number[];
  start: string;
  end: string;
}

export interface CeremonyMode {
  active: boolean;
  behavior: 'mute_only' | 'pause_ar';
  message: string;
  quietHours: QuietSlot[];
}

export interface CeremonyStatus {
  isQuietActive: boolean;
  reason: 'manual' | 'schedule' | null;
  scheduleLabel?: string;
  behavior: 'mute_only' | 'pause_ar';
  message: string;
}

export interface SiteZone {
  id: string;
  name: string;
  beaconId: string | null;
  mindFileUrl: string | null;
  mindUpdatedAt?: string | null;
  mindOutdated?: boolean;
}

export interface MuseumRecord {
  id: string;
  name: string;
  siteType: 'museum' | 'church' | 'monument' | 'partner';
  city: string;
  lat: number | null;
  lng: number | null;
  description: string;
  mindFileUrl: string | null;
  mindUpdatedAt: string | null;
  mindOutdated?: boolean;
  ceremonyMode: CeremonyMode;
  zones: SiteZone[];
  createdAt: string;
  targetsCount?: number;
  ceremonyStatus?: CeremonyStatus;
}

export interface MenuItem {
  label: string;
  detail: string;
}

export interface LanguageGuide {
  title: string;
  transcript: string;
  audioUrl: string | null;
  vttUrl: string | null;
}

export interface RenderConfig {
  videoKeyMode?: 'black' | 'green' | 'none';
  motionMode?: 'spin-float' | 'float' | 'orbit' | 'static';
  aiEffect?: 'none' | 'cosmic-gold' | 'breathing-glow' | 'particles';
  titleOverlay?: string;
}

export interface TargetRecord {
  id: string;
  museumId: string;
  zoneId: string;
  index: number;
  name: string;
  description: string;
  imagePath: string;
  contentType: '3d' | 'image' | 'video' | 'menu';
  mediaUrl: string | null;
  scale: string;
  rotation: string;
  position: string;
  renderConfig?: RenderConfig;
  menuItems: MenuItem[];
  languages: Record<'es' | 'en' | 'pt', LanguageGuide>;
  geo: { lat: number | null; lng: number | null; altitude: number | null };
  pointsReward: number;
  createdAt: string;
}

export function getSeedMuseums(): MuseumRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'museo-arqueologia-yuma-kasti',
      name: 'Pieza Arqueológica Yumá Kastí · Sol y Luna',
      siteType: 'museum',
      city: 'Barquisimeto, Lara',
      lat: 10.0641,
      lng: -69.3183,
      description:
        'Medallón ceremonial precolombino en relieve dual Sol y Luna ("Yumá Kastí"). Apunta la cámara a la pieza sobre la mesa para activar el holograma flotante sin fondo girando en bucle.',
      mindFileUrl: '/demo/yuma-kasti.mind',
      mindUpdatedAt: now,
      mindOutdated: false,
      ceremonyMode: {
        active: false,
        behavior: 'mute_only',
        message: 'Modo silencio de sala arqueológica activo.',
        quietHours: []
      },
      zones: [
        {
          id: 'zona-yuma-mesa',
          name: 'Pieza Principal · Mesa de Exhibición',
          beaconId: 'BEACON-YK-01',
          mindFileUrl: '/demo/yuma-kasti.mind',
          mindUpdatedAt: now
        }
      ],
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
      mindFileUrl: '/demo/santa-rosa-demo.mind',
      mindUpdatedAt: now,
      mindOutdated: false,
      ceremonyMode: {
        active: false,
        behavior: 'mute_only',
        message: 'Actividad religiosa en curso. El audio ha sido silenciado automáticamente; disfruta la guía en subtítulos.',
        quietHours: [
          { label: 'Misa Matutina', days: [0], start: '08:00', end: '09:30' },
          { label: 'Misa Dominical', days: [0], start: '11:00', end: '12:30' }
        ]
      },
      zones: [
        {
          id: 'zona-nave-vitrales',
          name: 'Nave Principal y Vitrales',
          beaconId: 'BEACON-SR-01',
          mindFileUrl: '/demo/santa-rosa-demo.mind',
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
        'Antiguo Hospital La Caridad. Gran colección de artes visuales e historia regional dividida en salas descargables por Wi-Fi.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      mindOutdated: false,
      ceremonyMode: {
        active: false,
        behavior: 'mute_only',
        message: 'Modo silencio activo en esta sala.',
        quietHours: []
      },
      zones: [
        { id: 'mubarq-sala-1', name: 'Sala 1 · Historia y Patrimonio', beaconId: 'BEACON-MB-01', mindFileUrl: null },
        { id: 'mubarq-sala-2', name: 'Sala 2 · Arte Contemporáneo', beaconId: 'BEACON-MB-02', mindFileUrl: null }
      ],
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
        'Monumento mariano cinético en el sector Veragacha. Ideal para experiencia AR en el aire (sin marcador fijo) y vista panorámica.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      mindOutdated: false,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'manto-mirador', name: 'Mirador y Explanada', beaconId: null, mindFileUrl: null }],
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
        'Ícono arquitectónico de 75 metros al oeste de Barquisimeto. Punto urbano preparado para AR espacial y vista 360° de la ciudad.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      mindOutdated: false,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'obelisco-plaza', name: 'Plaza del Obelisco', beaconId: null, mindFileUrl: null }],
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
        'Patrimonio Cultural de la Humanidad. Recorrido patrimonial colonial con audioguías multi-idioma y subtítulos accesibles.',
      mindFileUrl: null,
      mindUpdatedAt: null,
      mindOutdated: false,
      ceremonyMode: { active: false, behavior: 'mute_only', message: '', quietHours: [] },
      zones: [{ id: 'coro-sala-colonial', name: 'Sala Colonial y Arte Sacro', beaconId: 'BEACON-CO-01', mindFileUrl: null }],
      createdAt: now
    }
  ];
}

export function getSeedTargets(): TargetRecord[] {
  const now = new Date().toISOString();
  const yumaLangs: Record<'es' | 'en' | 'pt', LanguageGuide> = {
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
        'You are viewing the Yumá Kastí archaeological medallion, a dual relief sculpture depicting the balance between solar vitality and the nocturnal lunar cycle with geometric stepped motifs.',
      audioUrl: null,
      vttUrl: null
    },
    pt: {
      title: 'Peça Arqueológica Yumá Kastí · Sol e Lua',
      transcript:
        'Você está diante da peça arqueológica Yumá Kastí, um medalhão em relevo dual que simboliza o equilíbrio ancestral entre a luz solar e o ciclo lunar noturno.',
      audioUrl: null,
      vttUrl: null
    }
  };

  const yumaMenu = [
    { label: 'Simbolismo Sol y Luna', detail: 'El hemisferio izquierdo dorado irradia rayos solares flamígeros; el derecho en pátina oscura enmarca estrellas y esferas celestes lunares.' },
    { label: 'Inscripción Yumá Kastí', detail: 'La animación holográfica proyecta partículas orbitales y el nombre ritual en bucle continuo sobre el relieve físico.' },
    { label: 'Conservación sobre Mesa', detail: 'Escaneable directamente sobre mesas vitrina, pedestales o superficies con iluminación natural gracias al mapa binario .mind dual.' }
  ];

  return [
    {
      id: 'target-yuma-kasti-0',
      museumId: 'museo-arqueologia-yuma-kasti',
      zoneId: 'zona-yuma-mesa',
      index: 0,
      name: 'Medallón Arqueológico Yumá Kastí (Pieza)',
      description: 'Video holográfico flotante sin fondo girando en bucle sobre la pieza arqueológica física.',
      imagePath: '/demo/yuma-kasti-target.jpg',
      contentType: 'video',
      mediaUrl: '/demo/yuma-kasti-loop.mp4',
      scale: '1.35 1.35 1.35',
      rotation: '0 0 0',
      position: '0 0 0.22',
      renderConfig: {
        videoKeyMode: 'black',
        motionMode: 'spin-float',
        aiEffect: 'cosmic-gold',
        titleOverlay: 'YUMÁ KASTÍ'
      },
      menuItems: yumaMenu,
      languages: yumaLangs,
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
      description: 'Perfil auxiliar calibrado sobre mesa de exhibición con video flotante sin fondo en bucle.',
      imagePath: '/demo/yuma-kasti-target.jpg',
      contentType: 'video',
      mediaUrl: '/demo/yuma-kasti-loop.mp4',
      scale: '1.35 1.35 1.35',
      rotation: '0 0 0',
      position: '0 0 0.22',
      renderConfig: {
        videoKeyMode: 'black',
        motionMode: 'spin-float',
        aiEffect: 'cosmic-gold',
        titleOverlay: 'YUMÁ KASTÍ'
      },
      menuItems: yumaMenu,
      languages: yumaLangs,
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
      description: 'Pieza 3D interactiva y explicación histórica. Si hay misa/ceremonia, silencia el audio y activa solo subtítulos.',
      imagePath: '/demo/target-obra-1.svg',
      contentType: '3d',
      mediaUrl: 'builtin:sculpture',
      scale: '0.75 0.75 0.75',
      rotation: '0 0 0',
      position: '0 0 0.1',
      menuItems: [
        { label: 'Historia del Templo', detail: 'La Iglesia de Santa Rosa resguarda la venerada imagen de la Divina Pastora desde el siglo XVIII.' },
        { label: 'Simbolismo del Vitral', detail: 'Los tonos dorados y azules representan la luz crepuscular característica de Barquisimeto.' }
      ],
      languages: {
        es: {
          title: 'Vitral Central · Iglesia Santa Rosa',
          transcript:
            'Bienvenido a la Iglesia Santa Rosa en Barquisimeto. Estás observando una experiencia de realidad aumentada pensada para respetar el espacio sagrado. Durante ceremonias o misas, el audio se silencia automáticamente y puedes seguir toda la historia mediante estos subtítulos accesibles.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Central Stained Glass · Santa Rosa Church',
          transcript:
            'Welcome to Santa Rosa Church in Barquisimeto. This augmented reality experience respects sacred activities. During masses or ceremonies, audio is automatically muted and you can follow the full story via these accessible subtitles.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Vitral Central · Igreja Santa Rosa',
          transcript:
            'Bem-vindo à Igreja Santa Rosa em Barquisimeto. Esta experiência de realidade aumentada respeita as celebrações locais. Durante missas ou cerimônias, o áudio é silenciado automaticamente e você pode acompanhar tudo pelas legendas acessíveis.',
          audioUrl: null,
          vttUrl: null
        }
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
      description: 'Menú interactivo flotante con las estaciones de la Iglesia y del Museo Santa Rosa.',
      imagePath: '/demo/target-obra-2.svg',
      contentType: 'menu',
      mediaUrl: null,
      scale: '1.1 1.1 1.1',
      rotation: '0 0 0',
      position: '0 0 0.08',
      menuItems: [
        { label: '14 de Enero (Procesión)', detail: 'Cada 14 de enero millones de devotos acompañan la peregrinación desde Santa Rosa hasta la Catedral de Barquisimeto.' },
        { label: 'Colección de Vestidos', detail: 'En el Museo Santa Rosa se exhiben los trajes históricos ofrendados a la Divina Pastora a lo largo de las décadas.' },
        { label: 'Accesibilidad', detail: 'Guía disponible en Español, Inglés y Portugués con subtítulos de alto contraste.' }
      ],
      languages: {
        es: {
          title: 'Museo Santa Rosa · Menú Interactivo',
          transcript:
            'Explora las tarjetas interactivas en la parte inferior para descubrir la historia de la procesión del 14 de enero y la colección histórica del Museo Santa Rosa.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Santa Rosa Museum · Interactive Menu',
          transcript:
            'Tap the interactive cards below to discover the history of the January 14 procession and the historical collection of the Santa Rosa Museum.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Museu Santa Rosa · Menu Interativo',
          transcript:
            'Toque nos cartões interativos abaixo para conhecer a história da procissão de 14 de janeiro e o acervo histórico do Museu Santa Rosa.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.0682, lng: -69.2774, altitude: null },
      pointsReward: 50,
      createdAt: now
    },
    {
      id: 'target-manto-aire',
      museumId: 'manto-divina-pastora',
      zoneId: 'manto-mirador',
      index: 0,
      name: 'Manto de María · Experiencia en el Aire',
      description: 'Experiencia espacial en el aire para el Monumento Manto de María Divina Pastora.',
      imagePath: '/demo/target-obra-1.svg',
      contentType: '3d',
      mediaUrl: 'builtin:sculpture',
      scale: '0.85 0.85 0.85',
      rotation: '0 0 0',
      position: '0 0 0.1',
      menuItems: [
        { label: 'Datos del Monumento', detail: 'Inaugurado en 2016, supera los 60 metros de altura y es una obra de arte cinético visible desde toda la ciudad.' },
        { label: 'Vista Panorámica', detail: 'Desde el mirador se divisa el valle del río Turbio y el pueblo de Santa Rosa.' }
      ],
      languages: {
        es: {
          title: 'Monumento Manto de María Divina Pastora',
          transcript:
            'Estás ante el Monumento Manto de María Divina Pastora en Barquisimeto, una monumental obra cinética formada por miles de tubos suspendidos.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Manto de María Divina Pastora Monument',
          transcript: 'You are standing before the Manto de María Monument in Barquisimeto, a kinetic artwork visible across the city.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Monumento Manto de Maria Divina Pastora',
          transcript: 'Você está diante do Monumento Manto de Maria em Barquisimeto, uma obra cinética monumental.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.088, lng: -69.2913, altitude: null },
      pointsReward: 75,
      createdAt: now
    },
    {
      id: 'target-obelisco-aire',
      museumId: 'obelisco-barquisimeto',
      zoneId: 'obelisco-plaza',
      index: 0,
      name: 'Obelisco de Barquisimeto · Símbolo Urbano',
      description: 'Historia interactiva del Obelisco de Barquisimeto en realidad aumentada.',
      imagePath: '/demo/target-obra-2.svg',
      contentType: 'menu',
      mediaUrl: null,
      scale: '1 1 1',
      rotation: '0 0 0',
      position: '0 0 0.08',
      menuItems: [
        { label: 'Construcción (1952)', detail: 'Erigido para conmemorar los 400 años de la fundación de Nueva Segovia de Barquisimeto.' },
        { label: 'Altura y Mirador', detail: 'Con 75 metros de altura, es uno de los íconos más reconocidos del occidente venezolano.' }
      ],
      languages: {
        es: {
          title: 'Obelisco de Barquisimeto',
          transcript: 'El Obelisco de Barquisimeto fue inaugurado en 1952 por el cuatricentenario de la ciudad.',
          audioUrl: null,
          vttUrl: null
        },
        en: {
          title: 'Barquisimeto Obelisk',
          transcript: 'The Barquisimeto Obelisk was inaugurated in 1952 for the city’s 400th anniversary.',
          audioUrl: null,
          vttUrl: null
        },
        pt: {
          title: 'Obelisco de Barquisimeto',
          transcript: 'O Obelisco de Barquisimeto foi inaugurado em 1952 para celebrar os 400 anos da cidade.',
          audioUrl: null,
          vttUrl: null
        }
      },
      geo: { lat: 10.0677, lng: -69.3627, altitude: null },
      pointsReward: 60,
      createdAt: now
    }
  ];
}
