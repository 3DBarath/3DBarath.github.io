# Lumo the Guide - mascot layer design

Date: 2026-12-10
Status: approved approach A, design for review

## Intent

The stage is already a strong 2.5D parallax story, but it is passive. Nothing on the page reacts to the visitor. A small character that lives on the stage turns scrolling into a two-way act. That reaction is the signature moment: the visitor stops scrolling, and the character stops too.

Lumo is the existing purple space-bean mascot. He is rigged on a Mixamo skeleton. The asset exists and is small.

## Goals

- Lumo is present from cover to finale, as a character in the scene, not as a widget in a corner.
- Movement comes from how the visitor scrolls: velocity and direction, not only position.
- Each project chapter gets one short piece of business that matches that project.
- The four transitions become physical comedy that Lumo performs.
- 60 fps on a mid-range Android phone, or a clean poster fallback.
- No layout shift. No copy occlusion. No blank hole on failure.

## Non-goals

- No gameplay, physics, collisions, pathfinding, or inventory.
- No new 3D props. No new meshes. No extra characters.
- No audio.
- No second canvas per scene.
- No interactivity beyond pointer look and one click.

## Anti-goals

- Idle loop in a corner. That is a sticker, not a character.
- Hiding a beat, a headline, or a CTA.
- A frame-rate regression, or Lumo popping in after the cover has already passed.
- Lumo moving under `prefers-reduced-motion`.

## Constraints

- Static GitHub Pages, ES modules, no bundler. three.js loads through an import map from a CDN.
- Existing asset: `mascot_animated_web.glb`, 719 KB, 14,750 verts, 1 skinned mesh, 1 material, 3 WebP 1024 textures, 47 nodes, Mixamo bone names. Clips today: `Idle`, `Wave`.
- Scroll engine: one `renderAt(p)` in `app.js`, 15 stage windows, 4 transitions, `p` in 0..1.
- Stage z-order today: `.z-scene` 1, `.z-mid` 2, `.z-near` 4, `.transition-layer` 15, `#copy-layer` 30.
- Clip source: `Documents/Game Assests/All mixamo animation`. `mixamo.py search` and `mixamo.py get --glb` cover 2446 clips. `to_gltf.py` drives Blender.
- Retarget pipeline exists: `Documents/Blender/Android Mascot/rig_and_animate_mascot.py` binds Mixamo clips onto the Lumo rig and exports one GLB with named actions.

## Approaches

**A. Reactive guide, one canvas.** Lumo renders in a single WebGL canvas that sits inside `.stage-frame`. He reads the same `p` value the stage already computes, plus a measured scroll velocity. He walks, runs, skids, jumps and does chapter business. Chosen.

**B. Loop-only toy.** A fixed corner mascot, `Idle` and `Wave` on loop. Cheap to build, but it adds nothing the visitor notices. Rejected: it does not earn its bytes.

**C. Rebuild the stage in WebGL.** Full 3D scenes with a real character. Rejected: it throws away the 4K art pipeline, and mobile will not hold 60 fps.

A wins because every hook already exists: stage windows, transition windows, the rAF loop, and a rigged asset. The new code is one module plus a clip table.

## Design

### 1. Layer and camera

- Canvas element inside `.stage-frame`, `position: absolute; inset: 0; z-index: 5`.
- In front of all art planes (1, 2, 4), behind transition wipes (15) and copy (30).
- One orthographic camera sized to `.stage-frame`, not to the viewport. The 4K art is `object-fit: cover` inside that same frame, so stage space is art space. A ground line stored in stage space lands on the painted ground line at every aspect ratio.
- The frame is overscan: on a portrait phone it is about 1500 pixels wide while only about 400 are visible, and on 21:9 it is cropped top and bottom. Anchors are therefore stage-space points, and every anchor is clamped to the visible rectangle, which is the intersection of the frame and the viewport expressed in stage units. A clamped anchor keeps its y and slides in x. If the clamped point is out of reach, the clamped x range is used, which on portrait phones is a narrow centre band.
- Rest height: 26 percent of the visible stage height on desktop, 20 percent on mobile. Height is derived from the clamp rectangle, not from the raw frame.
- Camera look offset from pointer, max 2 degrees. No dolly, no orbit.
- During an active transition window the canvas raises to `z-index: 16`, above the wipe, so Lumo can perform the wipe. It returns to 5 when the wipe ends. Copy stays at 30.

