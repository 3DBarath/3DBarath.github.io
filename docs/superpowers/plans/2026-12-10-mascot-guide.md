# Lumo the Guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a reactive 3D mascot that lives on the existing parallax stage, moves with scroll velocity, performs each chapter, and falls back to a static pose without breaking the page.

**Architecture:** A single transparent three.js canvas inside `.stage-frame` at z-index 5 (16 during transitions), driven by a `stage:tick` event from `app.js` that carries scroll progress, velocity, direction and transition state. All decision logic lives in a three-free module so it is unit-testable; `mascot.js` only renders and forwards. The GLB is baked once from the existing Lumo rig plus Mixamo clips.

**Tech Stack:** Vanilla ES modules, three.js 0.162.0 via import map, bun for tests and the local server, Blender 4/5 for the asset bake, Python stdlib for clip fetch.

**Spec:** `docs/superpowers/specs/2026-12-10-mascot-guide-design.md`

## Global Constraints

- three.js is pinned to `0.162.0` and loaded only through the import map. No npm install, no bundler.
- Canvas z-index is 5, and 16 only while `html.is-transition` is set. Copy stays at 30. Never raise the canvas above 29.
- Clip names are exactly: `idle`, `walk`, `run`, `stop`, `jump`, `wave`, `dance`, `sit`, `greet`, `pass`, `think`, `type`, `victory`, `bow`.
- GLB hard ceiling 1.8 MB, target 1.6 MB, max 20k triangles, textures 1024 WebP.
- Velocity is stories per minute: `60 * |dp/dt|`. Idle below 0.4, run at 3.5 and above.
- Anchors are stage-space `0..1`, clamped to the visible rectangle with a 0.06 margin. Never place by viewport percentage.
- No comments in code. No emoji in copy, commits, docs.
- Every blob-shadow, dust and lean effect is JS transform on the rig root. No extra meshes beyond one shadow quad.
- Assets and the plan are committed. `package.json`, `bun.lock`, `scratch/` and `.superpowers/` stay untracked as they are today.
- All work runs on `bun`. Do not use npm, node, or a second package manager.

## Review Focus

1. Portrait phone (390x844): the overscan frame is ~1500 px wide while ~400 px is visible, so an unclamped anchor puts Lumo off-screen. Expected: Lumo visible and standing on the art ground line at every stage.
2. Fast fling and direction reversal: expected smooth travel with no teleport, no clip left stuck mid-state, no sliding feet, and no overshoot past the target anchor.
3. Blocked CDN, no WebGL, or reduced motion: expected a correct static pose and zero console errors, never an empty hole or a stall before the cover appears.
4. Copy safety at any progress: expected no intersection between the Lumo rect and the active beat rect across `p` 0.00 to 1.00.
5. Screenshot determinism and long idle: `?screenshot=1&p=` must not capture the poster, and an 8 s idle followed by a scroll must not leave Lumo seated.

---

## File Structure

| File | Responsibility |
| --- | --- |
| `src/mascot-logic.js` | Pure decisions: velocity, state, anchor interpolation, clamp, side choice, business trigger. No DOM, no three. |
| `src/mascot-scenes.json` | The anchor table and business mapping by `p` window. |
| `src/mascot.js` | Placement, renderer, mixer, input, fallbacks. The only file that touches three.js. |
| `scripts/mascot_clips.json` | The 14 clip names with Mixamo search queries and fallbacks. |
| `scripts/fetch_mascot_clips.py` | Downloads the FBX files into the Blender folder. |
| `scripts/bake_mascot.py` | Blender bake: retarget, strip root travel, NLA export, poster render. |
| `scripts/check_mascot.mjs` | GLB contract check, exits non-zero on violation. |
| `tests/mascot-logic.test.js` | bun tests for `src/mascot-logic.js`. |
| `assets/mascot/lumo.glb` | Baked, compressed, 14 clips. |
| `assets/mascot/lumo-poster.webp` | Fallback still. |
| `app.js` | Velocity, tick event, transition class, screenshot ready join. |
| `index.html` | Canvas, poster, import map, module script. |
| `styles.css` | Layer rules only. |
| `ARCHITECTURE.md` | New component, z-order, event contract. |
| `docs/adr/003-mascot-guide-layer.md` | Decision record. |

---

### Task 1: Pure mascot logic

