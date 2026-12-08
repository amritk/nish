---
name: Shrine — an isometric action-RPG gfx demo
overview: A new examples/gfx/demos demo, shrine, the look-and-feel prototype for a planned third-person MMORPG. It is an overgrown cliff shrine at dusk seen from a fixed isometric camera (orthographic, 33° pitch, 45° yaw) that follows a hooded wanderer and eases toward the cursor. The arena is a raymarched SDF scene that writes its depth into alpha. The wanderer, the ash golems and the brazier flames are billboards ranked on the GPU and depth-tested against that alpha, so figures pass behind and in front of pillars. The scene has WASD or click-to-move, a Space dash, soft shadows, a strong rim light, a warm/cool grade and brazier flicker. The finish is crisp and professional: full resolution, anti-aliased edges and no low-resolution post style. All art, shaders and layout are original procedural work that imitates no existing game. It ships like the other demos: native, web and gallery entries, a bench, the gfx checks, the security rows and the guide pages.
priority: 0
labels: [ready]
stages:
  - id: s1-shrine
    title: gfx — the shrine demo, an isometric action-RPG scene
    goal: examples/gfx/demos/shrine.ts, shrine-scene.ts and web/shrine.ts exist. The demo is listed in gallery-list.mjs and built into docs/site/demos. bench/gfx-shrine runs, and tests/gfx/checks/shrine.js pins a 320x180 grid golden with mutants, the arena bounds and the bad-flag exits. docs/security/gfx.md, docs/wp89-gfx.md and docs/guide/using-nish/gfx-games.md describe it, citing the checks by name.
    verification: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json node tests/run.js gfx && node tests/run.js gfx-demos && node examples/gfx/demos/build.mjs --nish build/seed/bin/nish --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs, each summary read for 0 failed and, for gfx, 0 skipped
    todos:
      - id: scene
        content: Write examples/gfx/demos/shrine-scene.ts (no main). It holds the layout tables, the WGSL (the arena SDF, its depth in alpha, the place and rank computes, and the figure cards) and the setup, scene, step, input and draw hooks. Every frame allocates nothing. Use diorama-scene.ts as the model — see the stage section
        status: pending
      - id: entries
        content: Write the native entry examples/gfx/demos/shrine.ts (its own --grid, --held, --drive, --view and --scale flags, as diorama.ts has), a shrine-run.ts if the hooks are shared, and the web entry examples/gfx/demos/web/shrine.ts — see the stage section
        status: pending
      - id: look
        content: 'Tune the look at 1280x720 and 320x180 for a crisp, professional finish: analytic anti-aliasing on every SDF edge and card silhouette, no dithering, grain or pixelation, a restrained palette and a clean HUD. Meet every point of "The bar: it has to actually look good" (lighting with AO, soft shadows and point-light pools, a filmic tone curve, materials, figures shaded from procedural normals, no jaggies on raymarched silhouettes), iterating at least three passes on real 1280x720 frames before recording any golden — see the stage section, "The look"'
        status: pending
      - id: checks
        content: 'Write tests/gfx/checks/shrine.js on the model of tests/gfx/checks/diorama.js. It needs: a 320x180 --grid golden at a fixed --time and mutants that must miss it; the --drive and --held arena checks (0 bytes a frame, more than 0 and at most 48 a draw with the HUD); a depth-order check that the wanderer is hidden behind a pillar and drawn in front of it; and the bad-flag exits. Record the goldens with UPDATE_GFX_GRIDS=1 on lavapipe — see the stage section'
        status: pending
      - id: gallery
        content: Add shrine to examples/gfx/demos/gallery-list.mjs and regenerate docs/site/demos with examples/gfx/demos/build.mjs --nish build/seed/bin/nish, then --check. Move the GFX_DEMOS_CHECKS count in tests/gfx-demos/check.mjs — see the stage section
        status: pending
      - id: bench
        content: Add bench/gfx-shrine/ (main.ts and run.mjs, modelled on bench/gfx-sprites) that times the shrine frame offscreen. Add its bench/README.md entry, and its nish-cmp and self-goldens pins if the corpus picks it up — see the stage section
        status: pending
      - id: docs
        content: 'Write the docs: the rows in docs/security/gfx.md that cite each check by its exact name, with the list in its prose; a new section in docs/wp89-gfx.md covering design, checks and figures; and a "### A cliff shrine" section in docs/guide/using-nish/gfx-games.md after "### A sharp neon city", with build and run commands — see the stage section'
        status: pending
---

# Shrine — an isometric action-RPG gfx demo

## Context

