---
name: WP101 — gfx demos redesign, four crisp demos at the canvas's native size
priority: 330
overview: Replace the eight gfx demos with four that render sharp at the canvas's device-pixel size — a CPU ray tracer, a GPU stable-fluids smoke, an SDF gothic nave and a neon arena shooter — after one stage that makes native-size rendering possible on the web and on HiDPI windows. Each demo ships alone with its checks, guide section and gallery card under a time budget for the gfx section, and a final stage retires the old demos and moves their benches, instruction rows, security rows and guide sections onto the new ones.
issue: 2984
stages:
  - id: s1-native-size
    title: WP101 S1 — native-size rendering, a canvas that tracks its device pixels and a sharp upscale
    goal: A gfx program renders at the canvas's device-pixel size on the web and on a HiDPI native window, follows a resize without restarting, can pin its scale to 1, and where it renders below native size upscales by an integer factor with nearest sampling.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check
    status: done
    related: [2912]
    issue: 2985
    todos:
      - id: s1-web-resize
        content: In runtime/page-gfx.mjs size the canvas from devicePixelContentBoxSize (devicePixelRatio fallback), set canvas.width and canvas.height on every ResizeObserver change, remake the scene and scaled targets and send the resize event in device pixels — see WP101 S1
        status: pending
      - id: s1-gallery
        content: Drop the PIXELS cap and the DENSITY clamp in examples/gfx/demos/web/gallery.mjs, stop restarting a demo on an aspect change and add an image-rendering rule for the integer-upscale case in index.html — see WP101 S1
        status: pending
      - id: s1-hidpi
        content: Add SDL_WINDOW_HIGH_PIXEL_DENSITY to the window flags in runtime/gfx/nish-gfx.c and check GfxInput.width and height carry device pixels from the first frame on both targets — see WP101 S1
        status: pending
      - id: s1-upscale
        content: Add an App option for an integer render divisor upscaled with the nearest sampler (std/gfx.ts and the UPSCALE_WGSL twin in page-gfx.mjs), and let a program pin dynamic resolution to scale 1 — see WP101 S1
        status: pending
      - id: s1-framebuffer
        content: Let gfxPresentPixels take a caller-owned buffer up to the window's device-pixel size, refused past it, natively and in page-gfx.mjs, and keep the static GFX_FRAMEBUFFER at 960x540 — see WP101 S1 The framebuffer's size
        status: pending
      - id: s1-checks
        content: Add tests/gfx/checks/native-size.js (resize to a new device-pixel size reads back at that size, a caller-owned buffer one pixel past the window is refused, divisor 2 upscale reads back as exact 2x2 blocks, scale pinned to 1 never drops) and the web.js browser check that a devicePixelRatio 2 page renders at twice its CSS box — see WP101 S1
        status: pending
      - id: s1-kit
        content: Add tests/gfx/demo-kit.js, the shared helper the new demo checks use (one --profile debug link per program, 16x9 runs for checks that compare no pixels, a 64x36 grid golden, one 320x180 browser-vs-native compare, mutants as small kernel programs) and the per-file time line the budget reads — see WP101 S1
        status: pending
      - id: s1-docs
        content: Update docs/guide/using-nish/gfx-games.md (render size, resize, the divisor option), docs/security/gfx.md for the resize path, docs/reference via scripts/gen-reference.mjs, and the runtime budget row if nish-gfx.c grows — see WP101 S1
        status: pending
  - id: s1b-present-lend
    title: WP101 S1b — present a caller-owned buffer without a copy, through a std-owned host import and a native lend
    goal: gfxPresentPixels presents a caller-owned buffer up to the window's device-pixel size without copying it into the 960x540 static, natively and on the web, and refuses one a pixel larger; std/ can declare a host import that lends an array window to the page.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node tests/run.js c-symbols && node tests/run.js budget && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check
    status: pending
    issue: 3045
    todos:
      - id: s1b-host-import
        content: Let a std/ module import a std-owned page host module (a nish/page/gfx import with a buffer window, (xs, at, n)) on a wasm32 page build, with its LANGUAGE.md rule, a tests/link negative for each refusal and the guide's host-modules page — see WP101 S1b
        status: pending
      - id: s1b-twin
        content: Add std/gfx/framebuffer.wasm32.ts and the std/gfx.wasm32.ts change so gfxPresentPixels on a page lends the caller's array window to page-gfx.mjs, which writeTextures straight from memory.buffer at that window — see WP101 S1b
        status: pending
      - id: s1b-native
        content: Natively, lend the caller's array to nish-gfx.c for the frame's wgpuQueueWriteTexture upload instead of copying it into GFX_FRAMEBUFFER, and make side() refuse a side past the window instead of clamping to 960x540 — see WP101 S1b
        status: pending
      - id: s1b-checks
        content: Add the checks R4-B2 named — a caller-owned buffer at the window's device-pixel size past 960x540 presents and reads back natively and in Chromium, and one a pixel larger is refused on both — each failing with its guard removed — see WP101 S1b
        status: pending
      - id: s1b-docs
        content: Document the caller-owned contract in docs/guide/using-nish/gfx-games.md, the window-size bound row in docs/security/gfx.md citing the refusal check, the runtime budget row if nish-gfx.c grows, and regenerate docs/reference — see WP101 S1b
        status: pending
  - id: s2-input
    title: WP101 S2 — game input in std, exact wheel scroll, touch sticks and gestures, an action map and rumble
    goal: A gfx game reads the wheel's exact scroll distance, gets on-screen twin sticks, pinch, drag and tap from std/gfx/touch.ts, binds keys, mouse, pad and touch to named actions in one read per frame, rumbles a pad, and sees focus loss as released input and a focused flag, natively and on the web.
    verification: node tests/run.js "gfx checks" && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js wasi && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: pending
    issue: 2993
    todos:
      - id: s2-wheel
        content: Carry the wheel's delta in device pixels on the wheel event (SDL wheel x and y natively, deltaX and deltaY by deltaMode in page-gfx.mjs, finite and clamped), add GfxInput.wheelX and wheelY summed per frame, and keep the MOUSE_WHEEL_* buttons — see WP101 S2
        status: pending
      - id: s2-touch
        content: Add std/gfx/touch.ts over GfxInput touches, GfxStick (a floating virtual stick in a screen region with a dead zone, a normalised vector and the ring and knob positions to draw), GfxPinch (scale and centre motion of two touches) and GfxDrag (one-finger drag, tap and long press) — see WP101 S2
        status: pending
      - id: s2-actions
        content: Add std/gfx/actions.ts, named buttons and two-axis actions bound to keys, mouse buttons, pad buttons and axes and GfxStick, with dead zones and the last device used, read once per frame — see WP101 S2
        status: pending
      - id: s2-rumble
        content: Add gfxPadRumble (pad, low and high motor strength, milliseconds) via SDL_RumbleGamepad natively and vibrationActuator dual-rumble in page-gfx.mjs, a no-op where a pad has no motors and refused for a pad slot out of range — see WP101 S2
        status: pending
      - id: s2-focus
        content: Release held keys, mouse buttons and touches on native focus loss as the web blur handler already does, and add GfxInput.focused so a game can pause — see WP101 S2
        status: pending
      - id: s2-checks
        content: Add tests/gfx/checks/input.js (exact wheel sums for pixel, line and page deltaMode in the browser and from pushed native events, a NaN or huge delta clamped, stick, pinch, drag and tap from scripted touches, action bindings and dead zones, rumble refused out of range and reaching a stubbed vibrationActuator, focus loss releasing a held key) with each guard's mutant caught — see WP101 S2
        status: pending
      - id: s2-docs
        content: Add the input section of docs/guide/using-nish/gfx-games.md (wheel, touch controls, actions, rumble, focus), docs/security/gfx.md rows for the wheel clamp and the rumble slot bound, docs/reference via scripts/gen-reference.mjs, and the runtime budget row if nish-gfx.c grows — see WP101 S2
        status: pending
  - id: s3-audio
    title: WP101 S3 — game audio in std, nish/synth sounds played natively and on the web
    goal: A gfx game registers sounds made with nish/synth once and plays them by id with volume and pan on a bounded number of voices, through SDL audio natively and WebAudio on the web, started on the first user gesture, with a mute switch and nothing played when no audio device exists.
    verification: node tests/run.js "gfx checks" && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: pending
    issue: 2994
    todos:
      - id: s3-api
        content: Add std/gfx/audio.ts, gfxAddSound (f64 samples from nish/synth at a rate, capped in count and total samples), gfxPlaySound (id, volume, pan, returning a voice or none when every voice is busy), gfxStopSound and gfxMute — see WP101 S3
        status: pending
      - id: s3-native
        content: Open an SDL audio device in runtime/gfx/nish-gfx.c, one bound stream per voice so SDL mixes them, and run silent with no device or under the dummy driver — see WP101 S3
        status: pending
      - id: s3-web
        content: Play the same sounds in runtime/page-gfx.mjs through an AudioContext resumed on the first pointer, key or pad press, one buffer per sound and a source per voice, reusing runtime/page-game.mjs's approach — see WP101 S3
        status: pending
      - id: s3-checks
        content: Add tests/gfx/checks/audio.js (the caps refused, a full voice table returning none, plays and stops counted under SDL's dummy driver, the browser path queueing the same plays on a stubbed AudioContext, mute silencing both) with each guard's mutant caught — see WP101 S3
        status: pending
      - id: s3-docs
        content: Add the audio section of docs/guide/using-nish/gfx-games.md, docs/security/gfx.md rows for the sound and voice caps, docs/reference, c-symbols for any new call and the runtime budget row — see WP101 S3
        status: pending
  - id: s4-raytrace
    title: WP101 S4 — the CPU ray tracer, glass and mirror spheres refined to a clean image in Nish threads
    goal: examples/gfx/demos/raytrace.ts ray-traces glass, mirror and matte spheres over a checker floor under an area light on every core with simd into the framebuffer, shows a sharp one-sample frame while dragged and converges to a clean image within about a second when still, natively and in the gallery on wasm threads.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check
    status: pending
    issue: 2986
    todos:
      - id: s4-kernel
        content: Write examples/gfx/demos/raytrace-kernel.ts (camera, sphere and plane hits, Fresnel glass, mirror, area-light soft shadows, a seeded per-pixel sequence) with an f32x4 path beside a scalar one, run in bands under parallelMapInto — see WP101 S4
        status: pending
      - id: s4-accumulate
        content: Add the main-thread accumulator, the one-sample moving frame, the still-camera refinement, the tonemap into its own native-size pixel buffer presented with gfxPresentPixels, and the integer-divisor fallback into GFX_FRAMEBUFFER when a moving frame misses its budget — see WP101 S4
        status: pending
      - id: s4-controls
        content: Drag and touch orbit through GfxDrag, exact wheel and GfxPinch dolly, idle auto-orbit, keyboard and --drive flags through harness.ts — see WP101 S4
        status: pending
      - id: s4-bench
        content: Add bench/gfx-raytrace (main.ts importing the kernel, a C twin printing the same hash, run.mjs) and its bench/instructions.json row with its GFX_COUNTED arguments in bench/run.mjs — see WP101 S4
        status: pending
      - id: s4-checks
        content: Add tests/gfx/checks/raytrace.js on demo-kit.js (scalar and simd hashes agree, 1 and N threads agree, the accumulated grid golden, the C twin hash, the framebuffer bounds, mutants on the kernel program) inside its time budget — see WP101 S4
        status: pending
      - id: s4-web
        content: Add the gallery card, the web entry and shot, the --threads build and the gfx-demos check rows, and check the wasm build gets -msimd128 — see WP101 S4
        status: pending
      - id: s4-docs
        content: Add the ray tracer section to docs/guide/using-nish/gfx-games.md and its docs/security/gfx.md rows citing the new checks by name — see WP101 S4
        status: pending
  - id: s5-fluid
    title: WP101 S5 — the GPU fluid, stable-fluids white smoke lit from its own density
    goal: examples/gfx/demos/fluid.ts runs stable fluids in compute passes (advect, divergence, Jacobi pressure, project) on ping-pong storage buffers, is stirred by mouse and touch, and draws monochrome smoke with self-shadowing from the density gradient, smoothly interpolated at the canvas's native size with no speckle.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check
    status: pending
    issue: 2987
    todos:
      - id: s5-solver
        content: Write the WGSL computes and the Nish reference solver they are checked against, fitting the dispatch budget (draws plus dispatches at most 64, at most 8 computes and 8 storages) — see WP101 S5
        status: pending
      - id: s5-render
        content: Draw the density from the storage at binding 6 with manual bicubic filtering, the gradient self-shadow and an ordered dither below one 8-bit step — see WP101 S5
        status: pending
      - id: s5-input
        content: Stir with mouse drag and every touch, with a scripted stir under --drive and when idle — see WP101 S5
        status: pending
      - id: s5-checks
        content: Add tests/gfx/checks/fluid.js on demo-kit.js (GPU steps match the Nish reference within a tolerance at a small grid, divergence after project under a bound, the --held line's GFX_PASS_STATE, GFX_PASS_STORAGES_AT and GFX_PASS_COMPUTES_AT values, a grid golden, kernel mutants) inside its time budget — see WP101 S5
        status: pending
      - id: s5-web
        content: Add the gallery card, web entry, shot and gfx-demos check rows — see WP101 S5
        status: pending
      - id: s5-docs
        content: Add the fluid section to docs/guide/using-nish/gfx-games.md and its docs/security/gfx.md rows (storage bytes, dispatch count) citing the new checks — see WP101 S5
        status: pending
  - id: s6-nave
    title: WP101 S6 — the SDF gothic nave, one fragment shader at native size
    goal: examples/gfx/demos/nave.ts raymarches a gothic nave (repeated columns, pointed arches, a reflective marble floor, light shafts from tall windows) with soft shadows and ambient occlusion in one fragment shader at the canvas's native size, with drag orbit, wheel and pinch zoom and idle auto-orbit.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check
    status: pending
    issue: 2988
    todos:
      - id: s6-shader
        content: Write the nave SDF, the reflection bounce, soft shadows, AO and the volumetric shafts, with a quality uniform that lowers step and sample counts instead of resolution — see WP101 S6
        status: pending
      - id: s6-camera
        content: Orbit camera from mouse and touch drags through GfxDrag, zoom in proportion to GfxInput.wheelY and GfxPinch scale, eased, idle auto-orbit, all fed through the 16-float uniform block — see WP101 S6
        status: pending
      - id: s6-checks
        content: Add tests/gfx/checks/nave.js on demo-kit.js (flag refusals, the 64x36 grid golden, the browser frame matching native at 320x180, scale pinned to 1, a fog or AO mutant) inside its time budget — see WP101 S6
        status: pending
      - id: s6-web
        content: Add the gallery card, web entry, shot and gfx-demos check rows — see WP101 S6
        status: pending
      - id: s6-docs
        content: Add the nave section to docs/guide/using-nish/gfx-games.md and any docs/security/gfx.md rows — see WP101 S6
        status: pending
  - id: s7-arena
    title: WP101 S7 — the neon arena shooter, crisp vector sprites, alpha lights and a HUD
    goal: examples/gfx/demos/arena.ts is a playable twin-stick shooter with flat vector ship and enemies, glowing shots that light the floor through alpha-blended light sprites, synth sound and a score and lives HUD, played with keyboard and mouse, a rumbling gamepad or on-screen touch sticks through the std action map, sharp at native size.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check
    status: pending
    issue: 2989
    todos:
      - id: s7-game
        content: Write the fixed-step game (waves, collisions, score, lives, rounds) separate from drawing so a check can step it with no GPU — see WP101 S7
        status: pending
      - id: s7-art
        content: Rasterise the vector shapes and the light falloff into an atlas at 4x supersampling, draw them at scale 1 or below, and draw the HUD font at integer scale snapped to device pixels — see WP101 S7
        status: pending
      - id: s7-input
        content: Bind move, aim, fire and pause in std/gfx/actions.ts to keyboard and mouse, pad sticks and trigger, and two GfxStick touch sticks drawn in the overlay, rumble the pad on a hit and a death, pause on focus loss or a pad disconnect, and an attract-mode bot when idle — see WP101 S7
        status: pending
      - id: s7-audio
        content: Make the shot, hit, explosion and wave sounds with nish/synth at start-up and play them through std/gfx/audio.ts with pan from screen position and an M key and HUD mute — see WP101 S7
        status: pending
      - id: s7-lights
        content: Draw the floor lights with GFX_BLEND_ALPHA and keep the sprite count under GFX_MAX_SPRITES with the dropped count read in a check — see WP101 S7
        status: pending
      - id: s7-bench
        content: Add bench/gfx-arena, the offscreen frameCpuMs bench that takes over bench/gfx-shrine's role — see WP101 S7
        status: pending
      - id: s7-checks
        content: Add tests/gfx/checks/arena.js on demo-kit.js (scripted runs reach a pinned score, the bot survives a pinned round, a pad and a touch stick move the ship through the action map, a hit asks for rumble and plays its sound, focus loss pauses, the alpha-blend grid golden and a blend mutant, the sprite-cap check) inside its time budget — see WP101 S7
        status: pending
      - id: s7-web
        content: Add the gallery card, web entry, shot and gfx-demos check rows, with a gamepad and a touch row — see WP101 S7
        status: pending
      - id: s7-docs
        content: Add the arena section to docs/guide/using-nish/gfx-games.md and its docs/security/gfx.md rows (GFX_BLEND_ALPHA, the sprite cap) citing the new checks — see WP101 S7
        status: pending
  - id: s8-retire
    title: WP101 S8 — retire the eight old demos and move their coverage onto the new four
    goal: The eight old demos, their checks, grids, benches and gallery cards are gone, every bench row, std API use, security row and guide section that rested on them now rests on a new demo's check, and the gfx section runs inside its budget.
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node tests/run.js bench && node bench/run.mjs --instructions --check && node scripts/instruction-raises.mjs && node tests/nish-cmp.js && node tests/self/goldens.js --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check && node scripts/gen-reference.mjs --check
    status: pending
    related: [2573, 2975]
    issue: 2990
    todos:
      - id: s8-delete
        content: Delete sprites, particles, raymarch, swarm, terrain, diorama, prism and shrine with their run, scene, sim and kernel files, web entries, shots and the built demos/ files, and update gallery-list.mjs — see WP101 S8
        status: pending
      - id: s8-checks
        content: Delete tests/gfx/checks particles, diorama, raymarch, swarm, terrain, shrine and prism, their tests/gfx/grids goldens and helper programs, and move harness.js off the sprites demo onto the arena or a small fixture — see WP101 S8
        status: pending
      - id: s8-bench
        content: Delete bench/gfx-swarm, bench/gfx-terrain and bench/gfx-shrine, their instructions.json rows and GFX_COUNTED entries and their tests/self/goldens/checked files — see WP101 S8
        status: pending
      - id: s8-security
        content: Rewrite every docs/security/gfx.md row that cites an old demo check onto the new check that fails without its guard, or move it to open findings as untested, and update its docs/security/README.md row — see WP101 S8
        status: pending
      - id: s8-guide
        content: Remove the old demo sections from docs/guide/using-nish/gfx-games.md, fix every anchor that pointed at them and update the comments in runtime/page-gfx.mjs and runtime/runtime-parallel.c that name old demos — see WP101 S8
        status: pending
      - id: s8-fluid-compare
        content: Add the fluid's one 320x180 browser-vs-native compare to tests/gfx/checks/fluid.js through demoKit.compare, so all four demos carry it (folds in #3066; the PR also says Fixes #3066) — see WP101 S8
        status: pending
      - id: s8-budget
        content: Measure the gfx section and the gfx-demos section against the budget and record the figures in the PR body — see WP101 S8
        status: pending
      - id: s8-wp89
        content: Close or retitle WP89 S19b and S20 as superseded where this package covers them and note it on the WP89 parent — see WP101 S8
        status: pending
---

# WP101 — gfx demos redesign

## Context

The gallery at [demos.nishlang.com](https://demos.nishlang.com/) shows eight demos from [`examples/gfx/demos/`](../../examples/gfx/demos/): sprites, particles, raymarch, swarm, terrain, diorama, prism and shrine. The owner finds them blurry and noisy, and finds that particle counts read as noise. This package replaces them with four demos that are sharp and clear, and fixes the rendering path that made the old ones soft.

**Why the current demos are blurry.** Nothing in them is blurred on purpose. The softness comes from how the pixels reach the screen:

1. **The web backing store is capped.** [`web/gallery.mjs`](../../examples/gfx/demos/web/gallery.mjs) (lines 26–40) sizes the canvas from the CSS box times `min(devicePixelRatio, 2)`, then shrinks it to at most 1280×720 pixels. The canvas is styled `width: 100%; height: 100%` with no `image-rendering` rule, so the browser stretches it bilinearly to fill the screen.
2. **The web canvas never resizes.** [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) sets `canvas.width/height` once from `App.width/height` (around line 2437). Its ResizeObserver (around line 2558) sends only CSS-pixel resize events, and the scene targets keep their first size. The gallery restarts a demo only when the aspect changes by more than 10%.
3. **Dynamic resolution, upscaled bilinearly.** Raymarch, diorama and shrine set `dynamicResolution` with `minScale` 0.5. [`std/gfx/scale.ts`](../../std/gfx/scale.ts) scales on CPU time, and the upscale samples with the linear sampler: `UPSCALE_WGSL` in page-gfx.mjs, and natively the linear sampler `createSampler(gpu, GPU_FILTER_LINEAR)` ([`std/gfx.ts`](../../std/gfx.ts) line 886).
4. **Native windows are not HiDPI.** Every demo opens at 960×540. The SDL window has `SDL_WINDOW_RESIZABLE` but not `SDL_WINDOW_HIGH_PIXEL_DENSITY` ([`runtime/gfx/nish-gfx.c`](../../runtime/gfx/nish-gfx.c) around line 268), so a Retina display upscales the whole window. Fullscreen already uses real pixels.
5. **Terrain's framebuffer is small and blocky.** `GFX_FRAMEBUFFER` is capped at 960×540 ([`std/gfx/framebuffer.ts`](../../std/gfx/framebuffer.ts)). Terrain renders it at a scale from 0.5 down to 0.125, then stretches it with nearest sampling.
6. **No anti-aliasing, and linear-sampled sprites.** There is no MSAA. Sprites sample their atlas linearly, so a sprite drawn at a non-integer scale is soft.

The noise has a separate cause: particles, swarm and diorama draw tens of thousands of small, similar elements. This redesign uses fewer elements, each one large and legible.

**What only the demos exercise.** Several std APIs, benches and security rows rest on the old demos, so retiring them has to move that coverage deliberately:

| What | Rests on today | Moves to |
| --- | --- | --- |
| `GFX_FRAMEBUFFER`, `GFX_FRAMEBUFFER_MAX_WIDTH/HEIGHT` | terrain-run.ts (the only user) | ray tracer's divisor ≥ 2 path, S4 (its native frame is its own buffer) |
| `nish:parallel` bands plus `nish:simd` kernel | swarm-sim.ts, terrain-sim.ts | ray tracer kernel, S4 |
| `bench/instructions.json` rows `gfx-swarm` and `gfx-terrain` | bench/gfx-swarm, bench/gfx-terrain with C twins | a `gfx-raytrace` row with a C twin, S4. Old rows deleted in S8 |
| `GFX_PASS_STATE`, `GFX_PASS_STORAGES_AT`, `GFX_PASS_COMPUTES_AT` | the `--held` lines of shrine-run.ts and diorama-run.ts (only coverage for the last two) | fluid's `--held` line, S5 |
| Compute, storages, dispatch order | particles, diorama | fluid, S5 |
| `GFX_BLEND_ALPHA` | shrine-scene.ts (only user. Non-demo tests cover `GFX_BLEND_ADD` only) | arena lights, S7 |
| `GFX_MAX_SPRITES` | swarm-run.ts. The cap itself is also tested by tests/gfx/bounds.ts | arena, S7 |
| `frameRefreshHz`, `framePresentMode`, present mode names | [`harness.ts`](../../examples/gfx/demos/harness.ts) and [`hud.ts`](../../examples/gfx/demos/hud.ts), which stay. `tests/gfx/checks/harness.js` drives the sprites demo | harness.js moves onto the arena or a fixture, S8 |
| `bench/gfx-shrine` (offscreen frameCpuMs, no CI row) | shrine | bench/gfx-arena, S7 |
| [`docs/security/gfx.md`](../../docs/security/gfx.md) rows citing about 48 demo checks by name (particles S15 table, demo harness S12, wasm threads S19b, the sprite cap, arena bytes per draw) | the old checks | each row onto a new check, S4–S8 |
| [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md) demo sections (lines ~528–823) | the old demos | one section per new demo, old ones removed in S8 |

The gallery deployment itself does not change: [`wrangler.jsonc`](../../wrangler.jsonc) serves `demos/`, `build.mjs --check` keeps it byte-identical to the source, and the `/gfx-demos` route in [`scalar.config.json`](../../scalar.config.json) is an external link.

**Relation to WP89.** WP89 ([plan](wp89-gfx.plan.md), #2235) built the demos. S19b (#2775, swarm and terrain on wasm threads) is taken over by S4: the ray tracer is the threaded web demo. S20 (#2573, demos measured on a real monitor) measures demos this package deletes, so S8 closes it as superseded unless it lands first. S21 (#2938, the Cloudflare host) is unaffected.

## Approach

**Clarity first.** S1 lands before any demo, so every new demo can render at the canvas's device-pixel size: a canvas that tracks its device pixels on resize, a HiDPI native window, scale pinned to 1, and an integer-divisor upscale with the nearest sampler (already bound at binding 5) for the one case that needs it. The rule for every demo:

- **Render at native size.** Dynamic resolution is off, or pinned to scale 1.
- **Lower quality, not resolution.** A demo that is too slow cuts work per pixel first: step counts, AO samples, bounces.
- **Below native size, only by an integer divisor upscaled nearest.** The image is blocky for a moment, never smeared. The ray tracer then refines back to native size when the camera stops.
- **Sprites stay sharp.** Art is rasterised supersampled and drawn at scale ≤ 1. The bitmap HUD font is drawn at integer scale on device-pixel positions.

**Few, legible elements.** No particle fields. The fluid is a continuous field, drawn smoothly. The arena holds tens of sprites, not thousands.

**Smooth motion** (owner, 2026-12-11: "nice and smooth including camera work"). Sharp frames are half of it; the other half is that nothing on screen jumps.

- **Every camera eases.** Drag, wheel and pinch move a *target*. The camera approaches it by `1 - exp(-k·dt)` per frame, so input never snaps and a 60 Hz and a 120 Hz display move the same way. A released drag keeps a short, decaying momentum. The idle auto-orbit fades in after a pause and hands back to input without a jump.
- **Motion follows measured time.** Everything that moves is driven by the frame's measured `dt`, clamped (≤ 1/20 s) so a stall or a hidden tab does not fling the camera. Nothing advances by a fixed amount per frame.
- **A fixed-step game draws between its steps.** The arena steps at a fixed rate and draws its sprites and camera interpolated between the last two steps, so a display whose rate is not the step rate shows no judder.
- **Quality changes do not flicker.** The ray tracer's divisor switch has hysteresis: it drops to 2 after a few missed budgets and returns to 1 after a few met ones, never alternating frame to frame.
- **Checked, not eyeballed.** Each demo's check drives a scripted drag, wheel step and pinch, and asserts that no frame's camera change exceeds the eased bound and that the pose one second later matches at 60 and at 120 frames per second, within a tolerance. The acceptance pass (criterion 13) also watches each demo move in Chromium.

**A time budget for the gfx section.** Today `node tests/run.js "gfx checks"` takes about 11 minutes on lavapipe (1011 s step less 344 s of gfx-demos on run 48471767381). About 361 s of that is 129 `--link` calls at -O3+LTO, about 110 of them mutant relinks of a whole demo at 3 s each. About 356 s is 340 program runs, and lavapipe's cost scales with pixels (600 diorama frames: 7.4 s at 320×180, 1.0 s at 16×9). The new checks follow one pattern, packaged as `tests/gfx/demo-kit.js` in S1:

- **Links.** One `--profile debug` link (~0.75 s) per demo for the behaviour checks. One -O3 link only where a check measures speed. At most 8 links per demo.
- **Mutants.** Mutants relink a small program that imports the demo's kernel, not the whole demo. At most 6 per demo.
- **Frame sizes.** A check that compares no pixels runs at 16×9. A grid golden is 64×36. Each demo makes exactly one 320×180 comparison, the browser frame against the native frame.
- **Frame counts.** Long runs are at most 120 frames, unless the check is about a long run.

**Budget.** Each new demo's checks finish in **75 s** on the lavapipe job. After S8, `"gfx checks"` finishes in **6 minutes** and the gfx-demos section in **200 s**. Each stage's PR body states its measured figures.

**Game std before the demos.** S2 and S3 add what a game needs and std lacks: the wheel's exact distance, on-screen touch sticks and gestures, an action map, rumble, focus, and audio. The demos use them where they fit, the arena most of all, so every new std piece ships with a demo that exercises it.

**Stages ship alone.** S1, S2 and S3 change the runtime and std only. Each demo stage, S4 to S7, adds one demo with its checks, bench, guide section, security rows and gallery card beside the old cards. The gallery grows to twelve cards, then S8 removes the old eight. Until S8 the old demos keep their checks, so no coverage gap opens.

## WP101 S1 — native-size rendering, a canvas that tracks its device pixels and a sharp upscale

**Owns:** `runtime/page-gfx.mjs`, `runtime/gfx/nish-gfx.c`, `std/gfx.ts`, `std/gfx/framebuffer.ts`, `std/gfx/scale.ts`, `examples/gfx/demos/web/gallery.mjs`, `examples/gfx/demos/web/index.html`, `tests/gfx/**` (new `checks/native-size.js`, new `demo-kit.js`, `checks/web.js`, any grid a size change moves), `tests/gfx-demos/check.mjs`, `tests/run.js` (gfx and gfx-demos sections), `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `src/c-symbols.ts` (only for a new libc call), `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `tests/nish-cmp.js`. Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 1, alone. Every other stage depends on it.

Make a gfx program able to render at the size of the pixels it lands on.

**Web.** In [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs), observe the canvas with `ResizeObserver` and the `device-pixel-content-box` box. Where that is missing, use `contentRect` × `devicePixelRatio`, rounded. On each change:

- set `canvas.width/height`;
- reconfigure the context;
- remake the scene target and every `gfxTargetScaled` target, as the native outer loop already does ([`std/gfx.ts`](../../std/gfx.ts) around lines 974–1021);
- send the resize event in device pixels, so `GfxInput.width/height` and pointer coordinates agree.

[`web/gallery.mjs`](../../examples/gfx/demos/web/gallery.mjs) loses its `PIXELS` cap, its `DENSITY` clamp and its restart-on-aspect-change.

**Native.** Add `SDL_WINDOW_HIGH_PIXEL_DENSITY` in [`runtime/gfx/nish-gfx.c`](../../runtime/gfx/nish-gfx.c), and confirm the first frame already carries the pixel size in `GfxInput.width/height`, which today are 0 until the first resize event. This is a `runtime/*.c` change: run `node tests/run.js c-symbols` and `node tests/run.js budget`, and move the runtime budget and its [`docs/wp7-runtime.md`](../../docs/wp7-runtime.md) row if `.text` grows.

**Sharp upscale.** Add an `App` option for an integer render divisor (1, 2, 3, 4) that upscales with the nearest sampler, natively and in `UPSCALE_WGSL`. Make `dynamicResolution` with `minScale = maxScale = 1` a documented way to pin native size, checked so that it never drops.

**Checks.** `tests/gfx/checks/native-size.js`:

- a resize to a new size reads back at that size;
- divisor 2 reads back as exact 2×2 blocks;
- a pinned scale never drops over a slow 120-frame run.

Plus a `web.js` browser check that a page at `deviceScaleFactor` 2 renders at twice its CSS box. Each check fails with its guard removed.

**demo-kit.js.** The helper S4–S7 build on, described under Approach. It prints a per-file wall-time line, so a stage can read its cost against the budget.

**Docs.** The render-size, resize and divisor paragraphs go in [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md). The resize path goes in [`docs/security/gfx.md`](../../docs/security/gfx.md) (a resize is page-controlled input that sizes allocations). Regenerate `docs/reference`.

### The framebuffer's size (decided)

`GFX_FRAMEBUFFER` is a static `Int32Array` of 960×540, and `gfxPresent` refuses anything larger. The ray tracer wants native size: 1920×1080 or more.

**Decided by the owner: a caller-owned buffer.** The static stays 960×540. `gfxPresentPixels` takes a caller-owned buffer up to the window's device-pixel size, natively and in `page-gfx.mjs`, and refuses one past it. Every existing program keeps its footprint; raising the static to 2560×1600 would have cost 16 MiB of static memory in each. The ray tracer owns its buffer, because it needs an f32 accumulator beside it anyway. `GFX_FRAMEBUFFER_MAX_WIDTH/HEIGHT` keep their meaning for the static, and S4 still covers them through the moving-frame path at divisor ≥ 2.

The window-size bound is page-controlled (a resize sets it), so it gets a row in `docs/security/gfx.md` citing the `native-size.js` check that a buffer one pixel past the window is refused.

## WP101 S1b — present a caller-owned buffer without a copy, through a std-owned host import and a native lend

**Added by the owner's decision on #2985 (2026-12-11):** S1 merged without its `s1-framebuffer` todo, and this stage builds it. S1's worker found that nothing in S1's files can reach the caller's array after `gfxPresentPixels` returns: a lent array may not be stored (NL2677), module storage has a compile-time length (NL2676), a page build refuses a `declare function` (NL2666), and only a `--host` user file may be a host module. The way through is compiler support for a std-owned host import, a wasm32 twin of the framebuffer, and a native lend.

**Owns:** `src/**` (std-owned host-import support only), `std/gfx.wasm32.ts`, `std/gfx/framebuffer.ts`, `std/gfx/framebuffer.wasm32.ts` (new), `std/gfx/scale.ts`, `tests/gfx/checks/native-size.js`, `tests/gfx/present-*.ts` (new), `tests/gfx/checks/present.js` (new), `tests/link/<new host-import cases>/**` (new), `tests/cases/<new host-import cases>*` (new), `tests/run.js` (the gfx section and the host-import checks), `docs/LANGUAGE.md` (the "Host modules" section), `docs/guide/using-nish/interop.md` (its host-modules section), `docs/cookbook/<new host-import entries>` (new), `examples/gfx/demos/build.mjs` (only to skip the std-owned host module `nish/gfx/page` in `sources()`; added at round 2, CI's gfx-demos found the builder mapping it to a std file that does not exist). Generated also: `demos/**`, `examples/break-web/help.ts`, `docs/site/break/**`. Shared with S2 and S3, **append-only: this stage's own functions and call sites only**: `runtime/page-gfx.mjs`, `runtime/gfx/nish-gfx.c`, `std/gfx.ts`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `src/c-symbols.ts` (only for a new libc call), `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `tests/nish-cmp.js`. Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`, `demos/**`.

**Run:** beside wave 2 (S2 ∥ S5), as the owner decided. It merges after S2, which started first on the shared runtime pair, and before S4 and acceptance. Whichever of S1b and S3 merges second takes in `main` first.

**Host import.** On a wasm32 page build, a `std/` module may import a std-owned page module (`nish/page/gfx`) whose functions take a buffer window, `(xs: Int32Array, at: u32, n: u32)`, as a `--host` user module can today (`docs/LANGUAGE.md` → "Host modules"). Every refusal it adds gets a `tests/link` negative and a registered diagnostic code; the rolling freeze still holds, so `src/` does not use the new import itself.

**Present.** `gfxPresentPixels(pixels, w, h)` lends `pixels` for the frame: natively to `nish-gfx.c`, which uploads it with `wgpuQueueWriteTexture`; on the web through the host import, after which `page-gfx.mjs` writes the texture straight from `memory.buffer` at that window. `GFX_FRAMEBUFFER` stays 960×540 for `gfxPresent`. A buffer past the window's device-pixel size is refused on both targets, and `side()` refuses instead of clamping.

**Checks.** The two S1's round 4 asked for: a caller-owned buffer at the window's device-pixel size past 960×540 presents and reads back, natively and in Chromium; one a pixel larger is refused on both. Each fails with its guard removed. Acceptance criterion 4 waits on this stage.

## WP101 S2 — game input in std, exact wheel scroll, touch sticks and gestures, an action map and rumble

**Owns:** `runtime/page-gfx.mjs`, `runtime/gfx/nish-gfx.c`, `std/gfx.ts`, `std/gfx/input.ts`, `std/gfx/touch.ts` (new), `std/gfx/actions.ts` (new), `src/std-modules.ts` (only the two new names in `stdModuleNames`; added at round 2, CI found the registration missing), `bench/instructions-exempt.txt` (only the two new modules' lines) and `tests/run.js` (only the `EXEMPT_LINES` count in instruction-coverage), as that check's comment allows for a std/gfx module that stages what a runner draws (added at round 2, CI found both modules unreached), `tests/std-panics.json` (regenerated by `--update-std-panics`, never hand-edited, no new site), `tests/gfx/checks/input.js` (new), `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `src/c-symbols.ts` (only for a new libc call), plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `tests/nish-cmp.js` (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 2, beside S5. Starts after S1 merges (same runtime files).

std already reads gamepads (4 pads, 15 buttons, 6 axes; SDL natively, `navigator.getGamepads()` on the web) and up to 10 touches ([`std/gfx/input.ts`](../../std/gfx/input.ts)). What a game builds on top is missing, so each game would write it again.

**Exact wheel scroll.** Today a wheel event becomes a `MOUSE_WHEEL_*` button: direction only. The event gains its delta in device pixels: SDL's float `wheel.x/y` natively, and in `page-gfx.mjs` `deltaX/deltaY` converted by `deltaMode` (pixel as is, line × 16, page × the canvas height). `GfxInput.wheelX/wheelY` sum a frame's deltas, so a trackpad zooms smoothly and a notched wheel in even steps. The delta is page-controlled: a non-finite value is dropped and a huge one clamped. The buttons stay, so no program breaks.

**Touch controls** ([`std/gfx/touch.ts`](../../std/gfx/touch.ts), new, pure over `GfxInput`):

- `GfxStick`: a floating stick that anchors where a touch lands in its screen region, with a radius and dead zone, giving a normalised vector, and the ring and knob positions for the game to draw;
- `GfxPinch`: the scale and centre motion of two touches since the last frame;
- `GfxDrag`: one-finger drag delta, tap and long press.

**Actions** ([`std/gfx/actions.ts`](../../std/gfx/actions.ts), new). A game names buttons (fire, pause) and two-axis actions (move, aim) and binds each to keys, mouse buttons, pad buttons, pad axes and `GfxStick`s, with dead zones. One read per frame answers each action and the device used last, so a HUD can show the right prompt.

**Rumble.** `gfxPadRumble(pad, low, high, ms)`: `SDL_RumbleGamepad` natively and `vibrationActuator.playEffect("dual-rumble")` on the web. It does nothing on a pad with no motors and refuses a slot out of range. No CI runner has a pad, so the native motor path is named as untested in the PR body and the security record.

**Focus.** The web blur handler already releases input. Natively, focus loss gets the same release, and `GfxInput.focused` lets a game pause.

**Checks** (`tests/gfx/checks/input.js`): exact wheel sums for each `deltaMode` in the browser and from pushed native events, a NaN and a huge delta handled, stick, pinch, drag and tap from scripted touches, bindings and dead zones, rumble refused out of range and reaching a stubbed `vibrationActuator`, and focus loss releasing a held key. Each guard has a mutant that the check catches.

**Ships with:** the input section of [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md), `docs/security/gfx.md` rows for the wheel clamp and the rumble slot bound, the regenerated reference, `c-symbols` and the runtime budget. A change to `GfxInput` that moves a corpus program's IR gets its `tests/nish-cmp.js` `DECLARED` entries.

## WP101 S3 — game audio in std, nish/synth sounds played natively and on the web

**Owns:** `runtime/page-gfx.mjs`, `runtime/gfx/nish-gfx.c`, `std/gfx.ts`, `std/gfx/audio.ts` (new), `tests/gfx/checks/audio.js` (new), `src/std-modules.ts` (only the new name in `stdModuleNames`), `bench/instructions-exempt.txt` (only the new module's line, while no counted program reaches it) and `tests/run.js` (only the `EXEMPT_LINES` count in instruction-coverage), `tests/std-panics.json` (regenerated by `--update-std-panics`, never hand-edited; added at run 2 pre-flight: S2's round 2 found a new `std/gfx/*` module needs all four), `tests/runtime-budgets.js`, `docs/wp7-runtime.md`, `src/c-symbols.ts` (only for a new libc call), plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `tests/nish-cmp.js` (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 3, beside S4 and S6. Starts after S2 merges (same runtime files).

A gfx program has no sound today. [`nish/synth`](../../std/synth.ts) makes sounds from arithmetic, but only the wasm32 game host ([`runtime/page-game.mjs`](../../runtime/page-game.mjs)) plays them.

**API** ([`std/gfx/audio.ts`](../../std/gfx/audio.ts), new):

- `gfxAddSound(samples, rate)` registers a sound once, capped in count and total samples;
- `gfxPlaySound(id, volume, pan)` starts it on a free voice, or answers none when all voices are busy;
- `gfxStopSound(voice)` and `gfxMute(on)`.

**Native.** `runtime/gfx/nish-gfx.c` opens an SDL audio device with one bound stream per voice, so SDL does the mixing. With no device, or under the dummy driver, it runs silent and still counts plays, which is what the checks read.

**Web.** `page-gfx.mjs` keeps one `AudioBuffer` per sound and starts a source per voice, through an `AudioContext` resumed on the first pointer, key or pad press (the browser's autoplay rule), as `page-game.mjs` does.

**Checks** (`tests/gfx/checks/audio.js`): the caps refused, a full voice table answering none, plays and stops counted under SDL's dummy driver, the browser queueing the same plays on a stubbed `AudioContext`, and mute silencing both. Each guard has a mutant that the check catches.

**Ships with:** the audio section of the guide, `docs/security/gfx.md` rows for the sound and voice caps, the regenerated reference, `c-symbols` and the runtime budget row.

## WP101 S4 — the CPU ray tracer, glass and mirror spheres refined to a clean image in Nish threads

**Owns:** `examples/gfx/demos/raytrace*.ts`, `examples/gfx/demos/web/raytrace.ts`, `examples/gfx/demos/web/shots/raytrace*`, `tests/gfx/checks/raytrace.js`, `tests/gfx/grids/raytrace*`, `bench/gfx-raytrace/**`, `bench/instructions.json` (its row, by `--update`), `bench/run.mjs` (its `GFX_COUNTED` entry), `scripts/build.sh` (only if `-msimd128` is missing from the gfx web build; then regenerate `examples/break-web/help.ts` and `docs/site/break/**`), plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md` and its `docs/security/README.md` row, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/shoot.mjs`, `tests/gfx-demos/check.mjs`, `tests/run.js` (the gfx-demos section and `GFX_DEMOS_CHECKS`), `tests/nish-cmp.js` (`DECLARED`), `bench/README.md` (its bench's entry and the counted-programs sentence; added at run 2 pre-flight) (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 3, beside S3 and S6. Starts after S2 merges (GfxDrag, GfxPinch, wheel).

**The scene** (owner's choice, "studio spheres"):

- glass, mirror and matte spheres on a checker floor;
- one area light giving soft shadows;
- a dark studio backdrop with a soft gradient.

**Controls.** Drag or touch orbits the camera (`GfxDrag`). The wheel and a pinch dolly in and out, by the wheel's exact distance and the pinch's scale (S2). While the camera moves, each frame is one sharp sample per pixel. When it stops, samples accumulate to a clean image within about a second. With no input, the camera orbits slowly by itself. Orbit and dolly are eased, with momentum, as **Smooth motion** says.

**The computation.** It runs entirely in Nish on the CPU. The kernel, [`raytrace-kernel.ts`](../../examples/gfx/demos/), is shaped like [`terrain-sim.ts`](../../examples/gfx/demos/terrain-sim.ts):

- **Bands.** Rows are split into bands under `parallelMapInto` (std/threads.ts, documented as `nish:parallel`). A worker writes nothing observable and returns its band's samples as an array of scalars.
- **Accumulation.** The main thread adds the returned samples into an f32 accumulator, tonemaps and presents.
- **simd and its scalar twin.** A `nish:simd` `f32x4` path tests four rays (or four spheres) at once, beside a scalar path. A check pins the two to the same hash.
- **Determinism.** The per-pixel sequence is seeded by pixel and sample index, so the image is the same on 1 and N threads.

**Moving frame.** It renders at native size when the budget allows. If a moving frame misses its budget, it renders at divisor 2, upscaled nearest (S1). When the camera stops, refinement returns to native size, so the clean image is always at native size. The switch between divisor 1 and 2 has hysteresis (**Smooth motion**), so a frame rate near the budget does not flicker between sharp and blocky.

**Web.** The demo builds with `--threads` and runs on wasm threads in the cross-origin-isolated gallery. It degrades to one thread, correctly, without isolation. Confirm the gfx web build passes `-msimd128` ([`scripts/build.sh`](../../scripts/build.sh) around lines 342 and 1018). Without it, the simd path is scalar there, and the guide says so.

**Bench.** `bench/gfx-raytrace` has the same shape as [`bench/gfx-terrain`](../../bench/gfx-terrain/):

- `main.ts` imports the kernel and prints an FNV hash of a fixed accumulated frame;
- `frame.c` is a C twin at `-O3 -ffp-contract=off` printing the same hash;
- `run.mjs` times sizes × thread counts.

Its `bench/instructions.json` row (`node bench/run.mjs --instructions --update`) and its `GFX_COUNTED` arguments land here. The `gfx-terrain` and `gfx-swarm` rows stay until S8.

**Checks** (`tests/gfx/checks/raytrace.js`, within 75 s):

- the scalar and simd hashes agree;
- 1-thread and N-thread hashes agree;
- the C twin prints main.ts's hash;
- an accumulated 64×36 grid golden;
- presenting past the framebuffer bounds is refused;
- the browser frame matches the native frame at 320×180;
- mutants of the kernel program: a glass, a shadow and a band-split mutant, each caught.

**Ships with:**

- the gallery card, web entry and shot;
- the gfx-demos rows for the threaded, single-thread and non-isolated paths;
- the [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md) section;
- new `docs/security/gfx.md` rows for the framebuffer bound and the band join, each citing its check.

## WP101 S5 — the GPU fluid, stable-fluids white smoke lit from its own density

**Owns:** `examples/gfx/demos/fluid*.ts`, `examples/gfx/demos/web/fluid.ts`, `examples/gfx/demos/web/shots/fluid*`, `tests/gfx/checks/fluid.js`, `tests/gfx/grids/fluid*`, plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md` and its `docs/security/README.md` row, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/shoot.mjs`, `tests/gfx-demos/check.mjs`, `tests/run.js` (the gfx-demos section and `GFX_DEMOS_CHECKS`), `tests/nish-cmp.js` (`DECLARED`) (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 2, beside S2. Starts after S1 merges; reads touches straight from `GfxInput.touches`.

**The look** (owner's choice, "white smoke with lighting"): monochrome smoke on a dark ground, with fake self-shadowing from the density gradient, so it reads as a lit volume. The colour is smooth, with no speckle.

**The solver.** Stable fluids on a grid of about 256 cells across, as WGSL computes over storage buffers ([`std/gfx/pass.ts`](../../std/gfx/pass.ts), `gfxStorage`/`gfxCompute`/`gfxDispatch`):

- add force and dye;
- advect velocity;
- divergence;
- Jacobi pressure iterations, on ping-pong buffers chosen by a uniform;
- project;
- advect density.

Every dispatch runs before the frame's first pass, and storage writes are visible to later dispatches. Draws and dispatches share `MAX_DRAWS` = 64, so the Jacobi count is chosen to leave room for the draws (about 30–40 dispatches). The solver uses at most 8 computes and 8 storages.

**Drawing.** A fullscreen pass reads the density from the one storage a pass can bind (binding 6). It filters it bicubically by hand, because there is no hardware sampler on a storage and no float target. It shades the density gradient for self-shadowing and applies an ordered dither below one 8-bit step against banding. The grid is coarser than the screen, but the picture is computed per device pixel, so edges stay smooth rather than blocky.

**Stirring.** Mouse drag and every touch inject force along the motion, splatted along the segment from the last pointer position, so a fast stroke leaves one continuous trail, not a row of dots. With no input, a scripted stir runs, which `--drive` also uses for checks.

**Checks** (`tests/gfx/checks/fluid.js`, within 75 s):

- a few GPU steps on a small grid match a Nish reference solver within a tolerance;
- divergence after project is under a bound;
- the `--held` line reports `GFX_PASS_STATE`, `GFX_PASS_STORAGES_AT` and `GFX_PASS_COMPUTES_AT` values a mutant changes;
- a 64×36 grid golden;
- kernel mutants: advect, project and the Jacobi swap, each caught.

**Ships with:**

- the gallery card, web entry, shot and gfx-demos rows;
- the guide section;
- `docs/security/gfx.md` rows for storage bytes and the dispatch count, citing their checks.

## WP101 S6 — the SDF gothic nave, one fragment shader at native size

**Owns:** `examples/gfx/demos/nave*.ts`, `examples/gfx/demos/web/nave.ts`, `examples/gfx/demos/web/shots/nave*`, `tests/gfx/checks/nave.js`, `tests/gfx/grids/nave*`, plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md` and its `docs/security/README.md` row, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/shoot.mjs`, `tests/gfx-demos/check.mjs`, `tests/run.js` (the gfx-demos section and `GFX_DEMOS_CHECKS`), `tests/nish-cmp.js` (`DECLARED`) (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 3, beside S3 and S4. Starts after S2 merges (wheelY, GfxPinch, GfxDrag).

**The scene** (owner's choice):

- a gothic nave interior with repeated columns and pointed arches;
- a reflective marble floor;
- light shafts falling from tall windows.

**The look.** Soft shadows and ambient occlusion, in one fragment shader raymarching an SDF. [`raymarch-scene.ts`](../../examples/gfx/demos/raymarch-scene.ts) is the template for the uniform feed and the fullscreen draw.

**Native size, always.** The pass runs at scale 1. A quality uniform lowers march steps, AO samples and shadow steps when a frame is slow, never the resolution. Reflections take one bounce off the floor.

**Controls.** Drag or touch orbits (`GfxDrag`). The wheel zooms in proportion to `GfxInput.wheelY`, so a trackpad glides and a notched wheel steps evenly, and a pinch zooms by `GfxPinch`'s scale (S2), both eased by measured time with drag momentum, as **Smooth motion** says. With no input, the camera orbits slowly, fading in and out of the orbit without a jump. The camera, time and quality all fit the 16-float uniform block.

**Checks** (`tests/gfx/checks/nave.js`, within 75 s):

- a bad flag exits 2 and draws nothing;
- a 64×36 grid golden;
- the browser frame matches the native frame at 320×180;
- the scale stays 1 over a slow run;
- an AO or fog mutant is caught.

**Ships with:** the gallery card, web entry, shot, gfx-demos rows and the guide section.

## WP101 S7 — the neon arena shooter, crisp vector sprites, alpha lights and a HUD

**Owns:** `examples/gfx/demos/arena*.ts` and its art atlas, `examples/gfx/demos/web/arena.ts`, `examples/gfx/demos/web/shots/arena*`, `tests/gfx/checks/arena.js`, `tests/gfx/grids/arena*`, `bench/gfx-arena/**`, `bench/instructions.json` (its row), `bench/run.mjs` (its `GFX_COUNTED` entry), plus `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md` and its `docs/security/README.md` row, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/shoot.mjs`, `tests/gfx-demos/check.mjs`, `tests/run.js` (the gfx-demos section and `GFX_DEMOS_CHECKS`), `tests/nish-cmp.js` (`DECLARED`), `bench/README.md` (its bench's entry and the counted-programs sentence; added at run 2 pre-flight) (append-only: this stage's own section or rows only). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 4, alone. Starts after S2 and S3 merge; merges after S4, S5 and S6.

**The game** (owner's choice): a twin-stick shooter.

- A ship in a dark arena fights waves of geometric enemies.
- Glowing shots light the floor as they pass.
- A score and lives HUD.
- Short rounds.

**Controls** (owner's choice):

- WASD or arrows to move, mouse to aim and click to fire;
- a gamepad's two sticks and its trigger, which rumbles on a hit and a death (`gfxPadRumble`);
- two on-screen `GfxStick`s on phones, drawn with `overlay()`;
- all bound as move, aim, fire and pause in `std/gfx/actions.ts`, with the HUD's prompts following the device used last;
- focus loss or a pad disconnect pauses;
- with no input, an attract-mode bot plays.

**Sound.** Shot, hit, explosion and wave sounds are made with `nish/synth` at start-up and played through `std/gfx/audio.ts`, panned by screen position. M or a HUD button mutes.

**Structure.** The game state steps at a fixed rate (`App.step`) in code with no GPU calls, so a check can run whole rounds with no adapter. Drawing interpolates the ship, enemies, shots and camera between the last two steps, and any camera follow or hit shake is eased by measured time (**Smooth motion**), so the arena moves without judder at any display rate.

**Crisp art.** Ship, enemies, shots and the light falloff are flat vector shapes, rasterised once into an atlas at 4× supersampling (`gfxAddTexture`) and drawn at scale ≤ 1, so linear sampling minifies them cleanly. The floor lights are large soft sprites drawn with `GFX_BLEND_ALPHA`. The HUD reuses [`hud.ts`](../../examples/gfx/demos/hud.ts)'s bitmap font at integer scale, on positions snapped to device pixels. A frame holds tens to a few hundred sprites. Bursts are capped, and the `dropped` count stays 0.

**Bench.** `bench/gfx-arena` takes over [`bench/gfx-shrine`](../../bench/gfx-shrine/)'s role: 300 offscreen frames, reporting median and p90 `frameCpuMs`, exiting 77 with no adapter. Like shrine's, it has no instructions row.

**Checks** (`tests/gfx/checks/arena.js`, within 75 s):

- a scripted input run reaches a pinned score;
- the bot survives a pinned round;
- a pad axis and a touch stick each move the ship through the action map;
- a hit asks for rumble and plays its sound, and focus loss pauses;
- a 64×36 alpha-blend grid golden, and a blend mutant that is caught;
- the sprite count stays under `GFX_MAX_SPRITES` with nothing dropped;
- the browser frame matches the native frame at 320×180.

**Ships with:**

- the gallery card, web entry, shot and gfx-demos rows, including a gamepad and a touch row;
- the guide section;
- the `docs/security/gfx.md` rows for `GFX_BLEND_ALPHA` and the sprite cap, citing these checks.

## WP101 S8 — retire the eight old demos and move their coverage onto the new four

**Owns:** `examples/gfx/**`, `tests/gfx/**`, `tests/gfx-demos/**`, `tests/run.js`, `bench/gfx-swarm/**`, `bench/gfx-terrain/**`, `bench/gfx-shrine/**`, `bench/README.md` (the old benches' entries and the counted-programs sentence; added at run 2 pre-flight), `bench/instructions.json`, `bench/run.mjs`, `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `tests/nish-cmp.js`, and comments only in `runtime/page-gfx.mjs` and `runtime/runtime-parallel.c`. Not `.github/workflows/ci.yml` or `scripts/shard-costs.mjs`: their only mentions are of the gfx-demos section, which stays (checked 2026-12-11). Generated, regenerated never hand-merged: `docs/reference/**` and its `scalar.config.json` routes, `tests/self/goldens/checked/**`, `tests/differential/goldens/**`, `tests/link/*/expected.*`, `tests/wordings/*.err`, `docs/site/demos/**`, `docs/IR_COOKBOOK.md`.

**Run:** Wave 5, alone. Starts after S4–S7 merge.

**Delete:**

- the old demos: sprites, particles, raymarch, swarm, terrain, diorama, prism and shrine;
- their `-run`, `-scene`, `-sim` and `-kernel` files, web entries and shots;
- their `tests/gfx/checks/*.js`;
- their `tests/gfx/grids/` goldens, and helper programs such as particles-reference.ts, particles-step.ts and raymarch-page.ts;
- `bench/gfx-swarm`, `bench/gfx-terrain` and `bench/gfx-shrine`, with the `gfx-swarm` and `gfx-terrain` rows of `bench/instructions.json` and their `GFX_COUNTED` entries.

A removed row is not a raise, but run `scripts/instruction-raises.mjs`.

**Then:**

- update `gallery-list.mjs` to the four demos and rebuild `demos/` with `build.mjs`;
- regenerate `tests/self/goldens/checked/`;
- update the `tests/nish-cmp.js` corpus entries for deleted programs;
- grep `tests/run.js` for the old paths.

**Harness coverage.** `tests/gfx/checks/harness.js` drives the sprites demo, so it moves to the arena or to a small fixture beside harness.ts. Its present-mode and adapter-name checks are kept by name, so the security rows citing them hold.

**Security record.** Walk [`docs/security/gfx.md`](../../docs/security/gfx.md) row by row. Every row that cites an old check by name is rewritten onto the new check that fails without its guard, or moved to open findings as untested. Affected sections include:

- the demo harness (S12);
- the particles demo (S15);
- wasm threads in the gallery (S19b);
- the sprite cap, the `frame*` getters, `GFX_BLEND_ALPHA`, and arena bytes per draw.

Then update its [`docs/security/README.md`](../../docs/security/README.md) row. Grep every `check(...)` string the record cites against `tests/` and state the count in the PR body.

**Guide and comments.**

- Remove the old sections of [`gfx-games.md`](../../docs/guide/using-nish/gfx-games.md) and run `node docs/check-links.mjs` for broken anchors.
- Update the comments that cite old demos in `runtime/page-gfx.mjs` (around line 2162) and `runtime/runtime-parallel.c` (around line 559) if they name one. `scripts/shard-costs.mjs` and `.github/workflows/ci.yml` name only the gfx-demos section, which stays, so they are left alone.
- Leave historical text in `docs/wp89-gfx.md` and the changelogs as it is.

**Budget.** Measure `"gfx checks"` and the gfx-demos section on the PR's CI run against the 6-minute and 200 s budgets, and put the figures in the PR body.

**WP89.** Close #2775 (S19b) and #2573 (S20) as superseded by this package if they are still open, and note it on #2235.

## Run (refined at approval, 2026-12-11)

Refined when the plan was approved at pickup, against `main` at eab20ebb. The plan matched the code. Nothing from WP101 had landed, and no open PR touched gfx files.

**Decided (owner):** the run goes in waves with a 24h deadline:

| wave | stages | starts after |
|---|---|---|
| 1 | S1 | — |
| 2 | S2 ∥ S5 ∥ S1b | S1 merged (S1b added by the owner on #2985; merges after S2, before S4 and acceptance) |
| 3 | S3 ∥ S4 ∥ S6 | S2 merged |
| 4 | S7 | S2, S3 merged (merges after S4, S5, S6) |
| 5 | S8 | S4–S7 merged |

S1, S2 and S3 are serial, because all three edit `runtime/page-gfx.mjs` and `runtime/gfx/nish-gfx.c`.

The demo stages share some files: `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md` and its README row, `gallery-list.mjs`, `build.mjs`, `shoot.mjs`, `tests/gfx-demos/check.mjs`, `GFX_DEMOS_CHECKS` in `tests/run.js`, `GFX_COUNTED` in `bench/run.mjs`, `bench/instructions.json` and `DECLARED` in `tests/nish-cmp.js`. They are **append-only**: each stage edits only its own section or rows. A stage that merges after a sibling took in `main` first. Generated files are regenerated, never merged by hand.

No stage's `Owns` matches a sensitive path. No stage carries `Model: sonnet`: each one designs an interface or a demo.

**Corrections to the filed plan:**

- The native linear upscale is `createSampler(gpu, GPU_FILTER_LINEAR)` at `std/gfx.ts:886`, not a `GFX_FILTER_LINEAR` symbol.
- `gallery.mjs`'s `PIXELS` and `DENSITY` are at lines 26–40.
- S8 leaves `ci.yml` and `scripts/shard-costs.mjs` alone: they name only the gfx-demos section, which stays.

### Acceptance criteria

1. In Chromium at `deviceScaleFactor` 2, the gallery canvas's backing store is its CSS box × 2, with no 1280×720 cap. A resize re-renders at the new device-pixel size.
2. Natively, a gfx program's first frame reports its window's device-pixel size in `GfxInput.width/height`, never 0.
3. An `App` with render divisor 2 reads back as exact 2×2 blocks. A scale pinned at 1 never drops over a slow 120-frame run.
4. `gfxPresentPixels` takes a caller-owned buffer up to the window's device-pixel size, and refuses one a pixel larger. (Built by S1b.)
5. A Nish program can read the wheel's exact distance (`wheelX/wheelY`), use touch sticks and pinch/drag gestures, bind actions, rumble a pad and see focus loss. Each piece is documented in the guide and checked by `tests/gfx/checks/input.js`.
6. A Nish program can play `nish/synth` sounds through `std/gfx/audio.ts`, natively and on the web, checked by `tests/gfx/checks/audio.js`.
7. The built gallery (`docs/site/demos`) lists exactly four demos: the ray tracer, the fluid, the nave and the arena. Each runs in Chromium and natively, and its browser frame matches its native frame at 320×180.
8. The ray tracer shows integer-divisor blocks while the camera moves, never a smear, and refines to a clean native-size image when it stops. It runs on several threads in the isolated gallery and on one thread, correctly, without isolation.
9. The arena plays with keyboard and mouse, with a gamepad (rumble included) and with touch, with sound that M mutes.
10. The eight old demos, their checks, grids and the `gfx-swarm`, `gfx-terrain` and `gfx-shrine` benches are gone. Nothing outside historical docs (`docs/wp89-gfx.md`, changelogs) names them.
11. On the CI gfx job, each new demo's checks finish within 75 s. After S8, `"gfx checks"` finishes within 6 minutes and gfx-demos within 200 s, as measured on the PRs' CI runs.
12. After the last merge, CI on `main` is green and `node bench/run.mjs --instructions --check` passes.
13. Every demo moves smoothly (owner, 2026-12-11). Under a scripted drag, wheel step and pinch, no frame's camera change exceeds its eased bound, and the pose one second later matches at 60 and at 120 frames per second within tolerance. The idle orbit starts and stops without a jump. The arena draws interpolated between fixed steps. The ray tracer's divisor does not alternate frame to frame. A fast stroke stirs the fluid as one continuous trail. In Chromium, QA sees no snap or stutter while the camera moves.

These were derived from the plan's goals, not given separately.

## Run 2 (refined at takeover, 2026-12-12)

The first run closed out at its deadline with S1, S2, S5 and S1b merged (#3004, #3051, #3052, #3053). This run takes over tracking issue #3000 against `main` at 8092fe0e; the four commits since S1b touch no gfx path. Open: S3 #2994, S4 #2986, S6 #2988, S7 #2989, S8 #2990, in the waves above (wave 3 now: S3 ∥ S4 ∥ S6). The acceptance criteria above stand unchanged.

**Decided (owner, #3066):** the browser-vs-native 320×180 compare is shared tooling (`demoKit.compare`, in `tests/gfx/demo-kit.js` since S1). S4, S6 and S7 each use it in their own check as planned; S8 adds the fluid's (todo `s8-fluid-compare`, inside its `tests/gfx/**`), so criterion 7 covers all four demos.

**Pre-flight amendments (run 2):** S3's `Owns` gains the four files a new `std/gfx/*` module needs (S2's round 2 found them: `src/std-modules.ts`, `bench/instructions-exempt.txt`, the `EXEMPT_LINES` count in `tests/run.js`, `tests/std-panics.json`); `bench/README.md` joins S4's and S7's shared list and S8's `Owns`, since it describes every counted gfx bench.

**Overlap to watch:** open PR #2873 (another run) edits `examples/gfx/demos/harness.ts` and `tests/gfx/checks/swarm.js`, which S8 moves or deletes. Whichever merges second takes in `main` first.

## Out of scope

- Pointer lock, text input and saved games. A twin-stick game aims with an absolute cursor.
- Touch-device vibration (`navigator.vibrate`): not on iOS, and the pad rumble covers the arena.
- A std font or text module. The HUD stays demo-local.
- Storage textures, float render targets, and dispatches between render passes. The fluid works within today's compute model.
- MSAA. The demos get sharpness from native size and supersampled art.
- The Cloudflare setup (WP89 S21).

## Tests

Each stage lists its checks. All new checks are built on `tests/gfx/demo-kit.js` and stay within the per-demo 75 s budget. The pattern is one debug link, 16×9 for behaviour checks, a 64×36 golden, one 320×180 browser-vs-native compare, and mutants on small kernel programs. Every check named by a `docs/security/gfx.md` row fails when that row's guard is removed.

## Verification

Each stage's `verification` line lists its commands. For every stage:

- `node tests/run.js "gfx checks"` locally where a GPU or lavapipe is available, otherwise the CI gfx job;
- `node tests/run.js gfx-demos`;
- `node examples/gfx/demos/build.mjs --check`;
- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`.

S1, S2 and S3 add the runtime checks (`c-symbols`, `budget`, `wasi`) and `node scripts/gen-reference.mjs --check`. S4 and S8 add `node bench/run.mjs --instructions --check`. S8 adds the goldens and nish-cmp checks.
