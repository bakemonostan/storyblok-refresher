import type { StoryblokRichTextDocumentNode } from '@storyblok/richtext';

/**
 * Parses a Storyblok richtext field.
 *
 * Returns `null` when:
 * - the field is unset (`undefined`)
 * - the document has no content nodes
 * - the document has exactly one empty paragraph (Storyblok's default blank state)
 *
 * This prevents rendering empty `<div>` wrappers for untouched richtext fields.
 *
 * @param richtext - Raw value from a Storyblok `richtext` field.
 * @returns The document node ready to pass to a richtext renderer, or `null` if empty.
 *
 * @example
 * import { richTextResolver } from '@storyblok/richtext'
 *
 * const doc = parseStoryblokRichText(blok.body)
 * const html = doc ? richTextResolver().render(doc) : null
 */
export function parseStoryblokRichText(
  richtext?: StoryblokRichTextDocumentNode
): StoryblokRichTextDocumentNode | null {
  if (richtext == null || richtext.content == null) return null;
  if (richtext.content.length === 0) return null;
  // Single paragraph with no inline content = blank editor state.
  if (richtext.content.length === 1 && (richtext.content[0] as StoryblokRichTextDocumentNode).content == null) {
    return null;
  }
  return richtext;
}
