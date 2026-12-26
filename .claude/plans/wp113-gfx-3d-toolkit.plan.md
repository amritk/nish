---
name: WP113 — a small 3D toolkit for nish/gfx
priority: 410
overview: Puts pictures on 3D shapes, and adds the maths, basic shapes, shader functions and bloom that every 3D program here has had to write for itself. Ends with a gallery demo that uses all of it. No scene graph and no material system.
issue: 4122
stages:
  - id: g3d-s1-images
    title: WP113 S1 — images a 3D shape can sample
    goal: nish/gfx/image makes GPU images from pixels a program holds, with layers, sRGB and repeat, and any pass or mesh draw samples up to four of them, natively and in a browser.
    verification: node tests/run.js gfx && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js ci-scope && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4123
    todos:
      - id: g3d-s1-calls
        content: Add nishPageGfxImageNew and nishPageGfxImageWrite to PAGE_GFX_TEXT in src/features/module-storage/page.ts and to docs/LANGUAGE.md; done when a wasm32 build of a program using nish/gfx/image imports both, and a native build with no shim answers 0 — see WP113 S1
        status: pending
      - id: g3d-s1-module
        content: Write std/gfx/image.ts with GfxImageDesc, gfxImage, gfxImageWrite, gfxImageWriteRect, gfxBindImage and the three queries, and carry the bound images through the command table of std/gfx/pass.ts; done when tests/gfx/image-refuse.ts prints an accept and a refusal for every rule in the table — see WP113 S1
        status: pending
      - id: g3d-s1-native
        content: Create, write and bind the images in runtime/gfx/nish-gfx.c and std/gfx.ts; done when the offscreen run of tests/gfx/image.ts matches tests/gfx/grids/image.txt — see WP113 S1
        status: pending
      - id: g3d-s1-page
        content: Write runtime/page-gfx-image.mjs, loaded only for a module that links nish/gfx/image, and bind its images in runtime/page-gfx.mjs; done when headless Chromium matches the same grid and a page without images does not fetch the file — see WP113 S1
        status: pending
      - id: g3d-s1-record
        content: Add the image calls to docs/security/gfx.md with a check that fails for each guard removed, start docs/guide/using-nish/gfx-images.md, and hand WP111 S17 its texture; done when security-scope passes, the guide's program runs, and issue 3819 has a comment naming the API — see WP113 S1
        status: pending
  - id: g3d-s2-mips
    title: WP113 S2 — images that stay smooth at a distance
    goal: An image gets its smaller copies made on the GPU, in linear light, so a textured floor neither shimmers far away nor blurs at a slant.
    verification: node tests/run.js gfx && node tests/run.js page-sizes && node tests/run.js c-symbols && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4124
    todos:
      - id: g3d-s2-native
        content: Make the levels of a written image in runtime/gfx/nish-gfx.c before the frame's first pass, once a frame however many writes there were; done when the native half of tests/gfx/checks/image-mips.js passes — see WP113 S2
        status: pending
      - id: g3d-s2-page
        content: Do the same in runtime/page-gfx-image.mjs; done when Chromium gives the same grid within the stated tolerance — see WP113 S2
        status: pending
      - id: g3d-s2-samplers
        content: Blend between levels in the samplers at bindings 0 and 14, with anisotropy 8 on 14; done when every existing grid in tests/gfx/grids is unchanged and a slanted stripe pattern keeps its stripes — see WP113 S2
        status: pending
      - id: g3d-s2-guide
        content: Document mips, when to turn them off and what they cost in memory in gfx-images.md; done when the snippets compile — see WP113 S2
        status: pending
  - id: g3d-s3-math
    title: WP113 S3 — turns, cameras, culling and rays
    goal: nish/gfx has the 3D maths a program needs beyond a camera, all of it into arrays the caller owns, with no allocation and no panic site.
    verification: node tests/run.js gfx_math && node tests/run.js gfx_mat4 && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4125
    todos:
      - id: g3d-s3-mat4
        content: Add mat4Orthographic, mat4Rotate, mat4Compose and mat4Invert to std/gfx/mat4.ts and document reversed depth on mat4Perspective; done when tests/link/gfx_mat4 pins each by hand-worked values, natively and on wasm32 — see WP113 S3
        status: pending
      - id: g3d-s3-quat
        content: Write std/gfx/quat.ts over flat arrays with offsets; done when tests/link/gfx_math shows a slerp ends exactly on its inputs, takes the short way round, and agrees with mat4Rotate — see WP113 S3
        status: pending
      - id: g3d-s3-cull
        content: Write std/gfx/cull.ts, with one sphere at a time and four at a time, and use it in bench/realtime/scene.ts in place of the scene's own; done when realtime-bench finds no box missed over 20,000 frames and the draw-data row is no worse outside its band — see WP113 S3
        status: pending
      - id: g3d-s3-ray
        content: Write std/gfx/ray.ts and std/gfx/ease.ts; done when a ray through a known pixel hits a known box, sphere, plane and triangle at the worked distance and dampTo gives one answer at 30, 60 and 144 steps a second — see WP113 S3
        status: pending
      - id: g3d-s3-bench
        content: Add bench/std-gfx-math.ts to the counted runs, take the mat4 line out of bench/instructions-exempt.txt, and extend gfx-math.md; done when instruction-coverage passes with no line for mat4, quat, cull, ray or ease — see WP113 S3
        status: pending
  - id: g3d-s4-shapes
    title: WP113 S4 — basic shapes
    goal: nish/gfx/shapes builds a box, plane, sphere, cylinder, cone and torus with normals and picture coordinates, ready for gfxMesh.
    verification: node tests/run.js gfx && node tests/run.js gfx_shapes && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4126
    todos:
      - id: g3d-s4-module
        content: Write std/gfx/shapes.ts; done when tests/link/gfx_shapes shows, for every shape, unit normals that point out, counter-clockwise triangles, picture coordinates from 0 to 1 and the vertex count its comment states — see WP113 S4
        status: pending
      - id: g3d-s4-draw
        content: Add tests/gfx/checks/shapes.js, which draws each shape with GFX_CULL_BACK; done when a shape with one triangle flipped fails it — see WP113 S4
        status: pending
      - id: g3d-s4-guide
        content: Add shapes to gfx-math.md and reach the module from bench/std-gfx-math.ts; done when the guide's program compiles and instruction-coverage passes with no new exemption — see WP113 S4
        status: pending
  - id: g3d-s5-wgsl
    title: WP113 S5 — shader functions to call from your own shader
    goal: nish/gfx/wgsl gives WGSL functions as strings for tone mapping, sRGB, noise, soft shadows, lighting and bumps, and a program carries only the ones it names.
    verification: node tests/run.js gfx && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4127
    todos:
      - id: g3d-s5-colour
        content: Write std/gfx/wgsl.ts with WGSL_TONE, WGSL_SRGB and WGSL_NOISE; done when tests/gfx/checks/wgsl.js reads each function's values back on both halves and they match a reference written in the check — see WP113 S5
        status: pending
      - id: g3d-s5-light
        content: Add WGSL_LIGHT and WGSL_BUMP; done when the light function gives back no more than it receives at every roughness the check tries, and a flat bump leaves a normal unchanged — see WP113 S5
        status: pending
      - id: g3d-s5-shadow
        content: Add WGSL_SHADOW; done when the edge of a shadow widens with its radius and the middle and the outside stay 0 and 1 — see WP113 S5
        status: pending
      - id: g3d-s5-guide
        content: Write docs/guide/using-nish/gfx-shaders.md with one lit, shadowed, tone-mapped program; done when it runs and a check shows a program that names one string carries none of the others — see WP113 S5
        status: pending
  - id: g3d-s6-bloom
    title: WP113 S6 — bloom in two calls
    goal: nish/gfx/bloom makes bright parts of a frame glow, and the Trails demo uses it with its picture unchanged.
    verification: node tests/run.js gfx && node tests/run.js gfx-demos && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node examples/gfx/demos/build.mjs --check && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4128
    todos:
      - id: g3d-s6-module
        content: Write std/gfx/bloom.ts from the bloom passes of examples/gfx/demos/trails-draw.ts; done when a single bright pixel spreads evenly in tests/gfx/checks/bloom.js and one under the threshold does not — see WP113 S6
        status: pending
      - id: g3d-s6-trails
        content: Use nish/gfx/bloom, WGSL_TONE and WGSL_SRGB in trails-draw.ts and WGSL_TONE in nave-scene.ts and delete their copies; done when tests/gfx/grids/trails.txt, trails-ring.txt and nave.txt are unchanged — see WP113 S6
        status: pending
      - id: g3d-s6-guide
        content: Add bloom to gfx-shaders.md with its cost in targets and draws; done when its program compiles — see WP113 S6
        status: pending
  - id: g3d-s7-demo
    title: WP113 S7 — the courtyard demo
    goal: A courtyard at dusk in the gallery and as a desktop window shows textured shapes, lighting, soft shadows, culling and bloom in one scene.
    verification: node tests/run.js gfx && node tests/run.js gfx-demos && node scripts/security-scope.mjs && node examples/gfx/demos/build.mjs --check && node tests/self/goldens.js && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4129
    todos:
      - id: g3d-s7-scene
        content: Write examples/gfx/demos/courtyard.ts, courtyard-scene.ts and courtyard-run.ts; done when tests/gfx/checks/courtyard.js matches its grid natively and in Chromium and shows no allocation a frame after the first — see WP113 S7
        status: pending
      - id: g3d-s7-page
        content: Add web/courtyard.ts, its gallery-list.mjs entry, tile picture and manifest; done when the gfx-demos check plays it with no script error, a touch drag turns the view, and a tap on a sphere changes that sphere's pixels and a tap beside it does not — see WP113 S7
        status: pending
      - id: g3d-s7-parts
        content: Show that each part is really in use; done when the check fails for an edited copy with any one of the images, bumps, light, shadow, culling, bloom and easing taken out — see WP113 S7
        status: pending
      - id: g3d-s7-guide
        content: Describe the demo in gfx-shaders.md, link it from gfx-math.md and gfx-games.md, and give it a section in docs/security/gfx.md as the other demos have; done when the link check and security-scope pass — see WP113 S7
        status: pending
  - id: g3d-s8-pictures
    title: WP113 S8 — picture files on images
    goal: nish/gfx/picture loads a picture file into an image layer from one source on both targets, decoded by the browser on a page and by std/png on the desktop.
    verification: node tests/run.js gfx && node tests/run.js gfx-demos && node tests/run.js gfx_picture && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js page-sizes && node tests/run.js ci-scope && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4130
    todos:
      - id: g3d-s8-native
        content: Write std/gfx/picture.ts, which reads the file and decodes it with nish/png; done when a loaded PNG gives the same pixels as writing its decoded bytes, and a missing, broken or wrong-sized file ends as GFX_PICTURE_FAILED with a reason — see WP113 S8
        status: pending
      - id: g3d-s8-page
        content: Write std/gfx/picture.wasm32.ts and runtime/page-gfx-picture.mjs, which fetches, decodes and uploads off the frame; done when Chromium draws the same grid from the same PNG as the desktop and the frame loop runs while it loads — see WP113 S8
        status: pending
      - id: g3d-s8-sign
        content: Hang the sign in the courtyard from courtyard-sign.png; done when its grid shows the sign natively and in Chromium, and the demo still plays with the file taken away — see WP113 S8
        status: pending
      - id: g3d-s8-record
        content: Write docs/security/gfx-picture.md and its index row; done when security-scope passes and each limit in the section has a check that fails without it — see WP113 S8
        status: pending
      - id: g3d-s8-guide
        content: Add picture files to gfx-images.md, with what each target can decode; done when its program runs natively and in the page check — see WP113 S8
        status: pending