### 2. Clip set

Bake once into `assets/mascot/lumo.glb`. All clips retarget onto the existing skeleton.

| Group | Clips | Use |
| --- | --- | --- |
| Locomotion | `idle`, `walk`, `run`, `stop` | velocity driven |
| Air | `jump` | pose only, arc is computed in JS |
| Social | `wave`, `dance`, `sit` | cover, finale, click easter egg, idle rest |
| Chapter business | `greet`, `pass`, `think`, `type`, `victory`, `bow` | project chapters, reused where the meaning repeats |

Fourteen clips, target 1.6 MB and a hard ceiling of 1.8 MB after compression, max 20k tris, textures stay 1024 WebP. If the bake exceeds the ceiling, drop `bow` and `pass` first and reuse `greet` and `think`.

- The library has no skid clip. `stop` is the nearest retargetable stop or turn clip from `mixamo.py search "walk stop"`. Skid is `stop` played at 1.4 time scale, plus a 12 degree lean and squash on the rig root, plus a dust puff. If no stop clip retargets cleanly, skid is the lean and squash alone.
- There are more chapters than business clips. Reuse is allowed and intended: `think` covers the chess and research chapters, `greet` covers the hostel and ConnectLnx entries. The table maps chapter to clip, many to one.

### 3. State machine

Two layers, crossfaded, the way a game rig does it.

- **Locomotion layer** reads smoothed velocity `v`, defined as stories per minute: `v = 60 * |dp/dt|`, where one story is one full traversal of `p`. The definition is page length independent, because a wheel notch covers a different number of pixels on every viewport.
  - `v < 0.4` idle. Idle has a blink and a weight shift, so a stopped page is not a statue.
  - `0.4 <= v < 3.5` walk, timeScale `0.9 + v / 7`.
  - `v >= 3.5` run, timeScale `0.95 + v / 20`.
  - Direction flip with `v >= 1`: `stop` at 1.4 time scale plus lean, for 350 ms, then walk the new way.
  - All playback rates are multiplied by `telemetry / expected`, where telemetry is the actual stage-units travelled per second, so the feet track the ground instead of sliding.
- **Action layer** plays one-shot clips and returns to locomotion. Fade in 0.18 s, out 0.22 s.
  - Chapter business fires once on entering a chapter window, then Lumo settles to locomotion.
  - `dance` on click or tap, once, then back.
- **Jump** fires on the last third of a transition window, as the wipe clears in the new scroll direction. The arc is a JS parabola (0.55 s airtime, 8 percent of visible stage height) and lands on the next anchor. The clip supplies the pose only. Firing at the boundary start would put the jump behind the wipe.
- **Facing** is a smooth yaw from direction of travel, never a snap.

### 4. Placement and margin awareness

Anchor table, one row per stage. It stores stage-space x and y, scale, facing, and the business clip.

- Cover: right of the title block, on the ground line.
- Chapters where the beat sits left: Lumo rests right. Beats that sit right: Lumo rests left. Centered beats: Lumo drops to the lower third.
- Chess chapter: Lumo rests beside the board, not on it.
- Stack chapter: Lumo stands at the base of the tower and looks up.
- Finale: Lumo walks to center, waves, then sits.

Travel is real, not a treadmill. Anchor x is one keyframe per stage, and x is the eased interpolation between neighbouring anchors across the full span of that stage window, so Lumo crosses the stage as the story advances instead of playing a walk cycle in place. The step is a pure function of `p`, like everything else on the stage, so a scroll back walks him back. Clip rate follows the measured distance per second, so the feet stay planted. At the finale, the center walk fits inside 0.955 to 1.0 because the move is short and starts from the neighbouring anchor.

