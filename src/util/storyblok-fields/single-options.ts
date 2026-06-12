/**
 * Parses a Storyblok single-option (dropdown / radio) field against a
 * compile-time whitelist of valid values.
 *
 * Returns `null` when the field is unset, empty, or contains a value not in
 * the whitelist — preventing invalid CMS strings from reaching components.
 *
 * @param option  - Raw string value from the Storyblok single-option field.
 * @param options - Array of all allowed values (usually a `const` array from `tokens.ts`).
 * @returns The validated option cast to `Type`, or `null` if invalid.
 *
 * @example
 * const buttonAccents = ['signal', 'pulse', 'ink'] as const
 * type ButtonAccent = typeof buttonAccents[number]
 *
 * const accent = parseStoryblokSingleOption(blok.accent, buttonAccents)
 * // accent is ButtonAccent | null
 */
export function parseStoryblokSingleOption<Type>(
  option: string,
  options: readonly Type[]
): Type | null {
  if (option == null || option.length === 0) return null;
  if (!options.includes(option as unknown as Type)) return null;
  return option as unknown as Type;
}
