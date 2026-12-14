export type FrameCategory = 'acetato' | 'titanio' | 'sol';

export interface FrameCaliper {
  lensWidth: number;
  bridge: number;
  temple: number;
  totalWidth: number;
  lensHeight: number;
}

export interface FrameItem {
  id: string;
  name: string;
  subtitle: string;
  categories: FrameCategory[];
  material: string;
  origin: string;
  colorName: string;
  swatchHex: string;
  priceMxn: number;
  caliper: FrameCaliper;
  caliperLabel: string;
  fit: 'Rostro estrecho a medio' | 'Rostro medio' | 'Rostro medio a amplio';
  batch: string;
  image: string;
  imageAlt: string;
  story: string;
  defaultLensId: string;
  isSunDefault?: boolean;
}

export interface LensOption {
  id: string;
  name: string;
  indexLabel: string;
  priceMxn: number;
  summary: string;
  transmittance: string;
  tintCss: string;
  tintBorderCss: string;
  badgeText: string;
}

export interface BookingService {
  id: string;
  name: string;
  durationMinutes: number;
  priceLabel: string;
  description: string;
}

export interface Specialist {
  id: string;
  name: string;
  role: string;
  shortName: string;
}

export interface WorkshopStage {
  id: string;
  stepLabel: string;
  title: string;
  body: string;
  detail: string;
  image: string;
  imageAlt: string;
  caption: string;
}

export const CURRENCY_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});

export function formatMxn(amount: number): string {
  return `${CURRENCY_FORMATTER.format(amount)} MXN`;
}

