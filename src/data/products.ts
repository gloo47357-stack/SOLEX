import { Product, ProductImageView, ProductVariant } from '../types/product';

export const SHOE_ASSETS = {
  lifestyle: '/src/assets/images/shoe_street_lifestyle_1796383019736.jpg',
  basketball: '/src/assets/images/shoe_court_basketball_1796383020210.jpg',
  trail: '/src/assets/images/shoe_trail_hybrid_1796383020592.jpg',
  trainer: '/src/assets/images/shoe_knit_trainer_1796383021071.jpg',
  airmax: '/src/assets/images/sportswear_air_max_1796814042549.jpg',
  dunk: '/src/assets/images/sportswear_dunk_low_1796814042986.jpg',
  vomero: '/src/assets/images/sportswear_vomero_runner_1796814043824.jpg',
} as const;

const VARIANT_PALETTE = [
  { id: 'black', color: 'Black', hex: '#171717' },
  { id: 'white', color: 'White', hex: '#F4F4F6' },
  { id: 'charcoal', color: 'Charcoal', hex: '#363A42' },
  { id: 'grey', color: 'Grey', hex: '#71717A' },
  { id: 'orange', color: 'Orange', hex: '#EA580C' },
] as const;

type SilhouetteKey =
  | 'lifestyle'
  | 'basketball'
  | 'trail'
  | 'trainer'
  | 'airmax'
  | 'dunk'
  | 'vomero';
type StandardColorId = (typeof VARIANT_PALETTE)[number]['id'];

function resolveSilhouetteKey(primarySrc: string): SilhouetteKey {
  if (primarySrc === SHOE_ASSETS.airmax || primarySrc.includes('/airmax/')) {
    return 'airmax';
  }
  if (primarySrc === SHOE_ASSETS.dunk || primarySrc.includes('/dunk/')) {
    return 'dunk';
  }
  if (primarySrc === SHOE_ASSETS.vomero || primarySrc.includes('/vomero/')) {
    return 'vomero';
  }
  if (primarySrc === SHOE_ASSETS.lifestyle || primarySrc.includes('/lifestyle/')) {
    return 'lifestyle';
  }
  if (primarySrc === SHOE_ASSETS.basketball || primarySrc.includes('/basketball/')) {
    return 'basketball';
  }
  if (primarySrc === SHOE_ASSETS.trail || primarySrc.includes('/trail/')) {
    return 'trail';
  }
  return 'trainer';
}

function resolveTrueAssetColorId(primarySrc: string): StandardColorId {
  const silhouette = resolveSilhouetteKey(primarySrc);
  if (silhouette === 'lifestyle') return 'white';
  if (silhouette === 'basketball') return 'black';
  if (silhouette === 'trail') return 'orange';
  if (silhouette === 'airmax' || silhouette === 'dunk') return 'charcoal';
  return 'grey';
}

function mapColorNameToStandardId(
  colorName: string,
  fallbackId: StandardColorId = 'black'
): StandardColorId {
  const lower = colorName.toLowerCase();
  if (lower === 'charcoal' || lower.includes('charcoal') || lower.includes('anthracite')) {
    return 'charcoal';
  }
  if (
    lower === 'black' ||
    lower.includes('black') ||
    lower.includes('obsidian') ||
    lower.includes('onyx') ||
    lower.includes('midnight')
  ) {
    return 'black';
  }
  if (
    lower === 'white' ||
    lower.includes('white') ||
    lower.includes('chalk') ||
    lower.includes('ivory') ||
    lower.includes('bone')
  ) {
    return 'white';
  }
  if (
    lower === 'orange' ||
    lower.includes('orange') ||
    lower.includes('ember') ||
    lower.includes('amber') ||
    lower.includes('terracotta') ||
    lower.includes('volt') ||
    lower.includes('sand') ||
    lower.includes('clay')
  ) {
    return 'orange';
  }
  if (
    lower === 'grey' ||
    lower.includes('grey') ||
    lower.includes('gray') ||
    lower.includes('slate') ||
    lower.includes('graphite') ||
    lower.includes('pewter') ||
    lower.includes('silver') ||
    lower.includes('steel') ||
    lower.includes('carbon') ||
    lower.includes('stone') ||
    lower.includes('titanium') ||
    lower.includes('ash')
  ) {
    return 'grey';
  }
  return fallbackId;
}

function buildVariantGallery(
  silhouette: SilhouetteKey,
  colorId: StandardColorId,
  colorLabel: string,
  name: string
): ProductImageView[] {
  const basePath = `/products/${silhouette}/${colorId}`;
  return [
    {
      src: `${basePath}/front.webp`,
      alt: `${name} (${colorLabel}) — front lateral view`,
      viewLabel: 'Front View',
      angle: 'front',
      transformClass: '',
      source: 'studio-upload',
      verificationStatus: 'verified',
    },
    {
      src: `${basePath}/side.webp`,
      alt: `${name} (${colorLabel}) — opposite side profile`,
      viewLabel: 'Side View',
      angle: 'side',
      transformClass: '',
      source: 'studio-upload',
      verificationStatus: 'verified',
    },
    {
      src: `${basePath}/top.webp`,
      alt: `${name} (${colorLabel}) — upper & lacing view`,
      viewLabel: 'Top & Upper',
      angle: 'top',
      transformClass: '',
      source: 'studio-upload',
      verificationStatus: 'verified',
    },
    {
      src: `${basePath}/detail.webp`,
      alt: `${name} (${colorLabel}) — craftsmanship & sole detail`,
      viewLabel: 'Detail View',
      angle: 'detail',
      transformClass: '',
      source: 'studio-upload',
      verificationStatus: 'verified',
    },
  ];
}