The owner plans a third-person MMORPG and wants a look-and-feel prototype in
the gfx gallery: an isometric 2.5D action-RPG scene in a painterly style,
with an angled camera, strong rim light and a saturated warm/cool palette,
**crisp and professional-looking**. Every asset, shader and layout is our own
original work, and nothing imitates an existing game's characters, art, UI or levels.

The nearest models already in the repo:

- `examples/gfx/demos/diorama.ts` and `diorama-scene.ts`: cards ranked on the
  GPU by a compute pass, depth written into alpha, and each card's fragment
  shader tested against `behind.a`. Every frame allocates nothing.
- `examples/gfx/demos/raymarch-scene.ts`: an SDF arena with `shadow` and
  `occlusion`.
- `harness.ts` and `cli.ts`: `demoArgs`, the bench line and the HUD.

Nothing new goes in `src/` or `std/`. The demo uses `std/gfx` only.

Decided at sign-off:

- **Setting:** an overgrown cliff shrine. Mossy sandstone, hanging vines,
  lantern braziers, a dusk sky glow from one side, a softer greener palette.
- **Characters:** a hooded, cloaked wanderer with a staff topped by a glowing
  lantern, and squat ash golems with cracked ember cores that glow and
  flicker.
- **Base:** main, with no chain. The demo never uses `chain.ts` or `--style`.
  Whichever of this PR and the no-styles PR merges second regenerates
  `docs/site/demos` and the gfx-demos check count.
- **Bench:** `bench/gfx-shrine`, like `bench/gfx-swarm`. The
  `bench/gfx-demos.mjs` named in the request does not exist.
- **Finish (owner, after sign-off):** "make it crisp and professional
  looking".

## Approach

### Scene

The courtyard is about 16×16 tiles on a cliff edge. The back is low walls and
the front lip is open toward the dusk glow.

- A raised dais with a three-step stair holds the shrine's lantern altar.
- Six pillars stand in the courtyard. One is broken and lies as rubble.
- Four lantern braziers, plus vines and moss on the sandstone.
- Floor tiles vary in colour one by one, with height steps between areas.

The layout lives in TS typed arrays, emitted as WGSL `var<private>` tables at
setup, as `diorama-scene.ts` `tables()` does. A CPU-side height function reads
the same arrays, for the cursor and for movement collision.

### Camera

- Orthographic, 33° pitch, 45° yaw.
- The target is the player plus up to about 3 units toward the cursor's
  ground point, eased with a critically damped spring.
- The cursor is unprojected onto the floor heights. Click-to-move walks to
  that point.

### Depth and sorting

1. One full-screen raymarched pass draws the arena and writes its view depth
   into alpha.
2. A compute pass places the figures, using closed-form golem patrol loops
   around the pillars so that a fixed `--time` is deterministic.
3. A compute pass ranks the figures back to front.
4. One `gfxDrawInstanced` draws them all: the wanderer, a three-step dash
   trail, six golems and the brazier flames, about 20 cards. Each fragment
   tests its depth against `behind.a` plus a margin, with `GFX_BLEND_NONE` on
   opaque texels. This is the diorama mechanism.

The arena shader reads the figure positions from storage binding 6 as
capsules, for contact shadows and occlusion. The whole frame is about six
draws and dispatches.

### Lighting

- A cool key light from the sky, with soft shadows and AO.
- Warm point lights at the braziers and the wanderer's lantern, with a
  hash-of-time flicker.
- A strong cool rim light: a grazing term on the SDF shapes, and a lit edge
  on the figures' SDF silhouettes, on the side facing a light.
- Painterly shading bands, warped by low-frequency noise, and darkened edges.
- A full-resolution grade with a warm/cool split, and a gentle vignette.

### The look: crisp and professional

The owner's last word on art direction is "crisp and professional looking".
In this stage it means all of the following:

- **Full resolution everywhere.**
  - There is no low-resolution target, no pixelation, dither, grain,
    scanline or posterise pass, and no `chain.ts`.
  - The page draws at the canvas size the harness gives it, and the scale
    never drops below 1 except under `minScale`, as the other web demos do.
- **Anti-aliased edges.** Every SDF edge in the arena and every card
  silhouette is anti-aliased analytically: coverage comes from the distance
  and `fwidth`, or from a supersampled edge band. No edge is a hard step.
  Card alpha that is used for coverage goes through ALPHA blend, and depth
  stays in the arena target's alpha.
- **Restrained palette and clean shapes.**
  - Few hues, with value contrast carrying the read.
  - Rim light that is bright but never clipped to white.
  - The painterly noise stays low-frequency, so it reads as brushwork, not
    as grain.
