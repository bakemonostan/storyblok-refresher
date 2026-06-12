'use client';

/**
 * @file QueryProvider.tsx
 *
 * Wraps the React tree with TanStack Query's QueryClientProvider, making
 * useQuery, useInfiniteQuery, and useMutation available to all Client
 * Components beneath it.
 *
 * This must be a Client Component (marked with 'use client') because
 * QueryClientProvider relies on React Context, which is not available in
 * Server Components.
 *
 * Mount this once near the root of your app — typically in app/layout.tsx —
 * alongside other providers such as StoryblokProvider.
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr
 * Ref: https://tanstack.com/query/latest/docs/framework/react/reference/QueryClientProvider
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

/**
 * Creates a stable QueryClient instance per component tree and provides it
 * via context to all descendant Client Components.
 *
 * The QueryClient is created inside useState so that each request in a
 * server-render scenario gets its own client, preventing shared state between
 * requests — a requirement for Next.js App Router compatibility.
 *
 * Default configuration:
 * - staleTime: 60 seconds — data is considered fresh for 1 minute, avoiding
 *   redundant refetches when switching pages or components remount.
 * - gcTime: 5 minutes — unused cached data is garbage-collected after 5 minutes.
 * - retry: 1 — failed queries are retried once before entering error state.
 * - refetchOnWindowFocus: false — prevents automatic refetches when the user
 *   switches browser tabs, which is usually unwanted for CMS content.
 *
 * Ref: https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults
 *
 * @param children - The React subtree to wrap with the QueryClientProvider.
 */
export default function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