export const FRAMES: readonly FrameItem[] = [
  {
    id: 'alameda',
    name: 'Alameda',
    subtitle: 'Acetato verde botella',
    categories: ['acetato'],
    material: 'Acetato de celulosa Mazzucchelli de 8 mm',
    origin: 'Lámina curada en Italia · bisagra de 5 barriles',
    colorName: 'Verde botella translúcido',
    swatchHex: '#1E4D3B',
    priceMxn: 4400,
    caliper: {
      lensWidth: 47,
      bridge: 21,
      temple: 145,
      totalWidth: 136,
      lensHeight: 41,
    },
    caliperLabel: '47 □ 21 — 145 mm',
    fit: 'Rostro estrecho a medio',
    batch: 'Lote 04 · 60 piezas',
    image: './images/frame-alameda.webp',
    imageAlt:
      'Armazón óptico Alameda en acetato verde botella translúcido sobre losa de travertino natural',
    story:
      'Silueta panto con puente tipo cerradura tallado a mano. El frente de 8 mm distribuye el peso de micas graduadas sin sobrecargar el dorso nasal.',
    defaultLensId: 'organico-160',
  },
  {
    id: 'colima',
    name: 'Colima',
    subtitle: 'Acetato azul pizarra',
    categories: ['acetato'],
    material: 'Acetato Mazzucchelli pulido en tambor de haya',
    origin: 'Alma metálica grabada · remache pasante',
    colorName: 'Azul pizarra mineral',
    swatchHex: '#253D52',
    priceMxn: 4600,
    caliper: {
      lensWidth: 49,
      bridge: 20,
      temple: 145,
      totalWidth: 140,
      lensHeight: 40,
    },
    caliperLabel: '49 □ 20 — 145 mm',
    fit: 'Rostro medio',
    batch: 'Lote 04 · 60 piezas',
    image: './images/frame-colima.webp',
    imageAlt:
      'Armazón óptico Colima en acetato azul pizarra con perfil biselado sobre superficie mineral',
    story:
      'Geometría rectangular suavizada con bisel frontal a 35 grados. Pensado para jornadas largas de lectura y pantalla con campo visual amplio.',
    defaultLensId: 'organico-160',
  },
  {
    id: 'orizaba',
    name: 'Orizaba',
    subtitle: 'Titanio beta de Sabae',
    categories: ['titanio'],
    material: 'Titanio beta japonés hipoalergénico sin níquel',
    origin: 'Forjado en Sabae, Fukui · 11.4 g sin micas',
    colorName: 'Titanio cepillado mate',
    swatchHex: '#7A8388',
    priceMxn: 5400,
    caliper: {
      lensWidth: 46,
      bridge: 22,
      temple: 142,
      totalWidth: 134,
      lensHeight: 42,
    },
    caliperLabel: '46 □ 22 — 142 mm',
    fit: 'Rostro estrecho a medio',
    batch: 'Lote 02 · 45 piezas',
    image: './images/frame-orizaba.webp',
    imageAlt:
      'Armazón Orizaba en titanio beta japonés cepillado mate con puente cilíndrico delgado',
    story:
      'Aro continuo de 1.8 mm con plaquetas de titanio sólido que no amarillean. Su elasticidad en varilla absorbe tensión y aloja graduaciones altas con grosor mínimo.',
    defaultLensId: 'alto-indice-167',
  },
  {
    id: 'tlaxcala',
    name: 'Tlaxcala Sol',
    subtitle: 'Acetato carey expreso + G-15',
    categories: ['acetato', 'sol'],
    material: 'Acetato carey profundo con lente solar mineral',
    origin: 'Montaje en Roma Norte · filtro UV400',
    colorName: 'Carey expreso y verde G-15',
    swatchHex: '#4E3829',
    priceMxn: 4900,
    caliper: {
      lensWidth: 50,
      bridge: 21,
      temple: 145,
      totalWidth: 143,
      lensHeight: 43,
    },
    caliperLabel: '50 □ 21 — 145 mm',
    fit: 'Rostro medio a amplio',
    batch: 'Lote 03 · 50 piezas',
    image: './images/frame-tlaxcala.webp',
    imageAlt:
      'Lentes de sol Tlaxcala en acetato carey oscuro equipados con micas minerales verde G-15',
    story:
      'Frente arquitectónico de cobertura generosa con micas verde botella G-15 que conservan la fidelidad cromática bajo el sol directo de la ciudad. Graduable a tu receta.',
    defaultLensId: 'verde-g15',
    isSunDefault: true,
  },
  {
    id: 'merida',
    name: 'Mérida',
    subtitle: 'Titanio octogonal cobalto',
    categories: ['titanio'],
    material: 'Titanio beta con aro lacado cobalto mineral',
    origin: 'Forjado en Sabae · lacado al horno',
    colorName: 'Plata pizarra y cobalto',
    swatchHex: '#1B49C4',
    priceMxn: 5600,
    caliper: {
      lensWidth: 48,
      bridge: 20,
      temple: 145,
      totalWidth: 137,
      lensHeight: 41,
    },
    caliperLabel: '48 □ 20 — 145 mm',
    fit: 'Rostro medio',
    batch: 'Lote 02 · 40 piezas',
    image: './images/frame-merida.webp',
    imageAlt:
      'Armazón octogonal Mérida en titanio beta con borde frontal lacado en azul cobalto',
    story:
      'Faceta octogonal de líneas nítidas con un filo lacado en azul cobalto visible solo al girar el perfil. Equilibrio ultraligero para uso diario continuo.',
    defaultLensId: 'organico-160',
  },
  {
    id: 'zacatecas',
    name: 'Zacatecas Sol',
    subtitle: 'Acetato hueso ahumado + cobalto',
    categories: ['acetato', 'sol'],
    material: 'Acetato cristal ahumado con lente polarizada',
    origin: 'Lámina estacionada 18 meses · polarizado óptico',
    colorName: 'Hueso ahumado y azul cobalto',
    swatchHex: '#A7A396',
    priceMxn: 5100,
    caliper: {
      lensWidth: 51,
      bridge: 20,
      temple: 145,
      totalWidth: 144,
      lensHeight: 42,
    },
    caliperLabel: '51 □ 20 — 145 mm',
    fit: 'Rostro medio a amplio',
    batch: 'Lote 03 · 50 piezas',
    image: './images/frame-zacatecas.webp',
    imageAlt:
      'Lentes de sol Zacatecas en acetato hueso ahumado translúcido con micas polarizadas azul cobalto',
    story:
      'Aro amplio de presencia serena en acetato tono piedra caliza translúcida, emparejado con filtro cobalto polarizado que elimina reflejos sobre asfalto y ventanales.',
    defaultLensId: 'cobalto-pol',
    isSunDefault: true,
  },
] as const;

export const FRAMES_BY_ID: Readonly<Record<string, FrameItem>> = Object.fromEntries(
  FRAMES.map((frame) => [frame.id, frame])
);

