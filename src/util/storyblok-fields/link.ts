/**
 * Base shape shared by all Storyblok multilink field types.
 * `cached_url` is the resolved href — always prefer it over `url` for rendering.
 * Ref: https://www.storyblok.com/docs/concepts/fields#link
 */
export interface StoryblokLink {
  /** UUID for internal story links; empty string for external/email/asset. */
  id: string;
  /** Raw URL value — may be empty for internal links. Use `cached_url` instead. */
  url: string;
  /** Always "multilink" for fields defined with the Link field type. */
  fieldtype: 'multilink';
  /** Resolved URL ready to use as an `href`. Populated for all link types. */
  cached_url: string;
  /**
   * Present when "Enable custom attributes" is turned on in the field settings.
   * Contains arbitrary key–value pairs (e.g. `title`, `rel`) set by the editor.
   */
  custom_attributes?: Record<string, string>;
}

/**
 * Internal (story) link — points to another Storyblok story.
 * `cached_url` holds the story's full slug (e.g. `"about/team"`).
 */
export interface InternalLink extends StoryblokLink {
  linktype: 'story';
  /**
   * Optional in-page anchor set when "Enable anchor field on internal link"
   * is enabled in field settings (e.g. `"section-id"`). Prepend `#` yourself.
   */
  anchor?: string;
}

/**
 * External URL link — points to an absolute URL.
 * `cached_url` mirrors `url`.
 */
export interface ExternalLink extends StoryblokLink {
  linktype: 'url';
  /**
   * Present when "Allow links to open in new tab" is enabled in field settings.
   * Render as `target="_blank"` and add `rel="noopener noreferrer"` when `"_blank"`.
   */
  target?: '_blank' | '_self';
}

/**
 * Email link — `cached_url` contains the bare email address (no `mailto:` prefix).
 * Prepend `mailto:` yourself when building the `href`.
 * Only available when "Enable email field" is turned on in the field settings.
 */
export interface EmailLink extends StoryblokLink {
  linktype: 'email';
}

/**
 * Asset link — points to a file hosted in the Storyblok asset library.
 * `cached_url` is the full asset URL (e.g. `"https://a.storyblok.com/f/…/file.pdf"`).
 * Only available when "Enable asset selection" is turned on in the field settings.
 */
export interface AssetLink extends StoryblokLink {
  linktype: 'asset';
}

export type AnyStoryblokLink = InternalLink | ExternalLink | EmailLink | AssetLink;

/**
 * Parses a Storyblok multilink field.
 *
 * Returns `null` when:
 * - the field is unset (Storyblok sends a plain empty string `""`)
 * - `cached_url` is empty (link was saved without a target)
 *
 * Discriminate on `linktype` to handle each variant:
 * ```ts
 * const link = parseStoryblokLink(blok.cta)
 * switch (link?.linktype) {
 *   case 'story':  // internal page
 *   case 'url':    // external URL
 *   case 'email':  // mailto — prepend 'mailto:'
 *   case 'asset':  // file download
 * }
 * ```
 *
 * @param link - Raw value from a Storyblok `multilink` field.
 * @returns A typed link object, or `null` if unset/empty.
 */
export function parseStoryblokLink(
  link?: AnyStoryblokLink | string
): AnyStoryblokLink | null {
  // Storyblok sends an empty string `""` when no link has been selected.
  if (link == null || typeof link === 'string') return null;
  if (link.cached_url.length === 0) return null;
  return link;
}