**Files:**
- Create: `src/mascot-logic.js`
- Test: `tests/mascot-logic.test.js`

**Interfaces:**
- Produces:
  - `velocityFromDelta(pPrev: number, pNext: number, dtSeconds: number) => number`
  - `smoothVelocity(prev: number, sample: number, dtSeconds: number) => number`
  - `locomotionState(v: number) => 'idle' | 'walk' | 'run'`
  - `locomotionTimeScale(v: number) => number`
  - `directionFromDelta(pPrev: number, pNext: number) => -1 | 0 | 1`
  - `stageAt(p: number, keys: Key[]) => { x, y, scale, facing, business }` where `Key = { start, end, x, y, scale, facing, business }`
  - `clampAnchor(x: number, y: number, visible: { left, right }, margin?: number) => { x, y }`
  - `mascotSide(beatRect: { left, right }) => 'left' | 'right' | 'center'`

- [ ] **Step 1: Write the failing test**

```js
import { test, expect } from "bun:test";
import {
  velocityFromDelta, smoothVelocity, locomotionState, locomotionTimeScale,
  directionFromDelta, stageAt, clampAnchor, mascotSide,
} from "../src/mascot-logic.js";

const keys = [
  { start: 0.0, end: 0.2, x: 0.8, y: 0.8, scale: 1, facing: -1, business: null },
  { start: 0.2, end: 0.6, x: 0.2, y: 0.82, scale: 1, facing: 1, business: "greet" },
];

test("velocity is stories per minute", () => {
  expect(velocityFromDelta(0.5, 0.6, 1)).toBeCloseTo(6, 5);
  expect(velocityFromDelta(0.6, 0.5, 1)).toBeCloseTo(6, 5);
  expect(velocityFromDelta(0.5, 0.5, 0.016)).toBe(0);
});

test("smoothing converges and never overshoots", () => {
  const a = smoothVelocity(0, 10, 0.016);
  expect(a).toBeGreaterThan(0);
  expect(a).toBeLessThan(10);
  const b = smoothVelocity(0, 10, 10);
  expect(b).toBeCloseTo(10, 5);
  expect(smoothVelocity(5, 0, 0.016)).toBeGreaterThan(0);
});

test("state thresholds sit at 0.4 and 3.5", () => {
  expect(locomotionState(0.39)).toBe("idle");
  expect(locomotionState(0.4)).toBe("walk");
  expect(locomotionState(3.49)).toBe("walk");
  expect(locomotionState(3.5)).toBe("run");
  expect(locomotionState(0)).toBe("idle");
});

test("time scale follows the spec formulas", () => {
  expect(locomotionTimeScale(1)).toBeCloseTo(1.0428, 3);
  expect(locomotionTimeScale(6)).toBeCloseTo(1.7571, 3);
  expect(locomotionTimeScale(10)).toBeCloseTo(1.45, 2);
  expect(locomotionTimeScale(0)).toBe(1);
});

test("direction reports sign only", () => {
  expect(directionFromDelta(0.4, 0.5)).toBe(1);
  expect(directionFromDelta(0.5, 0.4)).toBe(-1);
  expect(directionFromDelta(0.5, 0.5)).toBe(0);
});

test("stage travel interpolates between anchors and never overshoots", () => {
  expect(stageAt(0.1, keys).x).toBeCloseTo(0.8, 5);
  expect(stageAt(0.2, keys).x).toBeCloseTo(0.8, 5);
  expect(stageAt(0.4, keys).x).toBeCloseTo(0.5, 5);
  expect(stageAt(0.6, keys).x).toBeCloseTo(0.2, 5);
  expect(stageAt(0.99, keys).x).toBeCloseTo(0.2, 5);
  expect(stageAt(0.4, keys).business).toBe("greet");
  expect(stageAt(0.1, keys).business).toBeNull();
  expect(stageAt(0.9, keys).facing).toBe(1);
});

test("anchors clamp into the visible band and keep y", () => {
  const visible = { left: 0.3, right: 0.7 };
  expect(clampAnchor(0.05, 0.8, visible).x).toBeCloseTo(0.36, 5);
  expect(clampAnchor(0.95, 0.8, visible).x).toBeCloseTo(0.64, 5);
  expect(clampAnchor(0.5, 0.8, visible).x).toBe(0.5);
  expect(clampAnchor(0.05, 0.77, visible).y).toBe(0.77);
  expect(clampAnchor(0.05, 0.8, { left: 0.1, right: 0.9 }).x).toBeCloseTo(0.16, 5);
});

test("mascot rests on the opposite side of the beat", () => {
  expect(mascotSide({ left: 0.05, right: 0.45 })).toBe("right");
  expect(mascotSide({ left: 0.55, right: 0.95 })).toBe("left");
  expect(mascotSide({ left: 0.3, right: 0.7 })).toBe("center");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test tests/mascot-logic.test.js`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `src/mascot-logic.js`**