---

## Context

`nish/gfx` can already draw many meshes at once with depth, shadows and antialiasing ([WP111](../../docs/wp111-realtime-3d-pages.md)). What it lacks showed up when it was read beside three.js 0.188:

- **No pictures on shapes.** `gfxBind` takes render targets only. `gfxAddTexture` is for sprites, whose pixels sit in a storage buffer and not in a GPU texture, so a mesh cannot sample them, repeat them or shrink them smoothly.
- **Little 3D maths.** [std/gfx/mat4.ts](../../std/gfx/mat4.ts) has seven functions. [bench/realtime/scene.ts](../../bench/realtime/scene.ts) writes its own camera, box and culling and uses none of them.
- **The same shader code, again and again.** The ACES tone curve is written out in [trails-draw.ts](../../examples/gfx/demos/trails-draw.ts), [nave-scene.ts](../../examples/gfx/demos/nave-scene.ts) and [raytrace-kernel.ts](../../examples/gfx/demos/raytrace-kernel.ts).

[WP89](wp89-gfx.plan.md) kept a 3D API out of `std/`. WP111 then added meshes. The owner asked for this package on 2026-12-25, so WP89's line no longer holds for what is listed here, and still holds for the rest (**Out of scope**).

## Approach

```mermaid
flowchart LR
  S1[S1 images] --> S2[S2 mips] --> S6
  S5[S5 shader functions] --> S6[S6 bloom] --> S7[S7 courtyard]
  S3[S3 maths] --> S4[S4 shapes] --> S7
  S7 --> S8[S8 picture files]
  P[WP92 S10 std/png] --> S8
```

