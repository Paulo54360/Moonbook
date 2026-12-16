# Design System — Moonbook (`apps/web`)

<!-- impeccable:design-schema 1 -->

## Visual World

**Atelier Reliure & Papier Vergé** — A French literary publishing house's quiet editorial desk. Warm archival laid paper, crisp iron-carbon ink, hairline structural rules, and rubric vermilion detents for active state and primary actions. Includes a sober nocturnal-ink dark theme toggled by the user (`Papier` / `Encre`).

## Color Tokens

Source of truth: [tokens.ts](file:///Users/paulo/Documents/Projet%20perso/Moonbook/apps/web/src/design/tokens.ts). All text/surface pairs and `on-accent`/`accent` are verified WCAG AA (>= 4.5:1) by `tokens.test.ts` in both themes, with zero pure `#000000` and zero hardcoded hex colors in `.tsx`/`.css`.

### Light Theme — Papier (Default)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-surface-base` | `#f6f2ea` | Warm laid-paper canvas |
| `--color-surface-raised` | `#efe9dd` | Left rail, chapter index, secondary bands |
| `--color-surface-high` | `#fdfbf7` | Manuscript sheet, resume folio, dialogs, inputs |
| `--color-surface-top` | `#e6dfd1` | Hover and recessed controls |
| `--color-text-primary` | `#1a1714` | Deep iron-carbon ink |
| `--color-text-secondary` | `#4e473e` | Supporting body and subtitles |
| `--color-text-subtle` | `#5e564b` | Folio captions, counts, placeholders |
| `--color-line` | `#1a17141a` | 1px structural hairline dividers |
| `--color-line-strong` | `#1a171438` | Control borders and frames |
| `--color-accent` | `#ad3b24` | Rubric vermilion primary actions and active detents |
| `--color-on-accent` | `#fdfbf7` | Foreground on vermilion |
| `--color-accent-wash` | `#ad3b2416` | Selection and active choice tint |
| `--color-sheet-bg` | `#fffdf9` | Printed page preview & manuscript specimen |
| `--color-sheet-ink` | `#1a1714` | Ink on printed page preview |

### Dark Theme — Encre (`[data-theme="dark"]`)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-surface-base` | `#141518` | Nocturnal slate-ink ground |
| `--color-surface-raised` | `#1b1d22` | Rail and secondary bands |
| `--color-surface-high` | `#23262d` | Elevated cards, dialogs, manuscript sheet |
| `--color-surface-top` | `#2c3039` | Hover and recessed controls |
| `--color-text-primary` | `#efece6` | Archival warm white ink |
| `--color-text-secondary` | `#b8b3aa` | Secondary ink |
| `--color-text-subtle` | `#a39e95` | Captions and metadata |
| `--color-accent` | `#df7358` | Luminous warm vermilion-coral |
| `--color-on-accent` | `#141518` | Foreground on accent |
| `--color-sheet-bg` | `#f7f3eb` | Printed page preview (always paper) |
| `--color-sheet-ink` | `#1a1714` | Ink on printed page preview |

## Typography

All fonts are self-hosted via `@fontsource` (CSP `font-src 'self'`).

- **Display & Headings (`--font-display`)**: `Spectral` (300, 400, 500, 600 + italics) — Production Type editorial serif with tight tracking (`-0.02em` to `-0.032em`) and `text-wrap: balance`.
- **UI & Controls (`--font-ui`)**: `Hanken Grotesk` (400, 500, 600) — clean humanist sans-serif with `tabular-nums` on counters and metadata.
- **Manuscript Prose (`--font-reading`)**: `Literata` (400, 400 italic, 700) — long-form book reading face at `18px / 1.8` inside a `68ch` measure.

## Layout & Component Grammar

- **Hairline architecture**: 1px `var(--color-line)` rules divide sections, lists, and studio grids without heavy nested cards.
- **Navigation**: 84px left architectural rail on desktop (`>= 900px`) with 2px vermilion active detent bar; docked bottom tabbar on mobile.
- **Interactive targets**: Minimum `44px` touch targets (`--tap`), `2px solid var(--color-accent)` focus-visible rings, subtle `cubic-bezier(0.22, 1, 0.36, 1)` transitions, and full `prefers-reduced-motion` support.
- **Brand mark**: Square hairline folio frame enclosing a crescent ink mark and a vermilion rubric dot (`Logo.tsx` and `public/icon.svg`).
