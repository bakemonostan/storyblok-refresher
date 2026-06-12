import type { ImageLoader } from 'next/image';

/**
 * Shape of an **Asset** field as returned by the Storyblok Content Delivery API.
 * Ref: https://www.storyblok.com/docs/concepts/fields#asset-single-or-multi
 *
 * ⚠️ Do NOT confuse with the deprecated **Image** and **File** field types, which
 * were removed and are no longer available in new schemas.
 * The current field to use for files/images is always **Asset (Single or Multi)**.
 * Ref: https://www.storyblok.com/docs/concepts/fields#deprecated-fields
 */
export interface StoryblokAsset {
  id?: number;
  filename: string | null;
  name?: string | null;
  title?: string | null;
  alt?: string | null;
  /** "x1:y1:x2:y2" focal point string set in the Storyblok UI */
  focus?: string | null;
  copyright?: string | null;
  source?: string | null;
  fieldtype?: 'asset';
  meta_data?: Record<string, unknown>;
  is_private?: boolean;
  is_external_url?: boolean;
}

export interface ImageTransformOptions {
  width?: number;
  /** Defaults to 0 (auto-proportional) */
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png' | 'avif';
  /** 'fit-in' = contain (no crop); 'crop' = smart crop (default) */
  fit?: 'crop' | 'fit-in';
}

/**
 * Returns null when the asset field is empty/unset — safe to render conditionally.
 */
export function parseStoryblokImage(
  asset: StoryblokAsset | null | undefined
): StoryblokAsset | null {
  if (!asset?.filename || asset.filename.length === 0) return null;
  return asset;
}

/**
 * Builds a Storyblok Image Service URL using the current /m/ append pattern.
 *
 * Old (deprecated): https://img2.storyblok.com/200x0/f/...
 * Current:          https://a.storyblok.com/f/.../image.jpg/m/200x0
 *
 * Appending /m/ alone auto-converts to WebP when the browser supports it.
 * Ref: https://www.storyblok.com/docs/api/image-service
 */
export function storyblokImageUrl(
  filename: string,
  options: ImageTransformOptions = {}
): string {
  const { width, height = 0, quality, format, fit } = options;

  const fitPrefix = fit === 'fit-in' ? 'fit-in/' : '';
  const size = width !== undefined ? `${width}x${height}` : '';

  const filters: string[] = [];
  if (quality !== undefined) filters.push(`quality(${quality})`);
  if (format) filters.push(`format(${format})`);
  const filterStr = filters.length > 0 ? `/filters:${filters.join(':')}` : '';

  return `${filename}/m/${fitPrefix}${size}${filterStr}`;
}

/**
 * Reads width/height encoded in the original asset URL path segment.
 * Only reliable for unmodified originals; returns null if it can't parse.
 *
 * Ref: https://www.storyblok.com/docs/concepts/assets#obtain-image-dimensions-via-the-api
 */
export function storyblokImageDimensions(
  filename: string
): { width: number; height: number } | null {
  try {
    const segment = filename.split('/')[5]; // e.g. "3310x2192"
    if (!segment) return null;
    const [w, h] = segment.split('x').map(Number);
    if (!w || !h || isNaN(w) || isNaN(h)) return null;
    return { width: w, height: h };
  } catch {
    return null;
  }
}

/**
 * Parses a Storyblok **Asset (Multi)** field.
 *
 * Filters out any items with an empty `filename` (e.g. partially-saved entries)
 * and returns `null` when no valid assets remain.
 *
 * For a single-asset field see `parseStoryblokImage`.
 * Ref: https://www.storyblok.com/docs/concepts/fields#asset-single-or-multi
 *
 * @param assets - Raw array from a Storyblok multi-asset field.
 * @returns Array of non-empty `StoryblokAsset` objects, or `null` if absent/empty.
 *
 * @example
 * const gallery = parseStoryblokMultiAsset(blok.gallery)
 * // gallery is StoryblokAsset[] | null
 */
export function parseStoryblokMultiAsset(
  assets?: StoryblokAsset[]
): StoryblokAsset[] | null {
  if (!assets || assets.length === 0) return null;
  const valid = assets.filter((a) => a.filename && a.filename.length > 0);
  return valid.length > 0 ? valid : null;
}

/**
 * A Next.js Image loader for Storyblok assets.
 *
 * Usage:
 *   <Image loader={storyblokImageLoader} src={asset.filename} ... />
 *
 * The loader appends /m/{width}x0/filters:quality({quality}) to the filename,
 * letting Next.js drive responsive sizes while Storyblok handles the transform.
 */
export const storyblokImageLoader: ImageLoader = ({ src, width, quality }) => {
  return storyblokImageUrl(src, { width, quality: quality ?? 75 });
};