S1, S3 and S5 can start at once. S8 is last because it alone waits for another package. Every arrow is a wait to start, because the later stage calls or edits what the earlier one adds. S2 before S6 is for one file, `docs/security/gfx.md`.

1. **Functions and flat arrays, not objects per thing drawn.** Everything writes into arrays the caller owns. three.js needed `InstancedMesh` and `BatchedMesh` to get away from an object a mesh; nish starts there.
2. **Pixels go straight to the GPU.** An image write reads the caller's array during the call and keeps no copy, the way `gfxPresentPixels` already does through `nish/gfx/page`. A pool in module storage, as sprites use, would cap all images together at a fixed size and add that size to every program's memory.
3. **Pay for what you import.** Each part is a module of its own. Page code goes in its own file, fetched only when the program links the module.
4. **Both halves or neither.** Every feature gives the same picture natively and in a browser, held to one grid.

### Rules for every stage

- Nothing allocates after `App.setup`, except where a section says so. Nothing panics: every `std/` module here builds under `--deny-panics`.
- A bad argument answers `false` or -1, and in a frame marks the frame not ready, as `nish/gfx/pass` does.
- Page code checks again everything it reads from the module.
- The rows of [bench/realtime](../../bench/realtime/README.md) for encoding, garbage and draw data may not get worse outside their noise band. A stage that changes `runtime/page-gfx.mjs` or `std/gfx.ts` runs them and gives both sides in its PR.
- A new storage name is checked against section 4 of [docs/wp111-realtime-3d-pages.md](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys) and gets a row there.
- Code is written from the published method, in our own structure, and cites it. Nothing is taken from three.js. A stage that does port something meets [.claude/licensing.md](../licensing.md).

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `tests/suite/gfx.js`, `examples/gfx/demos/build.mjs`, `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `bench/instructions-exempt.txt`, `tests/suite/bench.js` (`EXEMPT_LINES`), `docs/wp111-realtime-3d-pages.md` (rows of section 4), `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `tests/runner-costs.json`, `tests/shard-costs.json`, `scripts/old-idioms.txt`, `examples/gfx/demos/gallery-list.mjs`, `tests/std-panics.json` (a new module's row), `bench/README.md` (a new counted run's row).

Three things in those files are not appends, and the stage that needs one may make it:

- **Counts that follow a list.** `EXEMPT_LINES` in `tests/suite/bench.js`, and `GFX_DEMOS_CHECKS` and `GFX_DEMOS_CHECKS_NO_BROWSER` in `tests/suite/gfx.js`. After a conflict the count is worked out again, never picked from one side.
- **S3 only:** the "no function allocates" check in `tests/suite/gfx.js`, which becomes a loop over modules, and the two cull checks of `realtime-bench` in `tests/suite/bench.js`. S4 leaves that loop alone, because a shape is built from new arrays.
- **S1 only:** the `GFX_PASS_TEXELS` row of `docs/wp111-realtime-3d-pages.md`.

