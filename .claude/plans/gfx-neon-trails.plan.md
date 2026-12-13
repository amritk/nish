---
name: gfx neon trails — a 3D HDR-bloom arcade demo, and the std gfx surface it needs
priority: 340
overview: A fifth gallery demo, a 3D neon arena where runners leave glowing trail walls, drawn through an HDR target, a five-level bloom chain and an ACES final pass. What it needs and nish/gfx lacks today lands in std first — a float HDR format, depth, CPU writes into storage at a byte offset, a wider frame uniform, a pixel-ratio cap and a mat4 module.
stages:
  - id: s1-hdr-depth
    title: 'feat(runtime): HDR float targets and depth in nish/gfx/pass'
    goal: A pass can draw into an rgba16float target with a depth attachment, natively and on the web, with depth test and write chosen per shader
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --no-sidecars
    status: pending
    todos:
      - id: s1-format
        content: Add GFX_FORMAT_RGBA16F to std/gfx/pass.ts and carry it through std/gfx.ts, std/gfx.wasm32.ts, runtime/page-gfx.mjs passFormat and runtime/gfx/nish-gfx.c — see HDR targets and depth
        status: pending
      - id: s1-depth
        content: Add a depth attachment to an offscreen target and a per-shader depth mode (off, test, test and write) on both backends — see HDR targets and depth
        status: pending
      - id: s1-refusals
        content: Refuse a depth shader on a target with no depth with a recorded error, and let a depth-off shader draw into a target with depth, each with a check that fails without it — see HDR targets and depth
        status: pending
      - id: s1-checks
        content: Add probe programs under tests/gfx and checks with mutants in tests/gfx/checks/passes.js for a value above 1.0 surviving an RGBA16F target, linear sampling of it, additive blend into it, a nearer fragment winning and a no-write shader leaving depth alone — see HDR targets and depth
        status: pending
      - id: s1-fwidth
        content: Add a check that a fragment shader using fwidth compiles and draws on both backends — see HDR targets and depth
        status: pending
      - id: s1-docs
        content: Document the format and depth in docs/guide/using-nish/gfx-games.md, add their rows to docs/security/gfx.md with the check each cites, and regenerate docs/reference, the self goldens, demos and docs/site/break — see HDR targets and depth
        status: pending
  - id: s2-storage-write
    title: 'feat(runtime): CPU writes into gfx storage, a wide frame uniform and a pixel-ratio cap'
    goal: A program can write floats into a gfxStorage buffer at a byte offset with no allocation, hand a draw more than 16 uniform floats, and cap the device pixel ratio its canvas is backed at
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && node tests/run.js c-symbols && node tests/run.js budget && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --no-sidecars
    status: pending
    todos:
      - id: s2-storage-write
        content: Add gfxStorageWrite to std/gfx/pass.ts, a bounds-checked write of f32 values at a byte offset through one queue write, on both backends — see CPU-written storage, frame uniform, pixel-ratio cap
        status: pending
      - id: s2-wide-uniform
        content: Widen the per-draw uniform past 16 floats without changing any existing shader's layout or golden — see CPU-written storage, frame uniform, pixel-ratio cap
        status: pending
      - id: s2-pixel-ratio
        content: Add a maximum pixel ratio setting to App that runtime/page-gfx.mjs applies when it sizes the canvas backing store and on every resize, and a per-demo cap the gallery page applies — see CPU-written storage, frame uniform, pixel-ratio cap
        status: pending
      - id: s2-checks
        content: Add probes and checks with mutants for a partial write landing only in its range, an out-of-range or misaligned write refused, a write of a storage a compute shader also writes, the wide uniform reaching a shader, the ratio cap holding across a resize, and a count of GPU buffers and textures created that a later check can read — see CPU-written storage, frame uniform, pixel-ratio cap
        status: pending
      - id: s2-docs
        content: Document the three in docs/guide/using-nish/gfx-games.md, add their rows to docs/security/gfx.md with the check each cites, and regenerate docs/reference, the self goldens, demos and docs/site/break — see CPU-written storage, frame uniform, pixel-ratio cap
        status: pending
  - id: s3-mat4
    title: 'feat(runtime): nish/gfx/mat4, column-major 4x4 matrices for a 3D camera'
    goal: A std module gives a program perspective, lookAt, multiply, translate, scale and Y rotation over a caller-owned 16-float array, allocating nothing per call
    verification: node tests/run.js gfx_mat4 && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    status: pending
    todos:
      - id: s3-module
        content: Add std/gfx/mat4.ts with documented functions that write into a caller-owned Float32Array, register it in src/std-modules.ts and list it in bench/instructions-exempt.txt — see The mat4 module
        status: pending
      - id: s3-tests
        content: Add tests/link/gfx_mat4 with expected stdout pinning each function against hand-computed values, and tests/link/gfx_mat4_wasm or the existing wasm32 route so the module is proven on both targets — see The mat4 module
        status: pending
      - id: s3-alloc
        content: Pin that a call allocates nothing with a check that fails when an allocation comes back — see The mat4 module
        status: pending
      - id: s3-docs
        content: Add the guide page docs/guide/using-nish/gfx-math.md with its route and regenerate docs/reference and the self goldens — see The mat4 module
        status: pending
  - id: s4-demo
    title: 'feat(runtime): the neon trails demo, a 3D arena drawn through HDR bloom'
    goal: The gallery has a fifth demo, playable on the web and natively, whose frame is an HDR scene pass with depth, a five-level bloom chain and one ACES final pass, in under ten draws for the static scene
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check && bash scripts/smoke.sh && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --no-sidecars
    status: pending
    todos:
      - id: s4-game
        content: Write examples/gfx/demos/trails-game.ts, the fixed-step game — runners on a grid arena, turning, trail walls, collision, AI opponents, rounds — with no GPU in it — see The demo
        status: pending
      - id: s4-scene
        content: Write examples/gfx/demos/trails-draw.ts, the WGSL and the frame — instanced props and runners from storage, the fwidth grid floor, fog into a gradient sky, the trail ribbon, bloom down and up, ACES and sRGB in the final pass — see The demo
        status: pending
      - id: s4-trail
        content: Keep each runner's trail in a fixed ring inside one storage buffer, appending a segment with one gfxStorageWrite at its byte offset, and prove no buffer is created after setup — see The demo
        status: pending
      - id: s4-entries
        content: Add the native entry examples/gfx/demos/trails.ts with trails-run.ts, the page entry examples/gfx/demos/web/trails.ts with the pixel ratio capped at 1.5, and the DEMOS row in examples/gfx/demos/gallery-list.mjs — see The demo
        status: pending
      - id: s4-checks
        content: Add tests/gfx/checks/trails.js with its grid golden, the browser against native compare and a mutant for each behaviour it is written for, register it in tests/run.js and move the pinned gallery counts — see The demo
        status: pending
      - id: s4-shot
        content: Make examples/gfx/demos/web/shots/trails.jpg with shoot.mjs and rebuild the gallery with node examples/gfx/demos/build.mjs — see The demo
        status: pending
      - id: s4-docs
        content: Add the demo's section to docs/guide/using-nish/gfx-games.md and to docs/security/gfx.md, and regenerate the self goldens — see The demo
        status: pending
  - id: s5-arena-fidelity
    title: 'feat(runtime): the arena shooter drawn in HDR, sharper and with less glow'
    goal: The arena demo draws its scene into an RGBA16F target and presents it through one ACES final pass, with derivative anti-aliased floor lines, sharper shape edges at large windows and smaller, weaker halos, and its game unchanged
    verification: node tests/run.js "gfx checks" && node tests/run.js gfx-demos && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check && bash scripts/smoke.sh && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js && NISH_BOOTSTRAP=build/seed/bin/nish node tests/nish-cmp.js --no-sidecars
    status: pending
    todos:
      - id: s5-hdr
        content: Draw the arena world — floor, lights and every shape — with gfxDraw into a GFX_FORMAT_RGBA16F target in examples/gfx/demos/arena-draw.ts, the shapes as instanced quads read from one CPU-written storage buffer whose fragment shader evaluates the shape distance, with shot, ship-trim and spark cores above 1.0, and present it with one full-screen-triangle pass that applies ACES and sRGB; only the HUD stays in the sprite batch, on the overlay — see The arena in HDR
        status: pending
      - id: s5-glow
        content: Cut the glow — every light's radius and strength and every shape's halo extent and alpha end below main's values, with a check in tests/gfx/checks/arena.js that the 2 s frame's mean brightness over floor cells is lower than main's recorded figure and a mutant restoring main's strengths that fails it — see The arena in HDR
        status: pending
      - id: s5-sharp
        content: Anti-alias the floor grid, the rim and the shape edges with fwidth, with a check in tests/gfx/checks/arena.js that renders the 2 s frame at 1920x1080 and measures the ship outline's 10 to 90 percent ramp at two pixels or fewer, and a mutant widening it that fails — see The arena in HDR
        status: pending
      - id: s5-checks
        content: Regenerate tests/gfx/grids/arena.txt, replace the blend mutants in tests/gfx/checks/arena.js that edit the GFX_FORMAT_SCENE shader string, add mutants for an 8-bit world target and a missing tone map, add a check on S2's created-object count that no buffer or texture is created after the first frame without a resize, and keep the bot round's score, wave and lives checks unchanged — see The arena in HDR
        status: pending
      - id: s5-docs
        content: Rewrite the guide's A neon arena paragraph, the arena card text in examples/gfx/demos/gallery-list.mjs, the header comment of examples/gfx/demos/arena.ts and the arena rows of docs/security/gfx.md for the new frame, reshoot web/shots/arena.jpg with shoot.mjs so that build.mjs --check passes, and regenerate demos and the self goldens — see The arena in HDR
        status: pending
