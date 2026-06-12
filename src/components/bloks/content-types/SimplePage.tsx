/**
 * Storyblok content type: "simplePage"
 *
 * Opinionated page with a fixed structure:
 *   1. Hero band at the top — title + subtitle, always centred.
 *   2. Body area below — free-form nestable blocks.
 *
 * Storyblok schema fields:
 *   title     (text)    — main page heading shown in the hero band
 *   subtitle  (text)    — supporting text below the title
 *   body      (blocks)  — nestable blocks rendered below the hero
 */

import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import { parseStoryblokText } from '@/util';
import Bloks from '@/components/workbench/Bloks';
import Container from '@/components/workbench/Container';

export interface SimplePageBlok extends SbBlokData {
  title?: string;
  subtitle?: string;
  body?: SbBlokData[];
}

export default function SimplePage({ blok }: { blok: SimplePageBlok }) {
  const title = parseStoryblokText(blok.title);
  const subtitle = parseStoryblokText(blok.subtitle);

  return (
    <main {...storyblokEditable(blok)}>
      {/* Hero band */}
      <div className='bg-slate py-16 sm:py-24'>
        <Container size='md'>
          <div className='text-center'>
            {title && (
              <h1 className='text-4xl sm:text-5xl font-bold tracking-tight text-ink'>
                {title}
              </h1>
            )}
            {subtitle && (
              <p className='mt-4 text-lg text-ink-muted max-w-2xl mx-auto'>
                {subtitle}
              </p>
            )}
          </div>
        </Container>
      </div>

      {/* Body */}
      {blok.body?.length ? (
        <div className='py-12 sm:py-16'>
          <Bloks bloks={blok.body} />
        </div>
      ) : null}
    </main>
  );
}
