---
name: WP114 — big 3D scenes and moving characters for nish/gfx
priority: 420
overview: Lets a nish/gfx game draw a scene the size of a real one. Meshes go straight to the GPU instead of through a fixed 256 KiB pool, a frame holds 256 draws instead of 64, characters move on skeletons, a mesh can change shape every frame, and a page game can keep a save. Ends with a scene of that size, measured.
stages:
  - id: big3d-s1-meshes
    title: WP114 S1 — meshes that go straight to the GPU
    goal: A program holds up to 1,024 meshes and 192 MiB of vertices and indices, sent to the GPU as they are declared, natively and in a browser, and a program that draws no mesh pays nothing for it.
    verification: node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s1-calls
        content: Add nishPageGfxMeshNew, nishPageGfxMeshVertices and nishPageGfxMeshIndices to PAGE_GFX_TEXT in src/features/module-storage/page.ts and to docs/LANGUAGE.md; done when a wasm32 build of a program using nish/gfx/mesh imports all three and a native build with no shim answers 0 — see WP114 S1
        status: pending
      - id: big3d-s1-module
        content: Make gfxMesh in std/gfx/mesh.ts send its arrays in windows of 65,536 elements and delete GFX_MESH_POOL and GFX_MESH_INDICES; done when tests/gfx/meshes-refuse.ts prints an accept and a refusal for every rule in the table, through the stand-in page file refusalRun writes — see WP114 S1
        status: pending
      - id: big3d-s1-native
        content: Hold the mesh buffers in runtime/gfx/nish-gfx.c and draw from them in std/gfx.ts; done when every existing mesh, depth and shadow grid is unchanged and tests/gfx/meshes-big.ts matches its grid offscreen — see WP114 S1
        status: pending
      - id: big3d-s1-page
        content: Load runtime/page-gfx-mesh.mjs before setup and hold the mesh buffers there; done when headless Chromium matches the same grid with --memory pinned and a 1 MiB exchange area — see WP114 S1
        status: pending
      - id: big3d-s1-record
        content: Update the mesh section of docs/security/gfx.md with a check that fails for each guard removed, the storage rows of docs/wp111-realtime-3d-pages.md and the limits in the guide; done when security-scope passes and no page still says 49,152 — see WP114 S1
        status: pending
  - id: big3d-s2-draws
    title: WP114 S2 — 256 draws a frame
    goal: A frame records up to 256 draws and 1,024 commands, and a frame that uses few costs what it does today.
    verification: node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s2-limits
        content: Raise GFX_MAX_DRAWS to 256 and GFX_MAX_COMMANDS to 1,024 with their storage in std/gfx/pass.ts, std/gfx.ts and runtime/page-gfx.mjs; done when tests/gfx/passes-full.ts draws a frame of exactly both and passes-caps.ts is refused one past each — see WP114 S2
        status: pending
      - id: big3d-s2-upload
        content: Make writePassUniforms in std/gfx.ts write only the slots a frame used; done when it calls nishgfx_queue_write_f32_first with 64 floats a draw and the native half of passes-full.ts still shows its 256th draw — see WP114 S2
        status: pending
      - id: big3d-s2-prose
        content: Correct every sentence that says 64 draws or 256 commands in docs/guide, docs/security/gfx.md and the comments of std/gfx; done when a grep for both finds only history — see WP114 S2
        status: pending
  - id: big3d-s3-skins
    title: WP114 S3 — characters that move on a skeleton
    goal: nish/gfx/skin poses skeletons into one block of joint matrices that a vertex shader reads, so many skinned characters share a mesh and a draw, with nothing allocated in a frame.
    verification: node tests/run.js gfx && node tests/run.js gfx_skin && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s3-module
        content: Write std/gfx/skin.ts with gfxSkeleton, gfxSkinPose, gfxPoseMix, gfxSkinJoint and WGSL_SKIN; done when tests/link/gfx_skin prints joint places that match hand-worked ones and builds under --deny-panics for the desktop and wasm32 — see WP114 S3
        status: pending
      - id: big3d-s3-runners
        content: Add binding 15 to pass_layout in runtime/gfx/nish-gfx.c and to the group layout in runtime/page-gfx.mjs, bind the joint block from std/gfx.ts and the page, and write only the joints a frame used; done when tests/gfx/skin.ts matches one grid on both halves — see WP114 S3
        status: pending
      - id: big3d-s3-count
        content: Add bench/std-gfx-skin.ts with a row in bench/instructions.json and extend the allocation check in tests/suite/gfx.js to nish/gfx/skin; done when both run in CI — see WP114 S3
        status: pending
      - id: big3d-s3-guide
        content: Write docs/guide/using-nish/gfx-characters.md with its route and add the joint block to docs/security/gfx.md; done when the guide's program runs and security-scope passes — see WP114 S3
        status: pending
  - id: big3d-s4-moving
    title: WP114 S4 — meshes that change every frame
    goal: A mesh declared as changing takes new vertices in any frame, for cloth, ribbons, water and trails, without a storage buffer or a second copy.
    verification: node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s4-calls
        content: Add gfxMeshMoving and gfxMeshWrite to std/gfx/mesh.ts over S1's vertex call; done when tests/gfx/meshes-refuse.ts covers each refusal in the table — see WP114 S4
        status: pending
      - id: big3d-s4-halves
        content: Let only a changing mesh be written after setup in runtime/gfx/nish-gfx.c and runtime/page-gfx-mesh.mjs; done when a ribbon that moves between two frames matches one grid on both halves and a write to a fixed mesh is refused by the page itself — see WP114 S4
        status: pending
      - id: big3d-s4-guide
        content: Add a waving ribbon to the meshes section of gfx-games.md and a row for the write to docs/security/gfx.md; done when the snippet compiles and security-scope passes — see WP114 S4
        status: pending
  - id: big3d-s5-save
    title: WP114 S5 — nish/host/save, a save the page keeps
    goal: A program built for a page reads back up to 16 KiB of text it saved on an earlier visit, under a name the page chose, and carries on when the browser will not store anything.
    verification: node tests/run.js host-save && node tests/run.js host-fetch && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js ci-scope && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s5-module
        content: Write std/host/save.wasm32.ts and its native twin std/host/save.ts; done when tests/link/std_host_save prints SAVE_UNSUPPORTED natively and both twins export the same names — see WP114 S5
        status: pending
      - id: big3d-s5-page
        content: Write runtime/page-save.mjs and its .d.ts, with one entry in runtime/page-parts.mjs; done when a Chromium run saves, reloads and reads the text back under startGame and startGfx, and a page without the module never fetches the file — see WP114 S5
        status: pending
      - id: big3d-s5-record
        content: Write docs/security/host-save.md with its index row, cover both halves in scripts/security-scope.mjs and add the module to browser-games.md; done when security-scope fails with the record's scope row removed — see WP114 S5
        status: pending
  - id: big3d-s6-measure
    title: WP114 S6 — a full-size scene, measured
    goal: A scene the size of a real game's runs on both halves, with its frame, its garbage and its start timed by bench/realtime and a budget set for each.
    verification: node tests/run.js realtime-bench && node tests/run.js gfx && node bench/realtime/run.mjs --only big && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    todos:
      - id: big3d-s6-scene
        content: Write bench/realtime/big.ts to the counts in the table and tests/gfx/checks/big.js over it; done when the scene matches one grid natively and in Chromium with --memory 32, and the check reads the counts back from a running frame — see WP114 S6
        status: pending
      - id: big3d-s6-rows
        content: Add the big group of rows and their budgets to bench/realtime/rows and its README; done when the group runs and the README holds five rounds of readings — see WP114 S6
        status: pending
      - id: big3d-s6-fix
        content: Bring each row that misses its target inside it, or record the cause; done when no big row is over without a written reason — see WP114 S6
        status: pending
