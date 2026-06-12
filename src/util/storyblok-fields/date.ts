/**
 * Parses a Storyblok date/datetime field into a JS `Date`.
 *
 * **Timezone behaviour (important):**
 * The Storyblok editor displays times in the account's local timezone, but the
 * Delivery API always returns the value in **UTC**. Account for this when
 * formatting dates for display.
 * Ref: https://www.storyblok.com/docs/concepts/fields#date-time
 *
 * **Format:**
 * Storyblok stores dates as `"YYYY-MM-DD HH:MM"`. The space between date and
 * time is not valid ISO 8601, so this function normalises it to
 * `"YYYY-MM-DDTHH:MM"` before constructing the `Date` to ensure reliable
 * cross-environment parsing.
 *
 * Returns `null` when the field is unset or empty.
 *
 * @param date - Raw string value from a Storyblok `date` field (e.g. `"2024-06-01 09:00"`).
 * @returns A `Date` object in UTC, or `null` if absent/empty.
 *
 * @example
 * const publishedAt = parseStoryblokDate(blok.published_at)
 * // Format in user's local timezone:
 * const label = publishedAt?.toLocaleDateString('en-GB') ?? ''
 */
export function parseStoryblokDate(date?: string): Date | null {
  if (date == null || date === '') return null;
  // Replace the space separator with 'T' to produce valid ISO 8601.
  return new Date(date.replace(' ', 'T'));
}
