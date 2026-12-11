# Prepero Design Direction

**Design Read:** Bilingual (EN/ID) ATS resume and career workspace for Indonesian and international job seekers, in an **Editorial Dossier / Architectural Print** visual language, dial **ENERGY 2 / RHYTHM 3 / MOTION 1**.

## Identity & Character
Prepero is a precision document-engineering tool for resumes and job applications. Its visual character comes from **printed A4 paper, crisp typographic hierarchy, and editorial ink**, not generic dark-mode SaaS templates.

- **Identity motif:** Crisp white paper surfaces framed by hairline Cloud Mist (`#eaebef`) and Warm Sand (`#d7d7cd`) architectural dividers, paired with an editorial italic display accent (`Instrument Serif`) for key moments on the landing page and clean tabular numerals (`IBM Plex Mono`) for ATS scores and counts.
- **No generic AI tropes:** Zero purple/indigo, zero sparkle/magic/lightning icons, zero radial blur orbs, zero fabricated stats or testimonials, zero em dashes.

## Palette (Coastal Editorial)
- **Canvas & Paper (Dominant):** Pure White `#ffffff` for primary work surfaces; Canvas `#f8f9fb` for outer workspace framing.
- **Primary Ink:** Midnight Navy `#010c1e` (hover `#0d1f3a`) for headings, primary buttons, and rare high-contrast emphasis bands.
- **Primary Accent:** Ocean Blue `#3390bc` (hover `#28799f`, soft tint `#eef6fa`) used sparingly for active states, links, and ATS highlights.
- **Secondary Accent:** Seafoam Aqua `#62c0c2` (soft tint `#eff9f9`) for secondary indicators and progress accents.
- **Structural Neutrals:** Cloud Mist `#eaebef` for crisp 1px borders; Warm Sand `#d7d7cd` for subtle editorial rules; Zinc `#52525b` for secondary body copy (WCAG AA >= 4.5:1 on white).
- **Semantic Status Only:** Emerald (verified/pass), Amber (warning), Rose (error/missing).

## Typography
- **UI & Body (`--font-sans`):** `Plus Jakarta Sans` — crisp geometric clarity with strong Indonesian and English legibility, avoiding the generic Inter default.
- **Editorial Display (`--font-serif`):** `Instrument Serif` — used selectively on landing-page focal phrases to give Prepero an unmistakable editorial/document craft voice.
- **Data & Scores (`--font-mono`):** `IBM Plex Mono` — used strictly for tabular ATS metrics, keyword counts, and structured indices (`01`–`04`).

## Dials
- **ENERGY 2 (Balanced):** Confident contrast between crisp white paper and Midnight Navy ink, with Ocean Blue reserved for key actions.
- **RHYTHM 3 (Varied):** Landing page alternates asymmetric hero split, dark capability strip, 2-column feature spotlight, architectural index list, and focused CTA band.
- **MOTION 1 (Calm):** Crisp hover/active/focus transitions only; zero floating, bouncing, or scroll-jacking animations; respects `prefers-reduced-motion: reduce`.
