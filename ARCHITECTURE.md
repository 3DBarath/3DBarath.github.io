# Portfolio Architecture

## System Overview

Static single-page portfolio for Barath B (Android & Systems Engineer) built with semantic HTML5, Tailwind CSS v4 (`src/input.css` compiled to `output.css`), and vanilla ES modules (`src/main.js`, `src/visual-modes.js`, `src/motion-enhancements.js`).

## Visual & Design System (Material 3 Expressive)

The portfolio uses a Material 3 Expressive aesthetic inspired by the Wildroot design language:
- **Canvas & Ink**: Warm cream/ivory canvas (`#FAF8F2`) with bold dark charcoal display ink (`#1F2421`), muted slate secondary ink (`#4A524D`), and subtle warm borders (`rgba(31, 36, 33, 0.12)`).
- **Expressive Color Fields**: Asymmetric tonal color accents for section differentiation and visual hierarchy:
  - Sage / Leaf Green (`#82B74B`)
  - Warm Amber (`#F4C444`)
  - Coral (`#FF5A43`)
  - Sky Blue (`#4FA8E0`)
- **Shape & Surface Language**: Soft tonal cards (`rounded-3xl`, subtle borders), organic SVG blob shapes, wavy/squiggly section dividers, circular vibrant icon badges, and pill-shaped CTA buttons with embedded circular arrow icons.
- **Typography**: `Bricolage Grotesque` for expressive display headings, `Plus Jakarta Sans` for body copy, and `JetBrains Mono` for metrics, tags, and technical metadata.

## Main Components & Connections

1. **Header & Navigation (`index.html`, `src/main.js`)**:
   - Fixed pill-aware header with brand mark, desktop navigation links (`#desktop-nav`, `#nav-underline`), scroll progress indicator (`#scroll-progress`), theme toggle (`#theme-toggle`), and mobile drawer (`#mobile-menu`).
2. **Hero & Recruiter Value Proposition (`#hero`)**:
   - Above-the-fold positioning for Barath B (Android & Systems Engineer) with organic blob backdrop, instant proof metrics (1,200+ DAU on GCES Hostel, KMP multi-socket ConnectLnx, Aztrox Release CLI), and primary pill CTAs (Resume, Contact, GitHub).
3. **Interactive Case-Study Exhibition (`#work`, `#work-cinema`, `#cinema-stage`)**:
   - Scroll-driven split layout pairing scannable impact-first case-study beats (`article.cinema-beat`) with a sticky interactive stage (`#cinema-stage`) for GCES Hostel, ConnectLnx, Aztrox Release CLI, Smart Expense Tracker, and Two-Player Games.
4. **Experience, Research & Contact (`#experience`, `#research`, `#contact`)**:
   - Tonal `rounded-3xl` cards separated by wavy SVG dividers, showcasing engineering experience, published/applied research, and direct recruiter contact/links.
5. **Styling & Motion Layer (`src/input.css`, `src/motion-enhancements.js`, `src/visual-modes.js`)**:
   - CSS custom properties in `:root` (defaulting to M3 Expressive light/ivory) and `.dark-theme` / `.light-theme` compatibility tokens.
   - `motion-enhancements.js` handles scroll reveals, spring-like M3 Expressive micro-interactions, and reduced-motion fallbacks.
