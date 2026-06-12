/**
 * @file app/[[...slug]]/page.tsx
 *
 * Catch-all dynamic route that renders any Storyblok story.
 *
 * URL → Storyblok slug mapping:
 *   /          → story slug "home"
 *   /contact   → story slug "contact"
 *   /services  → story slug "services"
 *   /blog/post → story slug "blog/post"
 *
 * Draft mode:
 * When Next.js Draft Mode is enabled (via the /api/draft Route Handler),
 * the story is fetched with version: 'draft' so editors see unpublished
 * changes in the Storyblok Visual Editor.
 *
 * Static generation:
 * generateStaticParams pre-renders all published stories at build time.
 * Pages not in that list are rendered on-demand (ISR fallback: 'blocking').
 *
 * Ref: https://www.storyblok.com/docs/guides/nextjs
 * Ref: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 * Ref: https://nextjs.org/docs/app/guides/draft-mode
 */

import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { StoryblokStory } from '@storyblok/react/rsc';
import { fetchStory, fetchSlugs } from '@/util';

// ---------------------------------------------------------------------------
// Static generation
// ---------------------------------------------------------------------------

/**
 * Pre-renders all published Storyblok stories at build time.
 * Home (slug: "home") maps to the root path ([]).
 *
 * Ref: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
export async function generateStaticParams() {
  const slugs = await fetchSlugs();

  return slugs.map(({ slug }) => ({
    // "home" story renders at "/" — no slug segments in the URL.
    slug: slug.length === 1 && slug[0] === 'home' ? [] : slug,
  }));
}

// ---------------------------------------------------------------------------
// Page metadata (optional — expand later with Storyblok SEO fields)
// ---------------------------------------------------------------------------

// Revalidate every 60 seconds for ISR. Remove if using full static builds.
export const revalidate = 60;

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

/**
 * Fetches and renders a Storyblok story for the current URL path.
 *
 * - Segments-less URL (/) → slug "home"
 * - Single segment (/contact) → slug "contact"
 * - Multi-segment (/blog/my-post) → slug "blog/my-post"
 *
 * Returns a Next.js 404 if the story does not exist or the API throws.
 */
export default async function StoryblokPage({ params }: PageProps) {
  const { slug } = await params;

  // Resolve the Storyblok story slug from URL path segments.
  const storySlug = !slug || slug.length === 0 ? 'home' : slug.join('/');

  const { isEnabled: isDraft } = await draftMode();
  const useDraft = isDraft || process.env.NODE_ENV === 'development';

  try {
    const story = await fetchStory(storySlug, { isDraft: useDraft });

    return (
      <StoryblokStory
        story={story}
        bridgeOptions={{
          resolveRelations: [],
          // Set to your preview domain in production to fix Visual Editor
          // cross-origin iframe communication.
          // customParent: 'https://your-site.com',
        }}
      />
    );
  } catch {
    // Storyblok returns a 404 when the story doesn't exist.
    notFound();
  }
}