---

## Context

`nish/gfx` can draw indexed, instanced meshes with depth, shadows and antialiasing ([WP111](../../docs/wp111-realtime-3d-pages.md)), and WP113 (#4122) adds images, 3D maths, shapes and bloom. Neither lets a program draw a scene the size of a finished game. That showed when a working three.js platformer was measured for a move to Nish:

| | The game, on a phone | Nish today |
| --- | --- | --- |
| Vertices | 748,000 in 484 meshes | 49,152 floats in 256 meshes, about 6,100 vertices of 8 floats |
| Indices | 994,000 | 32,768 |
| Largest mesh | 21,084 vertices | about 6,100 |
| Draws in the busiest frame | 118 | 64 |
| Characters on skeletons | 18, of 17 joints | no skeleton support |
| A mesh that changes each frame | a scarf | `gfxMesh` runs in `App.setup` only |
| Best times and unlocked outfits | kept in `localStorage` | no way to keep anything |

Why each limit is there:

- **Meshes** pass through `GFX_MESH_POOL` and `GFX_MESH_INDICES` in [std/gfx/mesh.ts](../../std/gfx/mesh.ts), 256 KiB of fixed module storage. Raising the constants would add the new size to the memory of every program that draws a mesh.
- **Draws** are held to 64 by `GFX_MAX_DRAWS` and the 16 KiB of `GFX_PASS_UNIFORMS` in [std/gfx/pass.ts](../../std/gfx/pass.ts).
- **Skeletons, and a larger pool,** are named out of scope by WP113.
- **Saves** went when WP111 S13 (#3801) was dropped. That decision was about text and menus, which `std/ui` draws. Saved values were one line of the same stage.

## Approach

```mermaid
flowchart LR
  A[WP113 S1 and S2 images] --> S1[S1 meshes to the GPU] --> S2[S2 256 draws] --> S3[S3 skeletons] --> S4[S4 moving meshes] --> S6[S6 full-size scene]
  B[WP113 S3 maths] --> S3
  S5[S5 saves]
```

S5 can start at once. S1 waits for WP113 S1 (#4123) and S2 (#4124). S1 of that plan builds the way of handing arrays to the GPU that this S1 copies, and both edit the runner, the page file and `nish-gfx.c`. S2, S3 and S4 each edit `std/gfx.ts` and the page file after the one before.

WP113's other stages can run beside this plan. S6 and S7 there meet it only in different sections of `docs/security/gfx.md` and `gfx-games.md`. S8 there (#4130), which waits for WP92, also edits `runtime/page-gfx.mjs` and adds a line to `scripts/ci-scope.mjs`, as S5 here does. Whichever lands second merges `main` and keeps both.

1. **Send it, do not store it.** `gfxMesh` lends the caller's arrays to the runner during the call, as `gfxPresentPixels` does through `nish/gfx/page` and as WP113 S1 does for images. The two pools go away, so a program that draws a mesh uses 256 KiB less memory than now.
2. **The same calls.** `gfxMesh` and `gfxDrawMesh` keep their names, arguments and answers. A program that works today needs no change.
3. **One block of joints a frame.** Every character's joints sit in one uniform block and an instance says where its own start. One draw can then hold a crowd in different poses, and the block works in a vertex shader on every WebGPU device, which a storage buffer does not.
4. **Both halves or neither.** Every graphics feature gives the same picture natively and in a browser, held to one grid.

### Rules for every stage

- Nothing allocates after `App.setup`. Nothing panics: every `std/` module here builds under `--deny-panics`.
- A bad argument answers `false` or -1, and in a frame marks the frame not ready, as `nish/gfx/pass` does.
- Page code checks again everything it reads from the module.
- The `encoding`, `garbage`, `draw-data` and `first-paint` rows of [bench/realtime](../../bench/realtime/README.md) may not get worse outside their noise band. S1 to S4 run them against `main` and give both sides in the PR.
- A new storage name is checked against [section 4 of the WP111 note](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys) and gets a row there.
- **Page files have ceilings that these stages will pass.** `page-gfx-mesh.mjs` measures 2,275 bytes of 2,343 and `page-gfx.mjs` 25,497 of 26,261 ([scripts/page-sizes.mjs](../../scripts/page-sizes.mjs)). A stage that needs more raises that file's one line to its new size plus 3 percent, as the note's section 6 says, and gives both sizes in its PR. S5 adds a line for its new file. No stage owns the file, and a conflict is settled by measuring again.
- `runtime/gfx/nish-gfx.c` has no `.text` ceiling. A stage that grows it states the size before and after in its PR.
- Methods are written from the published idea in our own structure. Nothing is taken from three.js.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `docs/wp111-realtime-3d-pages.md` (rows of sections 4 and 6), `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `bench/instructions-exempt.txt`, `tests/suite/bench.js` (`EXEMPT_LINES`), `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `scripts/old-idioms.txt`. A count that follows a list, `EXEMPT_LINES` among them, is worked out again after a conflict and never picked from one side.

**Generated, never edited by hand, rebuilt by any stage:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`.

## WP114 S1 — meshes that go straight to the GPU

**Owns:** `std/gfx/mesh.ts`, `std/gfx/pass.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gpu/sys.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-mesh.*`, `src/features/module-storage/page.ts`, `src/capabilities/c-symbols.ts`, `docs/LANGUAGE.md`, `tests/gfx/checks/{meshes,depth,shadow,page-files,passes}.js`, `tests/gfx/meshes*`, `tests/gfx/depth-refuse.ts`, `tests/gfx/start-files.mjs`, `tests/gfx/fake-page.mjs`, `tests/gfx/grids/meshes-big.txt` (new), `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/gfx-math.md`

**Starts after** WP113 S1 (#4123) and WP113 S2 (#4124).

A program writes what it writes today:

```ts
app.setup = (): void => {
  IDS[1] = gfxMesh(vertices, indices) // both arrays are read during the call and not kept
}
```

**The three calls,** beside `nishPageGfxPresent`:

```ts
nishPageGfxMeshNew(floats: u32, indices: u32, flags: u32): i32          // an id from 0, or -1
nishPageGfxMeshVertices(mesh: i32, to: u32, data: f32[], at: u32, n: u32): i32 // 1 when written
nishPageGfxMeshIndices(mesh: i32, to: u32, data: i32[], at: u32, n: u32): i32
```

A build with no page and no shim gets the weak 0 every `nish/gfx/page` function has, so 0 cannot mean "mesh 0 was made" there. `nishPageGfxMeshNew` therefore answers the id plus 1, and 0 for a refusal; `gfxMesh` takes the 1 off, which makes a refusal the -1 it answers now. `flags` is 0 here and S4 uses it, so S4 changes no signature.

- **Sent in windows.** In a module with two memories, a lent array is copied through the exchange area, 1 MiB by default. Under a pinned `--memory` that area cannot grow, and a call that does not fit panics with `exchange area full`. So `gfxMesh` lends at most 65,536 elements a call, 256 KiB, and calls again for the rest.
- **A refusal costs nothing.** `gfxMesh` checks both arrays before it asks for a mesh, so nothing is made for one it refuses. If a write is refused part way, the mesh stays declared and is never drawable, and `gfxMesh` answers -1.
- **Indices stay 16-bit on the GPU.** Each mesh starts at its own vertex 0, so 65,536 vertices a mesh is enough for the largest one measured, three times over. 32-bit indices would double index memory for every mesh.
- **Buffers.** Each half keeps vertex buffers of 4 MiB and index buffers of 1 MiB and puts meshes in one after another. A mesh larger than that gets a buffer of its own. A draw changes buffers only when its mesh is in another one, so a small scene still sets each buffer once a pass.
- **Natively** the buffers live in `runtime/gfx/nish-gfx.c`, which owns them until the device closes. The runner lends it the device before `App.setup`, as WP113 S1 does for images, and asks it to set a mesh's buffers on a pass. `GfxPassMeshes` in `std/gfx.ts` keeps the instances and binding 7.
- **On a page** the file has to be there before `setup` runs, because `gfxMesh` answers at once. `createGfxPasses` in `runtime/page-gfx.mjs` imports `page-gfx-mesh.mjs` after `game.setup` today; the import and `createGfxMeshes` move in front of it. A module still asks for the file by `GFX_MESH_INSTANCES` in its layout.
- **The page trusts nothing.** It counts the largest index itself from the values it is lent, as it does now from the pool, holds every window to the mesh's declared size and to memory's end, and packs the indices to 16 bits in a buffer it keeps for that.
- **`GFX_MESH_TABLE`** grows to 1,024 rows and keeps, for each mesh, its floats, its indices, its largest index and whether it is drawable. `gfxDrawMesh` reads it as it does today. Where a mesh lies is the runner's business and leaves the table.

| Refused with -1 | Today |
| --- | --- |
| no vertices, no indices, or an index below 0 or not below the number of floats | the same |
| an index over 65,535 | cannot happen |
| more than 1,024 meshes | 256 |
| vertices past 128 MiB together, or indices past 64 MiB | 49,152 floats and 32,768 indices |
| no device, as in `--target wasm32-wasi` | the mesh was kept and never drawn |

- **Building a big scene without a big module.** The arrays a mesh is built in are the program's. The guide shows each mesh built and sent in a function of its own, so its arrays are freed when that function returns, and says that `--memory` has to fit the largest single mesh rather than the scene.
- **Pins.** `tests/gfx/checks/meshes.js` and `tests/gfx/start-files.mjs` build fake storage with the two deleted keys and move to the new calls. `meshes-refuse.ts` counts what the old pool has left. WP113 S4's guide text says what a sphere takes of 49,152 floats; whichever lands second corrects it.
- **The refusal programs need a stand-in.** `refusalRun` in `tests/gfx/checks/meshes.js` links `meshes-refuse.ts` and `depth-refuse.ts` with no window and no shim, where the weak 0 would now refuse every mesh. It also builds its mutants from a copy of `mesh.ts` outside `std/`, where importing `nish/gfx/page` is refused (NL3064). So `refusalRun` writes a `page.ts` beside its copies, holding the three calls in Nish: they count ids and accept every write. It points the copies' import there, and runs the unedited copy for the plain answers too. The line of `depth-refuse.ts` that marks its mesh drawable by hand goes away.
- **Checks,** in `tests/gfx/checks/meshes.js`: a grid of 300 meshes of which one has 40,000 vertices, so that windows, more than one buffer and a mesh past the old limits are all drawn; the same page linked with `--memory` pinned and the default exchange area; a mutant for each guard in the page.

## WP114 S2 — 256 draws a frame

**Owns:** `std/gfx/pass.ts`, `std/gfx/mesh.ts`, `std/gfx.ts`, `runtime/page-gfx.mjs`, `tests/gfx/checks/{passes,compute,write}.js`, `tests/gfx/passes*`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`

**Starts after** S1.

- **The limits.** `GFX_MAX_DRAWS` goes from 64 to 256 and `GFX_MAX_COMMANDS` from 256 to 1,024. The page keeps its own copies, `PASS_MAX_DRAWS` and `PASS_MAX_COMMANDS` in `runtime/page-gfx.mjs`, and they move together.
- **What it costs.** `GFX_PASS_UNIFORMS` goes from 16 KiB to 64 KiB and `GFX_PASS_COMMANDS` from 22 KiB to 88 KiB, so every program that uses passes takes about 114 KiB more memory. It is zeroed storage, so the download does not grow. S1 gave back 256 KiB to a program with meshes.
- **Why 256.** It is twice what the measured game uses. A shadow map draws much of a scene twice, which takes a scene of that size over 128.
- **A small frame stays cheap.** The page writes only the slots a frame used. The native runner writes its whole staging array: 16 KiB a frame now, and 64 KiB after this change unless `writePassUniforms` in `std/gfx.ts` uses `nishgfx_queue_write_f32_first`, which exists and which the instances already use. It does.
- **Dispatches count too.** They share the 64 with draws and share the 256. The rows of `docs/security/gfx.md` that count a demo's draws against 64 are corrected.
- **Checks.** `passes-full.ts` records exactly 1,024 commands of which 256 are draws and its last draw alone is green. `passes-caps.ts` records one past each. Both files spell the limits out rather than import them, on purpose, so both are edited.

## WP114 S3 — characters that move on a skeleton

**Owns:** `std/gfx/skin.ts` (new), `std/gfx/pass.ts`, `std/gfx.ts`, `std/gpu/sys.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx-mesh.*`, `tests/gfx/checks/skin.js` (new), `tests/gfx/checks/passes.js`, `tests/gfx.js`, `tests/gfx/skin*` (new), `tests/gfx/grids/skin.txt` (new), `tests/link/gfx_skin*/**` (new), `tests/suite/gfx.js`, `bench/std-gfx-skin.*` (new), `bench/run.mjs`, `bench/instructions.json`, `docs/guide/using-nish/gfx-characters.md` (new), `docs/security/gfx.md`

**Starts after** S2, and WP113 S3 (#4125), whose `quatSlerp`, `mat4Compose` and `mat4Invert` it calls.

A skinned mesh is drawn once in a resting pose, and each vertex follows up to four joints.

```ts
import { WGSL_SKIN, gfxPoseMix, gfxSkeleton, gfxSkinPose } from "nish/gfx/skin"

app.setup = (): void => {
  IDS[2] = gfxSkeleton(PARENTS, REST) // a parent a joint, and the resting pose
  const s = new GfxShaderDesc(WGSL_SKIN + HERO_WGSL)
  s.attribute(GFX_VERTEX_F32X4, 32, 3) // which joints
  s.attribute(GFX_VERTEX_F32X4, 48, 4) // how much of each
}
app.scene = (alpha: f64): void => {
  gfxPoseMix(POSE, WALK, RUN, 0.3)     // into an array the caller owns
  gfxSkinPose(IDS[2], POSE, 0, 0)      // its joints go to 0 and up in the block
  gfxSkinPose(IDS[2], GUARD, 0, 17)    // a second character, same skeleton
  // each instance carries the first joint of its own character
  gfxDrawMesh(shader, body, 0, 2)
}
```

- **A pose** is 10 floats a joint: place, turn as a quaternion, and size, each relative to its parent. The caller makes poses however it likes, in code or from data.
- **`gfxSkeleton(parents, rest)`** answers an id, or -1. `parents` is an `Int32Array` with -1 for a root, and a parent always comes before its children, so one pass over the joints is enough. The inverse of each resting joint is worked out here once. A skeleton is kept in module storage, 64 of them and 1,024 joints together.
- **`gfxSkinPose(skeleton, pose, at, first)`** reads the pose from float `at`, works out each joint in the model's own space, joins it to the inverse, and writes joint `first` and up. It answers false, and marks the frame not ready, for an unknown skeleton, a pose too short, or joints past the block.
- **`gfxPoseMix(out, a, b, amount)`** blends two poses joint by joint: straight for place and size, `quatSlerp` for turns. `out` may be `a`.
- **`gfxSkinJoint(out, skeleton, joint, first)`** gives the matrix of a posed joint in model space, for a sword in a hand or a lamp on a hat.
- **The block** is `GFX_SKIN_JOINTS`, 1,024 joints of 12 floats, which are three rows of a matrix. It is 48 KiB at **binding 15**, `var<uniform> gfxJoints: array<vec4<f32>, 3072>`. A uniform block may be 64 KiB on every WebGPU device. A storage buffer would hold more, but compatibility-mode devices allow none in the vertex stage, which `passStorageStages` in `runtime/page-gfx.mjs` already works around for binding 6.
- **Written once a frame,** as far as the highest joint posed that frame, in one write. A frame that poses none writes none, and the block then holds what it held.
- **`WGSL_SKIN`** declares binding 15 and two functions, `gfxSkinPlace(place, joints, weights, first)` and `gfxSkinTurn(normal, joints, weights, first)`. WP113 keeps bindings out of `nish/gfx/wgsl`; this string belongs to its own module, because WGSL cannot pass a uniform block to a function without an optional language feature. A joint index is held to the block by WGSL's own bounds rule, so a wrong one draws a wrong picture and reads nothing else.
- **Who pays.** On a page, binding 15 and its buffer exist only when the layout has `GFX_SKIN_JOINTS`. Natively the layout is fixed in `pass_layout` of `runtime/gfx/nish-gfx.c`, so the binding is always there. The runner imports the module, as it does `nish/gfx/mesh`, and its storage is zero pages until a skeleton is posed.
- **Counts.** `bench/std-gfx-skin.ts` poses 18 skeletons of 17 joints, prints a checksum and has a row in `bench/instructions.json`. `tests/link/gfx_skin` checks a three-joint arm against places worked out by hand, a joint under a parent of uneven size, and a pose equal to the rest, which must give back the identity within 1e-5.
- **Checks,** in `tests/gfx/checks/skin.js`: one grid for both halves of a bent tube drawn twice in one draw in two poses, a vertex shared by two joints, and a small box carried by `gfxSkinJoint`; a refusal and a mutant for each guard; a page with meshes and no skeleton makes no joint buffer.

## WP114 S4 — meshes that change every frame

**Owns:** `std/gfx/mesh.ts`, `std/gfx.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-mesh.*`, `src/capabilities/c-symbols.ts`, `tests/gfx/checks/meshes.js`, `tests/gfx/meshes*`, `tests/gfx/grids/meshes-moving.txt` (new), `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`

**Starts after** S3, which edits the same runner and page files.

```ts
app.setup = (): void => { IDS[3] = gfxMeshMoving(RIBBON.length, RIBBON_INDICES) }
app.scene = (alpha: f64): void => {
  swing(RIBBON) // the program's own array
  gfxMeshWrite(IDS[3], 0, RIBBON, RIBBON.length)
  gfxDrawMesh(shader, IDS[3], 0, 1)
}
```

- **`gfxMeshMoving(floats, indices)`** declares room for `floats` floats of vertices, all 0 until written, and fixed indices. It takes a mesh id, counts against S1's limits, and is refused as `gfxMesh` is.
- **`gfxMeshWrite(mesh, to, data, count)`** writes the first `count` floats of `data` from float `to` of the mesh. It goes through S1's vertex call in the same windows, so there is no staging copy and no limit of its own.
- **When it lands.** Every write of a frame lands before any draw of that frame, because the frame is submitted after its hooks return. Two writes to one place leave the second for every draw of it. The comment and the guide say so: a ribbon drawn twice in two shapes needs two meshes.
- **Fewer triangles this frame** is done by collapsing the unused ones to a point. The guide shows it, and no draw takes an index range.
- **A mesh of `gfxMesh` stays fixed.** `gfxMeshNew`'s `flags` says which a mesh is, and both halves hold it themselves, so the answer does not rest on the module's table.

| `gfxMeshWrite` answers false, and the frame is not ready |
| --- |
| an unknown mesh, or one `gfxMesh` made |
| `to` below 0, `count` below 1 or over `data.length`, or a range past the mesh's end |

- **Checks,** in `tests/gfx/checks/meshes.js`: a ribbon in two shapes in two frames against one grid on both halves; a part of a mesh rewritten and its neighbour in the same buffer untouched; each refusal; no garbage and no new buffer over 100 frames of writes.

## WP114 S5 — nish/host/save, a save the page keeps

**Owns:** `std/host/save.wasm32.ts` (new), `std/host/save.ts` (new), `runtime/page-save.*` (new), `runtime/page-parts.mjs`, `runtime/page-game.d.ts`, `runtime/page-gfx.d.ts`, `examples/break-web/build.mjs`, `examples/game-net-chat/build.mjs`, `examples/game-starter/build.mjs`, `examples/gfx/demos/build.mjs`, `scripts/security-scope.mjs`, `scripts/ci-scope.mjs`, `tests/host-save/**` (new), `tests/link/std_host_save*/**` (new), `tests/suite/net.js`, `docs/security/host-save.md` (new), `docs/guide/using-nish/browser-games.md`

Needs nothing from the other stages. It edits `runtime/page-gfx.d.ts` for one option, so whichever of it and S1 lands second merges the other.

```js
await startGfx(canvas, "game.wasm", { save: "my-game" }) // the page picks the name
```

```ts
import { saveRead, saveWrite } from "nish/host/save"

const text: string = saveRead() // "" on a first visit
saveWrite(`{"best":65.2}`)      // false when it is over 16 KiB
```

- **Built as `nish/host/fetch` is:** module storage, one page file, one entry in `PARTS` keyed by `SAVE_CTRL`, and nothing for a program to declare. It works under `startGame` and `startGfx`.
- **Read before `start`.** Both pages make their parts before they call `game.start`, and `localStorage` answers at once, so `attachSave` puts the text in place then and `saveRead` is right from the first line of the program.
- **Written after a step.** `saveWrite` fills `SAVE_TEXT` and sets a request. The page stores it in the part's `afterStep`, so several writes in one step are one store.
- **One save, and the page names it.** The key is `nish:` and the page's name. A program cannot read or write another key of the site. Without the option there is no save, and `saveState` answers `SAVE_OFF`.
- **It never stops the game.** Private windows, blocked storage and a full quota all throw in the browser. The page catches each, and `saveState()` answers `SAVE_OFF` (this browser will not store) or `SAVE_REFUSED` (the last write was not kept). `SAVE_READY` is the good case.
- **The text is the player's to edit.** `saveRead` answers what is stored, cut by nothing and trusted for nothing: over 16 KiB, or not well-formed text, is answered as "". The guide reads it with `jsonDecode` from `nish/json-typed` and starts fresh when that fails.
- **Natively** the module compiles, `saveRead` answers "" and `saveWrite` answers false with `SAVE_UNSUPPORTED`, as fetch does. A desktop program has `nish:fs`.
- **Checks,** in a new `host-save` section beside `host-fetch` in `tests/suite/net.js`: save, reload and read back in Chromium under both pages; a store that throws on read and on write; a value edited to 20,000 bytes; two names on one site that do not see each other; a mutant for each guard in the page file.

## WP114 S6 — a full-size scene, measured

**Owns:** `bench/realtime/big.ts` (new), `bench/realtime/big.mjs` (new), `bench/realtime/rows/big-*.mjs` (new), `bench/realtime/page.mjs`, `bench/realtime/README.md`, `docs/wp111-realtime-3d-pages.md`, `tests/suite/bench.js`, `tests/gfx.js`, `tests/gfx/checks/big.js` (new), `tests/gfx/big*` (new), `tests/gfx/grids/big.txt` (new), and for a fix only: `std/gfx.ts`, `std/gfx/{mesh,pass,skin}.ts`, `runtime/page-gfx.mjs`, `runtime/page-gfx-mesh.mjs`

**Starts after** S4.

`bench/realtime/scene.ts` stays as it is, so its readings still compare. The new scene is made in code to these counts, and may not be made smaller to meet a target:

| What | Count |
| --- | --- |
| Meshes | 480, one of them over 20,000 vertices |
| Vertices and indices | 750,000 and 1,000,000 |
| Draws in a frame | 200, over a shadow pass and a colour pass |
| Characters | 18 of 17 joints, posed every frame |
| Changing meshes | 1, of 600 vertices, written every frame |

**The same scene is the acceptance check.** `tests/gfx/checks/big.js` draws one still frame of it at 320 by 180, natively offscreen and in headless Chromium, and holds both to one grid. The page's module is linked with `--memory 32` and the default exchange area, and the check reads back the meshes, vertices, draws and joints the frame used.

These are **targets the stage must measure,** not results. They are for the four-core cloud machine the other rows use.

| Row | Target | Why |
| --- | --- | --- |
| `big-loop-thread`, p50 and p99 | 1.5 ms and 4 ms | A 120 Hz frame is 8.3 ms. The median takes less than a fifth of it and p99 leaves the browser half. For scale, the small scene is allowed 0.23 ms and 1.2 ms for up to 60 draws, its 20 recorded three times over, and no skeletons |
| `big-garbage` | 64 B a frame | The budget of the small scene, which has no reason to grow |
| `big-start`, the time from `start` to the first frame, sending the meshes included | 1.5 s | Set by reading. It has to move about 26 MB, and nothing here has measured that yet |
| `big-memory`, the module's memory after setup | recorded | Shows that the scene is on the GPU and not in the module |

A row that misses is fixed in this stage, or recorded with its cause. The budget is never quietly raised.

## Decisions

Nobody has been asked these yet. Each is written into the stages as the answer below, and approving the plan approves them.

- **Skeletons and saves are in one package with big meshes.** One real game needs all of them. S5 stands alone and can be lifted out without touching the rest.
- **Saves come back, menus in HTML do not.** This reopens one line of #3801 and leaves its decision as it is.
- **The mesh pool is deleted, not kept as a second path.** `GFX_MESH_POOL`, `GFX_MESH_INDICES`, `GFX_MAX_MESH_FLOATS` and `GFX_MAX_MESH_INDICES` are exported, so this is a breaking change, though the storage is marked for a runner only. S1's title says so with `feat!`.
- **`runtime/page-save.mjs` is added to `GFX_PATHS` in `scripts/ci-scope.mjs`,** beside `page-fetch.mjs`, and nothing else in that file changes. It is a CI file, so approving this plan is the approval for that line.
- **Assumed:** 1,024 meshes, 1,024 joints and 256 draws. Each is at least twice what the measured game uses.
- **Assumed:** the module names `nish/gfx/skin` and `nish/host/save`, and the number WP114.
- **S1 waits for WP113 S1 and S2, however long they take.** Building the same path twice would cost more than the wait. S5 is the stage to start meanwhile.
- **If binding 15 makes `encoding` worse outside its band on a page with skeletons:** it moves to a second bind group set once a pass.

## Acceptance

1. A program declares 480 meshes of 750,000 vertices in all and draws them in 200 draws, natively and in headless Chromium, and the two pictures match one grid.
2. The same page runs with `--memory` pinned at 32 MiB and the default exchange area.
3. Eighteen characters on skeletons move in one frame, two of them from one mesh in one draw in different poses.
4. A ribbon changes shape every frame for 100 frames with no new buffer and no garbage over the 64 B a frame allows.
5. A page game saves text, is reloaded, and reads it back. With storage blocked it still starts and plays.
6. Every grid that exists before this package is unchanged, and the small scene's `encoding`, `garbage`, `draw-data` and `first-paint` rows are no worse outside their bands.
7. Every new `std/` function builds under `--deny-panics` for the desktop and wasm32.

## Out of scope

- Loading model files, glTF included, and a format for animation. Poses are the program's.
- Animation state machines, inverse kinematics, cloth and other physics. A program writes the joints and the vertices.
- Morph targets, and more than four joints a vertex.
- Packed vertex formats. Every attribute stays one to four `f32`, so a skinned vertex is 64 bytes. It would save about half of that, and is worth its own look once S6 has numbers.
- Meshes over 65,536 vertices, 32-bit indices, and unloading a mesh.
- Drawing only what is in view, which WP113 S3 adds, and choosing a simpler mesh far away.
- A WebGL fallback, declined in #3795, and menus in the page's HTML, declined in #3801.
- More than one save, sync between devices, and IndexedDB.
- Moving that game to Nish.

## Verification

Each stage's `verification` line lists its commands. The `gfx` checks need a GPU adapter; in a cloud session `apt-get install mesa-vulkan-drivers libvulkan1` gives the software one CI uses, and `scripts/fetch-gfx.sh` the libraries. A skip is not a pass, so CI's `gfx` row is read for its skip count. A new grid is made there and looked at as a picture before it is committed. A stage that touches a page file or `std/gfx.ts` also runs:

```bash
node bench/realtime/run.mjs
```
