/**
 * Parses a Storyblok **Markdown** field.
 *
 * Returns the raw Markdown string as-is, or `null` when the field is unset
 * or empty. Render the result with a Markdown library of your choice
 * (e.g. `react-markdown`, `marked`, `remark`).
 *
 * For plain text without Markdown formatting see `parseStoryblokText`.
 * For rich text (JSON-based) see `parseStoryblokRichText`.
 * Ref: https://www.storyblok.com/docs/concepts/fields#markdown
 *
 * @param markdown - Raw string value from a Storyblok `markdown` field.
 * @returns The Markdown string, or `null` if absent/empty.
 *
 * @example
 * import ReactMarkdown from 'react-markdown'
 *
 * const content = parseStoryblokMarkdown(blok.content)
 * // content is string | null
 *
 * return content ? <ReactMarkdown>{content}</ReactMarkdown> : null
 */
export function parseStoryblokMarkdown(markdown?: string): string | null {
  if (markdown == null || markdown.length === 0) return null;
  return markdown;
}
