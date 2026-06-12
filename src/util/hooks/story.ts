'use client';

/**
 * @file hooks/story.ts
 *
 * Client hook for lazily fetching a single Storyblok story on the client,
 * powered by TanStack Query.
 *
 * Most stories should be fetched server-side in an async Server Component
 * using fetchStory from @/util. Use this hook only for the narrow cases where
 * you need a story after the initial server render:
 *
 *   - Password-protected pages: reveal content after a correct password is
 *     submitted, without a full page navigation.
 *   - Client-driven locale switching: swap story content without navigating.
 *
 * How laziness works with TanStack Query:
 * The query is disabled until the caller calls fetch(options). That call
 * stores the options in state, changing the queryKey, which enables the
 * query and triggers the first fetch automatically. Subsequent calls to
 * fetch() with new options replace the queryKey, running a fresh request
 * and updating the cache.
 *
 * Requires a Route Handler at app/api/story/route.ts. Example:
 *
 *   import { NextRequest, NextResponse } from 'next/server'
 *   import { fetchStory } from '@/util'
 *
 *   export async function GET(req: NextRequest) {
 *     const { searchParams } = req.nextUrl
 *     const slug     = searchParams.get('slug') ?? ''
 *     const password = searchParams.get('password')
 *     const locale   = searchParams.get('locale') ?? undefined
 *
 *     if (password && password !== process.env.PAGE_PASSWORD) {
 *       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
 *     }
 *
 *     const story = await fetchStory(slug, { locale })
 *     return NextResponse.json(story)
 *   }
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries
 * Ref: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-a-single-story
 */

import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ISbStoryData } from 'storyblok-js-client';
import type { StoryFetchOptions } from '..';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Options for a client-side story fetch.
 *
 * Extends StoryFetchOptions with an optional password field for
 * password-protected page flows.
 */
export interface UseStoryOptions extends StoryFetchOptions {
  /**
   * Plain-text password forwarded to the /api/story Route Handler.
   * The Route Handler validates it — this hook simply passes it as a
   * URL search parameter.
   */
  password?: string;
}

/**
 * Return value of the useStory hook.
 *
 * @template C - The expected Storyblok story data shape.
 */
export interface UseStoryResult<C extends ISbStoryData> {
  /**
   * The resolved story, or undefined if not yet fetched or still loading.
   * TanStack Query distinguishes undefined (pending) from null (not found).
   */
  data: C | undefined;

  /** True while the fetch request is in flight. */
  fetching: boolean;

  /**
   * True if the query encountered an error. Inspect httpStatus for the HTTP
   * code, or error for the raw Error object.
   */
  isError: boolean;

  /** The raw TanStack Query Error object when isError is true. */
  error: Error | null;

  /**
   * The HTTP status code of the most recent request, or null before any
   * request has been made. Extracted from the StoryblokFetchError thrown
   * by the query function.
   *
   * Common values: 200 success, 401 wrong password, 404 not found, 500 error.
   */
  httpStatus: number | null;

  /**
   * Trigger a fetch with the given options. Calling this sets the active
   * query options, enabling the underlying useQuery and starting the request.
   *
   * @param options - Options for this fetch call (password, locale, etc.).
   */
  fetch: (options?: UseStoryOptions) => void;
}

// ---------------------------------------------------------------------------
// Internal error class
// ---------------------------------------------------------------------------

/**
 * Error thrown by the useStory query function when the Route Handler responds
 * with a non-OK HTTP status. Carries the status code so callers can branch
 * on specific values (e.g. 401 wrong password, 404 not found).
 */
export class StoryblokFetchError extends Error {
  /** The HTTP response status code, e.g. 401 or 404. */
  public readonly httpStatus: number;

  constructor(httpStatus: number) {
    super(`Storyblok fetch failed with HTTP ${httpStatus}`);
    this.name = 'StoryblokFetchError';
    this.httpStatus = httpStatus;
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Client hook for lazily fetching a single Storyblok story via your
 * /api/story Route Handler, backed by TanStack Query.
 *
 * The query is disabled until fetch() is called. After that, TanStack Query
 * manages caching, deduplication, and background refetches automatically.
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/query-keys
 *
 * @template C - Narrows the data type to your content-type shape.
 * @param slug - The Storyblok story slug to fetch, e.g. "about".
 * @returns See UseStoryResult.
 *
 * @example
 * // Password-protected page pattern:
 * export function PasswordGate({ slug }: { slug: string }) {
 *   const story = useStory(slug)
 *
 *   function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
 *     e.preventDefault()
 *     const pw = new FormData(e.currentTarget).get('password') as string
 *     story.fetch({ password: pw })
 *   }
 *
 *   if (story.httpStatus === 401) return <p>Wrong password.</p>
 *   if (story.data)               return <StoryblokComponent blok={story.data.content} />
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <input type="password" name="password" required />
 *       <button disabled={story.fetching}>Enter</button>
 *     </form>
 *   )
 * }
 */
export function useStory<C extends ISbStoryData = ISbStoryData>(
  slug: string
): UseStoryResult<C> {
  // Storing active fetch options in state drives the queryKey. When null the
  // query is disabled; once set the query enables and runs immediately.
  const [activeOptions, setActiveOptions] = useState<UseStoryOptions | null>(
    null
  );

  const query = useQuery<C, StoryblokFetchError>({
    queryKey: ['storyblok', 'story', slug, activeOptions],
    queryFn: async () => {
      const params = new URLSearchParams({ slug });
      if (activeOptions?.locale) params.set('locale', activeOptions.locale);
      if (activeOptions?.password) params.set('password', activeOptions.password);
      if (activeOptions?.params)
        params.set('params', JSON.stringify(activeOptions.params));

      const response = await globalThis.fetch(
        `/api/story?${params.toString()}`,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (!response.ok) {
        throw new StoryblokFetchError(response.status);
      }

      return response.json() as Promise<C>;
    },
    // Only run the query once options have been set by calling fetch().
    enabled: activeOptions !== null,
    // Do not retry on 4xx errors — wrong passwords and missing stories
    // should surface immediately rather than being retried.
    retry: (failureCount, error) =>
      error instanceof StoryblokFetchError
        ? error.httpStatus >= 500 && failureCount < 2
        : failureCount < 2,
    // CMS content does not change frequently; treat it as fresh for 1 minute.
    staleTime: 60 * 1000,
  });

  const httpStatus =
    query.isSuccess
      ? 200
      : query.error instanceof StoryblokFetchError
        ? query.error.httpStatus
        : null;

  const fetch = useCallback((options: UseStoryOptions = {}) => {
    setActiveOptions(options);
  }, []);

  return {
    data: query.data,
    fetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    httpStatus,
    fetch,
  };
}
