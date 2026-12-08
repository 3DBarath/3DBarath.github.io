---
name: Barath B — Material 3 Expressive Portfolio
description: Warm ivory editorial portfolio with botanical sage, amber, coral, and sky expressive color fields.
colors:
  canvas: "#FAF8F2"
  surface: "#FFFFFF"
  surface-subtle: "#F2EFE6"
  surface-hover: "#EAE5D9"
  ink: "#1F2421"
  ink-secondary: "#434A46"
  ink-muted: "#525955"
  sage: "#82B74B"
  amber: "#F4C444"
  coral: "#FF5A43"
  sky: "#4FA8E0"
  hairline: "rgba(31, 36, 33, 0.12)"
  hairline-strong: "rgba(31, 36, 33, 0.24)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "4.1rem"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "0.005em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  card: "24px"
  frame: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  pill-sage:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 24px"
  pill-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 20px"
  tonal-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  segmented-tab-active:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "5.6px 12px"
---

# Design System: Barath B — Material 3 Expressive Portfolio

## Overview

**Creative North Star: "The Botanical Field Monograph"**

An editorial engineering portfolio pairing warm ivory paper surfaces (`#FAF8F2`) and high-contrast forest charcoal ink (`#1F2421`) with expressive Material 3 color fields (`#82B74B` sage, `#F4C444` amber, `#FF5A43` coral, `#4FA8E0` sky). Organic SVG waves, wavy section dividers, and pill-shaped controls with embedded circular arrow badges give dense technical case studies approachable warmth without sacrificing precision.

**Key Characteristics:**
- Warm ivory canvas (`#FAF8F2`) with crisp dark charcoal typography (`#1F2421`).
- Asymmetric organic hero fields (top-right sage wave, corner sky and coral blobs) scoped strictly to the first viewport.
- Tonal pastel highlight cards (`rounded-3xl` / `24px`) pairing circular icon badges with tabular production metrics.
- Spring-like Material 3 Expressive motion (`--ease-jelly`, `--ease-settle`) with full `prefers-reduced-motion` fallbacks.

## Colors

A warm neutral paper ground anchored by high-contrast charcoal ink and four saturated Material 3 expressive accents.

### Primary
- **Botanical Sage (`#82B74B`)**: Primary hero wave, primary pill CTA (`EXPLORE WORK`), brand mark, and flanking wavy dividers.
- **Warm Amber (`#F4C444`)**: Floating hero live-status callout (`LIVE · 1,200 DAU`) and active segmented tab highlight (`90%` amber mix).

### Secondary
- **Signal Coral (`#FF5A43`)**: Hero bottom-right organic blob and release/automation tonal card accent.
- **Sky Blue (`#4FA8E0`)**: Hero bottom-left organic blob and networking/concurrency tonal card accent.

### Neutral
- **Warm Ivory Canvas (`#FAF8F2`)**: Page background (`--canvas`).
- **Pure Surface (`#FFFFFF`) & Subtle Sand (`#F2EFE6`)**: Card surfaces and hover states.
- **Forest Charcoal (`#1F2421`)**: Primary display and body ink (`--ink`).
- **Slate Ink (`#434A46`) & Muted Ink (`#525955`)**: Secondary copy and monospace metadata (`>=4.5:1` on canvas).

### Named Rules
**The Scoped Field Rule.** Saturated organic SVG waves and corner blobs anchor the hero first viewport only; lower reading and case-study sections stay on clean `#FAF8F2` canvas with tonal `24px` cards.

## Typography

**Display Font:** `Bricolage Grotesque` (with system sans fallback)
**Body Font:** `Plus Jakarta Sans` (with system sans fallback)
**Label/Mono Font:** `JetBrains Mono` (for metrics, hardware specs, and protocol tags)

**Character:** Expressive geometric-grotesque display headings paired with clean humanist body copy and tabular monospace telemetry.