`stageAt` picks the last key whose `start <= p` and `end > p` (overlaps resolve to the later start), computes `t` with the same `easeInOut` used in `app.js` (`t < 0.5 ? 2t² : 1 - (-2t+2)²/2`), and lerps `x`, `y`, `scale` from the previous key's values to this key's. `facing` and `business` come from the current key without lerp. `clampAnchor` uses `margin` default `0.06`, so the allowed range is `[left + margin, right - margin]`. `smoothVelocity` uses `prev + (sample - prev) * Math.min(1, Math.max(0, dt * 8))`.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test tests/mascot-logic.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add src/mascot-logic.js tests/mascot-logic.test.js
git commit -m "Add pure mascot placement and locomotion logic with tests"
```

---

### Task 2: Stage tick contract in app.js

**Files:**
- Modify: `app.js:1-10` (imports, params), `app.js:525-545` (tick loop), `app.js:487-500` (screenshot branch)

**Interfaces:**
- Consumes: `velocityFromDelta`, `smoothVelocity`, `directionFromDelta` from Task 1.
- Produces: `window` event `stage:tick` with `detail = { p, velocity, direction, isTransition }`; `window.__QA_STAGE__` mirroring that object; `window.__mascotReady` promise, resolved by `window.__mascotResolve(value)`.

- [ ] **Step 1: Write the failing test**

Test the contract without a browser by importing the two functions the tick loop uses and asserting the payload shape rule: `smoothVelocity` never returns NaN for `dt = 0`.

```js
import { test, expect } from "bun:test";
import { velocityFromDelta, smoothVelocity } from "../src/mascot-logic.js";