`nish/gfx/image`, `wgsl`, `bloom` and `picture` cannot be reached by a counted run, because they need a GPU or hold only strings. Each stage gives its module a line in `bench/instructions-exempt.txt` and raises `EXEMPT_LINES` with it, which the comment above that count allows.

**Generated, never edited by hand, rebuilt by any stage:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`.

## WP113 S1 — images a 3D shape can sample

**Owns:** `std/gfx/image.ts` (new), `std/gfx/pass.ts`, `std/gfx/mesh.ts`, `std/gfx/clock.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gpu/sys.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-image.*` (new), `src/features/module-storage/page.ts`, `src/codegen/emit.ts`, `src/capabilities/c-symbols.ts`, `docs/LANGUAGE.md`, `tests/gfx/checks/image.js` (new), `tests/gfx/checks/{meshes,passes,shadow,present,compute,write,depth,page-files,parts,perf,web,support}.js`, `tests/gfx/image*` (new), `tests/gfx/{passes,meshes,shadow,present,web}-*`, `tests/gfx/start-files.mjs`, `tests/gfx/fake-page.mjs`, `tests/gfx/windows.js`, `tests/gfx/triangle.c`, `tests/gfx/grids/image.txt` (new), `tests/gfx.js`, `tests/suite/ci.js`, `tests/link/gfx_image/**` (new), `tests/link/reject_page_module_user/**`, `scripts/ci-scope.mjs`, `scripts/page-sizes.mjs`, `scripts/build.sh`, `bench/realtime/scene.mjs`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-images.md` (new), `docs/guide/using-nish/gfx-games.md`

**Pre-approved:** `scripts/ci-scope.mjs` — add `runtime/page-gfx-image.mjs` to the list that names `runtime/page-gfx-mesh.mjs`, and nothing else.

```ts
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"

app.setup = (): void => {
  const walls = new GfxImageDesc(512, 512) // sRGB colour
  walls.layers = 2
  IDS[0] = gfxImage(walls)
  gfxImageWrite(IDS[0], 0, brick) // u8[], 4 bytes a pixel, read during the call
  gfxImageWrite(IDS[0], 1, plaster)
}
app.scene = (alpha: f64): void => {
  gfxPass(...)
  gfxBindImage(0, IDS[0]) // slot 0 is @binding(10)
  gfxDrawMesh(shader, mesh, 0, count)
}
```

| Binding | WGSL | Holds |
| --- | --- | --- |
| 10 to 13 | `texture_2d_array<f32>` | the images bound at slots 0 to 3, or a white 1 by 1 placeholder |
| 14 | `sampler` | linear, repeating in both directions |
| 0 | `sampler` | as today: linear, clamped at the edge |

- **Always an array.** An image has `layers`, 1 unless set, and a shader always reads `texture_2d_array`. One draw of many instances can then give each instance its own layer, which matters with 64 draws a frame. One kind of image means one binding type and one way to write it.
- **Formats:** `GFX_FORMAT_RGBA8_SRGB` (the default, for colour), `GFX_FORMAT_RGBA8` (for normals and other data) and `GFX_FORMAT_R8`, new, one byte a pixel (for masks and a glyph atlas). A target may not be `GFX_FORMAT_R8`.
- **`gfxImageWriteRect(image, layer, x, y, width, height, pixels)`** writes part of a layer, which is what a glyph atlas needs each frame. `gfxImageWrite` is the whole layer.
- **`gfxImageWidth(image)`, `gfxImageHeight(image)` and `gfxImageFormat(image)`** answer what an image was made with, or -1 for an unknown one. S8 needs them.
- **When.** `gfxImage` is for `App.setup`. A write is allowed there and in any later hook, and reaches the draws of the frame it is made in.
- **How it crosses.** `PAGE_GFX_TEXT` gains two functions beside `nishPageGfxPresent`, one that makes an image and one that takes a window of `u8[]`. The first takes a `flags` argument that S1 always passes as 0 and S2 uses for mips, so S2 changes no signature. The page supplies them; natively `nish-gfx.c` defines them and the runner lends it the device before `App.setup`, as `nishgfx_frame_bind` does for a frame. A build that is neither gets the weak 0, and `gfxImage` answers -1.
- **On a page the file comes before `setup`.** `gfxImage` answers at once, so `page-gfx.mjs` has to import `page-gfx-image.mjs` before it calls `game.setup`. The mesh file is imported after that call, so its place is not the one to copy. A module links the image file when its layout has the storage `nish/gfx/image` keeps.
- **Reading it back in the pass tables.** `nish/gfx/pass` keeps the four bound images with its other binds, a draw's command carries them, and both runners add them to the key a cached bind group is found by. `gfxPass` clears them, as it clears `gfxBind`.
- **The layout is one for every shader,** so bindings 10 to 14 exist whether or not a shader declares them. If that makes the encoding row worse outside its band, the entries are added only for a program that links `nish/gfx/image`; a shader can only use them through that module.

| Refused | Answer |
| --- | --- |
| a side below 1 or over 8,192, layers below 1 or over 256, or a format not listed | `gfxImage` answers -1 |
| more than 64 images, or images of more than 512 MiB together | `gfxImage` answers -1 |
| an unknown image, a layer or rectangle outside it, or `pixels` of any other length than the rectangle takes | the write answers false and writes nothing |
| a slot outside 0 to 3, or an unknown image other than -1 | `gfxBindImage` answers false and the frame is not ready |

8,192 and 256 are what every WebGPU device allows by default.

- **Checks,** in `tests/gfx/checks/image.js`, as [meshes.js](../../tests/gfx/checks/meshes.js) is built: one grid for both halves with a row each for a layer picked per instance, a repeat past 1, an sRGB grey read back, an R8 mask, a rectangle written over a layer, and a write made in a later frame. `tests/gfx/image-refuse.ts` prints each refusal, and an edited copy with one check gone fails for each.
- **WP111 S17 (#3819) uses this for its glyph atlas,** in place of the texture its first todo asks for. That stage is described only on its issue and is deferred until WP92 S14, so a comment there, posted when this plan was filed, points it here, and this stage adds one with the finished API. It also turns the `GFX_PASS_TEXELS` row in the WP111 note into a pointer to this module.
- **If WP112 S2, WP92 S13 or WP92 S16 lands first** in `runtime/gfx/` or `runtime/page-gfx.mjs`, merge `main` and keep both. They add streams, text input and accessibility, which share no function with this.

## WP113 S2 — images that stay smooth at a distance

**Owns:** `std/gfx/image.ts`, `std/gfx/pass.ts`, `std/gfx.ts`, `std/gpu/sys.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-image.*`, `src/capabilities/c-symbols.ts`, `tests/gfx/checks/image-mips.js` (new), `tests/gfx/checks/{image,passes,meshes}.js`, `tests/gfx/image*`, `tests/gfx/grids/image-mips.txt` (new), `scripts/page-sizes.mjs`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-images.md`

**Starts after** S1.

Without smaller copies of itself, a picture seen far away flickers as the camera moves.

- **`GfxImageDesc.mips`,** true unless set, crosses in the `flags` argument S1 left for it. An image then has every level down to 1 by 1, a third more memory. An atlas turns it off.
- **Made on the GPU,** each level drawn from the one above with a linear sampler, one layer at a time. A write marks its layer; the runner makes the levels of marked layers once, before the frame's first pass. A frame with no write makes none.
- **In linear light.** An sRGB image is read and written through sRGB views, so the average of black and white is 188, not 128.
- **Samplers.** Bindings 0 and 14 blend between levels. Binding 14 also has anisotropy 8, which keeps a floor sharp at a slant. A render target has one level, so nothing that exists changes.
- **Checks,** in `tests/gfx/checks/image-mips.js`: a black and white checker drawn at one pixel reads 188 on both halves; a layer written later has its levels made again and its neighbour's untouched; a fake device counts no level pass in a frame with no write; `mips = false` gives one level.
- If native and Chromium differ on the slanted pattern by more than the grid tolerance, compare that one row within each half (stripes still told apart) instead of across them. The tolerance is not raised.

## WP113 S3 — turns, cameras, culling and rays

**Owns:** `std/gfx/mat4.ts`, `std/gfx/quat.ts` (new), `std/gfx/cull.ts` (new), `std/gfx/ray.ts` (new), `std/gfx/ease.ts` (new), `tests/link/gfx_mat4/**`, `tests/link/gfx_mat4_wasm/**`, `tests/link/gfx_math*/**` (new), `bench/std-gfx-math.*` (new), `bench/run.mjs`, `bench/instructions.json`, `bench/realtime/scene.ts`, `bench/realtime/README.md`, `docs/guide/using-nish/gfx-math.md`

| Module | Functions |
| --- | --- |
| `nish/gfx/mat4` | `mat4Orthographic(out, width, height, near, far)`, `mat4Rotate(out, x, y, z, radians)` about any axis, `mat4Compose(out, x, y, z, q, at, sx, sy, sz)`, `mat4Invert(out, m)`, false for a matrix with no inverse |
| `nish/gfx/quat` | `quatIdentity`, `quatFromAxis`, `quatFromAngles` (yaw, pitch, roll), `quatMultiply`, `quatNormalize`, `quatSlerp`, `quatRotate` (a vector) |
| `nish/gfx/cull` | `frustumPlanes(out, viewProjection)` (24 floats), `frustumSphere(planes, x, y, z, radius)`, `frustumSpheres4(planes, xs, ys, zs, radii, at)`, whose bit k is sphere `at + k` |
| `nish/gfx/ray` | `rayFromScreen(out, inverseViewProjection, x, y, reversed)`, `raySphere`, `rayBox`, `rayPlane`, `rayTriangle`, each the distance or -1 |
| `nish/gfx/ease` | `dampTo(from, to, rate, dt)`, `dampAngle`, `smoothstep` |

- **Everything is `f32` in arrays,** as `mat4` is, except `nish/gfx/ease`, which is `f64` like the time a hook is given. A quaternion is four floats at an offset, so one array holds a whole set of poses.
- **No `Math.acos`.** Nish has none. `quatSlerp` takes its angle from `Math.atan2`, which a probe with the 0.75.0 seed compiled and ran.
- **Reversed depth needs no new function.** `mat4Perspective` with `near` and `far` swapped puts the near plane at 1 and the far plane at 0. The same probe printed 1.0 and 0.0. The parameter's comment, which says `far` is above `near`, and the guide say so, and a test pins it. `frustumPlanes` works for either order, since both keep depth between 0 and 1.
- **`mat4RotateY` stays** as it is, because programs use it. No `X` or `Z` twin is added: `mat4Rotate` covers them.
- **Vectors come back through `out`,** never as an object, so no call allocates. The check "nish/gfx/mat4: no function allocates" in `tests/suite/gfx.js` reads the emitted IR of one module; it becomes a loop that reads the four new ones too, from the build of `tests/link/gfx_math`.
- **`frustumSpheres4` uses `nish:simd`** and answers 0 for a group that runs past an array's end. The guide shows how to pad the last group.
- **The scene is the proof.** `bench/realtime/scene.ts` drops `boxesInView` for `frustumSpheres4`. Two checks in `realtime-bench` guard it. The first, no box missed over 20,000 frames, stays as it is. The second wants the two culls to differ by at most one box a frame and to differ at least once, which is how it knows the switch works; if the new cull agrees with the plain one exactly, that half reads which cull ran from the scene instead. If the new one misses a box or makes the draw-data row worse outside its band, the scene keeps its own, and the README records why.

## WP113 S4 — basic shapes

**Owns:** `std/gfx/shapes.ts` (new), `tests/link/gfx_shapes*/**` (new), `tests/gfx/checks/shapes.js` (new), `tests/gfx/shapes*` (new), `tests/gfx/grids/shapes.txt` (new), `bench/std-gfx-math.*`, `bench/instructions.json`, `docs/guide/using-nish/gfx-math.md`

**Starts after** S3, whose bench and guide page it adds to.

```ts
const ball: GfxShape = sphereShape(0.5, 32, 16)
shapeAttributes(desc)                 // stride 32: place at 0, normal at 1, picture coordinates at 2
IDS[1] = gfxMesh(ball.vertices, ball.indices)
```

- `boxShape(width, height, depth)`, `planeShape(width, depth, columns, rows)`, `sphereShape(radius, around, down)`, `cylinderShape(top, bottom, height, around)`, a cone when `top` is 0, and `torusShape(radius, tube, around, along)`.
- **Eight floats a vertex:** place, normal, picture coordinates. A box has 24 vertices, so each face has its own flat normal and the whole picture.
- Each call makes one `GfxShape` with two arrays, so it belongs in `App.setup`. The comment of each says how many vertices it makes. All meshes of a program share 49,152 floats, 6,144 of these vertices, and the guide says what a sphere takes of it.
- Counts are held to 3 to 256 around and 1 to 256 the other way. A size that is not a positive finite number answers a shape with empty arrays, which `gfxMesh` refuses with -1.

## WP113 S5 — shader functions to call from your own shader

**Owns:** `std/gfx/wgsl.ts` (new), `tests/gfx/checks/wgsl.js` (new), `tests/gfx/wgsl*` (new), `docs/guide/using-nish/gfx-shaders.md` (new)

```ts
import { WGSL_LIGHT, WGSL_SHADOW, WGSL_TONE } from "nish/gfx/wgsl"
const s = new GfxShaderDesc(WGSL_LIGHT + WGSL_SHADOW + WGSL_TONE + MY_SHADER)
```

| String | Functions | From |
| --- | --- | --- |
| `WGSL_TONE` | `gfxToneAces(c)`, `gfxToneReinhard(c, white)` | Narkowicz's fit, already in three demos; Reinhard 2002 |
| `WGSL_SRGB` | `gfxToSrgb(c)`, `gfxFromSrgb(c)` | IEC 61966-2-1 |
| `WGSL_NOISE` | `gfxHash2(p)`, `gfxNoise2(p)`, `gfxNoise3(p)`, `gfxFbm2(p, octaves)` | value noise |
| `WGSL_SHADOW` | `gfxShadowSoft(map, nearer, place, radius)` | percentage-closer filtering, Reeves 1987 |
| `WGSL_LIGHT` | `gfxLight(normal, toEye, toLight, colour, roughness, metal)` | GGX (Walter 2007), height-correlated Smith (Heitz 2014), Schlick 1994 |
| `WGSL_BUMP` | `gfxBump(normal, place, uv, texel)` | a normal map with no stored tangents, from screen derivatives |

- **Plain functions.** No nodes, no materials, no settings object. A program joins the strings it wants in front of its own, and they count against the 64 KiB of `GFX_MAX_SHADER_BYTES`.
- Every name starts `gfx`, so none meets a program's own. Each string stands alone and none needs another. Naming one twice is a WGSL error, which the guide shows.
- The strings hold functions only: no bindings, so a texture or sampler is a parameter.
- **Values are checked, not just pictures.** `tests/gfx/checks/wgsl.js` draws a table of inputs, reads the pixels back natively and in Chromium, and compares them with the same formula written in the check in JavaScript.
- **Unused strings cost nothing.** A probe showed the 0.75.0 seed leaves an unused exported string out of the module. A check pins it.
- `gfxBump` uses derivatives, so it is for a fragment entry only; its comment and the guide say so.

## WP113 S6 — bloom in two calls

**Owns:** `std/gfx/bloom.ts` (new), `examples/gfx/demos/trails*.ts`, `examples/gfx/demos/nave-scene.ts`, `tests/gfx/checks/bloom.js` (new), `tests/gfx/checks/trails.js`, `tests/gfx/checks/nave.js`, `tests/gfx/bloom*` (new), `tests/gfx/grids/bloom.txt` (new), `docs/security/gfx.md`, `docs/guide/using-nish/gfx-shaders.md`

**Starts after** S5, and S2, which edits the same security record.

```ts
gfxBloomSetup(5)                        // in App.setup: levels, 1 to 5
const glow = gfxBloom(hdr, 1.0)         // in a frame, between passes: the source, the threshold
gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
gfxBind(1, hdr)
gfxBind(2, glow)                        // after gfxPass, which clears the binds
gfxDraw(last, 3)                        // your own shader adds the two
```

- The passes are the ones Trails has: a 13-tap halving a level, then a 3 by 3 tent back up, in `GFX_FORMAT_RGBA16F`. The source is our own demo.
- `gfxBloomSetup` declares one target a level, from half size down, and two shaders. `gfxBloom` records `2 * levels - 1` draws. A program has 8 targets and 64 draws in all, and the guide says what is left. A program has one bloom; a second setup answers false.
- It answers the target to add, or -1 with the frame not ready. How strongly to add it is the program's.
- Trails and Nave then lose their copies, and the rows of `docs/security/gfx.md` that name those shaders point at the module. Their grids are not regenerated: a changed grid is a failed stage. `raytrace-kernel.ts` is Nish, not WGSL, and stays.

## WP113 S7 — the courtyard demo

**Owns:** `examples/gfx/demos/courtyard*.ts` (new), `examples/gfx/demos/web/courtyard.ts` (new), `examples/gfx/demos/web/shots/courtyard.jpg` (new), `examples/gfx/demos/web/index.html`, `examples/gfx/demos/web/gallery.mjs`, `tests/gfx/checks/courtyard.js` (new), `tests/gfx/grids/courtyard.txt` (new), `tests/gfx-demos/**`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-shaders.md`, `docs/guide/using-nish/gfx-math.md`, `docs/guide/using-nish/gfx-games.md`

**Starts after** S2, S4 and S6. Its pictures are made in code, and S8 then hangs one loaded from a file.

A stone courtyard at dusk, built like the Nave demo ([nave.ts](../../examples/gfx/demos/nave.ts) and its `-run` and `-scene` files, on the shared harness).

- **What is there:** a tiled floor running into the distance, brick walls, rows of columns, a few polished metal spheres and rough stone blocks, and lamps bright enough to glow.
- **What it uses:** brick, tile and stone images with bumps, made with noise at start, one layer a material; shapes from S4; `gfxLight` from a low sun with one soft shadow map; `frustumSpheres4` over at least 500 objects; bloom, then ACES, into an antialiased picture.
- **How it moves:** it orbits slowly by itself. Drag or touch orbits, the wheel or a pinch zooms, and `dampTo` eases both. A click or tap on a sphere makes it glow, through `rayFromScreen`.
- **On screen:** frame time, and how many objects were drawn of how many there are.
- WP112 S11 and WP92 S17 add gallery entries too. Entries are kept from both sides, and the two pinned counts are worked out again.

## WP113 S8 — picture files on images

**Owns:** `std/gfx/picture.ts` (new), `std/gfx/picture.wasm32.ts` (new), `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-image.*`, `runtime/page-gfx-picture.*` (new), `examples/gfx/demos/courtyard*.ts`, `examples/gfx/demos/web/courtyard.ts`, `examples/gfx/demos/web/courtyard-sign.png` (new), `examples/gfx/demos/web/shots/courtyard.jpg`, `tests/gfx/checks/courtyard.js`, `tests/gfx/grids/courtyard.txt`, `tests/gfx-demos/**`, `docs/security/gfx.md`, `tests/gfx/checks/picture.js` (new), `tests/gfx/checks/page-files.js`, `tests/gfx/picture*` (new), `tests/gfx/grids/picture.txt` (new), `tests/link/gfx_picture*/**` (new), `tests/suite/ci.js`, `scripts/ci-scope.mjs`, `scripts/page-sizes.mjs`, `docs/security/gfx-picture.md` (new), `docs/guide/using-nish/gfx-images.md`

**Pre-approved:** `scripts/ci-scope.mjs` — add `runtime/page-gfx-picture.mjs` to the list that names `runtime/page-gfx-mesh.mjs`, and nothing else.

**Starts after** S7, whose demo it adds to, and after WP92 S10 (#2432), which adds `std/png.ts`.

```ts
const p = gfxLoadPicture(IDS[0], 0, "textures/brick.png") // a picture id, or -1
gfxPictureState(p)  // GFX_PICTURE_LOADING, GFX_PICTURE_READY or GFX_PICTURE_FAILED
gfxPictureError(p)  // "" or the reason
```

- **How a request reaches the page.** Through module storage, with no new host function. `picture.wasm32.ts` keeps `GFX_PICTURES`, eight integers for each of 64 ids (image, layer, state, reason, the file's width and height, and where its path is), and `GFX_PICTURE_PATHS`, 16 KiB of UTF-8. `page-gfx.mjs` loads `page-gfx-picture.mjs` when the layout has `GFX_PICTURES`, once its device and images exist, after `setup` as it does the mesh file; not through `page-parts.mjs`, whose parts are made before there is a device. Before each frame it takes new requests, uploads what has been decoded, and writes the state and a reason code. The module turns the code into the text of `gfxPictureError`.
- **The image is made first,** at the picture's size. A picture of another size fails, with both sizes in the reason; nothing is scaled, so the two targets cannot differ. Until it is ready, the layer holds what it held.
- **On the desktop** the file is read and decoded in the call, with the image's width times height as the decoder's pixel budget. The module reads the width and height from the PNG header itself before it decodes, so a picture of the wrong size fails with both sizes and not as over budget. A path is relative to the working directory. PNG only: another kind fails and says so. This module needs `fs.read`; `nish/gfx/image` still needs nothing.
- **On a page** the path is a URL against the page's own base. The page fetches it and decodes it with `createImageBitmap`, with no colour conversion and no premultiplied alpha, then uploads it between frames. Any kind the browser decodes works, with no 64 KiB limit. The guide says to use PNG where one program serves both.
- **Limits, all on the page:** `http:` and `https:` only and `same-origin` credentials, as [host-fetch](../../docs/security/host-fetch.md) has them; 32 MiB a file, stopped while it is read; at most 4 loads at once and 64 ids; and a load that finishes after the game stopped is dropped.
- **The courtyard gets a painted sign** loaded from `courtyard-sign.png`, a picture made for this repository. The desktop and the page each pass their own path to it, and `build.mjs` serves the file. If it does not load, the sign is a plain board and the demo plays on.
- **Formats.** A picture loads into an RGBA image. `GFX_FORMAT_R8` is refused with -1.
- **Checks:** the same PNG drawn by both halves against one grid, a half-transparent pixel among its colours; a missing file, a broken one, one of the wrong size and one over the limit each fail with their reason; frames keep counting while a slow server holds a load.

## Decisions

- **Approved:** by the owner, 2026-12-25, against main @ 13b6352d518eeb39c7279bcb0e40b2bad31f3c27
- **Started before the sound library finished,** by the owner, 2026-12-26, against main @ 5b49d877bac881cdeb4b56ced46d50e4d80edfd6. The approval had queued it after #3930.
- **Picture files load on both targets.** Asked 2026-12-25: files on both, PNG on the desktop only, or raw pixels only.
- **Picture files come last,** so the demo can use them too and only one stage waits for WP92.
- **The PNG decoder stays in WP92 S10.** The answer above was given with the decoder moving here, because it looked stuck. WP92's run turned out to be live, with that stage third in its queue (#4075), so moving it would have two runs writing one file. S8 waits for it instead.
- **Lighting is included,** as a function to call. Asked 2026-12-25: include it, or only the five kinds of function first listed.
- **A gallery demo proves the parts work together.** Asked 2026-12-25: gallery demo, small example, or neither.
- **Adding the new page files to the list in `scripts/ci-scope.mjs` may merge without asking.** Asked 2026-12-25.
- **Assumed:** the module and function names above, and that images are always arrays.
- **Assumed:** ACES and Reinhard are the two tone curves. AgX and Khronos Neutral come as other projects' code, and their notices would have to ship.
- **Assumed:** the demo is a courtyard, with its pictures made in code.
- **If WP92 S10 has not merged when the other stages are done:** the run closes with S8 open, and `/pickup` takes it later.
- **If a race or a grid fails:** each stage's section says what to keep.

**Run:** merges on its own · report as a file · deadline 16h

## Acceptance

1. A program that makes a two-layer image from its own pixels draws both layers, repeated, on instanced boxes in one draw, and gives the same grid on the desktop and in headless Chromium.
2. A page whose program does not import `nish/gfx/image` fetches no image file, and the encoding, garbage and draw-data rows of `bench/realtime` are no worse than before the package, outside the noise band.
3. A black and white checker drawn at one pixel reads 188 in each channel, within the grid tolerance.
4. `gfxLoadPicture` shows the same PNG on the desktop and on a page. A missing file and a wrong-sized one each end as `GFX_PICTURE_FAILED` with a reason, and no frame is held up on the page.
5. A `--deny-panics` program that calls every function of `nish/gfx/mat4`, `quat`, `cull`, `ray`, `ease` and `shapes` compiles for the desktop and for wasm32.
6. The program in `gfx-shaders.md` runs, and shows a lit, shadowed, tone-mapped shape.
7. The Trails and Nave demos use the shared functions, and their grids are the ones on `main` before this package.
8. The Courtyard demo runs in the gallery and as a desktop window, orbits by mouse and by touch, a tapped sphere glows, and its sign is a picture loaded from a file.
9. **Quality bar.** A 1280 by 720 screenshot of Courtyard shows brick, tile and stone that can be told apart, bumps that catch the light, metal that does not look like stone, soft-edged shadows joined to what casts them, a floor with no shimmer or moiré towards the back, and a glow round the lamps that does not wash out the picture. Nothing is black, stretched or clipped, and the numbers on screen are legible.

## Out of scope

- A scene graph, a material or node system, and an object for each thing drawn.
- Model files (glTF), skeletons and animation, and raising the mesh pool's 49,152 floats.
- GPU timing and draw counters.
- Compressed images, cube maps, 3D images, HDR images, scaling a picture to fit, and unloading an image.
- Reflections, ambient occlusion, temporal antialiasing and other post effects.
- A WebGL fallback, declined in #3795.

## Tests

Each stage names its own. The patterns to copy are [tests/gfx/checks/meshes.js](../../tests/gfx/checks/meshes.js) (one grid, two halves, an edited copy for each refusal), [tests/gfx/checks/shadow.js](../../tests/gfx/checks/shadow.js), [tests/link/gfx_mat4](../../tests/link/gfx_mat4/main.ts) and its wasm twin, and [tests/gfx/checks/nave.js](../../tests/gfx/checks/nave.js) for a demo.

The `gfx` checks need a GPU adapter. In a cloud session, `apt-get install mesa-vulkan-drivers libvulkan1` gives the software one CI uses, and `scripts/fetch-gfx.sh` the libraries; a new grid is made there and read as a picture before it is committed. CI's `gfx (ubuntu-latest, lavapipe)` row is the gate, and its skip count is read: a skip is not a pass.

## Verification

Each stage's `verification` line lists its commands. Every stage also reads CI's `gfx` and `test` rows on its head. A stage that changes a page file or `std/gfx.ts` also runs:

```bash
node bench/realtime/run.mjs
```
