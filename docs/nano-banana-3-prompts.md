# Nano Banana 3 — 4K Multi-Plane Asset Prompt Spec

## Global Style Anchor
> `crisp natural-daylight editorial photograph in a warm ivory plaster and weathered oak engineering studio, botanical sage foliage, subtle brushed aluminum hardware, warm amber and sky-blue studio accents, clean morning sunlight, soft natural shadow depth`

Generate each `z-scene` first (`--background opaque`), visually inspect its open sightline and copy pocket, and then pass it as `--ref` when generating `z-mid`, `z-near`, and `z-wipe` (`--background transparent`, native 4-channel RGBA PNG).

---

## Scene 1: Opening Cover (`p = 0.00 - 0.12`)

- **`s1_scene_raw.png`** (`--background opaque` -> `assets/layers/s1-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight editorial photograph of a calm sunlit warm-ivory plaster engineering studio with soft morning window light across the upper and center wall. Keep the center-upper 60% completely calm, uncluttered, and bright ivory so monumental dark charcoal typography reads cleanly, and leave the bottom-left and outer-right edges understated for separate foreground parallax layers.`

- **`s1_mid_raw.png`** (`--background transparent --ref work/s1_scene_raw.png` -> `assets/layers/s1-mid-3840.webp`)
  > `Matching the exact camera elevation angle, morning directional light, and palette of the reference image: a close-up weathered oak workbench corner with an anodized aluminum Android phone and compact mechanical keyboard resting off the bottom-left edge of the 16:9 frame, keeping its top silhouette strictly below the lower 36% height so the upper 64% stays completely empty and transparent. Realistic contact shadows, no white rim light, RGBA PNG.`

- **`s1_near_raw.png`** (`--background transparent --ref work/s1_scene_raw.png` -> `assets/layers/s1-near-3840.webp`)
  > `Matching the exact directional light and color temperature of the reference image: lush botanical sage monstera and fern foliage anchored strictly along the bottom-right and outer-right margin of the 16:9 frame, rising subtly into the lower-right foreground so a giant title sandwiched behind it remains clearly readable while partially tucked behind the leaves. Crisp natural silhouette, dark ambient shadows, no white rim light, isolated on a completely transparent background, RGBA PNG.`

---

## Transition 1->2: Vertical Studio Column Wipe (`p = 0.12 - 0.18`)

- **`t1_column_raw.png`** (`--background transparent --ref work/s1_scene_raw.png` -> `assets/layers/t1-column-3840.webp`)
  > `Matching the exact lighting and shadow tones of the reference image: a close-up, full-height foreground board-formed pale concrete and oak architectural column spanning continuously from the very top edge to the very bottom edge across the center 30% of the 16:9 frame, with completely empty transparent space on both the left 35% and right 35%. Solid opaque center spine, natural shadows, no white rim light, RGBA PNG.`

---

## Scene 2: GCES Hostel (`p = 0.18 - 0.32`)

- **`s2_scene_raw.png`** (`--background opaque` -> `assets/layers/s2-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight architectural photograph of a sunlit modern college campus courtyard in warm ivory plaster and terracotta stone, placing the open courtyard arcade on the right half. Keep the upper-left 58% height completely calm, bright ivory wall and clear pale sky free of dark treelines or high horizons so dark charcoal body copy reads cleanly down to its last line, and keep the bottom-right corner understated.`

- **`s2_mid_raw.png`** (`--background transparent --ref work/s2_scene_raw.png` -> `assets/layers/s2-mid-3840.webp`)
  > `Matching the exact eye-level camera angle, morning sunlight, and palette of the reference image: a close-up pale stone courtyard bench with a matte-black Android tablet resting on it, anchored off the bottom-right edge of the 16:9 frame and keeping its top silhouette strictly below the lower 38% height so the upper-left copy pocket and right arcade stay completely empty and transparent. Realistic contact shadows, no white rim light, RGBA PNG.`

- **`s2_near_raw.png`** (`--background transparent --ref work/s2_scene_raw.png` -> `assets/layers/s2-near-3840.webp`)
  > `Matching the exact lighting and atmospheric warmth of the reference image: close-up overhanging botanical sage courtyard branches anchored strictly along the top-right corner and outer-right edge of the 16:9 frame, leaving the remaining 75% completely empty and transparent. Crisp natural silhouette, no white rim light, RGBA PNG.`

---

## Transition 2->3: Horizontal Timber Crossbeam Tilt (`p = 0.32 - 0.38`)

- **`t2_beam_raw.png`** (`--background transparent --ref work/s2_scene_raw.png` -> `assets/layers/t2-beam-3840.webp`)
  > `Matching the exact lighting and material palette of the reference image: a close-up, full-width horizontal weathered oak architectural crossbeam spanning continuously from the very left edge to the very right edge across the middle 30% height of the 16:9 frame, with completely empty transparent space above and below it and zero vertical side pillars. Solid opaque wood grain across the full width, crisp top and bottom edges, no white rim light, RGBA PNG.`

---

## Scene 3: ConnectLnx (`p = 0.38 - 0.52`)

- **`s3_scene_raw.png`** (`--background opaque` -> `assets/layers/s3-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight editorial photograph of a minimalist systems hardware lab with a brushed aluminum dual-workstation desk on the right half. Keep the left 45% width and upper 60% height a calm, evenly lit warm-ivory plaster wall free of shelves or dark equipment so dark charcoal typography reads cleanly down to its last line.`

- **`s3_mid_raw.png`** (`--background transparent --ref work/s3_scene_raw.png` -> `assets/layers/s3-mid-3840.webp`)
  > `Matching the exact camera elevation, daylight, and palette of the reference image: a close-up brushed aluminum compact network switch and rack plinth grounded off the bottom-right edge of the 16:9 frame, keeping its top silhouette strictly below the lower 38% height so the left copy pocket and upper workstation stay empty and transparent. Realistic shadows, no white rim light, RGBA PNG.`

- **`s3_near_raw.png`** (`--background transparent --ref work/s3_scene_raw.png` -> `assets/layers/s3-near-3840.webp`)
  > `Matching the exact lighting of the reference image: close-up coiled sky-blue and warm-amber braided Ethernet patch cables and an articulated matte-black studio lamp arm anchored strictly along the outer-right and top-right margin of the 16:9 frame, leaving the remaining 75% empty and transparent. Crisp edges, no white rim light, RGBA PNG.`

---

## Transition 3->4: Symmetrical Parting Studio Doors (`p = 0.52 - 0.58`)

- **`t3_doors_raw.png`** (`--background transparent --ref work/s3_scene_raw.png` -> `clean-rgba --split-left` & `--split-right` to `assets/layers/t3-doors-left-3840.webp` & `assets/layers/t3-doors-right-3840.webp`)
  > `Matching the directional light of the reference image: symmetrical foreground paired slatted oak and frosted-ivory sliding studio doors meeting cleanly down the exact vertical center seam of the 16:9 frame, filling the full height from top to bottom with solid opaque timber frames so nothing leaks through the closed seam, with no white rim light, RGBA PNG.`

---

## Scene 4: Aztrox Release CLI & Smart Expense Tracker (`p = 0.58 - 0.72`)

- **`s4_scene_raw.png`** (`--background opaque` -> `assets/layers/s4-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight editorial photograph of a warm limestone and oak product engineering studio with a clean anodized display monitor on the left half. Keep the right 48% width and upper 60% height a calm, sunlit warm-ivory plaster wall with soft shadow gradient so dark charcoal typography reads cleanly down to its last line.`

- **`s4_mid_raw.png`** (`--background transparent --ref work/s4_scene_raw.png` -> `assets/layers/s4-mid-3840.webp`)
  > `Matching the exact camera angle and morning light of the reference image: a close-up open linen-bound engineering notebook with clean geometric chart sketches and a matte-slate mechanical keypad resting off the bottom-left edge of the 16:9 frame, keeping its top silhouette below the lower 36% height so the right copy pocket stays completely empty and transparent. Realistic shadows, no white rim light, RGBA PNG.`

- **`s4_near_raw.png`** (`--background transparent --ref work/s4_scene_raw.png` -> `assets/layers/s4-near-3840.webp`)
  > `Matching the exact daylight and palette of the reference image: close-up coral-accented drafting calipers and a small botanical sage sprig anchored strictly along the outer-left and bottom-left corner of the 16:9 frame, leaving the remaining 76% completely empty and transparent. Crisp natural silhouette, no white rim light, RGBA PNG.`

---

## Transition 4->5: Glass Doorway Aperture Zoom (`p = 0.72 - 0.78`)

- **`t4_aperture_raw.png`** (`--background transparent --ref work/s4_scene_raw.png` -> `assets/layers/t4-aperture-3840.webp`)
  > `Matching the palette and lighting of the reference image: a full-frame 16:9 view of an architectural warm-oak studio doorway frame bleeding off the outer left, right, and top frame edges, with the central doorway opening rendered completely empty and transparent so a separate sunlit study shows cleanly through the aperture. Crisp edges, natural interior shadows, no white rim light, RGBA PNG.`

---

## Scene 5: Thinkster Math QA & XSum Research (`p = 0.78 - 0.90`)

- **`s5_scene_raw.png`** (`--background opaque` -> `assets/layers/s5-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight editorial photograph of a sunlit quiet study room looking toward soft garden greenery through a tall window on the right. Keep the left 50% width and upper 60% height a calm, bright warm-ivory plaster wall so dark charcoal typography reads cleanly down to its last line.`

- **`s5_mid_raw.png`** (`--background transparent --ref work/s5_scene_raw.png` -> `assets/layers/s5-mid-3840.webp`)
  > `Matching the exact camera angle and soft daylight of the reference image: a close-up corner of an oak reading table with printed research plots and a brass paperweight resting off the bottom-right edge of the 16:9 frame, keeping its top silhouette below the lower 36% height so the upper-left copy pocket stays empty and transparent. Realistic shadows, no white rim light, RGBA PNG.`

- **`s5_near_raw.png`** (`--background transparent --ref work/s5_scene_raw.png` -> `assets/layers/s5-near-3840.webp`)
  > `Matching the exact daylight of the reference image: close-up botanical sage leaves and a warm-oak window mullion edge anchored strictly along the outer-right margin of the 16:9 frame, leaving the remaining 76% completely empty and transparent. Crisp silhouette, no white rim light, RGBA PNG.`

---

## Scene 6: Finale & Project Directory (`p = 0.95 - 1.00`)

- **`s6_scene_raw.png`** (`--background opaque` -> `assets/layers/s6-scene-3840.webp`)
  > `Full-frame edge-to-edge 16:9 crisp natural-daylight editorial photograph of an open sunlit studio terrace overlooking a calm pale-ivory horizon and distant botanical garden trees kept low in the bottom 30%. Keep the upper 65% height a calm, bright warm-ivory morning sky so centered dark charcoal headline, body copy, and action buttons read cleanly down to the lowest line.`

- **`s6_mid_raw.png`** (`--background transparent --ref work/s6_scene_raw.png` -> `assets/layers/s6-mid-3840.webp`)
  > `Matching the exact camera elevation and morning sunlight of the reference image: a low pale-limestone terrace parapet wall anchored off the bottom edge of the 16:9 frame, keeping its top edge strictly below the lower 28% height so the upper 72% stays completely empty and transparent. Realistic stone texture, no white rim light, RGBA PNG.`

- **`s6_near_raw.png`** (`--background transparent --ref work/s6_scene_raw.png` -> `assets/layers/s6-near-3840.webp`)
  > `Matching the exact morning light of the reference image: close-up botanical sage leaves framing the bottom-left and bottom-right outer corners of the 16:9 frame, leaving the center and upper 78% completely empty and transparent. Crisp natural silhouette, no white rim light, RGBA PNG.`

---

## Export & RGBA Cleanup Commands

Once raw PNGs are placed in `work/`, run:

```bash
PIPELINE=/home/barath/.agents/skills/nano-banana-parallax/scripts/layer_pipeline.mjs

for s in 1 2 3 4 5 6; do
  node "$PIPELINE" export-base --src "work/s${s}_scene_raw.png" --out "assets/layers/s${s}-scene-3840.webp"
  node "$PIPELINE" clean-rgba  --src "work/s${s}_mid_raw.png"   --bleed 12,16,14 --out "assets/layers/s${s}-mid-3840.webp"
  node "$PIPELINE" clean-rgba  --src "work/s${s}_near_raw.png"  --bleed 12,16,14 --out "assets/layers/s${s}-near-3840.webp"
done

node "$PIPELINE" clean-rgba --src work/t1_column_raw.png   --bleed 12,16,14 --out assets/layers/t1-column-3840.webp
node "$PIPELINE" clean-rgba --src work/t2_beam_raw.png     --bleed 12,16,14 --out assets/layers/t2-beam-3840.webp
node "$PIPELINE" clean-rgba --src work/t3_doors_raw.png    --bleed 12,16,14 --split-left assets/layers/t3-doors-left-3840.webp --split-right assets/layers/t3-doors-right-3840.webp
node "$PIPELINE" clean-rgba --src work/t4_aperture_raw.png --bleed 12,16,14 --out assets/layers/t4-aperture-3840.webp
```
