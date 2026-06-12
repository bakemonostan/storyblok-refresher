/**
 * Parses a Storyblok boolean field.
 *
 * **Default behaviour:**
 * Storyblok defaults boolean fields to `false`, so stories saved after the
 * field was added always return `true` or `false`. However, stories that
 * pre-date the field (or bloks instantiated before saving) may return
 * `undefined` — this function returns `null` in that case so components can
 * apply their own default with `?? yourDefault`.
 * Ref: https://www.storyblok.com/docs/concepts/fields#boolean
 *
 * @param value - Raw value from a Storyblok `boolean` field.
 * @returns `true`, `false`, or `null` if the field is absent/unset.
 *
 * @example
 * const isVisible = parseStoryblokBoolean(blok.visible) ?? true
 */
export function parseStoryblokBoolean(value?: unknown): boolean | null {
  if (value === true || value === false) return value;
  return null;
}