---

## Context

The gallery ([`examples/gfx/demos/`](../../examples/gfx/demos/), built into [`demos/`](../../demos/)) has four demos: a CPU ray tracer, a GPU fluid, an SDF nave and a 2D neon arena shooter. None draws 3D geometry, and none is HDR.

The request is one more gaming demo, built to this spec: an offscreen `rgba16float` scene target with a depth attachment; neon surfaces written above 1.0 so a five-level downsample and upsample bloom picks up only them; ACES tone mapping and sRGB in one final full-screen triangle; procedural geometry and an `fwidth` grid floor with exponential fog into a gradient sky; a trail ribbon kept in a pre-allocated ring buffer written at byte offsets; instanced static props from a storage buffer in under ten draws; one uniform block a frame; and a device pixel ratio clamped to 1.5. Whatever of that `std/` cannot do today is added to `std/`.

What [`std/gfx/pass.ts`](../../std/gfx/pass.ts) has today, and what is missing:

| Need | Today |
| --- | --- |
| Offscreen targets, linear sampling of an earlier target, scaled targets remade on resize | there — `gfxTarget`, `gfxTargetScaled`, `gfxBind` |
| Full-screen triangle with no vertex buffer, instanced draws from storage, additive blend | there — `gfxDraw`, `gfxDrawInstanced`, `gfxStorageBind`, `GFX_BLEND_ADD` |
| `rgba16float` | missing — formats are `GFX_FORMAT_SCENE`, `RGBA8`, `RGBA8_SRGB` |
| Depth attachment, depth test and write | missing |
| CPU write into storage | missing — only `gfxCompute` writes a `gfxStorage` |
| More than 16 uniform floats a draw | missing — binding 4 is `array<vec4<f32>, 4>` |
| Device pixel ratio cap | missing — [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) backs the canvas at the full ratio |
| 4x4 matrices | missing from `std/` |
| `fwidth` in a fragment shader | WGSL goes to the device unchanged, so it should work; no check proves it |