### Hierarchy
- **Display** (`700`, `clamp(2.6rem, 4.6vw, 4.1rem)`, `1.02`, `-0.03em`): Hero `<h1>` statement.
- **Headline** (`700`, `1.875rem`–`2.25rem`, `1.15`, `-0.02em`): Section titles (`Selected Work`, `Experience`, `Research`, `Stack & Education`).
- **Body** (`400`, `1rem`, `1.62`, `0.005em`): Case study narratives and engineering summaries (`65–75ch` measure).
- **Label** (`600`, `0.6875rem`–`0.75rem`, `0.06em`–`0.08em`): `JetBrains Mono` badges, segmented tabs, and telemetry rows.

## Layout

- **Container:** Centered `max-w-[1320px]` with `px-6 sm:px-8` horizontal gutters and `pt-20` top clearance for the fixed header.
- **Hero Split:** 12-column grid (`lg:col-span-7` copy + CTAs, `lg:col-span-5` hardware phone showcase + segmented app switcher).
- **Selected Work Exhibition:** Sticky split layout (`lg:col-span-5` scroll beats paired with `lg:col-span-7` sticky `#cinema-stage`).
- **Tonal Highlights:** 4-column responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`).

## Elevation & Depth

Tonal surface shifts and 1px hairline borders carry primary separation; offset soft shadows appear on floating hardware frames, callout badges, and hover lift states. Zero-offset chromatic glow shadows are prohibited.

### Shadow Vocabulary
- **Card Elevation** (`0 20px 44px -16px rgba(31, 36, 33, 0.10)`): Subtle lift on `.m3-card`.
- **Hardware Frame** (`0 32px 64px -18px rgba(10, 12, 18, 0.45)`): Neutral depth under `.hardware-phone`.
- **Live Callout** (`0 12px 24px -6px rgba(31, 36, 33, 0.26)`): Tilted floating badge shadow on `.m3-hero-live-badge`.

## Shapes

- **Pills (`9999px`)**: All primary/outline CTA buttons, segmented tabs, icon badges, and floating callouts.
- **Tonal Cards (`24px` / `1.5rem`)**: Highlight cards, experience cards, and stack cards with `1px` hue-tinted borders.
- **Organic Blobs & Wavy Dividers**: Freeform SVG curves (`#82B74B` sage wave, `m3-wave-divider` SVG paths) separating major bands.

## Components

### Buttons
- **Shape:** Full pill (`9999px`).
- **Primary (`.m3-pill-btn--sage`)**: `#82B74B` background, `#1F2421` ink, embedded `#1F2421` circular arrow badge (`32px`) with `#FAF8F2` icon.
- **Outline (`.m3-pill-btn.btn-outline`)**: `#FFFFFF` (`85%`) background, `1px` `--hairline-strong` border, `#F2EFE6` hover background with `#1F2421` ink.

### Segmented Control
- **Active Tab (`.segmented-tab.is-active`)**: `color-mix(in srgb, var(--m3-amber) 90%, var(--surface))` background, `#1F2421` ink, `1px` `rgba(31, 36, 33, 0.14)` border.

### Cards
- **Tonal Cards (`.m3-tonal-sage`, `.m3-tonal-sky`, `.m3-tonal-amber`, `.m3-tonal-coral`)**: `24px` radius, `20px` padding, hue-tinted pastel fill (`#EFF5E6`, `#EAF4FB`, `#FEF7E2`, `#FDECE8`), horizontal icon + metric + bottom-right arrow layout.

## Do's and Don'ts

### Do:
- **Do** keep `#FAF8F2` canvas and `#1F2421` ink paired with `#82B74B` / `#F4C444` / `#FF5A43` / `#4FA8E0` tonal accents.
- **Do** use `font-variant-numeric: tabular-nums` on all metrics and telemetry rows.
- **Do** verify contrast (`>=4.5:1` body, `>=3:1` large/controls) in both light and `.dark-theme` modes.

### Don't:
- **Don't** add zero-offset chromatic glow shadows or `radial-gradient` halos.
- **Don't** pin organic hero blobs as `position: fixed` over lower reading sections.
- **Don't** place `::before` hover fills at `z-index: -1` without `isolation` or matching `background-color` fallback.
