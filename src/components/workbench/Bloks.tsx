/**
 * @file workbench/Bloks.tsx
 *
 * Renders an array of Storyblok nestable blocks using the App Router
 * StoryblokServerComponent dispatcher.
 *
 * This is the App Router equivalent of Mischief Makers' DynamicComponent loop.
 * Each block is dispatched to the registered React component for that
 * blok.component key (registered in lib/storyblok.ts via storyblokInit).
 *
 * "Full-width" block types (those that manage their own outer spacing/background)
 * are rendered without the default vertical-margin wrapper. Add a blok's
 * component name to FULL_WIDTH_BLOKS to opt it out of the wrapper.
 *
 * Ref: https://www.storyblok.com/docs/guides/nextjs
 */

import { StoryblokServerComponent } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import { REGISTERED_BLOKS } from '@/components/bloks/names';
const FULL_WIDTH_BLOKS = new Set(['hero', 'section']);

export interface BloksProps {
  bloks: SbBlokData[];
}

export default function Bloks({ bloks }: BloksProps) {
  return (
    <>
      {bloks.map((blok, i) => {
        const name = blok.component ?? '';

        if (!REGISTERED_BLOKS.has(name)) {
          if (process.env.NODE_ENV === 'development') {
            return (
              <div key={blok._uid ?? i} className='border border-dashed border-amber-400 bg-amber-50 p-3 text-xs text-amber-700 rounded mt-8 first:mt-0'>
                Block <strong>{name || 'unknown'}</strong> is not registered yet.
              </div>
            );
          }
          return null;
        }

        return FULL_WIDTH_BLOKS.has(name) ? (
          <StoryblokServerComponent key={blok._uid ?? i} blok={blok} />
        ) : (
          <div key={blok._uid ?? i} className='mt-8 first:mt-0'>
            <StoryblokServerComponent blok={blok} />
          </div>
        );
      })}
    </>
  );
}
