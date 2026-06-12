import { storyblokEditable } from '@storyblok/react/rsc';
import { renderRichText, type SbBlokData } from '@storyblok/react';
import type { StoryblokRichTextNode } from '@storyblok/richtext';
import Container from '@/components/workbench/Container';

export interface RichTextBlok extends SbBlokData {
  body?: Record<string, unknown>;
}

export default function RichText({ blok }: { blok: RichTextBlok }) {
  if (!blok.body) return null;

  let html: string | undefined;
  try {
    html = renderRichText(blok.body as unknown as StoryblokRichTextNode<string>);
  } catch {
    return null;
  }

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
