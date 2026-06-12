import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import Container from '@/components/workbench/Container';

export interface TeaserBlok extends SbBlokData {
  headline?: string;
}

export default function Teaser({ blok }: { blok: TeaserBlok }) {
  if (!blok.headline) return null;

  return (
    <Container {...storyblokEditable(blok)}>
      <h2 className='text-3xl font-bold'>{blok.headline}</h2>
    </Container>
  );
}
