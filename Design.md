# Signal Design System

**Project:** storyblok-refresher  
**Stack:** Tailwind CSS v4, Next.js App Router, Storyblok  
**Codename:** Signal  

A full product design system with the **same structural depth** as [Mischief Makers](../mischiefmakers) (`styles/_theme.scss`, `globals.scss`, `util/colors.ts`, component layers), but a **different brand**: editorial, crisp, workshop-ready — not tape-and-script playful.

**Implementation entry point:** start with **Buttons** (§7). Tokens in §2–§6 must exist first in `globals.css` `@theme` and `lib/tokens.ts`.

---

## Table of contents

1. [Principles & architecture](#1-principles--architecture)  
2. [Color system](#2-color-system)  
3. [Typography](#3-typography)  
4. [Spacing & layout](#4-spacing--layout)  
5. [Breakpoints & responsive model](#5-breakpoints--responsive-model)  
6. [Motion, elevation & borders](#6-motion-elevation--borders)  
7. [Buttons](#7-buttons)  
8. [Links & navigation](#8-links--navigation)  
9. [Surfaces & sections](#9-surfaces--sections)  
10. [Containers & grid](#10-containers--grid)  
11. [Cards & media](#11-cards--media)  
12. [Forms & inputs](#12-forms--inputs)  
13. [Feedback & overlays](#13-feedback--overlays)  
14. [Typography utilities & prose](#14-typography-utilities--prose)  
15. [Decorative accents (Signal flair)](#15-decorative-accents-signal-flair)  
16. [Content hubs (Facilipedia / case studies parity)](#16-content-hubs-facilipedia--case-studies-parity)  
17. [Storyblok field conventions](#17-storyblok-field-conventions)  
18. [TypeScript token layer](#18-typescript-token-layer)  
19. [Tailwind v4 mapping](#19-tailwind-v4-mapping)  
20. [Component layer ownership](#20-component-layer-ownership)  
21. [shadcn boundary](#21-shadcn-boundary)  
22. [MM → Signal equivalence table](#22-mm--signal-equivalence-table)  
23. [Roadmap & file checklist](#23-roadmap--file-checklist)  

---

## 1. Principles & architecture

### 1.1 Brand contrast (Mischief Makers vs Signal)

| Dimension | Mischief Makers | Signal |
|-----------|-----------------|--------|
| Mood | Playful, crafty, bold | Clear, warm, professional |
| Primary hues | Navy `#141b4d` + magenta `#ff00b5` | Ink `#0f172a` + coral `#e85d4c` |
| Display type | Script (“Nooks”) + Gill Sans | Geist Sans (UI), restrained display |
| Corner radius | 0px (sharp) | 4px default, 8px cards, pill optional |
| Spacing base | 7px multiples | 4px grid |
| Decorations | Tape strips, markers | Accent rules, soft glow rings (optional) |
| CMS colors | `MischiefColor` whitelist | `SignalTone` / `SignalSurface` whitelists |

### 1.2 Three-layer components (unchanged from MM)

```text
components/ui/       → primitives (Button, Container, Columns…) — no Storyblok
components/site/     → Signal brand + link rules + icons (≈ workbench)
components/bloks/    → CMS adapters (≈ bloks)
lib/tokens.ts        → TS unions mirroring Storyblok options (≈ util/colors.ts)
lib/storyblok-fields → parsers (≈ util/storyblok-fields)
```

### 1.3 Token rules (non-negotiable)

1. **Hex only in** `src/app/globals.css` (`:root` + `@theme`).  
2. **Components use** Tailwind utilities (`bg-ink`, `text-signal`) or semantic aliases (`bg-surface`).  
3. **Storyblok** never outputs raw CSS class strings — only values from `lib/tokens.ts` arrays.  
4. **Breakpoints** in `lib/tokens.ts` must match `@theme` screens byte-for-byte.  
5. **One optional** `lib/cms-map.ts` for CMS key → token slug when rebranding.

---

## 2. Color system

### 2.1 Raw palette (source of truth)

| Token | Hex | RGB reference | Usage |
|-------|-----|---------------|--------|
| `ink` | `#0f172a` | slate-900 | Primary text, dark surfaces, solid buttons |
| `ink-muted` | `#475569` | slate-600 | Secondary text, meta |
| `ink-faint` | `#94a3b8` | slate-400 | Placeholders, disabled text |
| `signal` | `#e85d4c` | coral | Primary CTA, focus rings |
| `signal-deep` | `#c2410c` | orange-700 | Hover on signal fills |
| `pulse` | `#6366f1` | indigo-500 | Secondary accent, links in prose |
| `pulse-deep` | `#4f46e5` | indigo-600 | Hover on pulse |
| `moss` | `#3d7a5f` | — | Success, positive badges |
| `amber` | `#d97706` | — | Warning, countdown banners |
| `chalk` | `#faf9f7` | warm off-white | Page surface, text on ink |
| `slate` | `#f1f5f0` | cool gray-green | Muted sections |
| `mist` | `#e2e8f0` | — | Borders, dividers |
| `white` | `#ffffff` | — | Cards on slate, inputs |
| `overlay` | `#0f172a` @ 60% | — | Modals, mobile menu scrim |

### 2.2 Semantic tokens (use in components)

| Semantic | Maps to | When |
|----------|---------|------|
| `surface` | chalk | Default page background |
| `surface-muted` | slate | Alternating sections |
| `surface-inverse` | ink | Dark hero / footer bands |
| `text` | ink | Body on light surfaces |
| `text-muted` | ink-muted | Captions |
| `text-inverse` | chalk | Body on `surface-inverse` |
| `accent` | signal | Primary actions |
| `accent-alt` | pulse | Secondary actions, inline links |
| `border` | mist | Default borders |
| `border-strong` | ink @ 12% | Emphasized dividers |

### 2.3 `SignalTone` (CMS whitelist — surfaces & sections)

Matches MM `MischiefColor` pattern. Storyblok single-option fields **must** use these exact strings:

| Tone | Background utility | Foreground default |
|------|-------------------|-------------------|
| `transparent` | none | `text` |
| `surface` | `bg-chalk` | `text` |
| `surface-muted` | `bg-slate` | `text` |
| `inverse` | `bg-ink` | `text-inverse` |
| `accent` | `bg-signal/10` | `text` |
| `accent-strong` | `bg-signal` | `text-inverse` |
| `pulse` | `bg-pulse/10` | `text` |
| `white` | `bg-white` | `text` |

Invalid CMS value → `surface`.

### 2.4 `SignalAccent` (CMS whitelist — buttons, chips, icons)

| Accent | Role |
|--------|------|
| `ink` | Neutral primary |
| `signal` | Default CTA |
| `pulse` | Secondary CTA |
| `chalk` | On dark (`inverse`) sections only |
| `moss` | Positive actions |
| `white` | Outline/ghost on dark |

### 2.5 Contrast pairs (documented for a11y)

| Pair | Min target |
|------|------------|
| `text` on `surface` | WCAG AA body |
| `text-inverse` on `ink` | WCAG AA body |
| `signal` fill + `chalk` text | AA large text / UI components |
| `pulse` on `surface` | Use `pulse-deep` for small text |

### 2.6 Dark / light

Signal is **light-first**. Dark sections use `surface-inverse` (ink), not `prefers-color-scheme` globally. Optional later: `data-theme="dark"` on `<html>` with swapped semantic aliases.

---

## 3. Typography

### 3.1 Font stacks

| Role | Stack | CSS / Tailwind |
|------|--------|----------------|
| UI & body | Geist Sans (from layout) | `font-sans` |
| Mono | Geist Mono | `font-mono` |
| Display | Geist Sans, weight 600, tight tracking | `font-sans font-semibold tracking-tight` |

No script display face in v1 (MM uses `tt-nooks-script` + `mischief`).

### 3.2 Type scale

| Token | Mobile | ≥ `md` | ≥ `lg` | Use |
|-------|--------|--------|--------|-----|
| `display` | 2.5rem / 1.05 | 3.25rem | 3.75rem | Hero (blok `hero`) |
| `h1` | 2rem / 1.1 | 2.5rem | 3rem | Page title (`simplePage`) |
| `h2` | 1.625rem / 1.15 | 2rem | 2.25rem | Section headings |
| `h3` | 1.375rem / 1.2 | 1.625rem | 1.75rem | Card titles |
| `h4` | 1.125rem / 1.25 | 1.25rem | 1.35rem | Subsections |
| `body` | 1rem / 1.5 | 1rem | 1.0625rem | Default |
| `small` | 0.875rem / 1.45 | — | — | Meta, captions |
| `label` | 0.75rem / 1.2, uppercase, tracking-wide | — | — | Eyebrows, tabs |
| `micro` | 0.6875rem / 1.2 | — | — | Legal, counters |

### 3.3 Weight utilities (MM: `has-text-light` etc.)

| Utility class | Weight |
|---------------|--------|
| `font-light` | 300 |
| `font-normal` | 400 |
| `font-medium` | 500 |
| `font-semibold` | 600 |

### 3.4 Alignment utilities (MM: `has-text-left` etc.)

| Class | Maps to |
|-------|---------|
| `text-left` / `text-center` / `text-right` | Standard Tailwind |
| `items-start` / `items-center` / `items-end` | Flex column sections |

### 3.5 Heading style

- Section titles: `font-sans font-semibold tracking-tight text-ink` (not uppercase by default).  
- Eyebrow above title: `text-label text-signal uppercase`.  
- MM uppercase script headings → **avoid** in Signal for brand separation.

---

## 4. Spacing & layout

### 4.1 Base grid

**Base unit: 4px.** All spacing is multiples of 4.

| Token | px | Tailwind |
|-------|-----|----------|
| `space-0` | 0 | `0` |
| `space-1` | 4 | `1` |
| `space-2` | 8 | `2` |
| `space-3` | 12 | `3` |
| `space-4` | 16 | `4` |
| `space-5` | 20 | `5` |
| `space-6` | 24 | `6` |
| `space-8` | 32 | `8` |
| `space-10` | 40 | `10` |
| `space-12` | 48 | `12` |
| `space-16` | 64 | `16` |
| `space-20` | 80 | `20` |
| `space-24` | 96 | `24` |
| `space-32` | 128 | `32` |

### 4.2 Semantic spacing (MM: `spacing()` function)

| Token | Mobile | ≥ `md` | Use |
|-------|--------|--------|-----|
| `block-gap` | 24px | 32px | Between bloks in `body` (MM `content-block-spacing`) |
| `section-y` | 64px | 96px | Between major sections |
| `section-y-spacious` | 80px | 128px | Hero / marketing (MM spacious) |
| `container-x` | 16px | 24px | Horizontal container padding |
| `container-x-wide` | 16px | 48px | Full-bleed inner content |
| `stack-sm` | 8px | — | Tight stacks (form fields) |
| `stack-md` | 16px | — | Card innards |
| `stack-lg` | 24px | — | Section content |

### 4.3 Layout constants (MM parity)

| Constant | Value | MM reference |
|----------|-------|----------------|
| `container-max` | 1280px | 1350px container |
| `navbar-height` | 72px | 78px |
| `logo-height` | 40px | 105px (Signal: compact header) |
| `page-offset-top` | `navbar-height + block-gap` | MM page-spacing-top |
| `prose-max` | 65ch | — |
| `hub-card-min` | 280px | Facilipedia card width |

---

## 5. Breakpoints & responsive model

### 5.1 Breakpoints (`lib/tokens.ts` + `@theme`)

| Name | Min width | MM equivalent |
|------|-----------|----------------|
| `sm` | 640px | — |
| `md` | 768px | `$tablet` |
| `lg` | 960px | `$desktop` |
| `xl` | 1216px | `$widescreen` |
| `2xl` | 1400px | `$fullhd` |

### 5.2 Visibility utilities (MM: `_responsive.scss`)

| Pattern | Tailwind |
|---------|----------|
| Hidden mobile only | `hidden md:block` |
| Hidden tablet only | `hidden lg:block` + `md:block lg:hidden` as needed |
| Full viewport width break-out | `w-screen relative left-1/2 -ml-[50vw]` (MM `full-width` / `is-full-width`) |

### 5.3 Responsive props (MM: `styles/util.ts`)

MM uses `ResponsiveProp<T>` + `useResponsiveProp`. In Signal:

- Prefer Tailwind: `text-left md:text-center lg:text-right`.  
- For **JS** (carousels, header): `useMediaQuery` with `breakpoints` from `lib/tokens.ts`.  
- Do not rebuild `prefix-mobile` class generators unless necessary.

### 5.4 Column grid (MM: `Columns` / `Column`)

| Prop | Values |
|------|--------|
| `mobile` | 12 \| 6 \| 4 \| 3 (of 12) |
| `tablet` | same |
| `desktop` | same |
| `widescreen` | optional |
| `gap` | `0` \| `1` \| `2` \| `3` \| `4` (maps to `space-*`) |

Default blok `twoColumns` / `threeColumns`: 12 → 6+6 @ `md`, 4+4+4 @ `md`.

---

## 6. Motion, elevation & borders

### 6.1 Easing & duration (MM: `$easing`, `$normal`)

| Token | Value |
|-------|-------|
| `ease-signal` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `ease-snap` | `cubic-bezier(0.33, 1, 0.68, 1)` |
| `duration-instant` | 100ms |
| `duration-fast` | 200ms |
| `duration-normal` | 350ms |
| `duration-slow` | 500ms |
| `duration-slower` | 750ms |

### 6.2 Shadows (MM: `$shadow`)

| Token | Value |
|-------|-------|
| `shadow-xs` | `0 1px 2px rgb(15 23 42 / 0.04)` |
| `shadow-sm` | `0 1px 3px rgb(15 23 42 / 0.06)` |
| `shadow-md` | `0 4px 12px rgb(15 23 42 / 0.08)` |
| `shadow-lg` | `0 12px 32px rgb(15 23 42 / 0.12)` |
| `shadow-signal` | `0 4px 20px rgb(232 93 76 / 0.25)` | CTA emphasis |

### 6.3 Borders (MM: `$border` 1px primary)

| Token | Value |
|-------|-------|
| `border-width` | 1px |
| `border-color` | `mist` |
| `border-color-strong` | `ink` @ 20% |
| `radius-none` | 0 |
| `radius-sm` | 4px — **default UI** |
| `radius-md` | 8px — cards |
| `radius-lg` | 12px — modals |
| `radius-pill` | 9999px — chips, pills |

### 6.4 Focus (all interactive)

`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50 focus-visible:ring-offset-2 focus-visible:ring-offset-chalk`

On `surface-inverse`: `ring-offset-ink`.

---

## 7. Buttons

**Start implementation here** after §2–§6 exist in CSS + `lib/tokens.ts`.

### 7.1 Layers

| Layer | File | Responsibility |
|-------|------|----------------|
| UI | `components/ui/button.tsx` | emphasis × accent × size, link/button, a11y |
| Site | `components/site/site-button.tsx` | icons, badge, mobile label, link rules |
| Blok | `components/bloks/button.tsx` | Storyblok `button` → SiteButton |

### 7.2 Storyblok schema: `button`

| Field | Type | Options | Default |
|-------|------|---------|---------|
| `label` | Text | — | required |
| `label_short` | Text | — | optional (mobile) |
| `link` | Link | — | optional |
| `emphasis` | Option | `solid`, `outline`, `ghost` | `solid` |
| `accent` | Option | `ink`, `signal`, `pulse`, `chalk`, `moss`, `white` | `signal` |
| `size` | Option | `sm`, `md`, `lg` | `md` |
| `icon` | Option | `none`, `arrow-right`, `external` | `none` |
| `align` | Option | `left`, `center`, `right` | `left` |
| `badge` | Text | — | optional |
| `anchor_id` | Text | — | optional hash |

MM mapping: `variant` → `emphasis`, `color` → `accent`, `chip` → `badge`, `style: playful` → defer.

### 7.3 Emphasis × accent matrix

|  | ink | signal | pulse | chalk | moss | white |
|--|-----|--------|-------|-------|------|-------|
| **solid** | ✓ light bg | ✓ primary CTA | ✓ secondary | ✓ on inverse only | ✓ | ✓ on inverse |
| **outline** | ✓ | ✓ | ✓ | ✓ on inverse | ✓ | ✓ on inverse |
| **ghost** | ✓ | ✓ | ✓ | ✓ on inverse | — | — |

Invalid → `solid` + `signal`.

### 7.4 Sizes

| Size | Height | Pad X | Type |
|------|--------|-------|------|
| `sm` | 32px | 12px | `small` |
| `md` | 40px | 20px | `body` semibold |
| `lg` | 48px | 28px | `body` semibold |

### 7.5 States

Hover, focus (§6.4), disabled (`opacity-50 pointer-events-none`), loading (site layer, future).

### 7.6 Context on dark sections

When ancestor `data-surface="inverse"`:

- Default CMS `chalk` / `white` accents allowed.  
- Reject `ink` solid on ink background → fallback `outline` + `chalk`.

### 7.7 Special cases (phase 2, MM parity)

| Case | MM | Signal plan |
|------|-----|-------------|
| Typeform URL | `TypeformButton` | `site/typeform-button.tsx` |
| Course price on CTA | `price` prop | `badge` or second line |
| `renderAsDiv` | scroll spy | keep in `ui/Button` |

---

## 8. Links & navigation

### 8.1 Link types (from Storyblok)

| Type | Behavior |
|------|----------|
| Internal story | `/${cached_url}`, Next `Link` |
| External URL | `<a target="_blank" rel="noopener noreferrer">` |
| Anchor | append `#anchor_id` |
| Email | `mailto:` |

Parser: `lib/storyblok-fields/link.ts` → `{ href, isExternal, isAnchor }`.

### 8.2 Header (MM: `SiteHeader`)

| Element | Spec |
|---------|------|
| Height | `navbar-height` |
| Position | sticky top, hide on scroll down > 100px (optional hook) |
| Logo | max `logo-height`, link `/` |
| Menu | vertical mobile drawer, horizontal @ `lg` |
| Submenu | expandable; cards @ `lg` hover (simplified v1: list only) |
| CTA slot | `SiteButton` from settings `header_buttons` bloks |

### 8.3 Footer (MM: `SiteFooter`)

| Element | Spec |
|---------|------|
| Surface | `surface-inverse` |
| Columns | 2–4 footer column bloks |
| Text | `footer_text` richtext, `prose-invert` |

### 8.4 Tabs (MM: `MischiefTabs`)

| Token | Value |
|-------|-------|
| Tab min width mobile | 140px |
| Active indicator | 2px bottom `border-signal` |
| Inactive | `text-muted` |

### 8.5 Breadcrumbs (Facilipedia / hubs)

`text-small`, `/` separator `text-ink-faint`, current `font-medium`.

---

## 9. Surfaces & sections

### 9.1 Section blok (MM: `section` + `MischiefSection`)

| Field | Type | Options |
|-------|------|---------|
| `tone` | Option | `SignalTone` list |
| `width` | Option | `full`, `fit` |
| `padding_top` | Boolean | default true |
| `padding_bottom` | Boolean | default true |
| `spacious` | Boolean | uses `section-y-spacious` |
| `background_image` | Asset | optional |
| `side_label` | Text | optional vertical label |
| `body` | Bloks | nestable |

**Layout:**

- `full` → break-out width optional (`is-full-width` pattern).  
- `fit` → container constrained.  
- Apply `data-surface="{tone}"` for descendant button/link context.

### 9.2 Box / callout (MM: `box`, `boxSection`)

| Variant | Surface | Border |
|---------|---------|--------|
| `default` | `white` | `border-mist` |
| `emphasis` | `signal/10` | `border-signal/30` |
| `inverse` | `ink` | none |

Padding: `box-padding` → 24px mobile, 40px desktop (MM box padding).

### 9.3 Banner / promo strip (MM: `MischiefBanner`)

| Element | Spec |
|---------|------|
| Position | fixed bottom or top, z-50 |
| Surface | `accent-strong` or settings-driven tone |
| Timer | optional countdown colors `accent` / `chalk` |
| Dismiss | persists sessionStorage |

### 9.4 Document shell (MM: `MischiefDocument`)

Article wrapper for case study / long-form:

| Prop | Values |
|------|--------|
| `background` | `surface-muted` |
| `foreground` | `white` (inner sheet) |
| Slots | `renderHeader`, `renderFooter` |

---

## 10. Containers & grid

### 10.1 Container (MM: `Container`)

| Size token | Max width |
|------------|-----------|
| `default` | 1280px |
| `narrow` | 720px (prose hubs) |
| `wide` | 1400px |
| `full` | 100% |

Position: `center` (default), `left`, `right`.  
Background tone: optional `SignalTone` on container (rare).

### 10.2 Columns blok

See §5.4. Spacing between columns: `gap-4` @ mobile, `gap-6` @ `md`.

### 10.3 Spacer blok (MM: `spacer`)

| Size | Height |
|------|--------|
| `xs` | 16px |
| `sm` | 32px |
| `md` | 48px |
| `lg` | 64px |
| `xl` | 96px |

### 10.4 Backdrop blok (MM: `backdrop`)

Full-width decorative layer behind content; z-index below content. Token: `bg-pulse/5` or asset from CMS.

---

## 11. Cards & media

### 11.1 Card (generic)

| Element | Spec |
|---------|------|
| Surface | `white` |
| Radius | `radius-md` |
| Shadow | `shadow-sm`, hover `shadow-md` |
| Padding | `stack-md` |

### 11.2 Case study card (hub)

| Element | Spec |
|---------|------|
| Image ratio | 16:10 cover |
| Category | `text-label text-signal` + dot marker |
| Title | `h3` |
| Client | `text-small text-muted` |

### 11.3 Hub carousel (MM: carousels)

Arrow controls: `icon-button` 40px, `outline` + `ink`.  
Slide gap: `space-6`.  
Snap optional @ mobile.

### 11.4 Image blok

| Field | Behavior |
|-------|----------|
| `asset` | Storyblok image → `next/image` |
| `caption` | `text-small text-muted` below |
| `rounded` | boolean → `radius-md` |

### 11.5 Hero variants

| Blok | Layout |
|------|--------|
| `hero` | display title + body bloks, optional `surface-inverse` |
| `imageHero` | full-width image + overlay text |
| `heroSectionV2` | split column @ `lg` (register in blok map when built) |

### 11.6 Stats / logos / testimonials

| Blok | Signal treatment |
|------|------------------|
| `stats` | large number `display`, label `small` |
| `clientLogos` | grayscale logos, `opacity-70` hover `opacity-100` |
| `testimonials` | quote `h3`, author `small`, optional `pulse` left border |

---

## 12. Forms & inputs

Use **shadcn** for primitive `Input`, `Label`, `Textarea`, `Select` when you reach this layer; theme variables map to §2.

### 12.1 Input

| State | Style |
|-------|-------|
| Default | `bg-white border-mist` |
| Focus | ring §6.4 |
| Error | `border-signal` + `text-signal` message |
| Disabled | `bg-slate text-ink-faint` |

Height: 40px (`md`), 32px (`sm`).

### 12.2 Password gate (MM: `PasswordProtectedPage`)

Centered narrow container (`narrow`), `stack-lg`, single password field + `SiteButton` submit.

### 12.3 Typeform

Embed blok → `@typeform/embed-react` in `bloks/typeform`; button opens popup via `site/typeform-button`.

### 12.4 Course registration

Multi-field blok; use `stack-md`, `surface-muted` panel, primary `solid` + `signal` submit.

---

## 13. Feedback & overlays

| Component | Spec |
|-----------|------|
| Loader | `pulse` spinner, `duration-slow` |
| Cookie consent | bottom bar, `surface-inverse`, chalk text |
| Toast (future) | `shadow-lg`, `radius-md` |
| Modal (shadcn Dialog) | `radius-lg`, `shadow-lg`, scrim `overlay` |
| Error page | `display` code, `body` message, `SiteButton` home |

---

## 14. Typography utilities & prose

### 14.1 Rich text from Storyblok

Use `@tailwindcss/typography`:

```text
prose prose-signal max-w-prose
prose-headings:font-semibold prose-headings:text-ink
prose-a:text-pulse prose-a:no-underline hover:prose-a:underline
prose-strong:text-ink
```

Invert on dark: `prose-invert` on `surface-inverse`.

### 14.2 Lists (MM: triangle / square bullets)

| Style | Signal |
|-------|--------|
| Default | `list-disc pl-6` |
| Emphasis | `list-none` + `before:w-1.5 before:h-1.5 before:bg-signal before:rounded-sm` |
| Ordered | `list-decimal` |

### 14.3 Blockquote

`border-l-4 border-pulse pl-6 text-ink-muted italic`.

---

## 15. Decorative accents (Signal flair)

MM uses **tape** (`is-taped`, `is-marked--sky-blue`). Signal v1 uses structural accents instead:

| Utility | Description |
|---------|-------------|
| `accent-rule` | 4px top border `bg-signal` on sections |
| `accent-glow` | soft `shadow-signal` on featured cards |
| `eyebrow` | `text-label text-signal uppercase` before titles |

Optional v2: SVG corner brackets on heroes (no bitmap tape).

---

## 16. Content hubs (Facilipedia / case studies parity)

When you build hub routes, reuse these **hub tokens**:

| Token | Value |
|-------|-------|
| `hub-filter-gap` | 12px between filter chips |
| `hub-grid-cols` | 1 / 2 @ `md` / 3 @ `lg` |
| `hub-card-aspect` | 16:10 |
| `article-nav-height` | 64px sticky optional |

Facilipedia article types (CMS): `article`, `tip`, `exercise` — attribute list UI from MM, tones from §2.

---

## 17. Storyblok field conventions

### 17.1 Naming

- snake_case in Storyblok → camelCase in TS blok interfaces.  
- Single-option values = **kebab or lowercase single word** matching `lib/tokens.ts` exactly.

### 17.2 Required parsers

| Parser | Validates |
|--------|-----------|
| `parseText` | string \| empty |
| `parseRichText` | present \| null |
| `parseImage` | dimensions, alt fallback |
| `parseLink` | §8.1 |
| `parseBoolean` | boolean |
| `parseSingleOption` | whitelist array |
| `parseNumber` | number \| null |

### 17.3 SEO blok (common)

Fields: `title`, `description`, `og_image`, `twitter_image` — map to Next `metadata` in layout/page.

### 17.4 Settings story (global)

| Field | Use |
|-------|-----|
| `title`, `description` | site defaults |
| `header_menu_items` | nav |
| `header_buttons` | CTA bloks |
| `footer_columns`, `footer_text` | footer |
| `cookie_consent_content` | richtext |
| `banner_*` | promo strip (optional v2) |
| `intro_*` | home intro (optional v2) |

---

## 18. TypeScript token layer

File: `lib/tokens.ts`

Export **const arrays** + derived types for every CMS whitelist:

- `signalTones`, `signalAccents`  
- `buttonEmphases`, `buttonAccents`, `buttonSizes`, `buttonIcons`  
- `sectionWidths`, `spacerSizes`  
- `breakpoints` (numeric, for hooks)  

File: `lib/cms-map.ts` (optional)

- `accentToBgClass(accent, emphasis)` → Tailwind class string  
- Central place to rebrand without touching bloks  

**Never** duplicate hex in TS.

---

## 19. Tailwind v4 mapping

Single file: `src/app/globals.css`

```text
@import "tailwindcss";

:root { /* raw CSS vars if needed for non-Tailwind consumers */ }

@theme {
  /* colors → --color-* */
  /* spacing → extend if custom names (--spacing-section-y) */
  /* fonts → --font-sans, --font-mono */
  /* radii → --radius-sm, etc. */
  /* shadows, easings, durations */
  /* screens → --breakpoint-md, etc. */
}
```

### 19.1 Utility naming convention

| MM class | Signal approach |
|----------|-----------------|
| `has-background-primary` | `bg-ink text-chalk` or `data-surface` + `[data-surface=inverse]:bg-ink` |
| `has-text-center` | `text-center` |
| `is-full-width` | `w-screen relative left-1/2 -translate-x-1/2` or custom `@utility` |
| `is-taped` | defer / `accent-rule` |

### 19.2 Custom `@utility` (v4)

Define only for repeated 5+ line patterns:

- `surface-inverse`  
- `prose-signal` (if not using typography plugin config)  
- `hub-card`  

---

## 20. Component layer ownership

| UI primitive | Site wrapper | Storyblok blok |
|--------------|--------------|----------------|
| `Button` | `SiteButton` | `button` |
| `Container` | — | via layout bloks |
| `Section` shell | `SiteSection` | `section` |
| `Card` | `SiteCard` | `card` |
| `Heading` | `SiteHeading` | `heading` |
| `Input` (shadcn) | `SiteField` | form bloks |
| `Carousel` | `SiteCarousel` | `carousel` |
| `NavBar` + `Hamburger` | `SiteHeader` | settings + menu bloks |

---

## 21. shadcn boundary

| Use shadcn | Custom Signal |
|------------|----------------|
| Dialog, Sheet, Dropdown, Select, Input, Checkbox | `SiteButton`, `SiteSection`, `SiteHeader`, heroes, hubs |
| Toast (sonner) | Branded banners, intro |
| Button (optional primitive) | Wrap in `ui/button` — brand variants stay Signal |

Map shadcn CSS variables to §2 semantic tokens in `@theme`.

---

## 22. MM → Signal equivalence table

| Mischief Makers | Signal |
|-----------------|--------|
| `$primary` | `ink` |
| `$secondary` | `signal` |
| `$orange`, `$yellow`, … | `pulse`, `amber`, `moss` accents |
| `MischiefColor` | `SignalTone` + `SignalAccent` |
| `fill / outline / text` | `solid / outline / ghost` |
| `has-background-*` | `bg-{tone}` + `data-surface` |
| `spacing(7px)` | 4px grid |
| `fittedSection` mixin | `section` blok + `section-y` tokens |
| `marked` / `is-taped` | `accent-rule` / eyebrow |
| `workbench/*` | `site/*` |
| `util/colors.ts` | `lib/tokens.ts` |
| SCSS module per component | Tailwind + rare co-located CSS |

---

## 23. Roadmap & file checklist

### Phase A — Foundation (you are here)

- [ ] `Design.md` (this document)  
- [ ] `globals.css` full `@theme` from §2–§6  
- [ ] `lib/tokens.ts`  
- [ ] `lib/storyblok-fields/*`  

### Phase B — Button vertical slice

- [ ] `components/ui/button.tsx`  
- [ ] `components/site/site-button.tsx`  
- [ ] `components/bloks/button.tsx`  
- [ ] Storyblok `button` schema §7.2  

### Phase C — Layout shell

- [ ] `SiteSection`, `Container`, `Spacer`  
- [ ] `section`, `page` bloks  
- [ ] Settings story + `SiteHeader` / `SiteFooter`  

### Phase D — Content bloks

- [ ] `richtext`, `heading`, `image`, `twoColumns`, `hero`  
- [ ] Prose styles §14  

### Phase E — Hubs & advanced (MM parity)

- [ ] Case study / article routes  
- [ ] Carousels, filters, load-more API  
- [ ] Typeform, password page, banner, intro  

---

## Brand snapshot

**Signal** is a facilitation-studio aesthetic: ink typography on warm chalk paper, coral actions that feel human, indigo for secondary emphasis, calm slate bands between story beats. Structure is tight (4px grid, 4px radius), motion is quick, and editors control surfaces and accents through safe lists — the same power Mischief Makers gives, without the craft-tape visual language.

---

*See `GUIDE.md` for hands-on build order starting with the button.*