export const LENS_OPTIONS: readonly LensOption[] = [
  {
    id: 'organico-160',
    name: 'Orgánico 1.60 AR',
    indexLabel: 'n = 1.60 · Antirreflejante neutro',
    priceMxn: 1400,
    summary:
      'Mica delgada con tratamiento oleofóbico y antirreflejante neutro sin reflejo verde agresivo. Ideal hasta ±3.50 D.',
    transmittance: '99.1% transmisión',
    tintCss: 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.85), rgba(218, 228, 236, 0.38) 65%, rgba(27, 73, 196, 0.12))',
    tintBorderCss: 'rgba(18, 30, 36, 0.25)',
    badgeText: 'Uso diario',
  },
  {
    id: 'alto-indice-167',
    name: 'Alto índice 1.67 AR',
    indexLabel: 'n = 1.67 · Asférico ultraligero',
    priceMxn: 2300,
    summary:
      'Diseño asférico que reduce espesor lateral y distorsión periférica en graduaciones medias y altas.',
    transmittance: '98.8% transmisión',
    tintCss: 'radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.9), rgba(212, 224, 240, 0.45) 60%, rgba(27, 73, 196, 0.16))',
    tintBorderCss: 'rgba(27, 73, 196, 0.38)',
    badgeText: 'Graduación alta',
  },
  {
    id: 'verde-g15',
    name: 'Verde Mineral G-15 Solar',
    indexLabel: 'UV400 · Categoría 3',
    priceMxn: 1800,
    summary:
      'Tinte verde botella clásico con antirreflejante en cara interna. Atenúa el deslumbramiento conservando tonos naturales.',
    transmittance: '15% transmisión solar',
    tintCss: 'radial-gradient(circle at 32% 26%, rgba(74, 134, 108, 0.78), rgba(30, 77, 59, 0.92) 72%, rgba(18, 44, 34, 0.96))',
    tintBorderCss: 'rgba(30, 77, 59, 0.65)',
    badgeText: 'Solar mineral',
  },
  {
    id: 'ambar-foto',
    name: 'Ámbar Fotocromático',
    indexLabel: 'n = 1.60 · Transición UV inteligente',
    priceMxn: 2900,
    summary:
      'Completamente clara en interiores; reacciona a la radiación UV exterior hacia un filtro ámbar cálido de alto contraste.',
    transmittance: '94% → 18% adaptable',
    tintCss: 'radial-gradient(circle at 32% 26%, rgba(240, 214, 162, 0.72), rgba(164, 118, 58, 0.82) 72%, rgba(92, 62, 26, 0.9))',
    tintBorderCss: 'rgba(138, 96, 42, 0.55)',
    badgeText: 'Interior y exterior',
  },
  {
    id: 'cobalto-pol',
    name: 'Cobalto Polarizado',
    indexLabel: 'UV400 · Polarización horizontal',
    priceMxn: 2100,
    summary:
      'Filtro polarizado en tono cobalto profundo para manejo urbano, reflejos de pavimento y luz de mediodía.',
    transmittance: '14% transmisión polarizada',
    tintCss: 'radial-gradient(circle at 32% 26%, rgba(86, 128, 224, 0.78), rgba(27, 73, 196, 0.92) 70%, rgba(16, 40, 112, 0.96))',
    tintBorderCss: 'rgba(27, 73, 196, 0.65)',
    badgeText: 'Antirreflejo urbano',
  },
] as const;

export const LENS_BY_ID: Readonly<Record<string, LensOption>> = Object.fromEntries(
  LENS_OPTIONS.map((lens) => [lens.id, lens])
);

export const BOOKING_SERVICES: readonly BookingService[] = [
  {
    id: 'examen-integral',
    name: 'Examen optométrico integral',
    durationMinutes: 45,
    priceLabel: '$650 MXN',
    description:
      'Retinoscopía, topografía corneal, equilibrio binocular y prueba en luz natural. Bonificable al adquirir armazón.',
  },
  {
    id: 'asesoria-visagismo',
    name: 'Asesoría de montura y visagismo',
    durationMinutes: 30,
    priceLabel: 'Cortesía',
    description:
      'Selección guiada según ancho de puente, distancia interpupilar y peso de tu graduación actual.',
  },
  {
    id: 'ajuste-taller',
    name: 'Ajuste y servicio de taller',
    durationMinutes: 20,
    priceLabel: 'Sin costo en piezas Solano',
    description:
      'Calibración térmica de varillas, limpieza ultrasónica y cambio de plaquetas en banco.',
  },
] as const;

