/**
 * Storyblok nestable block: "richtext"
 *
 * Renders a Storyblok richtext field as safe HTML. Tailwind's `prose` class
 * handles all typography styling automatically.
 *
 * Storyblok schema fields:
 *   body (richtext) — the rich text document
 */

import { storyblokEditable } from '@storyblok/react/rsc';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { renderRichText, type SbBlokData } from '@storyblok/react';
import { parseStoryblokRichText } from '@/util';
import Container from '@/components/workbench/Container';

export interface RichTextBlok extends SbBlokData {
  // typed as Record so it's compatible with SbBlokData's index signature
  body?: Record<string, unknown>;
}

export default function RichText({ blok }: { blok: RichTextBlok }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc  = parseStoryblokRichText(blok.body as any);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const html = renderRichText(doc as any);

  if (!html) return null;

  return (
    <Container size='md' {...storyblokEditable(blok)}>
      <div
        className='prose prose-lg prose-slate mx-auto'
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </Container>
  );
}
