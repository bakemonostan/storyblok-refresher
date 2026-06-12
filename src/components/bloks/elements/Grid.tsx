import { storyblokEditable, StoryblokServerComponent } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import Container from '@/components/workbench/Container';

export interface GridBlok extends SbBlokData {
  columns?: SbBlokData[];
}

export default function Grid({ blok }: { blok: GridBlok }) {
  if (!blok.columns?.length) return null;

  return (
    <Container {...storyblokEditable(blok)}>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
        {blok.columns.map((col, i) => (
          <StoryblokServerComponent key={col._uid ?? i} blok={col} />
        ))}
      </div>
    </Container>
  );
}
