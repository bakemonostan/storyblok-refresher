/**
 * @file lib/storyblok.ts
 *
 * Initialises the Storyblok SDK for the Next.js App Router.
 *
 * storyblokInit is called once at module level. On the server (RSC / Route
 * Handlers) it is called via the StoryblokProvider; the returned
 * getStoryblokApi function is used for all content fetching.
 *
 * The "components" map tells the SDK which React component to render for each
 * blok.component string returned by the Content Delivery API. StoryblokStory
 * and StoryblokServerComponent use this map to dispatch bloks to the correct
 * component without any manual switch statements.
 *
 * Adding a new Storyblok block:
 *   1. Build the component in src/components/bloks/
 *   2. Add it to the components map in src/components/bloks/index.ts
 *   3. The import below picks it up automatically — no changes needed here.
 *
 * Ref: https://www.storyblok.com/docs/guides/nextjs
 * Ref: https://github.com/storyblok/storyblok-react
 */

import { apiPlugin, storyblokInit } from '@storyblok/react/rsc';
import { components } from '@/components/bloks';

/**
 * Initialised Storyblok API client factory.
 *
 * Call getStoryblokApi() wherever you need to make Content Delivery API
 * requests (Server Components, Route Handlers, generateStaticParams).
 *
 * The access token is read from the STORYBLOK_DELIVERY_API_TOKEN environment
 * variable. Set it in .env.local for local development.
 *
 * Ref: https://www.storyblok.com/docs/api/content-delivery/v2/getting-started/introduction
 */
export const getStoryblokApi = storyblokInit({
  accessToken: process.env.STORYBLOK_DELIVERY_API_TOKEN,
  use: [apiPlugin],
  components,
  apiOptions: {
    /**
     * Set to 'us' if your Storyblok space is hosted in the US data centre.
     * Check your space under Settings > General > Location.
     */
    region: 'eu',
  },
});
