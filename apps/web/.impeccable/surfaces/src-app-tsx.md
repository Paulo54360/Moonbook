---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/features/landing/LandingPage.tsx","src/features/home/HomePage.tsx","src/features/library/LibraryPage.tsx","src/features/editor/WritePage.tsx"]
---

# Surface Brief — Moonbook Web Studio (`apps/web`)

- Scope: Full web application (`apps/web`): Landing (`/about`), Onboarding (`/welcome`), Library (`/library`), Book Workspace (`/book/:bookId/*`: Home, Write, Sheets, Map, Plots, Inbox, Search, Settings), Global Settings.
- Visitor Mode: Operate (writing studio & story bible) with Persuade-grade editorial showcase on `/about` and `/welcome`.
- Audience: Novelists and long-form fiction writers drafting and organizing a book offline-first.

## Direction contract

THESIS: Moonbook is a French literary publishing house's quiet editorial desk—warm laid paper, crisp carbon ink, and vermilion rubric detents—refusing both the old dark brown Art Deco look and generic grey SaaS cards.

OWN-WORLD: Archival laid-paper surfaces (`#F6F2EA` base, `#EFE9DE` raised, `#FDFBF7` manuscript sheet, `#E6DEC9` linen high) paired with iron-carbon ink (`#191714`, `#575046`, `#6B6256`) and a single rubric vermilion accent (`#B53D26`), plus a matching sober nocturnal-ink dark theme (`#141518` base, `#1C1E23` raised, `#EDEAE3` ink, `#E2795F` coral-vermilion) toggled by the user. Display & editorial headings in Spectral (Production Type, Paris), UI controls in Hanken Grotesk, and manuscript prose in Literata. 1px hairline architecture, generous book margins, tabular numerals, and zero decorative card bloat.

STORY: On `/about`, a writer immediately grasps Moonbook's three uncompromisable promises (local-first, zero AI, open archive) through an editorial specimen layout and live studio preview, then opens the app. Inside `/welcome`, `/library`, and `/book/:id/*`, every screen leads with the manuscript and current work, with calm, instant navigation.

FIRST VIEWPORT: On `/about`, a full-bleed editorial masthead and asymmetric split composition—monumental Spectral headline on the left with primary CTA and a realistic live manuscript folio specimen on the right, framed by hairline folio rules and a subtle vermilion rubric mark. On `/book/:id/home`, a wide-margin editorial resume folio leading straight into the current chapter's last sentence and a single primary Resume action. On `/book/:id/write`, a refined left chapter rail, airy manuscript sheet surface, and quiet sticky top formatting bar.

FORM: Candidate 3 (Atelier Reliure & Papier Vergé), raised by `rw-centre-rail-reference-setting` (1px hairline ruling, rubric vermilion detents, generous annotation margins) and `variable-font-specimen` (dramatic display-to-caption scale contrast without card chrome). seed:11aeba3e8b750a3d.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
