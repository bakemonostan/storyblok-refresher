/**
 * Storyblok content type: "page"
 *
 * Flexible page with a free-form "body" blocks field. Use this for Home,
 * Contact, and Services. Each page's look is defined entirely by the blocks
 * the editor adds inside "body" (hero, richtext, button, etc.).
 *
 * Storyblok schema fields:
 *   body  (blocks) — array of nestable block components
 */

import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import Bloks from '@/components/workbench/Bloks';

export interface PageBlok extends SbBlokData {
  body?: SbBlokData[];
}

export default function Page({ blok }: { blok: PageBlok }) {
  if (!blok.body?.length) return null;

  return (
    <main {...storyblokEditable(blok)}>
      <Bloks bloks={blok.body} />
    </main>
  );
}
