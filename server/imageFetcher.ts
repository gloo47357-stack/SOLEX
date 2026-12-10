import fs from 'fs';
import net from 'net';
import path from 'path';

export type ImageAngle = 'front' | 'side' | 'back' | 'top' | 'detail';

export interface StoredProductImageRecord {
  productId: string;
  productName: string;
  colorVariant: string;
  angle: ImageAngle;
  imageUrl: string;
  source: string;
  verificationStatus: 'verified' | 'unverified';
  fetchedAt: string;
}

export interface ProductImageResult {
  src: string;
  alt: string;
  viewLabel: string;
  angle: ImageAngle;
  source: string;
  verificationStatus: 'verified' | 'unverified';
}

export interface ImageFetchResponse {
  status: 'ok' | 'not_found' | 'provider_not_configured' | 'error';
  configured: boolean;
  cached: boolean;
  productId: string;
  color: string;
  images: ProductImageResult[];
  requiredConfig?: string[];
  message?: string;
}

export type ImageProviderKind =
  | 'google_custom_search'
  | 'serpapi'
  | 'supplier_feed';

const ANGLE_ORDER: readonly ImageAngle[] = [
  'front',
  'side',
  'back',
  'top',
  'detail',
];

const ANGLE_LABELS: Record<ImageAngle, string> = {
  front: 'Front View',
  side: 'Side View',
  back: 'Back View',
  top: 'Top View',
  detail: 'Detail View',
};

const PRODUCTS_ROOT = path.resolve(process.cwd(), 'public', 'products');
const METADATA_PATH = path.join(PRODUCTS_ROOT, 'metadata.json');

const memoryVariantCache = new Map<string, ImageFetchResponse>();
const inflightRequests = new Map<string, Promise<ImageFetchResponse>>();

