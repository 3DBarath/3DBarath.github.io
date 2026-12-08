# ADR 001: Material 3 Expressive Portfolio Architecture

## Status

Accepted

## Context

The portfolio previously used a dark editorial monograph theme (`#06070b` canvas, hairline borders) that felt heavy and lacked immediate visual warmth and scannability for tech recruiters. We need a distinct, memorable visual system that highlights Barath B's Android & Systems Engineering impact (1,200+ DAU on GCES Hostel, KMP multi-socket ConnectLnx, Aztrox Release CLI) within seconds of landing.

## Decision

Adopt a Material 3 Expressive aesthetic inspired by the Wildroot design language:
- Warm cream/ivory canvas (`#FAF8F2`) with bold dark charcoal ink (`#1F2421`) as the primary theme.
- Asymmetric expressive color fields: sage green (`#82B74B`), warm amber (`#F4C444`), coral (`#FF5A43`), and sky blue (`#4FA8E0`).
- Organic SVG blob backdrops and wavy/squiggly section dividers to break rigid grid monotony.
- Soft tonal `rounded-3xl` cards with subtle borders, circular vibrant icon badges, and pill-shaped CTA buttons with embedded circular arrow icons.
- Preserve existing interactive `#work-cinema` / `#cinema-stage` DOM hooks so `src/main.js` and `src/visual-modes.js` continue operating without breaking subpages.

## Reason

1. High-contrast warm ivory + charcoal improves readability and stands out from generic dark developer portfolios.
2. Expressive color fields and circular icon badges create clear visual anchors for recruiter-focused proof metrics and case-study cards.
3. Keeping existing section IDs and cinema-stage hooks allows parallel implementation across `@styler`, `@html-author`, and `@motion-author` without merge collisions.

## Alternatives Examined

1. **Minimalist monochrome editorial**: Rejected because it blends into standard developer templates and lacks expressive hierarchy for metrics.
2. **Full SPA rewrite (React/Next.js)**: Rejected because static HTML + Tailwind CSS v4 + vanilla ES modules already deliver fast load times and zero-build-overhead deployment.
