import type { ISbStoryData } from 'storyblok-js-client';

/**
 * Parses a Storyblok **References** field.
 *
 * References behave in two modes depending on whether `resolve_relations` is
 * set on the API request:
 *
 * - **Unresolved** (default): the API returns an array of story UUID strings.
 * - **Resolved** (when the field key is listed in `resolve_relations`): the API
 *   substitutes full story objects in place of the UUIDs.
 *
 * This parser handles both modes via the generic `T` parameter.
 * Ref: https://www.storyblok.com/docs/concepts/fields#references
 *
 * @param refs - Raw value from a Storyblok `references` field.
 * @returns Array of references, or `null` if absent/empty.
 *
 * @example
 * // Unresolved (default) — returns string UUIDs:
 * const ids = parseStoryblokReferences<string>(blok.related_articles)
 *
 * // Resolved — returns full story objects (requires resolve_relations on fetch):
 * const stories = parseStoryblokReferences<ISbStoryData>(blok.related_articles)
 */
export function parseStoryblokReferences<T = string>(
  refs?: T[]
): T[] | null {
  if (!refs || refs.length === 0) return null;
  return refs;
}

/** Re-export for convenience when typing resolved reference fields. */
export type { ISbStoryData };