test("tick payload stays finite at zero dt and repeated frames", () => {
  expect(Number.isFinite(velocityFromDelta(0.4, 0.4, 0))).toBe(true);
  expect(Number.isFinite(smoothVelocity(0, velocityFromDelta(0.4, 0.5, 0), 0))).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test tests/mascot-logic.test.js`
Expected: FAIL on the new test, `velocityFromDelta(..., 0)` returns `Infinity` or `NaN`.

- [ ] **Step 3: Guard the divide in `velocityFromDelta`**

Treat `dtSeconds <= 0` as zero velocity. Keep the exported signature.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test tests/mascot-logic.test.js`
Expected: PASS.

- [ ] **Step 5: Wire the tick loop and screenshot join in `app.js`**

- Create the promise at module scope: `window.__mascotReady = new Promise((resolve) => { window.__mascotResolve = resolve; });`
- Add a module-scope `TRANSITION_WINDOWS = [[0.065,0.095],[0.285,0.315],[0.435,0.465],[0.71,0.74]]` and `const isTransitionAt = (p) => TRANSITION_WINDOWS.some(([a,b]) => p > a && p < b);`
- In `tick()`: keep the existing change guard for `renderAt`, but compute velocity every frame from the previous `p` and the measured `dt`, set `html.is-transition`, dispatch `stage:tick`, and write `window.__QA_STAGE__`.
- In the screenshot branch: call `renderAt(targetP)` as today, then `await Promise.race([window.__mascotReady, new Promise((r) => setTimeout(() => r("timeout"), 2000))])`, then the existing two-frame ready signal.
- Dispatch one `stage:tick` before the ready signal in both branches so frozen frames are deterministic.

- [ ] **Step 6: Verify in a browser**

```
bun server.ts
```

Open `http://localhost:3000/?p=0.4` and evaluate in the console: `__QA_STAGE__`. Expected `p` within 0.39-0.41, `velocity` 0, `isTransition` false. Then set `window.scrollTo(0, document.body.scrollHeight)`, wait 200 ms, read `__QA_STAGE__.velocity`. Expected greater than 3.5 mid-scroll.

- [ ] **Step 7: Commit**

```bash
git add app.js tests/mascot-logic.test.js
git commit -m "Add stage tick event, scroll velocity and screenshot ready join"
```

---

### Task 3: Fetch the fourteen clips

**Files:**
- Create: `scripts/mascot_clips.json`
- Create: `scripts/fetch_mascot_clips.py`

**Interfaces:**
- Produces: FBX files at `~/Documents/Game Assests/All mixamo animation/fbx/<file>.fbx`, one per clip, and a report of bone-name mismatches per clip.

**Clip table to write into `scripts/mascot_clips.json`** (name, search query, fallback query):

```json
[
  {"name":"walk","q":"walking","fallback":"walk forward"},
  {"name":"run","q":"running","fallback":"run forward"},
  {"name":"stop","q":"walk stop","fallback":"stopping"},
  {"name":"jump","q":"jump","fallback":"jumping"},
  {"name":"dance","q":"hip hop dance","fallback":"dancing"},
  {"name":"sit","q":"sitting","fallback":"sitting idle"},
  {"name":"greet","q":"acknowledging","fallback":"standing greeting"},
  {"name":"pass","q":"throwing","fallback":"giving object"},
  {"name":"think","q":"thinking","fallback":"thoughtful"},
  {"name":"type","q":"typing","fallback":"typing on keyboard"},
  {"name":"victory","q":"victory","fallback":"cheering"},
  {"name":"bow","q":"bowing","fallback":"salute"}
]
```

`idle` and `wave` come from the existing rig pipeline and are not downloaded.

- [ ] **Step 1: Write the fetch script**

`fetch_mascot_clips.py` with no third-party imports: read the JSON, call `python3 mixamo.py search <q> --json --limit 5` in the Mixamo folder, take the first hit not already present, call `python3 mixamo.py get '#<idx>'` with the file id, copy the FBX into `fbx/`, and print a `name -> file` table. Fail loudly if the fallback also misses. Accept `--dry-run` to print choices only.

- [ ] **Step 2: Run it**

Run: `python3 scripts/fetch_mascot_clips.py --dry-run`
Expected: twelve rows, each with a chosen file name.

- [ ] **Step 3: Download for real and confirm the files land**

Run: `python3 scripts/fetch_mascot_clips.py`
Expected: twelve FBX files in `fbx/`, and the printed table maps every clip name to a file. Bone compatibility is asserted later by the bake, which fails loudly on any pose bone the Lumo rig does not have.

- [ ] **Step 4: Commit**

```bash
git add scripts/mascot_clips.json scripts/fetch_mascot_clips.py
git commit -m "Add mascot clip list and Mixamo fetch script"
```

---

### Task 4: Bake the GLB and poster

**Files:**
- Create: `scripts/bake_mascot.py`
- Create: `scripts/check_mascot.mjs`
- Create: `assets/mascot/lumo.glb`, `assets/mascot/lumo-poster.webp`

**Interfaces:**
- Consumes: the existing pipeline at `~/Documents/Blender/Android Mascot/rig_and_animate_mascot.py` (`import_rig`, `import_clean`, `transfer_weights`, `parent_and_check`, `tail_vertex_set`, `build_tail_bones`, `assign_tail_weights`, `weight_hygiene`, `ensure_texture_files`, `make_web_textures`, `export_anim`, `bind_action`, `ensure_slot`, `synthize_idle` as `synthesize_idle`).
- Produces: `assets/mascot/lumo.glb` with 14 named clips, no hips X/Y translation, and `assets/mascot/lumo-poster.webp`.

- [ ] **Step 1: Write `check_mascot.mjs`**

Read the GLB header, parse the JSON chunk, and print then assert:

```js
const EXPECTED = ["idle","walk","run","stop","jump","wave","dance","sit","greet","pass","think","type","victory","bow"];
```

Assertions: every expected name present and no extra; file size `<= 1_800_000`; `skins.length === 1`; triangles `<= 20000`; no animation channel targets a node named `mixamorig:Hips` with path `translation`. Print a table of clip name, channel count and duration in seconds.

- [ ] **Step 2: Run it to see it fail**

Run: `bun scripts/check_mascot.mjs`
Expected: FAIL, `assets/mascot/lumo.glb` missing.

- [ ] **Step 3: Write `scripts/bake_mascot.py`**

Structure, in this order:
1. `sys.path.insert(0, "/home/barath/Documents/Blender/Android Mascot")` then `import rig_and_animate_mascot as rp`.
2. Rebuild the base exactly as `rp.main()` does through `weight_hygiene`, then `idle = rp.synthesize_idle(arm, wave)` or `rp.bind_idle_file` when `idle.fbx` exists, and `wave = rp.import_wave(arm)`.
3. Generic `import_clip(path, name)`: import the FBX, restore fps to 30, take the imported armature's action, rename it to `name`, assert every pose bone exists on the Lumo rig, delete the source armature.
4. `strip_root_travel(action)`: delete F-curves whose `data_path` matches `pose.bones["mixamorig:Hips"].location` and whose `array_index` is 0 or 1. Keep index 2 so the body still bobs. Apply to every locomotion clip.
5. Build NLA tracks for all 14 actions, one strip per track, names equal to the clip names, `ad.action = None`.
6. `rp.ensure_texture_files(clean)`, `pack_all()`, `rp.export_anim(arm, clean, <tmp glb>, draco=False)`, then `rp.make_web_textures(clean)`, `pack_all()`, and export the web GLB to `assets/mascot/lumo.glb` with `draco=True`.
7. Poster: `rp.bind_action(arm, idle, 0)`, set `scene.render.film_transparent = True`, `image_settings.file_format = 'WEBP'`, resolution `512x640`, use the existing camera from `rp.render_panels`, render to `assets/mascot/lumo-poster.webp`.
8. Re-import `assets/mascot/lumo.glb` and assert all 14 actions exist, non-empty, with `frame_range[1] > frame_range[0]`.

- [ ] **Step 4: Run the bake**

Run: `blender -b --python scripts/bake_mascot.py`
Expected: exit 0, log lines for every clip, final size line at or below 1.8 MB.

- [ ] **Step 5: Run the check**

Run: `bun scripts/check_mascot.mjs`
Expected: PASS, 14 clips listed.

- [ ] **Step 6: Commit**

```bash
git add scripts/bake_mascot.py scripts/check_mascot.mjs assets/mascot/lumo.glb assets/mascot/lumo-poster.webp
git commit -m "Bake mascot GLB with fourteen clips, root travel stripped"
```

---

### Task 5: Anchor table, canvas layer and poster mode

**Files:**
- Create: `src/mascot-scenes.json`, `src/mascot.js`
- Modify: `index.html:465-470` (inside `.stage-frame`), `styles.css:158-161`

**Interfaces:**
- Produces: `window.__QA_MASCOT__` with `{ mode, clip, rect, anchor, p }` and `window.__mascotResolve("poster")` resolution. `mascot.js` listens to `stage:tick`.

- [ ] **Step 1: Write `src/mascot-scenes.json`**

```json
{
  "margin": 0.06,
  "keys": [
    { "start": 0.0,   "end": 0.095, "x": 0.74, "y": 0.80, "scale": 1.0,  "facing": -1, "business": null },
    { "start": 0.075, "end": 0.165, "x": 0.16, "y": 0.84, "scale": 1.0,  "facing": 1,  "business": null },
    { "start": 0.14,  "end": 0.31,  "x": 0.78, "y": 0.82, "scale": 1.0,  "facing": -1, "business": "greet" },
    { "start": 0.29,  "end": 0.46,  "x": 0.78, "y": 0.82, "scale": 1.0,  "facing": -1, "business": "pass" },
    { "start": 0.44,  "end": 0.60,  "x": 0.20, "y": 0.82, "scale": 1.0,  "facing": 1,  "business": "think" },
    { "start": 0.58,  "end": 0.735, "x": 0.78, "y": 0.82, "scale": 1.0,  "facing": -1, "business": "type" },
    { "start": 0.72,  "end": 0.805, "x": 0.20, "y": 0.84, "scale": 0.92, "facing": 1,  "business": "think" },
    { "start": 0.785, "end": 0.91,  "x": 0.78, "y": 0.82, "scale": 1.0,  "facing": -1, "business": "think" },
    { "start": 0.895, "end": 1.0,   "x": 0.50, "y": 0.84, "scale": 1.0,  "facing": 1,  "business": "victory" }
  ]
}
```

Sides follow the active beat: left beats (2, 3, 5, 7) put Lumo right, right beats (4, 6) put Lumo left, centered beats put Lumo low or centred.

- [ ] **Step 2: Write the failing test**

```js
import { test, expect } from "bun:test";
import scenes from "../src/mascot-scenes.json";

test("anchor table covers the story without gaps", () => {
  const keys = scenes.keys;
  expect(keys[0].start).toBe(0);
  expect(keys[keys.length - 1].end).toBe(1);
  for (let i = 1; i < keys.length; i += 1) {
    expect(keys[i].start).toBeLessThan(keys[i - 1].end);
  }
  for (const k of keys) {
    expect(k.x).toBeGreaterThanOrEqual(0);
    expect(k.x).toBeLessThanOrEqual(1);
    expect(k.y).toBeGreaterThan(0.5);
    expect(k.y).toBeLessThan(1);
  }
});
```

- [ ] **Step 3: Run it to see it pass on the table**

Run: `bun test tests/mascot-logic.test.js`
Expected: PASS.

- [ ] **Step 4: Add the canvas and poster to `index.html`**

Insert as the last children of `.stage-frame`, after `#scene-8`, alongside a module script and nothing else:

```html
<canvas id="mascot-stage" class="mascot-stage" aria-hidden="true"></canvas>
<img id="mascot-poster" class="mascot-poster" src="assets/mascot/lumo-poster.webp" alt="" aria-hidden="true" decoding="async">
```

- [ ] **Step 5: Add the styles**

```css
.mascot-stage,
.mascot-poster {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 5;
}

.mascot-poster {
    object-fit: contain;
    object-position: 50% 100%;
}

html.is-transition .mascot-stage { z-index: 16; }
```

- [ ] **Step 6: Write `src/mascot.js` in poster mode**

Load `mascot-scenes.json` with `fetch`. On `stage:tick`: compute `stageAt`, `mascotSide` against the active beat rect, `clampAnchor` against the visible frame intersection, and position `#mascot-poster` with `translate3d` plus a width derived from the visible height times `scale`. Write `window.__QA_MASCOT__ = { mode: "poster", clip: null, rect, anchor, p }`. Resolve `window.__mascotResolve("poster")` once the first placement lands.

Visible rectangle maths: `frame = .stage-frame` bounding rect, `visible = { left: max(0, -frame.left) / frame.width, right: min(innerWidth, frame.right - frame.left) / frame.width }`.

- [ ] **Step 7: Verify on a portrait phone and check copy safety**

With `bun server.ts`, capture at 390x844 and 1440x900 for `p` in `[0, 0.1, 0.3, 0.5, 0.62, 0.75, 0.85, 0.97]` using the browser automation skill. Assert for every capture: `__QA_MASCOT__.rect` is fully inside the viewport, and the rect does not intersect `document.querySelector('.story-beat.is-active')` when one exists. Assert `.mascot-stage` computed `z-index` is `5`, and `16` at `p = 0.075`, `0.3`, `0.45`, `0.725`. Assert `__QA_TEXT_BOXES__` equals the pre-change capture.

- [ ] **Step 8: Commit**

```bash
git add index.html styles.css src/mascot.js src/mascot-scenes.json assets/mascot/lumo-poster.webp tests/mascot-logic.test.js
git commit -m "Add mascot poster layer with anchor table and clamp"
```

---

### Task 6: WebGL renderer and idle loop

**Files:**
- Modify: `index.html:912` (import map, module script), `src/mascot.js`

**Interfaces:**
- Produces: `__QA_MASCOT__.mode` becomes `"webgl"`, `clip` reports `"idle"`. Canvases expose `window.__mascotScene` for QA.

- [ ] **Step 1: Add the import map and loader script to `index.html`**

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/"
} }
</script>
```

`app.js` keeps loading first and unchanged in order. `src/mascot.js` stays a separate module tag so a three failure cannot break the story.

- [ ] **Step 2: Implement the renderer in `src/mascot.js`**

Dynamic `import("three")` and `import("three/addons/loaders/GLTFLoader.js")` after `load` plus `requestIdleCallback`. Create a `WebGLRenderer` with `alpha: true`, `antialias: true`, `powerPreference: "low-power"`, pixel ratio `min(devicePixelRatio, 2)`, and `outputColorSpace = SRGBColorSpace`. Orthographic camera sized to the frame: world height 2, world width `2 * frame.width / frame.height`. Load `assets/mascot/lumo.glb`, add the scene, start the `Idle` action, crossfade the poster out over 250 ms, and resolve `window.__mascotResolve("webgl")`.

Model placement: stage `x` maps to world `(x - 0.5) * worldWidth`, stage `y` maps to world `(1 - y) * 2` with the model's feet at that point. Facing flips `rotation.y` by `Math.PI` when it is `-1`. Model height is `0.52` world units on wide viewports (26 percent of 2) and `0.40` when the visible frame is portrait. Add one 1x1 plane with a radial-gradient shadow texture under the feet, `depthWrite: false`, no shadow maps. Camera looks at a point offset by pointer at most 2 degrees.

- [ ] **Step 3: Verify the render**

Capture at `p = 0`, `0.5`, `0.97` on 1440x900 and 390x844. Assert `__QA_MASCOT__.mode === "webgl"`, `clip === "idle"`, rect inside viewport, and the poster cannot be seen. Screenshot compare against Task 5 captures to confirm the character sits at the same anchor.

- [ ] **Step 4: Verify screenshot determinism**

Capture `?screenshot=1&p=0.5` three times. Assert all three are byte-identical and that `__QA_MASCOT__.mode` is `webgl`, never `poster`, at the moment `#screenshot-ready` appears.

