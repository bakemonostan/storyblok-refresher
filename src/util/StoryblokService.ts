/**
 * @file StoryblokService.ts
 *
 * Server-side Storyblok data-fetching helpers for the Next.js App Router.
 *
 * All exported functions are plain async functions — not a class or singleton.
 * Call them from Server Components, Route Handlers, or generateStaticParams.
 * Do NOT call them from Client Components; use the hooks in hooks/story.ts and
 * hooks/stories.ts for client-side fetching instead.
 *
 * Draft vs published: pass isDraft from the caller. In a Server Component,
 * read isDraft from Next.js Draft Mode before calling these functions:
 *
 *   const { isEnabled } = await draftMode()
 *   const story = await fetchStory('home', { isDraft: isEnabled })
 *
 * Ref: https://nextjs.org/docs/app/guides/draft-mode
 * Ref: https://www.storyblok.com/docs/guides/nextjs
 * Ref: https://www.storyblok.com/tp/nextjs-draft-mode-visual-editor
 */

import type { ISbStoryData } from 'storyblok-js-client';
import { getStoryblokApi } from '@/lib/storyblok';

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

/**
 * Options accepted by every fetch function in this module.
 *
 * isDraft controls whether the Storyblok CDN returns draft or published
 * content. Obtain it from (await draftMode()).isEnabled in a Server Component.
 *
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-a-single-story
 */
export interface StoryFetchOptions {
  /**
   * When true, the API request uses version "draft" and bypasses the CDN
   * cache with a cv (cache-version) timestamp.
   *
   * Should equal (await draftMode()).isEnabled from "next/headers".
   * Defaults to false (published content).
   */
  isDraft?: boolean;

  /**
   * Storyblok i18n locale key used for field-based translation strategies.
   * Passed as the "language" CDN query parameter.
   *
   * For folder-based i18n, prepend the locale to the slug yourself instead.
   *
   * Ref: https://www.storyblok.com/docs/internationalization/introduction
   */
  locale?: string;

  /**
   * Any additional Storyblok Content Delivery API parameters to merge into
   * the request. Examples: resolve_relations, per_page, filter_query.
   *
   * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-multiple-stories
   */
  params?: Record<string, unknown>;
}

/**
 * Paginated result shape returned by fetchStories and expected by the
 * useStories client hook.
 *
 * @template D - The story data type. Defaults to the generic ISbStoryData.
 */
export interface StoriesResult<D extends ISbStoryData = ISbStoryData> {
  /** The array of story objects for the current page. */
  data: D[];
  /** Pagination metadata. */
  meta: StoriesMeta;
}

/**
 * Pagination metadata accompanying a StoriesResult.
 */
