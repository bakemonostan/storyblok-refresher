import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';

export interface FeatureBlok extends SbBlokData {
  name?: string;
  description?: string;
}

export default function Feature({ blok }: { blok: FeatureBlok }) {
  return (
    <div {...storyblokEditable(blok)} className='p-4 border border-gray-200 rounded-lg'>
      {blok.name && <h3 className='font-semibold text-lg'>{blok.name}</h3>}
      {blok.description && <p className='mt-1 text-gray-600 text-sm'>{blok.description}</p>}
    </div>
  );
}