- [ ] **Step 5: Commit**

```bash
git add index.html src/mascot.js
git commit -m "Render the mascot GLB on the stage with an idle loop"
```

---

### Task 7: Velocity locomotion, travel, business, jump and click

**Files:**
- Modify: `src/mascot.js`

**Interfaces:**
- Consumes: everything from Task 1.
- Produces: `__QA_MASCOT__.history`, an array of `{ p, clip, v }` sampled on every state change, capped at 200 entries.

- [ ] **Step 1: Write the failing test**

```js
import { test, expect } from "bun:test";
import { locomotionState, stageAt } from "../src/mascot-logic.js";
import scenes from "../src/mascot-scenes.json";

test("travel is monotonic inside a window", () => {
  let prev = stageAt(0.15, scenes.keys).x;
  for (let p = 0.16; p <= 0.30; p += 0.01) {
    const x = stageAt(p, scenes.keys).x;
    expect(Math.abs(x - prev)).toBeLessThan(0.2);
    prev = x;
  }
});

test("thresholds map a fling to run and a stop to idle", () => {
  expect(locomotionState(0.0)).toBe("idle");
  expect(locomotionState(2.0)).toBe("walk");
  expect(locomotionState(9.0)).toBe("run");
});
```

- [ ] **Step 2: Run it to verify it passes**

