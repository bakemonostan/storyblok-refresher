/**
 * Storyblok nestable block: "hero"
 *
 * Full-width hero section. Fields:
 *   headline     (text)          — primary heading
 *   subheadline  (text)          — supporting paragraph
 *   cta          (blocks)        — array of "button" nestable blocks
 *   bg           (single-option) — "chalk" | "slate" | "ink"
 */

import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import { parseStoryblokText, parseStoryblokSingleOption } from '@/util';
import Container from '@/components/workbench/Container';
import Button, { type ButtonBlok } from './Button';
import { cn } from '@/lib/utils';

export type HeroBg = 'chalk' | 'slate' | 'ink';

export interface HeroBlok extends SbBlokData {
  headline?: string;
  subheadline?: string;
  cta?: SbBlokData[];
  bgColor?: string;
}

const BG: Record<HeroBg, { section: string; h1: string; p: string }> = {
  chalk: { section: 'bg-chalk',   h1: 'text-ink',   p: 'text-ink-muted' },
  slate: { section: 'bg-slate',   h1: 'text-ink',   p: 'text-ink-muted' },
  ink:   { section: 'bg-overlay', h1: 'text-chalk', p: 'text-ink-faint' },
};

export default function Hero({ blok }: { blok: HeroBlok }) {
  const headline    = parseStoryblokText(blok.headline);
  const subheadline = parseStoryblokText(blok.subheadline);
  const bg          = parseStoryblokSingleOption<HeroBg>(blok.bgColor ?? '', ['chalk', 'slate', 'ink']) ?? 'chalk';
  const s           = BG[bg];

  return (
    <section
      className={cn('py-20 sm:py-28', s.section)}
      {...storyblokEditable(blok)}
    >
      <Container size='md'>
        <div className='flex flex-col items-center text-center gap-6'>

          {headline && (
            <h1 className={cn('text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight', s.h1)}>
              {headline}
            </h1>
          )}

          {subheadline && (
            <p className={cn('text-lg sm:text-xl max-w-2xl', s.p)}>
              {subheadline}
            </p>
          )}

          {blok.cta?.length ? (
            <div className='flex flex-wrap justify-center gap-3 mt-2'>
              {blok.cta.map((b, i) => (
                <Button key={b._uid ?? i} blok={b as ButtonBlok} />
              ))}
            </div>
          ) : null}

        </div>
      </Container>
    </section>
  );
}
