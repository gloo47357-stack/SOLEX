import { ProductImageView } from '../types/product';

export interface SmartImageApiResult {
  status: 'ok' | 'not_found' | 'provider_not_configured' | 'error';
  configured: boolean;
  cached: boolean;
  productId: string;
  color: string;
  images: ProductImageView[];
  requiredConfig?: string[];
  message?: string;
}

const clientCache = new Map<string, SmartImageApiResult>();
const inflightMap = new Map<string, Promise<SmartImageApiResult>>();

export function isValidImageUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function makeKey(productId: string, color: string): string {
  return `${productId.trim().toLowerCase()}::${color.trim().toLowerCase()}`;
}

export function getCachedSmartVariantResult(
  productId: string,
  color: string
): SmartImageApiResult | null {
  return clientCache.get(makeKey(productId, color)) ?? null;
}

export async function fetchSmartVariantImages(
  productId: string,
  color: string,
  productName?: string,
  brand?: string
): Promise<SmartImageApiResult> {
  const key = makeKey(productId, color);
  const cached = clientCache.get(key);
  if (cached) return cached;

  const inflight = inflightMap.get(key);
  if (inflight) return inflight;

  const task = (async (): Promise<SmartImageApiResult> => {
    try {
      const qs = new URLSearchParams({ color });
      if (productName) qs.set('name', productName);
      if (brand) qs.set('brand', brand);

      const res = await fetch(
        `/api/products/${encodeURIComponent(productId)}/images?${qs.toString()}`
      );
      if (!res.ok) {
        return {
          status: 'error',
          configured: false,
          cached: false,
          productId,
          color,
          images: [],
          message: `Image lookup returned HTTP ${res.status}`,
        };
      }

      const data = (await res.json()) as SmartImageApiResult;
      const validImages = Array.isArray(data.images)
        ? data.images.filter((img) => isValidImageUrl(img.src))
        : [];

      const normalized: SmartImageApiResult = {
        ...data,
        images: validImages,
      };

      // Cache successful hits and provider-unconfigured responses to avoid repeated queries
      if (
        normalized.status === 'ok' ||
        normalized.status === 'provider_not_configured' ||
        normalized.status === 'not_found'
      ) {
        clientCache.set(key, normalized);
      }

      return normalized;
    } catch (err) {
      return {
        status: 'error',
        configured: false,
        cached: false,
        productId,
        color,
        images: [],
        message:
          err instanceof Error ? err.message : 'Unable to reach image service.',
      };
    } finally {
      inflightMap.delete(key);
    }
  })();

  inflightMap.set(key, task);
  return task;
}