Run: `bun test tests/mascot-logic.test.js`
Expected: PASS. The gap is wiring, not logic.

- [ ] **Step 3: Implement locomotion and travel in `src/mascot.js`**

Locomotion layer: pick `idle`, `walk` or `run` from `locomotionState(velocity)`, crossfade 0.18 s, apply `locomotionTimeScale(velocity)` multiplied by `travelUps / expectedUps` where `travelUps` is the frame-to-frame stage travel in world units. `stop` on direction flip when `|velocity| >= 1`, held 350 ms, plus a root lean of 12 degrees and squash `0.94` on y, eased out over 250 ms. Facing yaw damps toward the travel direction, never snaps.

- [ ] **Step 4: Implement business and jump in `src/mascot.js`**

Action layer: on entering a key with a `business` value, play that clip once, fade back 0.22 s. Track fired key names in a `Set`, cleared when `p` leaves the key window by more than 0.01. Jump: on `isTransition` turning true in the direction of travel, schedule the arc to start when the window has `2/3` elapsed; parabola of 0.55 s and `0.08 * 2` world units; `jump` clip once.

- [ ] **Step 5: Implement interaction and idle rest in `src/mascot.js`**

Pointer look: damped `rotation.y` offset on `mixamorig:Neck` and `mixamorig:Head`, clamped to 35 degrees, skipped when `pointer: coarse`. Click or tap on the mascot rect plays `dance` once. Pause the mixer and render loop on `document.hidden` and resume on return. 8 s without a `stage:tick` change plays `sit`, and any change returns to locomotion.