Every `nish/gfx` call exists twice: the native twin [`std/gfx.ts`](../../std/gfx.ts) over [`runtime/gfx/nish-gfx.c`](../../runtime/gfx/nish-gfx.c), and the web twin [`std/gfx.wasm32.ts`](../../std/gfx.wasm32.ts) over `runtime/page-gfx.mjs`. A new call lands in both, with checks on both.

## Approach

- **No mip chain.** The bloom's five levels are five `gfxTargetScaled` targets at divisors 2, 4, 8, 16 and 32 in `GFX_FORMAT_RGBA16F`. With the HDR scene target that is six of the eight targets a program may have, and resize already remakes them. Render-to-mip would add a second way to do the same thing.
- **No vertex or index buffers.** A draw in the pass API takes its positions from `@builtin(vertex_index)`. A box is 36 vertices from a table in the vertex shader, instanced from storage. That meets the spec's intent (the static scene in under ten draws) without `drawIndexed`, which the pass API does not have.
- **HDR by threshold, not MRT.** One colour target; the bloom's first downsample keeps only what is above the threshold.
- **A ring in storage.** The trail is a fixed-size region of one storage buffer per program. `gfxStorageWrite` at a byte offset is the spec's `queue.writeBuffer` at an offset.
- **Two stages for the pass work.** S1 and S2 both edit the same five backend files, so they run one after the other. They are split because each is a full review on its own: S1 changes what a target is, S2 adds new ways data reaches the GPU.
- **Other plans in the same files.** [`wp102-host-socket`](wp102-host-socket.plan.md) (a run in flight) edits `runtime/page-gfx.mjs` and `gfx-games.md`; [`wp92-ui`](wp92-ui.plan.md) S13 and [`wp99-native-interop`](wp99-native-interop.plan.md) S12 will edit `runtime/gfx/**`. None is a design conflict; a textual one is merged by the stage's worker, with the generated files regenerated.
- **A game of its own.** The demo takes the spec's techniques. It copies no existing game's name, characters, art, levels or look.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/shard-costs.json`, `scalar.config.json` (a guide route). Named exceptions in `tests/run.js`: S3 raises the pinned `EXEMPT_LINES`, S4 raises the pinned `GFX_DEMOS_CHECKS` and `GFX_DEMOS_CHECKS_NO_BROWSER` counts, and S1 and S2 may raise a pinned count in the `gfx` section when their checks add to it.

**Generated (regenerate, never hand-edit):** `tests/self/goldens/**`, `docs/reference/**`, `docs/IR_COOKBOOK.md`, `examples/break-web/help.ts`, `docs/site/break/**`, `demos/**`, `scalar.config.json` routes written by `gen-reference.mjs`, and the `std/<file>.ts:LINE:COL` pins in `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics`, `tests/wordings/*.err` and `docs/reference/diagnostics/`.

## HDR targets and depth

**Owns:** `std/gfx/pass.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gpu/sys.ts`, `runtime/page-gfx.mjs`, `runtime/gfx/**`, `tests/gfx/**`, `tests/gfx-demos/**`, `tests/runtime-budgets.js`, `src/c-symbols.ts`, `docs/wp7-runtime.md`, `docs/wp89-gfx.md`, `docs/security/gfx.md`, `docs/security/README.md`, `docs/guide/using-nish/gfx-games.md`

Stage `s1-hdr-depth`. Read [`docs/security/README.md`](../../docs/security/README.md) first: this is attacker-facing runtime code with a record.

- **Format.** `GFX_FORMAT_RGBA16F` beside the three existing constants. It is a legal format for `gfxTarget`, `gfxTargetScaled` and a shader's declared format, never for the scene target. WebGPU's `rgba16float` is renderable, blendable and filterable with no feature, so the existing linear sampler and `GFX_BLEND_ADD` apply to it unchanged.
- **Depth.** A target may be made with a `depth24plus` attachment the same size as its colour, remade with it on resize. A shader declares one of three depth modes: off (today's behaviour, and the default of every existing call), test, or test and write. Compare is `less`; `GFX_LOAD_CLEAR` clears depth to 1.0. The exact spelling (new functions beside `gfxTarget` and `gfxShaderBlend`, or a flags argument) is the worker's, with one constraint: no existing call changes meaning, and no existing golden under `tests/gfx/grids/` moves.
- **Refusals.** A shader with a depth mode drawn into a target with no depth is refused the way a format mismatch is refused today. A shader with depth off drawn into a target with depth works: it neither tests nor writes depth (S4's sky is this draw). Each has a check that fails when it is removed.
- **`fwidth`.** One probe whose fragment shader uses `fwidth` to draw an anti-aliased line, checked on native and in the browser.
- **Budgets.** A growth of `nish-gfx.c`'s `.text` moves its ceiling in `tests/runtime-budgets.js` and its row in `docs/wp7-runtime.md`; a new libc call is reserved in `src/c-symbols.ts`. If `src/c-symbols.ts` changes, also run `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`.
- **Record.** Each new row in `docs/security/gfx.md` cites the check that fails without it; a limit no check reaches goes under open findings.

The native gfx lane does not run in a worker's container (no Vulkan adapter, exit 77 is a skip). CI's `gfx (ubuntu-latest, lavapipe)` job is the evidence for the native half: read its summary for the skip count.

## CPU-written storage, frame uniform, pixel-ratio cap

**Owns:** `std/gfx/pass.ts`, `std/gfx/scale.ts`, `std/gfx/clock.ts`, `runtime/page-gfx.d.ts`, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/build.mjs`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gpu/sys.ts`, `runtime/page-gfx.mjs`, `runtime/gfx/**`, `examples/gfx/demos/web/gallery.mjs`, `tests/gfx/**`, `tests/gfx-demos/**`, `tests/runtime-budgets.js`, `src/c-symbols.ts`, `docs/wp7-runtime.md`, `docs/wp89-gfx.md`, `docs/security/gfx.md`, `docs/security/README.md`, `docs/guide/using-nish/gfx-games.md`

Stage `s2-storage-write`. Starts after `s1-hdr-depth` merges: same files.

- **`gfxStorageWrite(storage, byteOffset, data, count)`.** Writes `count` f32 values from a caller-owned `Float32Array` into a `gfxStorage` buffer at `byteOffset`. The offset is a multiple of 4 and the range lies inside the buffer, or the call is refused and recorded like the pass API's other refusals; it never clamps silently. The pass API records commands and replays them after the hook returns, so a write is recorded too: the call copies its floats into a staging area allocated once at setup, with a fixed per-frame byte cap (a constant, with a check that a write past it is refused), and takes one command slot. The replay performs each write as one queue write, in recorded order, before the pass that follows it. It creates no buffer, and the caller may reuse its array as soon as the call returns. A storage a `gfxCompute` shader also writes may be written too. The native buffer gets the copy-destination usage the web one already has (`runtime/page-gfx.mjs`, where storage buffers are made).
- **Wide uniform.** Today a draw gets 16 floats at binding 4. The demo needs a view-projection matrix (16), a camera position, time, fog and target size, so about 32. Widen what a draw can set to at least 32 floats. Existing shaders declare `array<vec4<f32>, 4>` and must keep working with no edit, and no existing grid golden may move.
- **Pixel-ratio cap.** A setting on `App` (web twin and native twin, the native one stored and unused if the window system gives no ratio) that `runtime/page-gfx.mjs` applies where it computes the backing size, so the canvas is backed at `min(devicePixelRatio, cap)`, on the first frame and in `followResize`. The setting takes the one free `GFX_APP` slot in `std/gfx/clock.ts` and a field in `GfxOptions` (`runtime/page-gfx.d.ts`). The default is no cap, so the four existing demos do not move. The gallery page sizes its canvas in `backing()` before a demo's module is loaded, so there the cap comes from an optional `maxPixelRatio` field on the demo's `DEMOS` row in `gallery-list.mjs`, which `gallery.mjs` applies; S2 adds the field and its check, S4 sets it on its row.
- **Creation count.** A count of GPU buffers and textures created, readable by a check (through the device wrapper the browser guards already use, and the native shim's equivalent), so S4 can prove nothing is created between frames.
- **Checks.** Each bullet above has a check with a mutant: a write lands in its range and nowhere else; an out-of-range write and a misaligned one are refused; the wide uniform's last float reaches a fragment; the cap holds on the first frame and after a resize.

## The mat4 module

**Owns:** `std/gfx/mat4.ts`, `src/std-modules.ts`, `tests/link/gfx_mat4*/**`, `bench/instructions-exempt.txt`, `docs/guide/using-nish/gfx-math.md`

Stage `s3-mat4`. Runs beside S1 and S2; shares no file with them.

`nish/gfx/mat4`: column-major 4x4 matrices in a caller-owned `Float32Array` of 16, matching WGSL's `mat4x4<f32>` memory layout and WebGPU's clip space (depth 0 to 1). Each function writes into an `out` array and returns nothing, so a frame allocates nothing.

```ts
export function mat4Identity(out: Float32Array): void
export function mat4Perspective(out: Float32Array, fovY: f32, aspect: f32, near: f32, far: f32): void
export function mat4LookAt(out: Float32Array, eyeX: f32, eyeY: f32, eyeZ: f32, atX: f32, atY: f32, atZ: f32): void // up is +Y
export function mat4Multiply(out: Float32Array, a: Float32Array, b: Float32Array): void // out may not alias a or b
export function mat4Translate(out: Float32Array, x: f32, y: f32, z: f32): void
export function mat4Scale(out: Float32Array, x: f32, y: f32, z: f32): void
export function mat4RotateY(out: Float32Array, radians: f32): void
```

- An array shorter than 16 is a proven bound or a refusal, never an unproven index: `node tests/run.js performance` fails on an index `src/bounds.ts` cannot prove in `std/` code the compiler reaches, and a `--deny-panics` caller must be able to use the module.
- Every export has a doc comment with `@param` per parameter (`node scripts/gen-reference.mjs --check`).
- `src/std-modules.ts` lists the module. That is a `src/` edit: run `performance`, `wasi`, the self goldens update and nish-cmp, and add `DECLARED` entries only if a corpus program's IR moves.
- The "allocates nothing" claim names its pin: a `tests/link/gfx_mat4` case or `tests/run.js` check that fails when an allocation comes back.
- The guide gets a new page `docs/guide/using-nish/gfx-math.md` with its route in `scalar.config.json`, because `gfx-games.md` belongs to S1 and S2 while this stage runs.
- Every `std/gfx/*.ts` module is listed in `bench/instructions-exempt.txt`; add this one, and raise the pinned `EXEMPT_LINES` in `tests/run.js` by the lines added.

## The demo

**Owns:** `examples/gfx/demos/trails*.ts`, `examples/gfx/demos/web/trails.ts`, `examples/gfx/demos/web/shots/trails.jpg`, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/web/gallery.mjs`, `examples/gfx/demos/hud.ts`, `examples/gfx/demos/harness.ts`, `examples/gfx/demos/cli.ts`, `examples/gfx/demos/shoot.mjs`, `examples/gfx/demos/build.mjs`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`, `scripts/smoke.sh`

Stage `s4-demo`. Starts after `s2-storage-write` and `s3-mat4` merge: it is written against their API.

**The game.** A square neon arena seen from a chase camera behind the player's runner. Runners move at constant speed along grid lines and turn left or right in quarter turns; each leaves a wall of light behind it; touching a wall or the arena edge ends that runner; the last one moving takes the round. Three AI opponents. Keyboard (A/D or arrows), gamepad and a touch control through [`std/gfx/actions.ts`](../../std/gfx/actions.ts) and [`std/gfx/touch.ts`](../../std/gfx/touch.ts), as the arena demo does. The simulation is fixed-step and deterministic from a seed, with no GPU call in `trails-game.ts`, so the checks can step it headless.

**The frame**, in order:

| Pass | Target | Draws |
| --- | --- | --- |
| Scene | HDR `RGBA16F` + depth | sky (full-screen triangle, gradient), floor (one quad, `fwidth` grid lines, micro-grain, exponential fog), props (one instanced draw — towers, barriers, beacons, pads, as boxes from storage), runners (one instanced draw), trails (one instanced draw, depth test without write, additive) |
| Bloom down | five `RGBA16F` scaled targets, divisors 2 to 32 | a 13-tap downsample each; the first applies the brightness threshold |
| Bloom up | back up the chain | a tent upsample each, additive |
| Final | the scene target | one full-screen triangle — scene plus bloom, ACES filmic, sRGB |

- Ordinary surfaces write colour in 0 to 1. Grid lines, runner trims, pads and trails write 1.5 to 4.0, so only they pass the threshold.
- The trail's fragment shader uses the ribbon's vertical coordinate: white-hot at the base and top edges, translucent emissive colour between.
- The static scene (sky, floor, props) is under ten draws, and the whole frame's draw count is pinned by a check.
- One wide uniform a frame carries the view-projection matrix (from `nish/gfx/mat4`), camera position, time, fog and target size. `draw` allocates nothing: every array is made in setup.
- **Trail ring.** Each runner owns a fixed range of segments in one storage buffer. A turn or a step past the segment length appends one segment with one `gfxStorageWrite` at `(base + head) * segmentBytes`; the head wraps. A check reads S2's creation count and fails if a buffer or texture is created between two frames with no resize; across one resize it expects exactly the scene target, its depth and the five bloom targets remade (the bloom chain is offscreen HDR, so the spec's "only the HDR and depth textures" covers it). A mutant that rewrites the whole buffer each frame fails the write-size check.
- **Tone mapping.** The final pass applies ACES, and the colour is sRGB-encoded exactly once: by the target where the scene target is an sRGB format, in the shader where it is not, the convention `arena-draw.ts` follows. A check pins a mid-grey through the final pass.
- **Pixel ratio.** `web/trails.ts` sets the cap to 1.5 on its `App`, and its `DEMOS` row carries `maxPixelRatio: 1.5` for the gallery page. The other four demos stay uncapped.
- **Limits.** The frame stays inside the pass API's limits (8 targets, 16 shaders, 64 draws a frame, 64 KiB of WGSL). If one is too low, raising it is not this stage's: open the PR with `Blocked:`.

**Gallery.** A `DEMOS` row in `gallery-list.mjs` (name `trails`), the screenshot from `shoot.mjs`, and `node examples/gfx/demos/build.mjs`, which writes `demos/trails.mjs`, `demos/trails.wasm`, `demos/shots/trails.jpg`, `demos/index.html` and `demos/manifest.json`.

**Checks**, mirroring [`tests/gfx/checks/arena.js`](../../tests/gfx/checks/arena.js): the 64x36 grid golden from a fixed seed and step count, one 320x180 browser against native compare, and one mutant per behaviour the check file is written for (the threshold, the fog, the trail ring's wrap, the depth mode of the trail, the pixel-ratio cap, the draw count). A guard no mutant fails is recorded as untested in `docs/security/gfx.md`.

**Docs.** A section in `docs/guide/using-nish/gfx-games.md` after the arena's, showing the frame's passes with real code from the demo, and the demo's section in `docs/security/gfx.md`.

## The arena in HDR

Asked for after sign-off: "give our arena shooter more fidelity and less glow", "and hdr as well". Today (main c47c0cf1) `arenaDrawScene` draws one pass into the 8-bit `GFX_TARGET_SCENE`: a floor triangle, then up to 40 alpha-blended light quads (ship radius 110 strength 0.35, shots 70 and 0.4, enemies 60 and 0.2, [arena-draw.ts](examples/gfx/demos/arena-draw.ts) lines 767, 775 and 788; sparks are sprites with no light), then atlas sprites whose 64-texel cells bake a halo (`GLOW` 0.1, alpha 0.45). Nothing exceeds 1.0, the floor lines are anti-aliased by a hand-computed `1/zoom` width, and sprites never scale past 1.

The stage keeps [arena-game.ts](examples/gfx/demos/arena-game.ts) byte-identical: the bot round still ends on score 12500, wave 11, 3 lives. It changes only how the frame is drawn:

- The world goes into an offscreen `GFX_FORMAT_RGBA16F` target (S1). A `SpriteBatch` can only draw into the 8-bit scene target (`GfxScene.record`, [std/gfx.ts](std/gfx.ts) line 2092), so the ship, enemies, shots and sparks leave the batch: each frame writes one instance row per shape into a storage buffer with `gfxStorageWrite` (S2) and one instanced `gfxDraw` evaluates the shape's distance in the fragment shader. That is also what makes the edges sharp at any window size, and it retires the atlas. Ordinary surfaces stay in 0 to 1; shot cores, the ship's trim and sparks emit above 1.0. One final full-screen-triangle pass applies ACES and the sRGB encode. The HUD stays in the batch on `GFX_FRAME_OVERLAY`, drawn on the window after every pass, so its text stays exact. No `std/` file changes in this stage.
- Less glow. Every light's radius and strength, and each shape's halo extent and alpha, end lower than main's figures above. No bloom is required; if one is used it takes only values above 1.0 at a low strength, so the floor and the walls do not bloom. The worker records main's and the new figures in the PR.
- Sharper. The grid, the rim and the shape edges use `fwidth`, and a check measures the ship outline's ramp at 1920x1080.
- Nothing is created per frame: the HDR target and any bloom targets are made once and again only on a resize (S2's created-object count).

**Owns:** `examples/gfx/demos/arena-draw.ts`, `examples/gfx/demos/arena-run.ts`, `examples/gfx/demos/arena.ts`, `examples/gfx/demos/arena-post.ts`, `examples/gfx/demos/web/arena.ts`, `examples/gfx/demos/web/shots/arena.jpg`, `examples/gfx/demos/shoot.mjs`, `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/harness.ts`, `bench/gfx-arena/**`, `bench/README.md`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `tests/compat-erasure.js`, `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/security/README.md`

**Starts after S4 merges**, because both rewrite the guide page, `docs/security/gfx.md` and `tests/gfx/**`, and so that it can copy the bloom and ACES WGSL S4 lands.

## Out of scope

- Mip-mapped textures, render-to-mip, multiple render targets, vertex and index buffers in the pass API, and `drawIndexed`. The Approach says how the demo does without each.
- Shadows, PBR, loaded models and image textures.
- A cap on the four existing demos' pixel ratio, or any change to what break, scroller and raytrace draw. The arena's frame changes in S5; its game does not.
- The low-level `nish/gpu` modules ([`std/gpu/`](../../std/gpu/)), beyond `std/gpu/sys.ts` declarations the native shim needs.
- Audio for the demo beyond what `nish/synth` gives in a few lines; none is required.
- Recreating any existing game.

## Tests

- S1, S2: new probes beside [`tests/gfx/passes.ts`](../../tests/gfx/passes.ts) and its native twin, checks and mutants in [`tests/gfx/checks/passes.js`](../../tests/gfx/checks/passes.js), browser guards beside [`tests/gfx/web-guards.mjs`](../../tests/gfx/web-guards.mjs).
- S3: `tests/link/gfx_mat4/` with `expected.out`.
- S4: `tests/gfx/checks/trails.js`, `tests/gfx/grids/trails.txt`, the gallery checks in [`tests/gfx-demos/check.mjs`](../../tests/gfx-demos/check.mjs).

## Verification

Per stage, its `verification` line. For every stage before a push: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-reference.mjs --check`, `node tests/self/goldens.js --update` with the diff read, and `node examples/gfx/demos/build.mjs --check`. The full suite, and the native gfx lane, are CI's.
