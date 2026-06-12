/**
 * Parses a Storyblok number field.
 *
 * Storyblok stores number field values as strings in the API response.
 * Returns `null` when the field is unset or empty.
 *
 * @param number - Raw string value from a Storyblok `number` field.
 * @returns A JS `number`, or `null` if absent/empty.
 *
 * @example
 * const columns = parseStoryblokNumber(blok.columns) ?? 3
 */
export function parseStoryblokNumber(number?: string): number | null {
  if (number == null || number.length === 0) return null;
  return Number(number);
}