- [ ] **Step 6: Verify with a scripted scroll**

Scroll in 40 steps from 0 to 1 over 4 s, then reverse 1 to 0.4, then hold still 9 s. Assert `__QA_MASCOT__.history` contains `walk`, `run`, `stop`, `idle`, at least one `business` clip, and `sit` after the hold, and that no `p` gap between history entries exceeds 0.05 unless it is a deliberate jump. Assert no clip stays active longer than 40 s.

- [ ] **Step 7: Verify the travel does not overshoot**

Assert `|x(p + 0.01) - x(p)| < 0.2` for all keys in `scenes.keys` by sampling `p` in 0.005 steps in QA and failing on any breach.

- [ ] **Step 8: Commit**

```bash
git add src/mascot.js tests/mascot-logic.test.js
git commit -m "Drive mascot locomotion from scroll velocity with chapter business"
```

---

### Task 8: Fallbacks and performance

**Files:**
- Modify: `src/mascot.js`, `app.js` (only if a guard is missing for the join)

**Interfaces:**
- Produces: `__QA_MASCOT__.mode` in `{ "webgl", "poster", "off" }`, and `window.__mascotResolve("skipped")` when deliberately disabled.

- [ ] **Step 1: Write the failing test**

```js
import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";

test("mascot module honours every documented kill switch", () => {
  const src = readFileSync(new URL("../src/mascot.js", import.meta.url), "utf8");
  for (const token of ["prefers-reduced-motion", "saveData", "mascot", "getContext"]) {
    expect(src.includes(token)).toBe(true);
  }
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `bun test tests/mascot-logic.test.js`
Expected: FAIL on the guard test.

- [ ] **Step 3: Implement the guards**

- Skip WebGL, keep the poster, when `prefers-reduced-motion` (respect the existing `forcedReducedMotion` query), `navigator.connection?.saveData`, `?mascot=0`, or a `getContext("webgl2")` probe that returns null.
- Wrap the three import and load in `try/catch`: on any failure, keep the poster, set `mode = "poster"`, `console.warn` once, and resolve the ready promise.
- Pause on `document.hidden`.
- Never allocate per frame: one `Vector3`, one `Matrix4` reused.

- [ ] **Step 4: Run it to verify it passes**

Run: `bun test tests/mascot-logic.test.js`
Expected: PASS.

- [ ] **Step 5: Verify each fallback in the browser**

Four runs: `?reducedMotion=1`, `?mascot=0`, a blocked `cdn.jsdelivr.net` (devtools request blocking), and WebGL disabled. Expected in each: cover renders, `__QA_MASCOT__.mode` is `poster` or `off`, no console errors, and `#screenshot-ready` still fires with `?screenshot=1`.