function buildGallery(
  primarySrc: string,
  _secondarySrc: string,
  name: string,
  _filterClass = '',
  colorLabel = ''
): ProductImageView[] {
  const silhouette = resolveSilhouetteKey(primarySrc);
  const defaultColorId = resolveTrueAssetColorId(primarySrc);
  const entry = VARIANT_PALETTE.find((e) => e.id === defaultColorId) ?? VARIANT_PALETTE[0];
  return buildVariantGallery(silhouette, entry.id, colorLabel || entry.color, name);
}

function buildProductVariants(primarySrc: string, name: string): ProductVariant[] {
  const silhouette = resolveSilhouetteKey(primarySrc);
  return VARIANT_PALETTE.map((entry) => ({
    id: entry.id,
    color: entry.color,
    name: entry.color,
    hex: entry.hex,
    images: buildVariantGallery(silhouette, entry.id, entry.color, name),
  }));
}

export function getDefaultProductVariant(product: Product): ProductVariant {
  const primaryColorName = product.availableColors[0]?.name ?? '';
  const leadId = mapColorNameToStandardId(
    primaryColorName,
    resolveTrueAssetColorId(product.images[0]?.src ?? '')
  );
  return (
    product.variants.find((v) => v.id === leadId && v.images.length > 0) ??
    product.variants.find((v) => v.images.length > 0) ??
    product.variants[0]
  );
}

export function resolveProductColorImageSrc(
  product: Product,
  color?: { name: string }
): string {
  if (!color) {
    return getDefaultProductVariant(product).images[0]?.src ?? product.images[0]?.src ?? '';
  }
  const exactVariant = product.variants.find(
    (v) => v.color.toLowerCase() === color.name.toLowerCase()
  );
  if (exactVariant && exactVariant.images.length > 0) {
    return exactVariant.images[0].src;
  }
  const mappedId = mapColorNameToStandardId(color.name);
  const mappedVariant = product.variants.find((v) => v.id === mappedId);
  if (mappedVariant && mappedVariant.images.length > 0) {
    return mappedVariant.images[0].src;
  }
  return getDefaultProductVariant(product).images[0]?.src ?? product.images[0]?.src ?? '';
}

