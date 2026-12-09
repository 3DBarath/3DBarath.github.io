# ADR 002: 4K Multi-Plane 2.5D Parallax Portfolio

## Status
Accepted

## Decision
Upgrade the root portfolio (`index.html`, `styles.css`, `app.js`) into a self-contained 6-scene `4K` (`3840x2160`) scroll-driven multi-plane 2.5D parallax storytelling experience, while preserving the Material 3 Expressive ("Botanical Field Monograph") palette and typography (`#FAF8F2` warm ivory canvas, `#1F2421` forest charcoal ink, `#82B74B` sage, `#F4C444` amber, `#FF5A43` coral, `#4FA8E0` sky, `Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`) and keeping all existing project subpages (`gceshostel/`, `connectlnx/`, `smart-expense-tracker/`, `two-player-games/`, `chessgame/`, `research/`) and `resume.pdf` linked via native `<dialog>` modals and direct CTAs.

## Reason
A fixed-stage `16:9` overscan parallax architecture delivers physical depth (`z-scene`, `z-mid`, `z-near`) and one-way spatial transitions across the 6 portfolio chapters while keeping the opening cover free of top chrome and ensuring WCAG 2.1 pixel-contrast compliance across `1440x900`, `1366x768`, and mobile viewports.

## Alternatives Examined
1. **Keep the single-page sticky card layout**: Preserves familiarity but lacks true multi-plane 2.5D depth and cinematic chapter transitions.
2. **Host the parallax experience on a separate `/parallax/` route**: Splits traffic and leaves the main landing page unchanged, reducing impact for recruiters landing on `3dbarath.github.io`.
