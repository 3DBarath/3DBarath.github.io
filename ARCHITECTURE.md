# Portfolio Architecture

## System Overview

Static 6-scene `4K` (`3840x2160`) scroll-driven multi-plane 2.5D parallax portfolio for Barath B (Android and Systems Engineer), built with semantic HTML5 (`index.html`), vanilla CSS (`styles.css`), and vanilla ES modules (`app.js`). All existing deep-dive case studies (`gceshostel/`, `connectlnx/`, `smart-expense-tracker/`, `two-player-games/`, `chessgame/`, `research/`) and `resume.pdf` remain intact and linked from chapter beats and native `<dialog>` modals.

## Visual & Design System (Material 3 Expressive)

The portfolio preserves the Material 3 Expressive ("Botanical Field Monograph") aesthetic:
- **Canvas & Ink**: Warm ivory canvas (`#FAF8F2`) with forest charcoal display ink (`#1F2421`), slate secondary ink (`#3E4541`), and subtle warm borders (`rgba(31, 36, 33, 0.14)`).
- **Expressive Accents**: Botanical Sage (`#82B74B`), Warm Amber (`#F4C444`), Signal Coral (`#FF5A43`), and Sky Blue (`#4FA8E0`).
- **Typography**: `Bricolage Grotesque` for monumental cover and chapter display headings, `Plus Jakarta Sans` for body copy, and `JetBrains Mono` for technical metadata.

## Main Components & Connections

1. **Fixed `16:9` Overscan Stage (`index.html`, `styles.css`)**:
   - `#parallax-stage` (`position: fixed; inset: 0;`) paired with `#scroll-spacer` (`760vh`) and a centered `16:9` cover-sized `.stage-frame` (`scale(1.06)`).
   - 6 scenes (`#scene-1` through `#scene-6`), each structured into `z-scene`, `z-mid`, and `z-near` `4K` WebP layers in `assets/layers/`, plus 4 one-way transition layers (`#transition-1` through `#transition-4`).
2. **Scroll & Parallax Engine (`app.js`)**:
   - Pure reversible `renderAt(p)` function of scroll progress `p` (`0..1`), with strict `clip-path` wipe boundaries, active texture culling (`<= 6` active `4K` textures), subtle fine-pointer parallax, and `prefers-reduced-motion` support.
   - Deterministic QA hooks: `?p=<0..1>`, `?screenshot=1`, `?reducedMotion=1`, and `window.__QA_TEXT_BOXES__`.
3. **Bar-Free Corner Header & Native Modals (`index.html`, `app.js`)**:
   - `#site-header` is hidden and `inert` at `p = 0`, revealing a minimal top-left `Barath B` anchor and top-right `Resume` / `Contact` pill CTAs once scrolling begins.
   - Native `<dialog>` elements (`#contact-dialog`, `#projects-dialog`) provide direct recruiter contact and subpage routing.
4. **4K Asset Pipeline (`docs/nano-banana-3-prompts.md`)**:
   - Prompt specification and `layer_pipeline.mjs` export/cleanup commands for generating native RGBA `z-mid`, `z-near`, and `z-wipe` layers with Nano Banana 3.