- **A clean HUD.** Use the harness HUD as it is, with no extra overlay
  clutter. If the scene shows any label, it is set in the HUD's font with
  even margins.
- **Checked by eye before any golden is recorded.**
  - Take screenshots at 1280x720 and 320x180 on lavapipe.
  - Look at them for jaggies, shimmer between frames, banding in the sky
    glow, and figures that pop through pillars.
  - Attach the 1280x720 shot to the PR body.

### The bar: it has to actually look good

The owner's word after sign-off: diorama "didn't look that great", and this
one has to actually look good. Diorama's rendering approach is a model to
follow; its look is not. Passing checks does not finish the look. The demo is
finished when a 1280x720 frame reads as a finished game screenshot. Each of
these is required:

- **Lighting with structure.**
  - A cool key light from the dusk sky, a low warm fill and a strong
    rim light.
  - SDF ambient occlusion in corners, under steps and at pillar bases.
  - Soft shadows with a real penumbra.
  - Each brazier and the lantern is a warm point light with falloff. It
    pools on the floor and walls near it, and the lantern's pool moves with
    the wanderer.
  - Contact shadows ground every figure on the floor.
- **Tone and colour.**
  - Linear-space lighting with a filmic tone curve: no clipped highlights
    and no muddy shadows.
  - A clear value hierarchy: the wanderer has the strongest local contrast,
    and the ember cores and flames are the saturated accents.
  - Distance and height fade into the dusk atmosphere, so the cliff edge
    drops into haze rather than black.
- **Materials, not flat colour.**
  - Sandstone with a per-block tint and bevelled, worn edges that catch the
    rim light.
  - Tile grout lines, and moss on the up-facing surfaces (from the normal).
  - Vines with some sway. None of this is high-frequency noise.
- **Figures that are not flat cards.**
  - Each figure is shaded from a procedural normal (capsule and sphere
    shapes), so the key light, the rim and the lantern light wrap around it.
  - Silhouettes are anti-aliased.
  - A walk bob and a cloak sway; the golems shuffle; the dash leaves a short
    fading trail.
  - Emissives (the lantern, the ember cores and the flames) carry an
    analytic glow halo and rising sparks. No blur pass is needed.
- **No jaggies on raymarched silhouettes.**
  - Pillar and wall edges against the floor and the sky must not stair-step
    at 1280x720.
  - Supersample the edge band (for example where depth or the material
    changes between neighbours), or the whole frame if the budget allows.
- **Iterate on real full-resolution frames, not the 16x9 grid.**
  - The harness has no image flag. Take frames either by screenshotting the
    web build at 1280x720 in Playwright's Chromium (WebGPU on SwiftShader,
    as `tests/gfx-demos/check.mjs` launches it), or with a local, uncommitted
    dump of `app.pixels` to PPM.
  - Make at least three passes of critique and revision against this list,
    each at several moments: idle, walking behind a pillar, dashing, and with
    golems near a brazier.
  - Describe the before and after of each pass in the PR body.
- **The lead reviews the look before merging.** It builds the PR head's web
  demo, screenshots it at 1280x720 and holds the merge until every point
  above is visibly met. A frame that looks like a tech demo instead of a
  game is a blocking finding.

### What the page build can and cannot do

**It can:**

- Run the same scene in the gallery: wasm32 `--deterministic`, linked with
  `--profile wasm-host`.
- Take WASD, click-to-move and dash input, and draw the HUD.

**It cannot:**

- Use any image asset. Pass shaders cannot sample textures, so all art is
  procedural.
- Read storages back to the CPU. The CPU keeps its own copy of the player
  and the layout. Golem positions are closed-form on both sides.
- Go past 64 KiB of WGSL in total, which is GFX_SHADER_BYTES. Keep the
  shaders lean, and report the byte count in the PR.

## gfx — the shrine demo, an isometric action-RPG scene

**Owns:**

Source and checks:

- `examples/gfx/demos/shrine*.ts`, `examples/gfx/demos/web/shrine.ts`,
  `examples/gfx/demos/gallery-list.mjs`
- `bench/gfx-shrine/**`, `bench/README.md` (its entry)
- `tests/gfx/checks/shrine.js`, `tests/gfx/grids/shrine*.txt`,
  `tests/gfx-demos/check.mjs` (the count)
- Its own entries in the shared files `tests/run.js`, `tests/nish-cmp.js`,
  `scripts/shard-costs.mjs` and `tests/differential/known-failures.txt`

Docs:

