# Storyblok Refresher — Build guide

Hands-on order for implementing **Signal** (`Design.md`). Mischief Makers (`../mischiefmakers`) is the reference architecture; this project uses **Next.js App Router**, **Tailwind v4**, and **`@storyblok/react`**.

You write the code — this file only sequences the work.

---

## Before you start

1. Read `Design.md` end-to-end once (tokens → buttons → sections → hubs).  
2. Keep Storyblok open: note your home slug and space region (`eu` in `lib/storyblok.ts`).  
3. Optional: skim `mischiefmakers/components/ui`, `workbench`, `bloks` for one feature (e.g. button) to see the three layers in production.

---

## Phase A — Design tokens (no components yet)

**Goal:** One source of truth in CSS + TypeScript.

| Step | You build | MM reference |
|------|-----------|--------------|
| A1 | Extend `src/app/globals.css` `@theme` with §2–§6 in Design.md (colors, spacing, radii, shadows, screens, fonts) | `_theme.scss`, `__theme-variables-you-nut.scss` |
| A2 | Create `src/lib/tokens.ts` — all const arrays + types from Design §18 | `util/colors.ts`, `util/breakpoints.ts` |
| A3 | Create `src/lib/cms-map.ts` (optional) — accent/tone → Tailwind class helpers | `has-background-${color}` pattern |
| A4 | Smoke test: temporary page with `bg-ink text-chalk`, `bg-signal`, `md:grid-cols-2` | — |

**Checkpoint:** No hex in `.tsx` files; `tokens.ts` matches Storyblok option strings you will create.

---

## Phase B — Storyblok field parsers

**Goal:** CMS values never hit the DOM unvalidated.

| Step | You build | MM reference |
|------|-----------|--------------|
| B1 | `lib/storyblok-fields/text.ts` | `util/storyblok-fields/text.ts` |
| B2 | `link.ts`, `boolean.ts`, `single-option.ts` | same folder |
| B3 | `image.ts`, `richtext.ts` (stubs OK) | same folder |
| B4 | Barrel `lib/storyblok-fields/index.ts` | `util/storyblok-fields/index.ts` |

**Checkpoint:** `parseSingleOption('neon', buttonAccents)` returns `null` or default per your policy.

---

## Phase C — Button (first vertical slice)

**Goal:** Full `ui` → `site` → `blok` pipeline for `button` only. Spec: Design §7.

| Step | You build | MM reference |
|------|-----------|--------------|
| C1 | `components/ui/button.tsx` — emphasis × accent × size, link/button | `components/ui/Button.tsx` |
| C2 | `components/site/site-button.tsx` — icons, badge, mobile label, links | `components/workbench/Button.tsx` |
| C3 | `components/bloks/button.tsx` — Storyblok adapter | `components/bloks/elements/Button.tsx` |
| C4 | Register `button` in Storyblok component map (`lib/storyblok.ts` or library docs pattern) | `components/bloks/index.tsx` |
| C5 | Create `button` blok in Storyblok schema (fields §7.2) | MM space schema |
| C6 | Render one button on `app/page.tsx` or inside a test `page` story body | — |

**Checkpoint:** Change label and `accent` in Storyblok → visible after revalidate/preview.

---

## Phase D — Layout primitives

**Goal:** Sections and containers match Design §9–§10.

| Step | You build | MM reference |
|------|-----------|--------------|
| D1 | `ui/container.tsx`, `ui/columns.tsx` (+ column) | `components/ui/Container.tsx`, `Columns.tsx` |
| D2 | `site/site-section.tsx` — tone, width, padding, `data-surface` | `components/workbench/Section.tsx` |
| D3 | `bloks/section.tsx`, `bloks/spacer.tsx` | `elements/Section.tsx`, `Spacer.tsx` |
| D4 | `site/bloks-renderer.tsx` — loop body, spacing between bloks (MM `Bloks`) | `components/workbench/Bloks.tsx` |

**Checkpoint:** `page` content type with `body[]` renders section → button → richtext.

---

## Phase E — Global shell (settings story)

**Goal:** Header/footer from Storyblok. Design §8, §17.4.

| Step | You build | MM reference |
|------|-----------|--------------|
| E1 | Fetch `settings` in `app/layout.tsx` (or helper `lib/storyblok/settings.ts`) | `StoryblokService.settings()` |
| E2 | `site/site-header.tsx`, `site/site-footer.tsx` | `SiteHeader`, `SiteFooter` |
| E3 | Types for settings in `lib/types.ts` | `util/types.ts` |
| E4 | Wire menu items → links; header button bloks → `SiteButton` | `_app.tsx` |

**Checkpoint:** Edit menu label in Storyblok → layout updates.

---

## Phase F — Core content bloks

**Goal:** Marketing page parity (minimal set). Design §11, §14.

| Step | Blok | MM reference |
|------|------|--------------|
| F1 | `richtext` | `elements/Richtext.tsx` |
| F2 | `heading` | `elements/Heading.tsx` |
| F3 | `image` | `elements/Image.tsx` |
| F4 | `twoColumns` / `threeColumns` | same |
| F5 | `hero` | `elements/Hero.tsx` |
| F6 | `simplePage` content type | `content-types/SimplePage.tsx` |

Add `@tailwindcss/typography` + `prose-signal` classes per Design §14.

---

## Phase G — Catch-all routing

**Goal:** Any CMS slug is a URL. Design §20.

| Step | You build | MM reference |
|------|-----------|--------------|
| G1 | `app/[[...slug]]/page.tsx` + `generateStaticParams` from links API | `pages/[[...slug]].tsx` |
| G2 | Skip reserved prefixes you plan as hubs (`case-studies`, etc.) | `getStaticPaths` filter |
| G3 | `revalidate` / fetch cache policy | `revalidate: 60` |

---

## Phase H — Preview & ISR

| Step | You build | MM reference |
|------|-----------|--------------|
| H1 | Draft mode route handler + Storyblok preview URL | `pages/api/preview.ts` |
| H2 | Live bridge per `@storyblok/react` docs | `useStoryblokBridge` |

---

## Phase I — Hubs & advanced (when core is stable)

Follow Design §16. MM routes:

- `pages/case-studies/*`  
- `pages/facilipedia/*`  
- Load-more API pattern (learn from their axios `options` bug — always `JSON.stringify` query params)

---

## Phase J — shadcn (on demand)

Install components only when needed. Map theme variables per Design §21. Do not bypass `site/` layer for Storyblok-driven CTAs.

---

## How to study mischiefmakers per phase

1. Find the MM file in the table.  
2. List **inputs** (props / blok fields) and **outputs** (DOM).  
3. Ignore Pages Router APIs (`getStaticProps`, `_app`).  
4. Implement the Signal equivalent from `Design.md`.  

---

## Suggested weekly pace

| Week | Phases |
|------|--------|
| 1 | A, B, C |
| 2 | D, E |
| 3 | F, G |
| 4 | H + one hub or polish |

---

## Related docs

- **Full system spec:** `Design.md`  
- **Reference site:** `../mischiefmakers/README.md`
