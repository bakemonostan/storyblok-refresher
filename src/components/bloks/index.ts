/**
 * @file bloks/index.ts
 *
 * Central registry of every Storyblok block component in the project.
 *
 * This map is passed to storyblokInit() in lib/storyblok.ts as the
 * "components" option. Storyblok's SDK uses it to resolve blok.component
 * strings (e.g. "page", "hero") to their React components at render time.
 *
 * Convention:
 *   - Keys must exactly match the "Component name" set in your Storyblok space.
 *   - Content types live in content-types/   (top-level story schemas)
 *   - Nestable blocks live in elements/      (blocks inside body/blocks fields)
 *
 * Adding a new block:
 *   1. Create the component file in the appropriate sub-folder.
 *   2. Import it here.
 *   3. Add it to the components map below.
 *   4. Create the matching schema in Storyblok under Block Library.
 *
 * Ref: https://www.storyblok.com/docs/guides/nextjs#create-and-register-blocks
 */

import Page from './content-types/Page';
import SimplePage from './content-types/SimplePage';
import Hero from './elements/Hero';
import Button from './elements/Button';
import RichText from './elements/RichText';
import Teaser from './elements/Teaser';
import Grid from './elements/Grid';
import Feature from './elements/Feature';

// ---------------------------------------------------------------------------
// Component map
// ---------------------------------------------------------------------------

/**
 * Maps Storyblok component names (as configured in your space) to their
 * React component implementations.
 *
 * The key is the exact string that appears in blok.component from the API.
 */
export const components = {
  // ── Content types ────────────────────────────────────────────────────────
  /** Generic flexible page. Body is a free-form blocks field. */
  page: Page,
  /** Opinionated page with a fixed title/subtitle hero + body blocks. */
  simplePage: SimplePage,

  // ── Nestable elements ─────────────────────────────────────────────────────
  /** Full-width hero section with headline, sub-headline, and CTA buttons. */
  hero: Hero,
  /** Inline CTA button with label, link, and variant (primary/secondary/ghost). */
  button: Button,
  /** Rich text editor content rendered as HTML prose. */
  richtext: RichText,
  teaser: Teaser,
  grid: Grid,
  feature: Feature,
} as const;

// Re-export blok types so consumers can import from a single location.
export type { PageBlok } from './content-types/Page';
export type { SimplePageBlok } from './content-types/SimplePage';
export type { HeroBlok, HeroBg } from './elements/Hero';
export type { ButtonBlok, ButtonVariant } from './elements/Button';
export type { RichTextBlok } from './elements/RichText';