export const SERVICES_BY_ID: Readonly<Record<string, BookingService>> = Object.fromEntries(
  BOOKING_SERVICES.map((service) => [service.id, service])
);

export const SPECIALISTS: readonly Specialist[] = [
  {
    id: 'disponible',
    name: 'Primer especialista disponible',
    shortName: 'Primer disponible',
    role: 'Asignación según disponibilidad del gabinete y taller',
  },
  {
    id: 'mariana-salgado',
    name: 'Opt. Mariana Salgado',
    shortName: 'Mariana Salgado',
    role: 'Dirección clínica y optometría binocular',
  },
  {
    id: 'esteban-cuevas',
    name: 'Esteban Cuevas',
    shortName: 'Esteban Cuevas',
    role: 'Taller de monturas y ajuste térmico',
  },
] as const;

export const SPECIALISTS_BY_ID: Readonly<Record<string, Specialist>> = Object.fromEntries(
  SPECIALISTS.map((s) => [s.id, s])
);

export const WORKSHOP_STAGES: readonly WorkshopStage[] = [
  {
    id: 'materia',
    stepLabel: 'Etapa 1 de 4',
    title: 'Placas curadas y titanio sin níquel',
    body: 'Partimos de láminas de acetato de celulosa estacionadas dieciocho meses para evitar deformaciones con el calor de la ciudad, junto con varillas de titanio beta forjado en Sabae.',
    detail: 'Bisagras remachadas de cinco barriles y tornillería con sello de teflón.',
    image: './images/craft-workshop.webp',
    imageAlt:
      'Banco de taller óptico con herramientas de latón, pinzas de calibración y armazones de acetato',
    caption: 'Banco de montaje · Colima 184',
  },
  {
    id: 'gabinete',
    stepLabel: 'Etapa 2 de 4',
    title: 'Cuarenta y cinco minutos de gabinete clínico',
    body: 'La consulta inicia con retinoscopía objetiva y topografía corneal, sigue con pruebas binoculares para lectura y pantalla, y concluye comprobando la graduación junto a la ventana en luz natural.',
    detail: 'Entregamos tu receta escrita completa aunque decidas ordenar tus micas después.',
    image: './images/craft-optometry.webp',
    imageAlt:
      'Gabinete de optometría clínica con foróptero de precisión y caja de lentes de prueba en luz natural',
    caption: 'Gabinete clínico · Refracción binocular',
  },
  {
    id: 'centrado',
    stepLabel: 'Etapa 3 de 4',
    title: 'Centrado pupilar y tallado de precisión',
    body: 'Una vez elegido el armazón, marcamos altura óptica, distancia interpupilar y ángulo pantoscópico directamente sobre el frente ya equilibrado en tu rostro.',
    detail: 'Controlamos tensión en aro con polariscopio para prevenir microfracturas en el borde.',
    image: './images/craft-workshop.webp',
    imageAlt:
      'Verificación manual de centrado y ajuste de bisagras en el taller de Óptica Solano',
    caption: 'Control de tensión · Polariscopio',
  },
  {
    id: 'entrega',
    stepLabel: 'Etapa 4 de 4',
    title: 'Ajuste térmico en persona y cuidado continuo',
    body: 'Durante la entrega calentamos las terminales en arena de cuarzo para copiar la curvatura detrás de tus orejas. Tu par incluye limpieza ultrasónica y reajustes en taller sin vencimiento.',
    detail: 'Entrega en cinco a siete días hábiles en nuestra casa de la Roma Norte.',
    image: './images/studio-roma.webp',
    imageAlt:
      'Interior luminoso de Óptica Solano en Colima 184, Roma Norte, con mesas de travertino y vitrinas abiertas',
    caption: 'Sala de prueba · Roma Norte',
  },
] as const;

export const STUDIO_INFO = {
  name: 'Óptica Solano',
  addressLine: 'Colima 184, Planta Baja, entre Orizaba y Córdoba, Roma Norte, 06700 CDMX',
  phoneDisplay: '+52 55 4189 2300',
  phoneWhatsApp: '525541892300',
  email: 'hola@opticasolano.mx',
  instagram: '@opticasolano.mx',
} as const;
