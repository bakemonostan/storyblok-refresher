/**
 * Parses a Storyblok **Text** field (single-line short string).
 *
 * Returns `null` when the field is unset or empty so components can
 * conditionally render without extra null-checks at the call site.
 * Ref: https://www.storyblok.com/docs/concepts/fields#text
 *
 * @param text - Raw value from a Storyblok `text` field.
 * @returns The string as-is, or `null` if absent/empty.
 *
 * @example
 * const heading = parseStoryblokText(blok.heading) ?? 'Default heading'
 */
export function parseStoryblokText(text?: string): string | null {
  if (text == null || text.length === 0) return null;
  return text;
}

/**
 * Parses a Storyblok **Textarea** field (multi-line plain text, no formatting).
 *
 * Identical logic to `parseStoryblokText` — exists as a distinct function so
 * call sites are self-documenting about which field type they consume.
 * Ref: https://www.storyblok.com/docs/concepts/fields#textarea
 *
 * @param text - Raw value from a Storyblok `textarea` field.
 * @returns The string as-is, or `null` if absent/empty.
 *
 * @example
 * const summary = parseStoryblokTextarea(blok.summary) ?? ''
 */
export function parseStoryblokTextarea(text?: string): string | null {
  if (text == null || text.length === 0) return null;
  return text;
}
