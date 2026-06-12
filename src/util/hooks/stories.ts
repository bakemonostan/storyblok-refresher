'use client';

/**
 * @file hooks/stories.ts
 *
 * Client hook for fetching, filtering, searching, and paginating a list of
 * Storyblok stories, powered by TanStack Query's useInfiniteQuery.
 *
 * Pattern — server-first, client-enhanced:
 *
 *   1. A Server Component fetches the first page via fetchStories and passes
 *      the result as initialStories. The hook hydrates from it immediately,
 *      so the first render has no loading state.
 *   2. The Client Component calls fetch(options) to search or filter (replacing
 *      the list), or fetchMore() to append the next page.
 *
 * TanStack Query advantages over manual useState:
 *   - Automatic deduplication: concurrent fetchMore calls only fire once.
 *   - Background refetch: stale pages refresh when the window regains focus
 *     (configurable via staleTime).
 *   - Built-in pagination state: hasNextPage and isFetchingNextPage are
 *     derived automatically from getNextPageParam.
 *   - Cache: changing filters and coming back re-uses the cached result
 *     for the original query key until staleTime elapses.
 *
 * Requires a Route Handler at app/api/stories/route.ts. Example:
 *
 *   import { NextRequest, NextResponse } from 'next/server'
 *   import { fetchStories } from '@/util'
 *
 *   export async function GET(req: NextRequest) {
 *     const { searchParams } = req.nextUrl
 *     const parentSlug = searchParams.get('parentSlug') || null
 *     const options    = JSON.parse(searchParams.get('options') ?? '{}')
 *     const result     = await fetchStories(parentSlug, options)
 *     return NextResponse.json(result)
 *   }
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries
 * Ref: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/stories/retrieve-multiple-stories
 */

import { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { ISbStoryData } from 'storyblok-js-client';
import type { StoriesResult, StoryFetchOptions } from '..';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Return value of the useStories hook.
 *
 * @template C - The expected Storyblok story data shape.
 */
export interface UseStoriesResult<C extends ISbStoryData> {
  /**
   * Flat array of all loaded stories across every fetched page.
   * Grows with each fetchMore() call.
   */
  data: C[];

  /**
   * Total story count reported by Storyblok for the current query.
   * Compare with data.length to decide whether to show "load more".
   */
  total: number | null;

  /** True while the initial fetch or a fetchMore call is in flight. */
  fetching: boolean;

  /** True if any error occurred. Inspect the error property for details. */
  isError: boolean;

  /** The raw Error object when isError is true, otherwise null. */
  error: Error | null;

  /**
   * True when there is at least one more page available to fetch.
   * Derived from getNextPageParam — no manual bookkeeping required.
   */
  hasNextPage: boolean;

  /** True while fetchMore is loading the next page. */
  isFetchingMore: boolean;

  /** The active filter/search options applied to the current query. */
  filterOptions: StoryFetchOptions;

  /**
   * Replace the current story list with a fresh result for new search or
   * filter params. Resets to page 1 and updates the query key so TanStack
   * Query runs a new request.
   *
   * @param options - New Storyblok CDN params, e.g. search_term or filter_query.
   *
   * @example
   * await list.fetch({ params: { search_term: userQuery } })
   */
  fetch: (options: StoryFetchOptions) => void;

  /**
   * Append the next page of results to the existing data array.
   * No-ops silently when hasNextPage is false.
   *
   * @example
   * <button onClick={list.fetchMore} disabled={!list.hasNextPage || list.isFetchingMore}>
   *   Load more
   * </button>
   */
  fetchMore: () => void;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Client hook for fetching, filtering, and paginating a list of Storyblok
 * stories via your /api/stories Route Handler, backed by useInfiniteQuery.
 *
 * Hydrates instantly from initialStories so the first render is never blocked.
 * Subsequent interactions run client-side with full TanStack Query caching.
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/reference/useInfiniteQuery
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries
 *
 * @template C          - Narrows the story shape in data.
 * @param parentSlug    - Storyblok folder slug forwarded to the Route Handler.
 *                        e.g. "blog". Use null for root-level stories.
 * @param initialStories - First-page result from the server-side fetchStories
 *                        call; seeds TanStack Query's cache on mount.
 * @returns See UseStoriesResult.
 *
 * @example
 * // Server Component (app/blog/page.tsx):
 * import { fetchStories } from '@/util'
 * import BlogList from './BlogList'
 *
 * export default async function BlogPage() {
 *   const initial = await fetchStories('blog', { params: { per_page: 12 } })
 *   return <BlogList initialStories={initial} />
 * }
 *
 * @example
 * // Client Component (app/blog/BlogList.tsx):
 * export default function BlogList({ initialStories }) {
 *   const list = useStories('blog', initialStories)
 *
 *   return (
 *     <>
 *       <input onChange={(e) => list.fetch({ params: { search_term: e.target.value } })} />
 *       {list.data.map((story) => <article key={story.uuid}>{story.name}</article>)}
 *       {list.hasNextPage && (
 *         <button onClick={list.fetchMore} disabled={list.isFetchingMore}>Load more</button>
 *       )}
 *     </>
 *   )
 * }
 */
export function useStories<C extends ISbStoryData = ISbStoryData>(
  parentSlug: string | null,
  initialStories: StoriesResult<C>
): UseStoriesResult<C> {
  // filterOptions drives the query key. Changing it resets to page 1
  // and runs a fresh request — this is the search/filter mechanism.
  const [filterOptions, setFilterOptions] = useState<StoryFetchOptions>({});

  const query = useInfiniteQuery<StoriesResult<C>, Error>({
    queryKey: ['storyblok', 'stories', parentSlug, filterOptions],
    queryFn: async ({ pageParam }) => {
      const opts: StoryFetchOptions = {
        ...filterOptions,
        params: {
          ...filterOptions.params,
          page: pageParam as number,
        },
      };

      const params = new URLSearchParams();
      if (parentSlug) params.set('parentSlug', parentSlug);
      params.set('options', JSON.stringify(opts));

      const response = await globalThis.fetch(
        `/api/stories?${params.toString()}`,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch stories: HTTP ${response.status}`);
      }

      return response.json() as Promise<StoriesResult<C>>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const totalLoaded = allPages.flatMap((p) => p.data).length;
      return totalLoaded < lastPage.meta.total
        ? allPages.length + 1
        : undefined;
    },
    // Seed the cache with the server-rendered first page so the component
    // displays content immediately without a client-side loading state.
    initialData: {
      pages: [initialStories],
      pageParams: [1],
    },
    staleTime: 60 * 1000,
  });

  // Flatten pages into a single array — the same shape as the old useState pattern.
  const data = useMemo(
    () => query.data?.pages.flatMap((p) => p.data) ?? initialStories.data,
    [query.data, initialStories.data]
  );

  // Total comes from the first page of the most recent query result.
  const total =
    query.data?.pages[0]?.meta.total ?? initialStories.meta.total ?? null;

  const fetch = useCallback((options: StoryFetchOptions) => {
    setFilterOptions(options);
  }, []);

  const fetchMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [query]);

  return {
    data,
    total,
    fetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingMore: query.isFetchingNextPage,
    filterOptions,
    fetch,
    fetchMore,
  };
}