Safety rule: when a beat becomes active, compare the beat rect and the Lumo rect once. On overlap, mirror the anchor to the other side. Do not measure every frame.

Mobile under 768 px: scale 0.62. Anchors come from the clamp rectangle, so they are the lower left and lower right of the visible band, not of the frame. On portrait the band is narrow, so Lumo stays below the active beat and business clips keep playing.

### 5. Interaction

- Pointer look: neck and head aim at the pointer with damping, clamped to 35 degrees. Eyes lead, head follows.
- Click or tap on Lumo plays `dance` once. No reward, no confetti, no copy change.
- Hidden tab: pause the mixer and the render loop.
- Idle for 8 s with no scroll: Lumo sits and looks at the visitor. Any scroll restarts locomotion.

### 6. Loading and fallback

- three.js is a dynamic `import()` after the `load` event, then `requestIdleCallback`.
- A WebP poster at the cover anchor shows immediately and crossfades to 3D in 250 ms when ready.
- Lumo is skipped, and the poster stays, when any of these is true: `prefers-reduced-motion`, `navigator.connection.saveData`, no WebGL, or `?mascot=0`.
- A load or shader error leaves the poster. It never leaves a hole and never logs noise to the console.

### 7. Wiring to the stage

`app.js` stays the owner of `p`. It dispatches one event per frame on `window`:

```
stage:tick  { p, velocity, direction, transition }
```

`velocity` is the smoothed `60 * dp/dt` from section 3, computed in `app.js` because it already owns the rAF loop, the frame clock and the scroll listener. `src/mascot.js` listens and never imports `app.js`. No other state moves into the scroll engine.

### 8. QA hooks

- `?p=<0..1>&screenshot=1` freezes Lumo at a deterministic clip and clip time for that `p`. Screenshot runs stay reproducible.
- The existing screenshot branch returns early and sets `#screenshot-ready` after two frames, and the mascot loads on idle, so the grab would race and capture the poster. `mascot.js` resolves `window.__mascotReady` with `"webgl"`, `"poster"` or `"skipped"`, and the screenshot branch awaits it with a 2 s timeout before setting the ready id. Without `?screenshot=1` the promise is ignored.
- `window.__QA_MASCOT__` reports the active clip, clip time, screen rect and anchor.
- `?mascot=0` disables the layer for before and after comparisons.
- One check script asserts every clip name in the table exists in the baked GLB, and asserts every clip has no root translation track that would fight the JS path.

### 9. Files

| File | Change |
| --- | --- |
| `assets/mascot/lumo.glb` | new, baked, compressed |
| `assets/mascot/lumo-poster.webp` | new, poster frame |
| `src/mascot.js` | new, renderer, mixer, state machine, placement |
| `src/mascot-scenes.json` | new, anchor and clip table |
| `scripts/bake_mascot.py` | new, Blender retarget and export |
| `index.html` | canvas element, import map, module script |
| `styles.css` | small layer rules for `.mascot-stage` and `.mascot-hit` |
| `app.js` | smoothed velocity, `stage:tick` dispatch, screenshot ready join, transition z class |
| `ARCHITECTURE.md` | new component and z-order |
| `docs/adr/003-mascot-guide-layer.md` | new ADR |

### 10. Budget

- GLB 1.8 MB hard ceiling, 1.6 MB target. Poster 120 KB or less.
- canvas pixel ratio `min(devicePixelRatio, 2)`, renderer at stage resolution.
- No shadow maps. One blob shadow quad under the feet.
- No post-processing. No environment map beyond the baked material.
- One draw call for the mesh, one for the shadow.

## What is left to the builder

- Exact Mixamo clip names after auditioning, guided by `mixamo.py search --scores`.
- Jump height, airtime, and camera offset fine tuning on real devices.
- Whether Lumo reacts to the touch of a trackpad without a wheel, or treats it as idle.
- Whether the chapter business clips retarget cleanly without hand fixes. If one does not, drop that clip and pick another from the same family.
