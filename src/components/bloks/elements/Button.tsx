/**
 * @file bloks/elements/Button.tsx
 *
 * Storyblok nestable block: "button"
 *
 * Maps to a Storyblok schema with the following fields:
 *
 *   label    (text)          — the button text
 *   link     (link)          — internal story, external URL, email, or asset
 *   variant  (single-option) — "primary" | "secondary" | "ghost"
 *
 * Registers as component key "button" in lib/storyblok.ts.
 *
 * Ref: https://www.storyblok.com/docs/guide/essentials/visual-editor
 */

import { storyblokEditable } from '@storyblok/react/rsc';
import type { SbBlokData } from '@storyblok/react';
import {
  parseStoryblokText,
  parseStoryblokLink,
  parseStoryblokSingleOption,
} from '@/util';
import type { AnyStoryblokLink } from '@/util';
import Link from 'next/link';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const BUTTON_VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'ghost'];

/**
 * Raw Storyblok blok shape for the "button" component.
 * These fields must match the field keys configured in your Storyblok schema.
 */
export interface ButtonBlok extends SbBlokData {
  /** Display label for the button. */
  label?: string;
  /** Destination link — internal story, external URL, email, or asset. */
  link?: AnyStoryblokLink;
  /** Visual style variant. Defaults to "primary" if not set. */
  variant?: string;
}

// ---------------------------------------------------------------------------
// Style map
// ---------------------------------------------------------------------------

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-signal text-chalk hover:bg-signal-deep focus-visible:ring-signal px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors',
  secondary:
    'bg-pulse text-chalk hover:bg-pulse-deep focus-visible:ring-pulse px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors',
  ghost:
    'text-ink hover:text-signal underline-offset-4 hover:underline text-sm font-medium transition-colors',
};

// ---------------------------------------------------------------------------
// Helper — resolve href from a StoryblokLink
// ---------------------------------------------------------------------------

function resolveHref(link: AnyStoryblokLink): string {
  if (link.linktype === 'story') {
    const url = link.cached_url ?? '';
    return url.startsWith('/') ? url : `/${url}`;
  }
  if (link.linktype === 'email') {
    // Storyblok stores the bare email address in cached_url for email links.
    return `mailto:${link.cached_url}`;
  }
  if (link.linktype === 'asset') {
    return link.url ?? '';
  }
  return link.url ?? link.cached_url ?? '#';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Renders a Storyblok "button" nestable block as a styled anchor or Next.js
 * Link, depending on whether the link is internal or external.
 *
 * Spread storyblokEditable so the Visual Editor can highlight this block.
 *
 * @param blok - Raw blok object from Storyblok.
 */
export default function Button({ blok }: { blok: ButtonBlok }) {
  const label = parseStoryblokText(blok.label);
  const link = parseStoryblokLink(blok.link);
  const variant =
    parseStoryblokSingleOption<ButtonVariant>(
      blok.variant ?? '',
      BUTTON_VARIANTS
    ) ?? 'primary';

  if (!label) return null;

  const className = `inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${variantClasses[variant]}`;

  if (!link) {
    return (
      <button type='button' className={className} {...storyblokEditable(blok)}>
        {label}
      </button>
    );
  }

  const href = resolveHref(link);
  const isExternal = link.linktype === 'url' || link.linktype === 'email' || link.linktype === 'asset';

  if (isExternal) {
    return (
      <a
        href={href}
        className={className}
        target={link.linktype === 'url' ? '_blank' : undefined}
        rel={link.linktype === 'url' ? 'noopener noreferrer' : undefined}
        {...storyblokEditable(blok)}
      >
        {label}
      </a>
    );
  }

  return (
    <Link href={href} className={className} {...storyblokEditable(blok)}>
      {label}
    </Link>
  );
}