const RAW_PRODUCTS: Omit<Product, 'variants'>[] = [
  {
    id: 'strideline-aero-carbon-pro',
    name: 'Aero Carbon Pro',
    brand: 'SOLEX',
    category: 'Running',
    price: 220,
    discountPrice: 189,
    description:
      'Built for race-day velocity with a full-length split carbon plate, dual-density nitrogen foam, and a breathable monofilament upper that locks the midfoot at marathon pace.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.trainer, 'Aero Carbon Pro'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Obsidian / Signal Orange', hex: '#FF6B35', imageFilter: '' },
      { name: 'Chalk / Slate', hex: '#D4D4D8', imageFilter: 'brightness-105 saturate-50' },
      { name: 'Triple Black', hex: '#18181B', imageFilter: 'saturate-0 contrast-115' },
    ],
    rating: 4.9,
    reviews: 312,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    stock: 18,
    specs: { weight: '208g', drop: '8mm', upper: 'Monofilament Mesh' },
  },
  {
    id: 'aeropulse-tempo-glide-3',
    name: 'Tempo Glide 3',
    brand: 'AeroPulse',
    category: 'Running',
    price: 165,
    discountPrice: null,
    description:
      'Daily high-mileage road runner engineered with supercritical rebound foam and a rockered forefoot geometry that eases transitions from warm-up kilometers to threshold intervals.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.trail, 'Tempo Glide 3', 'contrast-105'),
    availableSizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12],
    availableColors: [
      { name: 'Graphite / Pure White', hex: '#52525B', imageFilter: '' },
      { name: 'Ember Pulse', hex: '#FF6B35', imageFilter: 'sepia-[.18] saturate-150' },
      { name: 'Charcoal Slate', hex: '#363A42', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 248,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    stock: 24,
    specs: { weight: '234g', drop: '7mm', upper: 'Engineered Warp Knit' },
  },
  {
    id: 'strideline-atelier-court-84',
    name: 'Atelier Court 84',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 145,
    discountPrice: null,
    description:
      'Full-grain Italian calfskin paired with brushed suede mudguards and a stitched cup outsole. Tailored proportions move seamlessly from architectural studio floors to late-night streets.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trainer, 'Atelier Court 84'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Warm Chalk / Charcoal', hex: '#E4E4E7', imageFilter: '' },
      { name: 'Espresso / Bone', hex: '#6B4423', imageFilter: 'sepia-[.25] contrast-105' },
      { name: 'Midnight Suede', hex: '#18181B', imageFilter: 'brightness-75 contrast-125' },
    ],
    rating: 4.9,
    reviews: 419,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    stock: 32,
    specs: { weight: '310g', drop: '4mm', upper: 'Full-Grain Leather & Suede' },
  },
  {
    id: 'courtlab-ignite-mid-x',
    name: 'Ignite Mid X',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 185,
    discountPrice: 155,
    description:
      'Explosive hardwood containment featuring a visible heel air chamber, lateral TPU outrigger, and radial herringbone traction tuned for rapid deceleration and step-back separation.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.trail, 'Ignite Mid X'),
    availableSizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13],
    availableColors: [
      { name: 'Slate / Obsidian / Ember', hex: '#3F3F46', imageFilter: '' },
      { name: 'Signal Volt', hex: '#FF6B35', imageFilter: 'saturate-150 contrast-105' },
      { name: 'Arctic Gray', hex: '#CBD5E1', imageFilter: 'brightness-110 saturate-50' },
    ],
    rating: 4.8,
    reviews: 194,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    stock: 15,
    specs: { weight: '362g', drop: '6mm', upper: 'Ballistic Mesh & Synthetic Nubuck' },
  },
  {
    id: 'terracraft-ridge-gtx',
    name: 'Ridge Terra Low',
    brand: 'TerraCraft',
    category: 'Running',
    price: 175,
    discountPrice: null,
    description:
      'Technical ridge runner equipped with 5mm directional Vibram-style lugs, stone-shield rock plate, and water-repellent ripstop upper for wet granite and alpine singletrack.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.basketball, 'Ridge Terra Low', 'saturate-110'),
    availableSizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Granite / Burnt Clay', hex: '#EA580C', imageFilter: '' },
      { name: 'Basalt Charcoal', hex: '#363A42', imageFilter: '' },
    ],
    rating: 4.7,
    reviews: 142,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 21,
    specs: { weight: '272g', drop: '6mm', upper: 'Abrasion-Resistant Ripstop' },
  },
  {
    id: 'strideline-metcon-flux',
    name: 'Metcon Flux 4',
    brand: 'SOLEX',
    category: 'Training',
    price: 150,
    discountPrice: 129,
    description:
      'Wide, flat heel stability platform meets a flexible forefoot groove system so heavy deadlifts, rope climbs, and short sprint intervals feel effortless in a single trainer.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.basketball, 'Metcon Flux 4'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Graphite Knit / Chalk', hex: '#52525B', imageFilter: '' },
      { name: 'Stealth Black', hex: '#111111', imageFilter: 'brightness-75 contrast-125' },
      { name: 'Signal Orange Trim', hex: '#FF6B35', imageFilter: 'sepia-[.15] saturate-125' },
    ],
    rating: 4.9,
    reviews: 276,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    stock: 29,
    specs: { weight: '295g', drop: '4mm', upper: '3D Abrasion Knit' },
  },
  {
    id: 'strideline-metro-low-v2',
    name: 'Metro Low V2',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 130,
    discountPrice: null,
    description:
      'Minimalist low-profile silhouette crafted with chrome-free tumbled leather, memory-foam collar lining, and subtle tonal stitching for all-day urban wear.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trainer, 'Metro Low V2', 'brightness-105 contrast-95'),
    availableSizes: [6, 7, 8, 8.5, 9, 9.5, 10, 11, 12],
    availableColors: [
      { name: 'Ivory / Stone', hex: '#F4F4F5', imageFilter: '' },
      { name: 'Smoked Pewter', hex: '#71717A', imageFilter: 'brightness-90 saturate-50' },
    ],
    rating: 4.6,
    reviews: 167,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 40,
    specs: { weight: '325g', drop: '5mm', upper: 'Tumbled Calfskin' },
  },
  {
    id: 'courtlab-apex-flight-2',
    name: 'Flight Vector 2',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 195,
    discountPrice: 169,
    description:
      'Low-cut speed guard shoe built around a dual-shank torsion plate and micro-perforated synthetic upper for featherlight agility and locked-down heel security.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.lifestyle, 'Flight Vector 2', 'contrast-110'),
    availableSizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13],
    availableColors: [
      { name: 'Charcoal / Carbon', hex: '#27272A', imageFilter: '' },
      { name: 'Signal Orange', hex: '#EA580C', imageFilter: '' },
    ],
    rating: 4.7,
    reviews: 129,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 14,
    specs: { weight: '338g', drop: '6mm', upper: 'Micro-Perforated Composite' },
  },
  {
    id: 'aeropulse-stratus-max',
    name: 'Stratus Max Cushion',
    brand: 'AeroPulse',
    category: 'Running',
    price: 180,
    discountPrice: 154,
    description:
      'Plush recovery-day stack height with beveled heel geometry and dual-zone engineered mesh that keeps feet cool through long Sunday endurance blocks.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.lifestyle, 'Stratus Max Cushion', 'brightness-105'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 11, 12],
    availableColors: [
      { name: 'Silver Mist', hex: '#A1A1AA', imageFilter: '' },
      { name: 'Charcoal Mesh', hex: '#363A42', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 205,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    stock: 22,
    specs: { weight: '258g', drop: '8mm', upper: 'Dual-Zone Jacquard' },
  },
  {
    id: 'terracraft-canyon-runner',
    name: 'Canyon Runner 3',
    brand: 'TerraCraft',
    category: 'Running',
    price: 158,
    discountPrice: null,
    description:
      'Versatile gravel-to-pavement hybrid sneaker combining responsive EVA cushioning with reinforced toe bumpers and quick-drain tongue gussets.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.trainer, 'Canyon Runner 3', 'brightness-95'),
    availableSizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Desert Stone / Amber', hex: '#D97706', imageFilter: '' },
      { name: 'Slate Graphite', hex: '#374151', imageFilter: 'saturate-0 contrast-110' },
    ],
    rating: 4.6,
    reviews: 98,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 19,
    specs: { weight: '264g', drop: '6mm', upper: 'Reinforced Cordura Mesh' },
  },
  {
    id: 'strideline-studio-suede',
    name: 'Studio Suede 90',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 140,
    discountPrice: 118,
    description:
      'Heritage 90s court DNA reimagined with unlined supple suede, waxed cotton laces, and a cushioned cork-blend insole that molds to your stride over time.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.basketball, 'Studio Suede 90', 'sepia-[.12]'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11],
    availableColors: [
      { name: 'Bone / Slate Suede', hex: '#D6D3D1', imageFilter: '' },
      { name: 'Charcoal Wash', hex: '#27272A', imageFilter: 'brightness-75 saturate-50' },
    ],
    rating: 4.7,
    reviews: 183,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    stock: 27,
    specs: { weight: '335g', drop: '5mm', upper: 'Italian Pigskin Suede' },
  },
  {
    id: 'aeropulse-hiit-pulse',
    name: 'HIIT Pulse Pro',
    brand: 'AeroPulse',
    category: 'Training',
    price: 135,
    discountPrice: null,
    description:
      'Responsive studio and turf cross-trainer featuring wrap-up sidewall rubber for lateral agility drills and breathable laser-cut midfoot ventilation.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.trail, 'HIIT Pulse Pro', 'saturate-75 contrast-110'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Carbon Knit', hex: '#3F3F46', imageFilter: '' },
      { name: 'Warm Sand', hex: '#C9A679', imageFilter: 'sepia-[.2] brightness-105' },
    ],
    rating: 4.5,
    reviews: 112,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 31,
    specs: { weight: '268g', drop: '4mm', upper: 'Laser-Perforated Knit' },
  },
  {
    id: 'courtlab-perimeter-low',
    name: 'Perimeter Low',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 160,
    discountPrice: null,
    description:
      'Engineered for high-tempo perimeter play with decoupled heel-to-forefoot foam pods and a wrap-around external heel counter for confident hard stops.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.trainer, 'Perimeter Low', 'brightness-105 saturate-75'),
    availableSizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Cool Gray / Black', hex: '#64748B', imageFilter: '' },
      { name: 'Solar Orange', hex: '#FF6B35', imageFilter: 'saturate-150' },
    ],
    rating: 4.7,
    reviews: 87,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 16,
    specs: { weight: '329g', drop: '6mm', upper: 'Synthetic Woven Mesh' },
  },
  {
    id: 'terracraft-monolith-hiker',
    name: 'Monolith Urban Trail',
    brand: 'TerraCraft',
    category: 'Lifestyle',
    price: 170,
    discountPrice: 145,
    description:
      'Gorpcore-inspired city-to-summit silhouette blending ballistic nylon quarters, speed-lace hardware, and an oversized lugged sole built for inclement weather.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.lifestyle, 'Monolith Urban Trail', 'contrast-110'),
    availableSizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Ash / Terracotta', hex: '#EA580C', imageFilter: '' },
      { name: 'Obsidian Matte', hex: '#18181B', imageFilter: 'saturate-0 brightness-90' },
    ],
    rating: 4.8,
    reviews: 154,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    stock: 20,
    specs: { weight: '342g', drop: '7mm', upper: 'DWR Ballistic Ripstop' },
  },
  {
    id: 'strideline-kinetic-knit',
    name: 'Kinetic Knit 24',
    brand: 'SOLEX',
    category: 'Training',
    price: 142,
    discountPrice: null,
    description:
      'Sock-like seamless collar construction paired with high-rebound foam core and multi-directional outsole flex channels for strength, mobility, and travel.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.lifestyle, 'Kinetic Knit 24'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 11, 12],
    availableColors: [
      { name: 'Slate / Chalk', hex: '#52525B', imageFilter: '' },
      { name: 'Onyx', hex: '#111111', imageFilter: 'brightness-75' },
    ],
    rating: 4.6,
    reviews: 138,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 26,
    specs: { weight: '252g', drop: '5mm', upper: 'Seamless Fly-Knit' },
  },
  {
    id: 'aeropulse-velocity-racer',
    name: 'Velocity Racer 5K',
    brand: 'AeroPulse',
    category: 'Running',
    price: 190,
    discountPrice: 162,
    description:
      'Featherlight road racer built specifically for 5K and 10K personal bests, combining a snappy PEBA midsole slab with razor-thin wet-grip rubber.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.trainer, 'Velocity Racer 5K', 'brightness-105 saturate-125'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11],
    availableColors: [
      { name: 'Signal Orange / Asphalt', hex: '#FF6B35', imageFilter: '' },
      { name: 'Pure Titanium', hex: '#94A3B8', imageFilter: 'saturate-0 brightness-110' },
    ],
    rating: 4.9,
    reviews: 176,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 12,
    specs: { weight: '188g', drop: '6mm', upper: 'Micro-Grid Vapor Mesh' },
  },
  {
    id: 'courtlab-rebound-high',
    name: 'Rebound Pro Mid',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 178,
    discountPrice: null,
    description:
      'Maximum ankle confidence and impact absorption for paint finishers, equipped with dual-density EVA carrier walls and reinforced lace webbing.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.trail, 'Rebound Pro Mid', 'saturate-90'),
    availableSizes: [8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13],
    availableColors: [
      { name: 'Steel / Obsidian', hex: '#475569', imageFilter: '' },
      { name: 'Signal Accent', hex: '#FF6B35', imageFilter: 'saturate-150' },
    ],
    rating: 4.6,
    reviews: 91,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 17,
    specs: { weight: '378g', drop: '7mm', upper: 'Synthetic Leather & Mesh' },
  },
  {
    id: 'strideline-soho-retro',
    name: 'Soho Retro 78',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 125,
    discountPrice: 105,
    description:
      'Low-slung vintage track proportions re-cut in supple nubuck, matte nylon underlays, and a gum-edged waffle tread for effortless daily rotation.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trail, 'Soho Retro 78', 'contrast-105'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Chalk / Slate', hex: '#E5E7EB', imageFilter: '' },
      { name: 'Sandstone', hex: '#C29B6B', imageFilter: 'sepia-[.2]' },
    ],
    rating: 4.8,
    reviews: 263,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    stock: 34,
    specs: { weight: '298g', drop: '6mm', upper: 'Matte Nylon & Suede' },
  },
  {
    id: 'terracraft-barbell-zero',
    name: 'Barbell Zero Lift',
    brand: 'TerraCraft',
    category: 'Training',
    price: 155,
    discountPrice: null,
    description:
      'Zero-drop anatomical lifter and conditioning hybrid built with a high-density TPU heel wedge, dual midfoot lockdown straps, and grippy flat rubber base.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.basketball, 'Barbell Zero Lift', 'contrast-115 saturate-50'),
    availableSizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Charcoal Steel', hex: '#3F3F46', imageFilter: '' },
      { name: 'Matte Onyx', hex: '#111111', imageFilter: 'brightness-75' },
    ],
    rating: 4.8,
    reviews: 119,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 15,
    specs: { weight: '320g', drop: '0mm', upper: 'Structured Ripstop Knit' },
  },
  {
    id: 'aeropulse-cloudwalk-knit',
    name: 'CloudWalk Knit',
    brand: 'AeroPulse',
    category: 'Lifestyle',
    price: 138,
    discountPrice: null,
    description:
      'Ultra-breathable slip-on silhouette featuring dual-density recovery foam and machine-washable recycled yarn uppers tailored for travel and urban commuting.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.lifestyle, 'CloudWalk Knit', 'brightness-105'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11, 12],
    availableColors: [
      { name: 'Heather Gray', hex: '#71717A', imageFilter: '' },
      { name: 'Warm Mist', hex: '#E4E4E7', imageFilter: 'brightness-110' },
    ],
    rating: 4.7,
    reviews: 211,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 28,
    specs: { weight: '226g', drop: '7mm', upper: 'Recycled 3D Knit' },
  },
  {
    id: 'courtlab-street-hoop-88',
    name: 'Street Hoop 88',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 148,
    discountPrice: 124,
    description:
      'Outdoor-ready blacktop durability featuring extra-deep XDR-grade rubber tread, reinforced toe cap overlays, and classic mid-cut ankle collar.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.lifestyle, 'Street Hoop 88', 'brightness-95 contrast-115'),
    availableSizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Asphalt / Ember', hex: '#27272A', imageFilter: '' },
      { name: 'Chalk Slate', hex: '#94A3B8', imageFilter: 'brightness-110 saturate-50' },
    ],
    rating: 4.6,
    reviews: 143,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 22,
    specs: { weight: '368g', drop: '6mm', upper: 'Abrasion Synthetic Leather' },
  },
  {
    id: 'strideline-glide-recovery',
    name: 'Glide Recovery 2',
    brand: 'SOLEX',
    category: 'Running',
    price: 152,
    discountPrice: null,
    description:
      'Thick-stacked rocker platform crafted to absorb impact after hard tempo sessions while keeping forefoot turnover remarkably light and natural.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trainer, 'Glide Recovery 2', 'brightness-105'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Cloud White / Slate', hex: '#E4E4E7', imageFilter: '' },
      { name: 'Graphite', hex: '#52525B', imageFilter: 'brightness-85 contrast-110' },
    ],
    rating: 4.8,
    reviews: 164,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    stock: 25,
    specs: { weight: '246g', drop: '7mm', upper: 'Plush Spacer Mesh' },
  },
  {
    id: 'terracraft-turf-sprint',
    name: 'Turf Sprint XT',
    brand: 'TerraCraft',
    category: 'Training',
    price: 145,
    discountPrice: 122,
    description:
      'Field-to-gym hybrid trainer featuring micro-stud outsole traction for sled pushes and turf sprints alongside lateral midfoot lockdown cables.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.basketball, 'Turf Sprint XT', 'saturate-95 contrast-105'),
    availableSizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Stone / Signal Orange', hex: '#FF6B35', imageFilter: '' },
      { name: 'Tactical Slate', hex: '#374151', imageFilter: 'saturate-0' },
    ],
    rating: 4.7,
    reviews: 108,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 19,
    specs: { weight: '284g', drop: '4mm', upper: 'Kevlar-Weave Mesh' },
  },
  {
    id: 'strideline-monochrome-pro',
    name: 'Monochrome Runner 1',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 155,
    discountPrice: null,
    description:
      'Architectural tonal sneaker combining matte full-grain overlays, reflective heel piping, and a sculpted EVA-rubber outsole tuned for 15,000-step city days.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trail, 'Monochrome Runner 1', 'saturate-50 contrast-105'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Chalk / Graphite', hex: '#D4D4D8', imageFilter: '' },
      { name: 'Obsidian Tone', hex: '#18181B', imageFilter: 'brightness-75 contrast-125' },
    ],
    rating: 4.9,
    reviews: 231,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    stock: 23,
    specs: { weight: '305g', drop: '5mm', upper: 'Matte Calfskin & Mesh' },
  },
  {
    id: 'solex-noir-atelier-low',
    name: 'Noir Atelier Low',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 150,
    discountPrice: null,
    description:
      'Stealth all-black full-grain Italian leather paired with black suede toe overlays and an off-white stitched cup sole for sharp minimal street tailoring.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.basketball, 'Noir Atelier Low'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Triple Black', hex: '#171717', imageFilter: '' },
      { name: 'Charcoal Suede', hex: '#363A42', imageFilter: '' },
      { name: 'Cool Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 284,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    stock: 28,
    specs: { weight: '312g', drop: '4mm', upper: 'Matte Full-Grain Leather' },
  },
  {
    id: 'solex-graphite-terrace-86',
    name: 'Graphite Terrace 86',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 138,
    discountPrice: 119,
    description:
      'Cool pewter-grey heritage court sneaker finished with tonal suede mudguards, waxed laces, and a cushioned cup outsole.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trainer, 'Graphite Terrace 86'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Pewter Grey', hex: '#71717A', imageFilter: '' },
      { name: 'Anthracite Charcoal', hex: '#363A42', imageFilter: '' },
      { name: 'Obsidian Black', hex: '#171717', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 196,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 34,
    specs: { weight: '308g', drop: '4mm', upper: 'Tumbled Leather & Suede' },
  },
  {
    id: 'solex-basalt-court-shadow',
    name: 'Basalt Court Shadow',
    brand: 'SOLEX',
    category: 'Lifestyle',
    price: 148,
    discountPrice: null,
    description:
      'Rich anthracite charcoal court low built with brushed suede heel and toe panels over a textured neutral cup outsole.',
    images: buildGallery(SHOE_ASSETS.lifestyle, SHOE_ASSETS.trail, 'Basalt Court Shadow'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Anthracite Charcoal', hex: '#363A42', imageFilter: '' },
      { name: 'Matte Black', hex: '#171717', imageFilter: '' },
      { name: 'Ash Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 175,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 26,
    specs: { weight: '315g', drop: '4mm', upper: 'Anthracite Calfskin & Suede' },
  },
  {
    id: 'aeropulse-obsidian-knit-runner',
    name: 'Obsidian Knit Runner',
    brand: 'AeroPulse',
    category: 'Running',
    price: 172,
    discountPrice: null,
    description:
      'Pitch-black engineered warp-knit upper locked over a responsive sculpted white foam midsole for high-tempo daily road mileage.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.basketball, 'Obsidian Knit Runner'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Stealth Black', hex: '#171717', imageFilter: '' },
      { name: 'Charcoal Slate', hex: '#363A42', imageFilter: '' },
      { name: 'Steel Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 221,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 24,
    specs: { weight: '240g', drop: '7mm', upper: 'Stealth Warp Knit' },
  },
  {
    id: 'terracraft-slate-ridge-alpine',
    name: 'Slate Ridge Alpine',
    brand: 'TerraCraft',
    category: 'Running',
    price: 182,
    discountPrice: 159,
    description:
      'All-weather anthracite charcoal trail shoe armed with stone-guard ripstop mesh, speckled grey cushioning, and aggressive Vibram lugs.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.trainer, 'Slate Ridge Alpine'),
    availableSizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Charcoal Ripstop', hex: '#363A42', imageFilter: '' },
      { name: 'Obsidian Black', hex: '#171717', imageFilter: '' },
      { name: 'Granite Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 164,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 19,
    specs: { weight: '276g', drop: '6mm', upper: 'Ballistic Ripstop Mesh' },
  },
  {
    id: 'courtlab-shadow-court-mid',
    name: 'Shadow Court Mid',
    brand: 'CourtLab',
    category: 'Basketball',
    price: 188,
    discountPrice: null,
    description:
      'Deep charcoal ballistic mesh and synthetic nubuck mid-top paired with a sculpted slate heel air unit for explosive hardwood control.',
    images: buildGallery(SHOE_ASSETS.basketball, SHOE_ASSETS.trail, 'Shadow Court Mid'),
    availableSizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13],
    availableColors: [
      { name: 'Charcoal Obsidian', hex: '#363A42', imageFilter: '' },
      { name: 'Jet Black', hex: '#171717', imageFilter: '' },
      { name: 'Smoke Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 148,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 17,
    specs: { weight: '358g', drop: '6mm', upper: 'Ballistic Mesh & Nubuck' },
  },
  {
    id: 'solex-ash-forge-metcon',
    name: 'Ash Forge Metcon',
    brand: 'SOLEX',
    category: 'Training',
    price: 156,
    discountPrice: null,
    description:
      'Structured ash-grey 3D knit cross-trainer engineered with a high-wall medial foam wedge for heavy lifts, box jumps, and rope climbs.',
    images: buildGallery(SHOE_ASSETS.trainer, SHOE_ASSETS.trail, 'Ash Forge Metcon'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Ash Grey', hex: '#71717A', imageFilter: '' },
      { name: 'Charcoal Steel', hex: '#363A42', imageFilter: '' },
      { name: 'Matte Black', hex: '#171717', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 189,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 27,
    specs: { weight: '292g', drop: '4mm', upper: 'Structured 3D Knit' },
  },
  {
    id: 'terracraft-carbon-track-pro',
    name: 'Carbon Track Pro',
    brand: 'TerraCraft',
    category: 'Training',
    price: 162,
    discountPrice: 139,
    description:
      'Stealth black Kevlar-weave field & gym trainer built with directional turf traction lugs and lateral midfoot lockdown reinforcement.',
    images: buildGallery(SHOE_ASSETS.trail, SHOE_ASSETS.basketball, 'Carbon Track Pro'),
    availableSizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Carbon Black', hex: '#171717', imageFilter: '' },
      { name: 'Charcoal Slate', hex: '#363A42', imageFilter: '' },
      { name: 'Cool Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 152,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 21,
    specs: { weight: '286g', drop: '4mm', upper: 'Kevlar-Weave Ripstop' },
  },
  {
    id: 'nike-air-max-command-essential',
    name: 'Air Max Command Essential',
    brand: 'Nike Sportswear',
    category: 'Lifestyle',
    price: 145,
    discountPrice: null,
    description:
      'Retro Nike Sportswear runner pairing breathable mesh and brushed charcoal suede overlays with a visible Air-Sole heel cushioning window and waffle traction outsole.',
    images: buildGallery(SHOE_ASSETS.airmax, SHOE_ASSETS.lifestyle, 'Air Max Command Essential'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Charcoal Suede', hex: '#363A42', imageFilter: '' },
      { name: 'Jet Black', hex: '#171717', imageFilter: '' },
      { name: 'Cool Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 318,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    stock: 30,
    specs: { weight: '328g', drop: '9mm', upper: 'Mesh & Brushed Suede' },
  },
  {
    id: 'nike-air-max-stealth-90',
    name: 'Air Max Stealth 90',
    brand: 'Nike Sportswear',
    category: 'Lifestyle',
    price: 160,
    discountPrice: 139,
    description:
      'Everyday Nike Sportswear classic dressed in stealth matte black mesh and suede paneling set against a clean crisp white Air midsole.',
    images: buildGallery(SHOE_ASSETS.airmax, SHOE_ASSETS.basketball, 'Air Max Stealth 90'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Triple Black', hex: '#171717', imageFilter: '' },
      { name: 'Anthracite Charcoal', hex: '#363A42', imageFilter: '' },
      { name: 'Signal Orange', hex: '#EA580C', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 274,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 25,
    specs: { weight: '332g', drop: '9mm', upper: 'Nylon Mesh & Suede' },
  },
  {
    id: 'nike-dunk-low-panda-retro',
    name: 'Dunk Low Retro Panda',
    brand: 'Nike Sportswear',
    category: 'Lifestyle',
    price: 125,
    discountPrice: null,
    description:
      '80s hardwood icon reborn for daily Nike Sportswear rotation with crisp white leather underlays, sharp black leather overlays, and low-cut padded collar.',
    images: buildGallery(SHOE_ASSETS.dunk, SHOE_ASSETS.lifestyle, 'Dunk Low Retro Panda'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13],
    availableColors: [
      { name: 'Black / White', hex: '#171717', imageFilter: '' },
      { name: 'Charcoal Slate', hex: '#363A42', imageFilter: '' },
      { name: 'Fog Grey', hex: '#71717A', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 446,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    stock: 36,
    specs: { weight: '338g', drop: '4mm', upper: 'Tumbled Full-Grain Leather' },
  },
  {
    id: 'nike-dunk-low-syracuse-court',
    name: 'Dunk Low Court Orange',
    brand: 'Nike Sportswear',
    category: 'Basketball',
    price: 130,
    discountPrice: 115,
    description:
      'Classic collegiate Nike Sportswear court sneaker combining crisp white quarter panels with bold orange leather overlays and heritage pivot-circle traction.',
    images: buildGallery(SHOE_ASSETS.dunk, SHOE_ASSETS.basketball, 'Dunk Low Court Orange'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Court Orange', hex: '#EA580C', imageFilter: '' },
      { name: 'Charcoal Noir', hex: '#363A42', imageFilter: '' },
      { name: 'Triple White', hex: '#F4F4F6', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 263,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 22,
    specs: { weight: '340g', drop: '4mm', upper: 'Perforated Court Leather' },
  },
  {
    id: 'nike-vomero-5-metallic-grey',
    name: 'Zoom Vomero 5 Metallic',
    brand: 'Nike Sportswear',
    category: 'Running',
    price: 165,
    discountPrice: null,
    description:
      'Early-2000s Nike Sportswear technical mesh runner featuring cool silver-grey layered ventilation, ribbed midfoot TPU caging, and dual-density Zoom foam cushioning.',
    images: buildGallery(SHOE_ASSETS.vomero, SHOE_ASSETS.trainer, 'Zoom Vomero 5 Metallic'),
    availableSizes: [6, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Metallic Grey', hex: '#71717A', imageFilter: '' },
      { name: 'Anthracite Charcoal', hex: '#363A42', imageFilter: '' },
      { name: 'Obsidian Black', hex: '#171717', imageFilter: '' },
    ],
    rating: 4.9,
    reviews: 352,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    stock: 29,
    specs: { weight: '278g', drop: '8mm', upper: 'Layered Mesh & TPU Cage' },
  },
  {
    id: 'nike-vomero-5-anthracite-run',
    name: 'Zoom Vomero 5 Anthracite',
    brand: 'Nike Sportswear',
    category: 'Training',
    price: 168,
    discountPrice: 149,
    description:
      'Stealth charcoal Nike Sportswear cross-tempo trainer engineered with breathable open mesh, structured heel counter, and responsive Cushlon midsole stability.',
    images: buildGallery(SHOE_ASSETS.vomero, SHOE_ASSETS.trail, 'Zoom Vomero 5 Anthracite'),
    availableSizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    availableColors: [
      { name: 'Anthracite Charcoal', hex: '#363A42', imageFilter: '' },
      { name: 'Jet Black', hex: '#171717', imageFilter: '' },
      { name: 'Pure Platinum White', hex: '#F4F4F6', imageFilter: '' },
    ],
    rating: 4.8,
    reviews: 207,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    stock: 24,
    specs: { weight: '282g', drop: '8mm', upper: 'Synthetic Mesh & Ribbed Cage' },
  },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((product) => {
  // Determine silhouette BEFORE replacing product.images
  const rawPrimarySrc = product.images[0]?.src ?? SHOE_ASSETS.trainer;
  const variants = buildProductVariants(rawPrimarySrc, product.name);
  const primaryColorName = product.availableColors[0]?.name ?? '';
  const leadId = mapColorNameToStandardId(
    primaryColorName,
    resolveTrueAssetColorId(rawPrimarySrc)
  );
  const leadVariant = variants.find((v) => v.id === leadId) ?? variants[0];
  return {
    ...product,
    images: leadVariant.images,
    variants,
  };
});

export const CATEGORIES = [
  {
    name: 'Running' as const,
    subtitle: 'Road racers, carbon marathon shoes & trail runners',
    image: SHOE_ASSETS.trail,
    count: PRODUCTS.filter((p) => p.category === 'Running').length,
  },
  {
    name: 'Lifestyle' as const,
    subtitle: 'Minimalist leather court icons & everyday silhouettes',
    image: SHOE_ASSETS.lifestyle,
    count: PRODUCTS.filter((p) => p.category === 'Lifestyle').length,
  },
  {
    name: 'Basketball' as const,
    subtitle: 'High-response hardwood traction & lockdown support',
    image: SHOE_ASSETS.basketball,
    count: PRODUCTS.filter((p) => p.category === 'Basketball').length,
  },
  {
    name: 'Training' as const,
    subtitle: 'Zero-drop lifters, turf hybrids & gym conditioning',
    image: SHOE_ASSETS.trainer,
    count: PRODUCTS.filter((p) => p.category === 'Training').length,
  },
];

export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand)));
export const ALL_SIZES = Array.from(new Set(PRODUCTS.flatMap((p) => p.availableSizes))).sort((a, b) => a - b);
export const ALL_COLOR_GROUPS = [
  'Black / Obsidian',
  'Charcoal / Anthracite',
  'Gray / Slate',
  'White / Chalk',
  'Orange / Ember',
] as const;

export function matchesColorGroup(colorName: string, group: string): boolean {
  const lower = colorName.toLowerCase();
  if (group === 'Black / Obsidian') {
    return (
      lower.includes('black') ||
      lower.includes('obsidian') ||
      lower.includes('onyx') ||
      lower.includes('midnight') ||
      lower.includes('carbon')
    );
  }
  if (group === 'Charcoal / Anthracite') {
    return (
      lower.includes('charcoal') ||
      lower.includes('anthracite') ||
      lower.includes('slate') ||
      lower.includes('graphite')
    );
  }
  if (group === 'White / Chalk') {
    return (
      lower.includes('white') ||
      lower.includes('chalk') ||
      lower.includes('ivory') ||
      lower.includes('bone') ||
      lower.includes('mist')
    );
  }
  if (group === 'Gray / Slate') {
    return (
      lower.includes('grey') ||
      lower.includes('gray') ||
      lower.includes('slate') ||
      lower.includes('graphite') ||
      lower.includes('pewter') ||
      lower.includes('stone') ||
      lower.includes('silver') ||
      lower.includes('steel') ||
      lower.includes('ash') ||
      lower.includes('titanium')
    );
  }
  if (group === 'Orange / Ember') {
    return (
      lower.includes('orange') ||
      lower.includes('ember') ||
      lower.includes('amber') ||
      lower.includes('clay') ||
      lower.includes('terracotta') ||
      lower.includes('volt')
    );
  }
  return true;
}

export function getEffectivePrice(product: Product): number {
  return product.discountPrice ?? product.price;
}
