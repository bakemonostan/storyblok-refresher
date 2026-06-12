/**
 * Parses a Storyblok **Option (Multi)** field against a compile-time whitelist.
 *
 * Filters out any values from the CMS that are not in the whitelist, then
 * returns `null` if nothing valid remains — preventing invalid strings from
 * reaching components.
 *
 * For the single-option equivalent see `parseStoryblokSingleOption`.
 * Ref: https://www.storyblok.com/docs/concepts/fields#option-single-or-multi
 *
 * @param options  - Raw string array from a Storyblok multi-option field.
 * @param allowed  - Array of all allowed values (usually a `const` array from `tokens.ts`).
 * @returns Array of validated values cast to `Type`, or `null` if empty/all-invalid.
 *
 * @example
 * const tags = ['signal', 'pulse', 'moss'] as const
 * type Tag = typeof tags[number]
 *
 * const selected = parseStoryblokMultiOption(blok.tags, tags)
 * // selected is Tag[] | null
 */
export function parseStoryblokMultiOption<Type>(
  options: string[] | undefined,
  allowed: readonly Type[]
): Type[] | null {
  if (!options || options.length === 0) return null;
  const valid = options.filter((o) =>
    allowed.includes(o as unknown as Type)
  ) as unknown as Type[];
  return valid.length > 0 ? valid : null;
}