export function getProductsStorageDir(): string {
  return PRODUCTS_ROOT;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function ensureStorageReady(): void {
  if (!fs.existsSync(PRODUCTS_ROOT)) {
    fs.mkdirSync(PRODUCTS_ROOT, { recursive: true });
  }
  if (!fs.existsSync(METADATA_PATH)) {
    fs.writeFileSync(METADATA_PATH, '[]\n', 'utf8');
  }
}

function resolveSafeVariantDir(productSlug: string, colorSlug: string): string {
  const dir = path.resolve(PRODUCTS_ROOT, productSlug, colorSlug);
  if (!dir.startsWith(PRODUCTS_ROOT + path.sep)) {
    throw new Error('Invalid product or color path');
  }
  return dir;
}

function readAllMetadata(): StoredProductImageRecord[] {
  ensureStorageReady();
  try {
    const raw = fs.readFileSync(METADATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredProductImageRecord[]) : [];
  } catch {
    return [];
  }
}

function appendMetadataRecords(records: StoredProductImageRecord[]): void {
  if (records.length === 0) return;
  const existing = readAllMetadata();
  const filtered = existing.filter(
    (entry) =>
      !records.some(
        (r) =>
          r.productId === entry.productId &&
          r.colorVariant === entry.colorVariant &&
          r.angle === entry.angle
      )
  );
  const next = [...filtered, ...records];
  fs.writeFileSync(METADATA_PATH, JSON.stringify(next, null, 2) + '\n', 'utf8');
}

export function getConfiguredImageProvider(): {
  configured: boolean;
  provider: ImageProviderKind | null;
  requiredConfig: string[];
} {
  if (process.env.GOOGLE_SEARCH_API_KEY && process.env.GOOGLE_SEARCH_CX) {
    return {
      configured: true,
      provider: 'google_custom_search',
      requiredConfig: [],
    };
  }
  if (process.env.SERPAPI_API_KEY) {
    return {
      configured: true,
      provider: 'serpapi',
      requiredConfig: [],
    };
  }
  if (process.env.SUPPLIER_FEED_URL) {
    return {
      configured: true,
      provider: 'supplier_feed',
      requiredConfig: [],
    };
  }
  return {
    configured: false,
    provider: null,
    requiredConfig: [
      'GOOGLE_SEARCH_API_KEY + GOOGLE_SEARCH_CX',
      'or SERPAPI_API_KEY',
      'or SUPPLIER_FEED_URL',
    ],
  };
}

function parseAngleFromFilename(filename: string): ImageAngle {
  const base = path.basename(filename, path.extname(filename)).toLowerCase();
  if (base === 'front' || base === 'side' || base === 'back' || base === 'top' || base === 'detail') {
    return base;
  }
  return 'front';
}

export function getStoredVariantImages(
  productId: string,
  productName: string,
  color: string
): ProductImageResult[] {
  const productSlug = sanitizeSlug(productId);
  const colorSlug = sanitizeSlug(color);
  if (!productSlug || !colorSlug) return [];

  ensureStorageReady();
  const variantDir = resolveSafeVariantDir(productSlug, colorSlug);
  if (!fs.existsSync(variantDir)) return [];

  const allMeta = readAllMetadata();
  const files = fs
    .readdirSync(variantDir)
    .filter((f) => /\.(webp|avif|jpe?g|png)$/i.test(f));

  const results: ProductImageResult[] = [];
  for (const file of files) {
    const fullPath = path.join(variantDir, file);
    const stat = fs.statSync(fullPath);
    if (!stat.isFile() || stat.size < 1024) continue;

    const imageUrl = `/products/${productSlug}/${colorSlug}/${file}`;
    const angle = parseAngleFromFilename(file);
    const metaMatch = allMeta.find(
      (m) =>
        m.productId === productSlug &&
        m.colorVariant === colorSlug &&
        m.imageUrl === imageUrl
    );

    results.push({
      src: imageUrl,
      alt: `${productName} — ${color} ${ANGLE_LABELS[angle].toLowerCase()}`,
      viewLabel: ANGLE_LABELS[angle],
      angle,
      source: metaMatch?.source ?? 'local-storage',
      verificationStatus: metaMatch?.verificationStatus ?? 'verified',
    });
  }

  return results.sort(
    (a, b) => ANGLE_ORDER.indexOf(a.angle) - ANGLE_ORDER.indexOf(b.angle)
  );
}

function isSafeRemoteHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local')
    ) {
      return false;
    }
    if (net.isIPv4(host)) {
      const parts = host.split('.').map(Number);
      if (
        parts[0] === 10 ||
        parts[0] === 127 ||
        (parts[0] === 169 && parts[1] === 254) ||
        (parts[0] === 192 && parts[1] === 168) ||
        (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
      ) {
        return false;
      }
    }

    const allowlistEnv = process.env.IMAGE_ALLOWED_DOMAINS;
    if (allowlistEnv && allowlistEnv.trim().length > 0) {
      const allowed = allowlistEnv
        .split(',')
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean);
      if (!allowed.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function detectImageExtension(contentType: string, buf: Buffer): string | null {
  const lower = contentType.toLowerCase();
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';
  const isJpeg =
    buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47;
  const isAvif =
    buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp';

  if (isWebp || lower.includes('image/webp')) return '.webp';
  if (isAvif || lower.includes('image/avif')) return '.avif';
  if (isJpeg || lower.includes('image/jpeg') || lower.includes('image/jpg')) return '.jpg';
  if (isPng || lower.includes('image/png')) return '.png';
  return null;
}

interface CandidateImage {
  url: string;
  title: string;
  source: string;
  width?: number;
  height?: number;
}

function candidateMatchesProductAndColor(
  candidate: CandidateImage,
  productName: string,
  brand: string,
  color: string
): boolean {
  const text = `${candidate.title} ${candidate.url}`.toLowerCase();
  const colorLower = color.toLowerCase();

  // Require selected color keyword in title or URL
  const colorAliases: Record<string, string[]> = {
    grey: ['grey', 'gray', 'slate', 'graphite'],
    charcoal: ['charcoal', 'anthracite', 'dark-grey', 'dark-gray'],
    black: ['black', 'obsidian', 'onyx', 'triple-black'],
    white: ['white', 'chalk', 'ivory'],
    orange: ['orange', 'ember', 'solar', 'coral'],
  };
  const aliases = colorAliases[colorLower] ?? [colorLower];
  if (!aliases.some((alias) => text.includes(alias))) {
    return false;
  }

  // Require footwear context or product/brand token match
  const modelTokens = productName
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 3);
  const brandLower = brand.toLowerCase();
  const hasModelOrBrand =
    text.includes(brandLower) ||
    modelTokens.some((tok) => text.includes(tok)) ||
    text.includes('shoe') ||
    text.includes('sneaker');

  if (!hasModelOrBrand) return false;

  if (candidate.width && candidate.height) {
    if (candidate.width < 300 || candidate.height < 220) return false;
    const ratio = candidate.width / candidate.height;
    if (ratio < 0.6 || ratio > 2.4) return false;
  }

  return isSafeRemoteHttpsUrl(candidate.url);
}

async function queryConfiguredProvider(
  provider: ImageProviderKind,
  productName: string,
  brand: string,
  color: string
): Promise<CandidateImage[]> {
  const queryText = `${brand} ${productName} ${color} sneaker shoe`.trim();

  if (provider === 'google_custom_search') {
    const url = new URL('https://www.googleapis.com/customsearch/v1');
    url.searchParams.set('key', process.env.GOOGLE_SEARCH_API_KEY || '');
    url.searchParams.set('cx', process.env.GOOGLE_SEARCH_CX || '');
    url.searchParams.set('q', queryText);
    url.searchParams.set('searchType', 'image');
    url.searchParams.set('imgType', 'photo');
    url.searchParams.set('safe', 'active');
    url.searchParams.set('num', '8');

    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Google Custom Search error: HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      items?: Array<{
        link?: string;
        title?: string;
        displayLink?: string;
        image?: { width?: number; height?: number };
      }>;
    };
    return (json.items ?? [])
      .filter((item) => Boolean(item.link))
      .map((item) => ({
        url: item.link!,
        title: item.title ?? '',
        source: item.displayLink ?? 'google_custom_search',
        width: item.image?.width,
        height: item.image?.height,
      }));
  }

  if (provider === 'serpapi') {
    const url = new URL('https://serpapi.com/search.json');
    url.searchParams.set('engine', 'google_images');
    url.searchParams.set('q', queryText);
    url.searchParams.set('api_key', process.env.SERPAPI_API_KEY || '');
    url.searchParams.set('safe', 'active');

    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`SerpAPI error: HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      images_results?: Array<{
        original?: string;
        title?: string;
        source?: string;
        original_width?: number;
        original_height?: number;
      }>;
    };
    return (json.images_results ?? [])
      .filter((item) => Boolean(item.original))
      .map((item) => ({
        url: item.original!,
        title: item.title ?? '',
        source: item.source ?? 'serpapi',
        width: item.original_width,
        height: item.original_height,
      }));
  }

  // Authorized supplier feed endpoint returning { images: [{ url, title, source, width, height }] }
  const feedUrl = new URL(process.env.SUPPLIER_FEED_URL || '');
  feedUrl.searchParams.set('q', queryText);
  feedUrl.searchParams.set('model', productName);
  feedUrl.searchParams.set('brand', brand);
  feedUrl.searchParams.set('color', color);

  const headers: Record<string, string> = {};
  if (process.env.SUPPLIER_FEED_TOKEN) {
    headers.Authorization = `Bearer ${process.env.SUPPLIER_FEED_TOKEN}`;
  }

  const res = await fetch(feedUrl.toString(), {
    headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Supplier feed error: HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    images?: CandidateImage[];
  };
  return Array.isArray(json.images) ? json.images : [];
}

async function downloadAndSaveCandidates(
  candidates: CandidateImage[],
  productSlug: string,
  productName: string,
  color: string,
  colorSlug: string
): Promise<ProductImageResult[]> {
  const variantDir = resolveSafeVariantDir(productSlug, colorSlug);
  fs.mkdirSync(variantDir, { recursive: true });

  const savedImages: ProductImageResult[] = [];
  const metaToWrite: StoredProductImageRecord[] = [];
  const seenUrls = new Set<string>();

  for (const candidate of candidates) {
    if (savedImages.length >= 4) break;
    if (seenUrls.has(candidate.url)) continue;
    seenUrls.add(candidate.url);

    try {
      const res = await fetch(candidate.url, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;

      const contentType = res.headers.get('content-type') || '';
      const arrBuf = await res.arrayBuffer();
      if (arrBuf.byteLength < 4096 || arrBuf.byteLength > 6_000_000) continue;

      const buf = Buffer.from(arrBuf);
      const ext = detectImageExtension(contentType, buf);
      if (!ext) continue;

      const angle = ANGLE_ORDER[savedImages.length] ?? 'detail';
      const filename = `${angle}${ext}`;
      const targetPath = path.join(variantDir, filename);
      fs.writeFileSync(targetPath, buf);

      const publicUrl = `/products/${productSlug}/${colorSlug}/${filename}`;
      const record: StoredProductImageRecord = {
        productId: productSlug,
        productName,
        colorVariant: colorSlug,
        angle,
        imageUrl: publicUrl,
        source: candidate.source,
        verificationStatus: 'verified',
        fetchedAt: new Date().toISOString(),
      };
      metaToWrite.push(record);
      savedImages.push({
        src: publicUrl,
        alt: `${productName} — ${color} ${ANGLE_LABELS[angle].toLowerCase()}`,
        viewLabel: ANGLE_LABELS[angle],
        angle,
        source: candidate.source,
        verificationStatus: 'verified',
      });
    } catch {
      // Skip failing candidate safely and try next verified result
    }
  }

  appendMetadataRecords(metaToWrite);
  return savedImages;
}

export async function fetchOrGetProductColorImages(params: {
  productId: string;
  productName: string;
  brand: string;
  color: string;
}): Promise<ImageFetchResponse> {
  const productSlug = sanitizeSlug(params.productId);
  const colorSlug = sanitizeSlug(params.color);

  if (!productSlug || !colorSlug) {
    return {
      status: 'error',
      configured: false,
      cached: false,
      productId: params.productId,
      color: params.color,
      images: [],
      message: 'Invalid product ID or color parameter.',
    };
  }

  const cacheKey = `${productSlug}::${colorSlug}`;
  const memHit = memoryVariantCache.get(cacheKey);
  if (memHit && memHit.images.length > 0) {
    return memHit;
  }

  // 1. Check persistent local storage directory public/products/<productId>/<color>/
  const stored = getStoredVariantImages(
    productSlug,
    params.productName,
    params.color
  );
  if (stored.length > 0) {
    const hit: ImageFetchResponse = {
      status: 'ok',
      configured: getConfiguredImageProvider().configured,
      cached: true,
      productId: productSlug,
      color: params.color,
      images: stored,
    };
    memoryVariantCache.set(cacheKey, hit);
    return hit;
  }

  // 2. Check whether a legitimate internet image search provider is configured
  const providerInfo = getConfiguredImageProvider();
  if (!providerInfo.configured || !providerInfo.provider) {
    return {
      status: 'provider_not_configured',
      configured: false,
      cached: false,
      productId: productSlug,
      color: params.color,
      images: [],
      requiredConfig: providerInfo.requiredConfig,
      message:
        'Automatic internet image fetching requires configuring GOOGLE_SEARCH_API_KEY + GOOGLE_SEARCH_CX, SERPAPI_API_KEY, or SUPPLIER_FEED_URL on the server.',
    };
  }

  // Deduplicate concurrent fetches for the same product & color
  const existingInflight = inflightRequests.get(cacheKey);
  if (existingInflight) return existingInflight;

  const task = (async (): Promise<ImageFetchResponse> => {
    try {
      const candidates = await queryConfiguredProvider(
        providerInfo.provider!,
        params.productName,
        params.brand,
        params.color
      );

      const verifiedCandidates = candidates.filter((c) =>
        candidateMatchesProductAndColor(
          c,
          params.productName,
          params.brand,
          params.color
        )
      );

      if (verifiedCandidates.length === 0) {
        return {
          status: 'not_found',
          configured: true,
          cached: false,
          productId: productSlug,
          color: params.color,
          images: [],
          message: `No verified ${params.color} images found for ${params.productName}.`,
        };
      }

      const saved = await downloadAndSaveCandidates(
        verifiedCandidates,
        productSlug,
        params.productName,
        params.color,
        colorSlug
      );

      if (saved.length === 0) {
        return {
          status: 'not_found',
          configured: true,
          cached: false,
          productId: productSlug,
          color: params.color,
          images: [],
          message: `Matched candidate URLs could not be downloaded or failed image verification.`,
        };
      }

      const result: ImageFetchResponse = {
        status: 'ok',
        configured: true,
        cached: false,
        productId: productSlug,
        color: params.color,
        images: saved,
      };
      memoryVariantCache.set(cacheKey, result);
      return result;
    } catch (err) {
      return {
        status: 'error',
        configured: true,
        cached: false,
        productId: productSlug,
        color: params.color,
        images: [],
        message:
          err instanceof Error ? err.message : 'Image search request failed.',
      };
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, task);
  return task;
}