- `docs/security/gfx.md`, `docs/security/README.md` (its gfx row's counts)
- `docs/wp89-gfx.md`, `docs/guide/using-nish/gfx-games.md`
- The plan file (its own todos)

Generated (regenerate with the repo's tooling, never edit by hand):

- `docs/site/demos/**`
- `tests/self/goldens/checked/**` (it pins `bench/**/*.ts`)
- `tests/differential/goldens/**`

Build and run:

- **Setup:** before anything else, run
  `sudo apt-get install -y mesa-vulkan-drivers libvulkan1 libwayland-dev libxkbcommon-dev wayland-protocols libegl-dev libxcursor-dev libxrandr-dev libxi-dev libxss-dev libxfixes-dev libxtst-dev libx11-dev xvfb libxrender-dev libdecor-0-dev cmake ninja-build`
  (drop `sudo` as root), then `sh scripts/fetch-gfx.sh`.
- **Every gfx run** exports
  `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`. The diorama checks
  pass this way in a fresh container (18 passed, 0 failed).
- **Goldens:** record them with
  `UPDATE_GFX_GRIDS=1 node tests/run.js gfx`, and read the grid diff.
- **The gallery:** build it in this container, which is Ubuntu 24.04 with
  clang 18, the same LLVM as CI. Run
  `node examples/gfx/demos/build.mjs --nish build/seed/bin/nish`, then
  `--check`. There is no Docker here, and none is needed.

Checks to write. Name each one on the model of the diorama checks, because
`docs/security/gfx.md` cites them verbatim:

1. **The grid golden.** `--offscreen --size 320x180 --time <fixed> --frames 3
   --scale 1 --grid`, matched with `matchGrid`.
   - Its mutants must miss it: the rank order flipped, the depth margin
     dropped (figures drawn over pillars), the rim term zeroed, the flicker
     frozen, the camera's cursor lead dropped, and the shadow capsules
     ignored.
2. **The depth order.** At two scripted times, the wanderer stands behind a
   pillar, then in front of it. The grid cells over the pillar show the
   pillar, then the wanderer.
3. **The arena under `--drive` and `--held` with the HUD.** 600 frames leave
   0 arena bytes behind (allocsPerFrame 0), and a draw holds more than 0 and
   at most 48 arena bytes (drawArenaBytes). The alloc mutants must break
   them: a scene alloc, a step alloc, a second batch and a storage made in
   `scene`.
4. **Bad flags.** A malformed `--time`, `--frames`, `--size`, `--grid`,
   `--held`, `--drive` or `--view` exits 2 with a line on stderr and nothing
   on stdout.
5. **Movement and dash.** The `--held` JSON shows that WASD moves the
   wanderer, that a dash covers more ground than a walk over the same frames,
   and that click-to-move arrives within a tile of its target.

## Acceptance criteria

1. `NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/shrine.ts --link shrine`
   builds, and
   `./shrine --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid`
   exits 0 and prints a grid.
2. Rendered at 1280x720, the scene shows:
   - an overgrown sandstone shrine courtyard at dusk, with pillars, rubble,
     braziers and a raised dais with steps;
   - a hooded wanderer with a glowing staff-lantern;
   - ember-cored ash golems moving about the courtyard.

   It is seen from an angled isometric camera. Edges are anti-aliased, with
   no pixelation, grain or dithering.
3. As the wanderer walks behind a pillar, the pillar hides them, and in
   front of the pillar they are drawn over it. A `tests/gfx/checks/shrine.js`
   check fails if the depth test is removed.
4. WASD and click-to-move move the wanderer, Space dashes, and the camera
   follows the wanderer and leans toward the cursor. A `--held` or `--drive`
   check shows each of these.
5. Brazier light flickers over time, and the figures and SDF shapes show a
   rim light. A mutant that freezes the flicker or zeroes the rim misses the
   grid golden.
6. Over 600 frames with the HUD, the demo leaves 0 arena bytes a frame, and
   a draw holds at most 48 arena bytes. Bad flags exit 2.
7. The gallery page at `docs/site/demos` lists and runs shrine in headless
   Chromium (`node tests/run.js gfx-demos` passes), and
   `examples/gfx/demos/build.mjs --check` exits 0.
8. `docs/security/gfx.md` cites each shrine check by its exact name,
   `docs/wp89-gfx.md` has a shrine section, and `gfx-games.md` has a shrine
   section with working build and run commands.
9. The PR touches nothing under `src/` or `std/`. `node tests/run.js gfx`
   passes on CI's Linux and macOS gfx jobs with no SKIP.
