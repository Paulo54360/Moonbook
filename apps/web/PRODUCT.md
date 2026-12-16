# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Novelists and long-form fiction writers (solo or occasionally co-authoring) working from first draft through laid-out book, across desktop and mobile devices (PWA + Capacitor iOS/Android).

## Product Purpose

Moonbook is a calm writing studio for building a novel from first draft to laid-out book: chapters, character/world sheets, interactive maps, plot threads, quick notes inbox, live book page preview, and open exports (PDF, DOCX, EPUB, Markdown, open archive).

## Positioning

Offline-first, no account required, zero AI reading or touching the author's texts, open archive format, and optional encrypted multi-device sync / collaboration.

## Operating Context

Long writing sessions alternating between distraction-free prose drafting, organizing story bibles (sheets, relationship web, plot threads), cartography (drawn or real maps), and checking printed book layout (Pocket, A5, Large formats). Bilingual FR/EN interface.

## Capabilities and Constraints

- Monorepo web app (`apps/web`): React 19, TypeScript, Vite, Tiptap, Yjs/Hocuspocus, Dexie (IndexedDB), MapLibre, Capacitor.
- Strict CSP (`font-src 'self' blob: data:; img-src 'self' blob: data:;`) — all fonts and visual assets must be self-hosted (no external CDNs).
- Design token architecture (`apps/web/src/design/tokens.ts` + `tokens.test.ts`): all UI colors must come from centralized tokens (no hardcoded hex colors in `.tsx` or `.css`), no pure `#000000`, and all text/surface pairs + `on-accent`/`accent` must pass WCAG AA (>= 4.5:1).
- Existing routes, i18n keys, local-first Dexie persistence, and unit/E2E tests must keep working cleanly.

## Brand Commitments

- Name: Moonbook.
- Logo/signet may be modernized as part of the redesign.
- Direction confirmed by user: warm paper & editorial aesthetic — light cream/ink primary theme with an optional sober dark theme, inspired by Awwwards-level editorial craft, replacing the previous dark brown / Art Deco look completely.

## Evidence on Hand

- Full working application in `apps/web/src/` with bilingual French/English copy (`src/i18n/fr.ts`, `src/i18n/en.ts`).
- No external testimonials, press quotes, or customer metrics exist; do not invent commercial claims.

## Product Principles

- Calm over noise: prose and story material lead; chrome recedes when writing.
- Author ownership: local-first, zero AI intrusion, transparent data control.
- From draft to book: the studio honors the physical craft of publishing and bookmaking.
- Tactile clarity: every workspace surface (writing, sheets, maps, plots) feels cohesive, legible, and fast on both desktop and mobile.

## Accessibility & Inclusion

- WCAG AA (>= 4.5:1) contrast enforced automatically in `tokens.test.ts` for all text/surface and accent pairs.
- Reduced-motion preference (`prefers-reduced-motion: reduce`) respected globally.
- Minimum 44px interactive touch targets (`--tap: 44px`).