- [ ] **Step 6: Verify performance**

At 390x844 with CPU throttling 4x, record 5 s of scrolling. Expected frame time p95 under 20 ms and no long task over 50 ms during the first second after load.

- [ ] **Step 7: Commit**

```bash
git add src/mascot.js app.js tests/mascot-logic.test.js
git commit -m "Gate the mascot behind reduced motion, save data and WebGL checks"
```

---

### Task 9: Documentation and final sweep

**Files:**
- Modify: `ARCHITECTURE.md`
- Create: `docs/adr/003-mascot-guide-layer.md`

**Interfaces:**
- None. Documentation only.

- [ ] **Step 1: Write ADR 003**

Record the decision (single WebGL canvas at z 5/16, event-driven from `app.js`), the reason (existing art and scroll engine are the value; the mascot must read as part of the stage), and the alternatives examined (CORNER-ONLY LOOP, FULL 3D STAGE REBUILD, SEPARATE CANVAS PER SCENE).

- [ ] **Step 2: Update `ARCHITECTURE.md`**

Add the mascot component, the `stage:tick` contract, the z-order change, the bake pipeline and its external dependency on `~/Documents/Blender/Android Mascot`, and the QA globals.

- [ ] **Step 3: Run the full check suite**

Run: `bun test && bun scripts/check_mascot.mjs`
Expected: all pass.

- [ ] **Step 4: Final visual sweep**

Capture 1440x900 and 390x844 at `p` 0, 0.075, 0.3, 0.45, 0.72, 0.9, 0.99, plus `?reducedMotion=1`. Confirm: no beat overlap, Lumo visible and grounded, transition jumps visible over the wipe, finale wave, poster intact in reduced motion.

- [ ] **Step 5: Commit**

```bash
git add ARCHITECTURE.md docs/adr/003-mascot-guide-layer.md
git commit -m "Document the mascot layer architecture and decision"
```