export interface StoriesMeta {
  /**
   * Total number of stories matching the query across all pages.
   * Divide by per_page to calculate the total page count.
   */
  total: number;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Slugs that are never treated as public content pages. */
const PRIVATE_SLUGS = new Set(['index', 'settings']);

/**
 * Builds the base CDN API params from a StoryFetchOptions object.
 * Sets version, adds a cache-bust cv for draft requests, and injects the
 * language param for field-based i18n.
 *
 * @param options - Caller-supplied fetch options.
 * @returns Plain object of CDN query parameters.
 */
function buildApiParams(options: StoryFetchOptions): Record<string, unknown> {
  return {
    version: options.isDraft ? 'draft' : 'published',
    ...(options.isDraft ? { cv: Date.now() } : {}),
    ...(options.locale ? { language: options.locale } : {}),
    ...options.params,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetches a single Storyblok story by slug.
 *
 * Switches between draft and published content based on options.isDraft.
 * Call from Server Components and Route Handlers only.
 *
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-a-single-story
 * Ref: https://www.storyblok.com/docs/guides/nextjs
 *
 * @template C - Narrows the return type to your content-type shape.
 * @param slug    - Storyblok story slug, e.g. "home" or "blog/my-post".
 * @param options - Draft flag, locale, and extra CDN params.
 * @returns The resolved story data object.
 *
 * @example
 * // Basic published fetch from a Server Component:
 * const story = await fetchStory('home')
 *
 * @example
 * // Draft-aware fetch with Next.js Draft Mode:
 * import { draftMode } from 'next/headers'
 * const { isEnabled } = await draftMode()
 * const story = await fetchStory('home', { isDraft: isEnabled })
 */
export async function fetchStory<C extends ISbStoryData = ISbStoryData>(
  slug: string,
  options: StoryFetchOptions = {},
): Promise<C> {
  const api = getStoryblokApi();
  const { data } = await api.get(
    `cdn/stories/${slug}`,
    buildApiParams(options),
  );
  return data.story as C;
}

/**
 * Fetches a paginated list of Storyblok stories, optionally scoped to a
 * parent folder via starts_with.
 *
 * Returns { data, meta } where meta.total is the total story count across
 * all pages. Use it to build pagination UI.
 *
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-multiple-stories
 *
 * @template C      - Narrows the story shape in the returned array.
 * @param parentSlug - Scope to stories under this folder, e.g. "blog".
 *                     Pass null to fetch from the space root.
 * @param options    - Draft flag, locale, and extra CDN params such as
 *                     per_page or filter_query.
 * @returns A StoriesResult with data and pagination meta.
 *
 * @example
 * // Published blog posts, 12 per page:
 * const { data, meta } = await fetchStories('blog', {
 *   params: { per_page: 12 },
 * })
 */
export async function fetchStories<C extends ISbStoryData = ISbStoryData>(
  parentSlug: string | null,
  options: StoryFetchOptions = {},
): Promise<StoriesResult<C>> {
  const api = getStoryblokApi();

  const extraParams: Record<string, unknown> = { ...options.params };
  if (parentSlug != null) {
    extraParams.starts_with = parentSlug;
  }

  const apiParams = buildApiParams({ ...options, params: extraParams });
  const { data, headers } = await api.get('cdn/stories', apiParams);

  return {
    data: data.stories as C[],
    meta: {
      total: Number((headers as any)?.total ?? 0),
    },
  };
}

/**
 * Fetches ALL stories under a parent slug by automatically paginating
 * through the Storyblok CDN (100 stories per page, parallel requests).
 *
 * Use for generateStaticParams or build-time data collection where you need
 * the full dataset rather than a single page.
 *
 * Ref: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-multiple-stories
 *
 * @template C      - Narrows the story shape in the returned array.
 * @param parentSlug - Scope to stories under this folder, or null for root.
 * @param options    - Draft flag, locale, and extra CDN params.
 * @returns Flat array of all matching stories.
 *
 * @example
 * // Pre-render every blog post via generateStaticParams:
 * export async function generateStaticParams() {
 *   const posts = await fetchAllStories('blog')
 *   return posts.map((p) => ({ slug: p.slug.split('/') }))
 * }
 */
export async function fetchAllStories<C extends ISbStoryData = ISbStoryData>(
  parentSlug: string | null,
  options: StoryFetchOptions = {},
): Promise<C[]> {
  const perPage = 100;

  const initial = await fetchStories<C>(parentSlug, {
    ...options,
    params: { ...options.params, per_page: perPage },
  });

  const pages = Math.ceil(initial.meta.total / perPage);
  if (pages <= 1) return initial.data;

  const pageRequests = Array.from({ length: pages - 1 }, (_, i) =>
    fetchStories<C>(parentSlug, {
      ...options,
      params: { ...options.params, per_page: perPage, page: i + 2 },
    }),
  );

  const rest = await Promise.all(pageRequests);
  return [...initial.data, ...rest.flatMap((r) => r.data)];
}

/**
 * Fetches all publishable story slugs from the Storyblok CDN for use in
 * generateStaticParams.
 *
 * Automatically skips folders and internal slugs (index, settings). Pass
 * extraSlugsToSkip to exclude additional top-level slugs that have their own
 * dedicated dynamic routes, e.g. ['blog', 'case-studies'].
 *
 * Ref: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/links/retrieve-links
 *
 * @param extraSlugsToSkip - Additional slugs or top-level folders to exclude.
 * @param isDraft          - Whether to query draft links. Defaults to false.
 * @returns Array of { slug: string[] } objects for generateStaticParams.
 *
 * @example
 * // app/[[...slug]]/page.tsx
 * export async function generateStaticParams() {
 *   return fetchSlugs(['blog'])
 * }
 */
export async function fetchSlugs(
  extraSlugsToSkip: string[] = [],
  isDraft = false,
): Promise<{ slug: string[] }[]> {
  const api = getStoryblokApi();
  const skip = new Set([...PRIVATE_SLUGS, ...extraSlugsToSkip]);

  const { data } = await api.get('cdn/links/', {
    version: isDraft ? 'draft' : 'published',
  });

  const result: { slug: string[] }[] = [];

  Object.values(
    data.links as Record<string, { slug: string; is_folder: boolean }>,
  ).forEach((link) => {
    if (link.is_folder) return;
    const segments = link.slug.split('/');
    if (skip.has(link.slug)) return;
    if (skip.has(segments[0])) return;
    result.push({ slug: segments });
  });

  return result;
}

/**
 * Fetches the global "settings" story from Storyblok.
 *
 * The settings story typically holds navigation items, footer links, global
 * SEO defaults, and other site-wide content. Fetch it once in app/layout.tsx
 * and distribute its content to layout-level components.
 *
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-a-single-story
 *
 * @template C - Narrows the return type to your settings content-type shape.
 * @param options - Draft flag, locale, and extra CDN params.
 * @returns The resolved settings story data.
 *
 * @example
 * // app/layout.tsx
 * export default async function RootLayout({ children }) {
 *   const { isEnabled } = await draftMode()
 *   const settings = await fetchSettings({ isDraft: isEnabled })
 *   return (
 *     <>
 *       <SiteHeader nav={settings.content.headerMenuItems} />
 *       {children}
 *       <SiteFooter links={settings.content.footerLinks} />
 *     </>
 *   )
 * }
 */
export async function fetchSettings<C extends ISbStoryData = ISbStoryData>(
  options: StoryFetchOptions = {},
): Promise<C> {
  return fetchStory<C>('settings', options);
}
