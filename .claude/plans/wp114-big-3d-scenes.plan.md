---
name: WP114 — big 3D scenes and moving characters for nish/gfx
priority: -10
overview: Lets a nish/gfx game draw a scene the size of a real one. Meshes go straight to the GPU instead of through a fixed 256 KiB pool, a frame holds 512 draws instead of 64, characters move on skeletons, a mesh can change shape every frame, and a game can keep a save, in the browser and on the desktop. Ends with a scene of that size, measured.
issue: 4146
stages:
  - id: big3d-s1-meshes
    title: WP114 S1 — meshes that go straight to the GPU
    goal: A program holds up to 1,024 meshes and 192 MiB of vertices and indices, sent to the GPU as they are declared, natively and in a browser, and a program that draws no mesh pays nothing for it.
    verification: node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4147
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
    title: WP114 S2 — 512 draws a frame
    goal: A frame records up to 512 draws and 2,048 commands, and a frame that uses few costs what it does today.
    verification: node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4148
    todos:
      - id: big3d-s2-limits
        content: Raise GFX_MAX_DRAWS to 512 and GFX_MAX_COMMANDS to 2,048 with their storage in std/gfx/pass.ts, std/gfx.ts and runtime/page-gfx.mjs; done when tests/gfx/passes-full.ts draws a frame of exactly both and passes-caps.ts is refused one past each — see WP114 S2
        status: pending
      - id: big3d-s2-upload
        content: Make writePassUniforms in std/gfx.ts write only the slots a frame used; done when a check that counts the floats a two-draw frame writes reads 128 and fails with the whole-array write put back, and the native half of passes-full.ts still shows its 512th draw — see WP114 S2
        status: pending
      - id: big3d-s2-prose
        content: Correct every sentence that says 64 draws or 256 commands in docs/guide, docs/wp89-gfx.md, docs/security/gfx.md and the comments of std/gfx; done when a grep for both finds only history — see WP114 S2
        status: pending
  - id: big3d-s3-skins
    title: WP114 S3 — characters that move on a skeleton
    goal: nish/gfx/skin poses skeletons into one block of joint matrices that a vertex shader reads, so many skinned characters share a mesh and a draw, with nothing allocated in a frame.
    verification: node tests/run.js gfx && node tests/run.js gfx_skin && node tests/run.js realtime-bench && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4149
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
    issue: 4150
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
    title: WP114 S5 — nish/host/save, one save on a page and on the desktop
    goal: A program reads back up to 16 KiB of text it saved on an earlier run with the same calls in a browser and on Linux, macOS and Windows, and carries on when there is nowhere to keep it.
    verification: node tests/run.js host-save && node tests/run.js "gfx checks" && node tests/run.js host-fetch && node tests/run.js std_host_save && node tests/run.js windows && node tests/run.js std-panics && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js ci-scope && node tests/run.js page-sizes && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4151
    todos:
      - id: big3d-s5-desktop
        content: Write std/host/save.ts, which keeps the save in a private file, and std/host/save-place.ts, the name and folder rules; done when two runs of tests/link/std_host_save over one planted data folder read back the text of the first, and its expected.caps.json lists entropy, env, fs.read and fs.write — see WP114 S5
        status: pending
      - id: big3d-s5-windows
        content: Add tests/nish/windows-save.ts to winHarnesses in tests/suite/link.js; done when it saves under Wine's APPDATA, finds the text in the file and exits 0 in CI's windows rows — see WP114 S5
        status: pending
      - id: big3d-s5-page
        content: Write std/host/save.wasm32.ts, runtime/page-save.mjs and its .d.ts, with one entry in runtime/page-parts.mjs; done when a Chromium run saves, reloads and reads the text back under startGame and startGfx, a save made in the last step before a stop or a reload is kept, and a page without the module never fetches the file — see WP114 S5
        status: pending
      - id: big3d-s5-pins
        content: Add page-save.mjs to every list that names page-fetch.mjs, as the table in the section says; done when ci-scope, page-sizes and the packed-files check in tests/suite/wasm.js pass — see WP114 S5
        status: pending
      - id: big3d-s5-record
        content: Write docs/security/host-save.md over both halves with its index row and its scripts/security-scope.mjs entry, and add saves to browser-games.md; done when security-scope fails with the record's scope row removed and the guide's program runs on both halves — see WP114 S5
        status: pending
  - id: big3d-s6-measure
    title: WP114 S6 — a full-size scene, measured
    goal: A scene the size of a real game's runs on both halves, with its frame, its garbage and its start timed by bench/realtime and a budget set for each.
    verification: node tests/run.js realtime-bench && node tests/run.js gfx && node bench/realtime/run.mjs --only big && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js page-sizes && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4152
    todos:
      - id: big3d-s6-scene
        content: Write bench/realtime/big.ts to the counts in the table and tests/gfx/checks/big.js over it; done when the scene matches one grid natively and in Chromium with --memory 32, and the check reads the counts back from a running frame — see WP114 S6
        status: pending
      - id: big3d-s6-rows
        content: Add the big group of rows and their budgets to bench/realtime/rows and its README; done when the README holds five rounds of readings, and CI runs the group on its own while the plain quick run leaves it out — see WP114 S6
        status: pending
      - id: big3d-s6-fix
        content: Bring each row that misses its target inside it, or record the cause; done when no big row is over without a written reason — see WP114 S6
        status: pending
  - id: big3d-s7-mirror
    title: WP114 S7 — a page call copies only the storage it touches
    goal: A call into a page module copies in and out only the large storage it touches, so the length of an array a frame does not use costs that frame nothing, and the page and the module see what they see today.
    verification: node tests/run.js wasm-memories && node tests/run.js wasm-host && node tests/run.js wasm-size && node tests/run.js persist && node tests/run.js page-c && node tests/run.js gfx && node tests/run.js realtime-bench && node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && node scripts/security-scope.mjs && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4445
    todos:
      - id: big3d-s7-runtime
        content: Give each large storage a hull in runtime/runtime-wasm.c and a third field in the table scripts/build.sh writes; done when a driver calls a raw export that touches no large storage, writes a view, calls nish_exchange_reset and still reads its write, which main overwrites — see WP114 S7
        status: pending
      - id: big3d-s7-touch
        content: Touch a large storage at the entry of each function that names it and give that function a write effect; done when tests/module-storage/lazy.ts answers alike over one memory and two for every row of the rules table, and taking out the touch or the effect fails it — see WP114 S7
        status: pending
      - id: big3d-s7-elements
        content: Touch GFX_PASS_COMMANDS and GFX_PASS_UNIFORMS by element; done when a page write to the last command survives a call that records two draws, and a program that lends the array to a function gets the whole copy and equal answers — see WP114 S7
        status: pending
      - id: big3d-s7-imports
        content: Carry the hulls across a host import; done when the hosted driver writes an untouched, a touched and a lent storage inside an import and the module reads all three, and the case of a host function that throws is pinned — see WP114 S7
        status: pending
      - id: big3d-s7-measure
        content: Update the wp59 note, the wp7 row and docs/security/wasm-host.md, and time draw-data on main, on this branch and on this branch with the S2 branch merged; done when the last is no slower than main, encoding and a user-style loop are inside their bands, and no ceiling is raised — see WP114 S7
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
| Best times and unlocked outfits | kept in `localStorage` | nothing on a page; on the desktop, files the program manages itself |

Why each limit is there:

- **Meshes** pass through `GFX_MESH_POOL` and `GFX_MESH_INDICES` in [std/gfx/mesh.ts](../../std/gfx/mesh.ts), 256 KiB of fixed module storage. Raising the constants would add the new size to the memory of every program that draws a mesh.
- **Draws** are held to 64 by `GFX_MAX_DRAWS` and the 16 KiB of `GFX_PASS_UNIFORMS` in [std/gfx/pass.ts](../../std/gfx/pass.ts).
- **Skeletons, and a larger pool,** are named out of scope by WP113.
- **Saves** went when WP111 S13 (#3801) was dropped. That decision was about text and menus, which `std/ui` draws. Saved values were one line of the same stage.

## Approach

```mermaid
flowchart LR
  A[WP113 S1 and S2 images] --> S1[S1 meshes to the GPU] --> S7[S7 copy only what is used] --> S2[S2 512 draws] --> S3[S3 skeletons] --> S4[S4 moving meshes] --> S6[S6 full-size scene]
  B[WP113 S3 maths] --> S3
  S5[S5 saves]
```

S5 can start at once, and nothing waits for it. S1 waits for WP113 S1 (#4123) and S2 (#4124). S1 of that plan builds the way of handing arrays to the GPU that this S1 copies, and both edit the runner, the page file and `nish-gfx.c`. S2, S3 and S4 each edit `std/gfx.ts` and the page file after the one before.

WP113's other stages can run beside this plan. S6 and S7 there meet it only in different sections of `docs/security/gfx.md` and `gfx-games.md`. S8 there (#4130), which waits for WP92, also edits `runtime/page-gfx.mjs` and adds a line to `scripts/ci-scope.mjs`, as S5 here does. Whichever lands second merges `main` and keeps both.

Two pull requests were open on 2026-12-26 that edit files these stages own. #4142 (sound parts) touches `bench/run.mjs`, `bench/instructions.json`, `bench/README.md` and `tests/suite/gfx.js`. #4120 (fonts) touches the bench files and `docs/security/gfx.md`. No stage waits for them: it builds on `main` as it finds it, and merges `main` if one lands first.

1. **Send it, do not store it.** `gfxMesh` lends the caller's arrays to the runner during the call, as `gfxPresentPixels` does through `nish/gfx/page` and as WP113 S1 does for images. The two pools go away, so a program that draws a mesh uses 256 KiB less memory than now.
2. **The same calls.** `gfxMesh` and `gfxDrawMesh` keep their names, arguments and answers. A program that works today needs no change.
3. **One block of joints a frame.** Every character's joints sit in one uniform block and an instance says where its own start. One draw can then hold a crowd in different poses, and the block works in a vertex shader on every WebGPU device, which a storage buffer does not.
4. **Both halves or neither.** Every graphics feature gives the same picture natively and in a browser, held to one grid.

### Rules for every stage

- Nothing in `nish/gfx` allocates after `App.setup`. `nish/host/save` is the one exception: S5 says which of its calls make a string. Nothing panics: every `std/` module here builds under `--deny-panics`.
- A bad argument answers `false` or -1, and in a frame marks the frame not ready, as `nish/gfx/pass` does.
- Page code checks again everything it reads from the module.
- The `encoding`, `garbage`, `draw-data` and `first-paint` rows of [bench/realtime](../../bench/realtime/README.md) may not get worse outside their noise band. S1 to S4 run them against `main` and give both sides in the PR.
- A new storage name is checked against [section 4 of the WP111 note](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys) and gets a row there.
- **Page files have ceilings that these stages will pass.** `page-gfx-mesh.mjs` measures 2,275 bytes of 2,343 and `page-gfx.mjs` 25,711 of 26,261 ([scripts/page-sizes.mjs](../../scripts/page-sizes.mjs)). A stage that needs more raises that file's one line to its new size plus 3 percent, as the note's section 6 says, and gives both sizes in its PR. S5 adds a line for `page-save.mjs`, and `page-parts.mjs`, at 704 of 725, needs its line raised for the new entry. The file is shared, and a conflict is settled by measuring again.
- `runtime/gfx/nish-gfx.c` has no `.text` ceiling. A stage that grows it states the size before and after in its PR.
- Methods are written from the published idea in our own structure. Nothing is taken from three.js.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `scripts/page-sizes.mjs` (one ceiling a line), `docs/wp111-realtime-3d-pages.md` (sections 4 and 6: a stage adds its own rows, and corrects or removes the rows and counts of storage it changes), `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `bench/instructions-exempt.txt`, `tests/suite/bench.js` (`EXEMPT_LINES`), `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `scripts/old-idioms.txt`, `tests/std-panics.json`, `runtime/page-gfx.d.ts` (S5's one `save` option; S1 and S4 own the rest). A count that follows a list, `EXEMPT_LINES` among them, is worked out again after a conflict and never picked from one side.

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
- **The storage note follows.** In section 4 of [the WP111 note](../../docs/wp111-realtime-3d-pages.md#4-the-storage-keys), S1 removes the rows of `GFX_MESH_POOL` and `GFX_MESH_INDICES`, rewrites the row of `GFX_MESH_TABLE`, and corrects the counts of names in that section by running the command it prints.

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

## WP114 S2 — 512 draws a frame

**Owns:** `std/gfx/pass.ts`, `std/gfx/mesh.ts`, `std/gfx.ts`, `runtime/page-gfx.mjs`, `tests/gfx/checks/{passes,compute,write}.js`, `tests/gfx/passes*`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/gfx-shaders.md`, `docs/wp89-gfx.md`

**Starts after** S1. **Merges after** S7, since 2026-12-29.

- **The limits.** `GFX_MAX_DRAWS` goes from 64 to 512 and `GFX_MAX_COMMANDS` from 256 to 2,048. The page keeps its own copies, `PASS_MAX_DRAWS` and `PASS_MAX_COMMANDS` in `runtime/page-gfx.mjs`, and they move together.
- **What it costs.** `GFX_PASS_UNIFORMS` goes from 16 KiB to 128 KiB and `GFX_PASS_COMMANDS` from 24 KiB to 192 KiB, so every program that uses passes takes 280 KiB more memory. It is zeroed storage, so the download does not grow. S1 gave back 256 KiB to a program with meshes.
- **Why 512.** The platformer above draws 118 in its busiest frame. A second game, a baseball game of five levels measured on 2026-12-28, draws 302 to 371 in the busiest frame of a level, its shadow pass included, and 256 would refuse every one of them.
- **A small frame stays cheap.** The page writes only the slots a frame used. The native runner writes its whole staging array: 16 KiB a frame now, and 128 KiB after this change unless `writePassUniforms` in `std/gfx.ts` uses `nishgfx_queue_write_f32_first`, which exists and which the instances already use. It does. A check counts the floats a frame of two draws hands over, 128, and fails when the whole array is written.
- **Three sizes are spelled as numbers in `std/gfx.ts`** and move with the limits: `GFX_PASS_LAST_COMMAND` (3060, the last command times its 12 floats, to 24564), `GFX_PASS_UNIFORM_BUFFER_BYTES` (16384 to 131072) and `GFX_PASS_UNIFORM_FLOATS` (4096 to 32768).
- **Dispatches count too.** They share the 512 with draws and the 2,048 with every other command. `tests/gfx/passes-compute.ts` records 65 dispatches to go one past the limit, and records 513 after this. The rows of `docs/security/gfx.md` that count a demo's draws against 64 are corrected.
- **Checks.** `passes-full.ts` records exactly 2,048 commands of which 512 are draws and its last draw alone is green. `passes-caps.ts` records one past each. Both files spell the limits out rather than import them, on purpose, so both are edited.

## WP114 S3 — characters that move on a skeleton

**Owns:** `std/gfx/skin.ts` (new), `std/gfx/pass.ts`, `std/gfx.ts`, `std/gpu/sys.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx-mesh.*`, `tests/gfx/checks/skin.js` (new), `tests/gfx/checks/passes.js`, `tests/gfx.js`, `tests/gfx/skin*` (new), `tests/gfx/grids/skin.txt` (new), `tests/link/gfx_skin*/**` (new), `tests/suite/gfx.js`, `bench/std-gfx-skin.*` (new), `bench/run.mjs`, `bench/instructions.json`, `bench/README.md`, `docs/guide/using-nish/gfx-characters.md` (new), `docs/security/gfx.md`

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
- **`gfxSkeleton(parents, rest)`** answers an id, or -1. `parents` is an `Int32Array` with -1 for a root, and a parent always comes before its children, so one pass over the joints is enough. The inverse of each resting joint is worked out here once, and a resting joint that has none, one with a size of 0, is refused. A skeleton is kept in module storage, 64 of them and 1,024 joints together.
- **`gfxSkinPose(skeleton, pose, at, first)`** reads the pose from float `at`, works out each joint in the model's own space, joins it to the inverse, and writes joint `first` and up. It answers false, and marks the frame not ready, for an unknown skeleton, a pose too short, or joints past the block.
- **`gfxPoseMix(out, a, b, amount)`** blends two poses joint by joint: straight for place and size, `quatSlerp` for turns. `out` may be `a`.
- **`gfxSkinJoint(out, skeleton, joint, first)`** gives the matrix of a posed joint in model space, for a sword in a hand or a lamp on a hat. The block holds each joint already joined to its inverse, so this takes the inverse back out with `mat4Invert` and keeps no second array. It answers false, and leaves `out` alone, for an unknown skeleton or joint, an `out` under 16 floats, or joints past the block.
- **The block** is `GFX_SKIN_JOINTS`, 1,024 joints of 12 floats, which are three rows of a matrix. It is 48 KiB at **binding 15**, `var<uniform> gfxJoints: array<vec4<f32>, 3072>`. A uniform block may be 64 KiB on every WebGPU device. A storage buffer would hold more, but compatibility-mode devices allow none in the vertex stage, which `passStorageStages` in `runtime/page-gfx.mjs` already works around for binding 6.
- **Written once a frame,** as far as the highest joint posed that frame, in one write. A frame that poses none writes none, and the block then holds what it held.
- **`WGSL_SKIN`** declares binding 15 and two functions, `gfxSkinPlace(place, joints, weights, first)` and `gfxSkinTurn(normal, joints, weights, first)`. WP113 keeps bindings out of `nish/gfx/wgsl`; this string belongs to its own module, because WGSL cannot pass a uniform block to a function without an optional language feature. `gfxSkinTurn` blends the joints first and then turns the normal by the cofactors of the blended matrix, which are the cross products of its rows, times the sign of its determinant. That stays right for a joint of uneven size and for a mirrored one, where the matrix itself would tilt the light. It answers a vector of length 1. A joint index is held to the block by WGSL's own bounds rule, so a wrong one draws a wrong picture and reads nothing else.
- **Who pays.** On a page, binding 15 and its buffer exist only when the layout has `GFX_SKIN_JOINTS`. Natively the layout is fixed in `pass_layout` of `runtime/gfx/nish-gfx.c`, so the binding is always there. The runner imports the module, as it does `nish/gfx/mesh`, and its storage is zero pages until a skeleton is posed.
- **Counts.** `bench/std-gfx-skin.ts` poses 18 skeletons of 17 joints, prints a checksum and has a row in `bench/instructions.json` and a place in the list of `bench/README.md`. `tests/link/gfx_skin` checks a three-joint arm against places worked out by hand, a joint under a parent of uneven size, and a pose equal to the rest, which must give back the identity within 1e-5.
- **Checks,** in `tests/gfx/checks/skin.js`: one grid for both halves of a bent tube drawn twice in one draw in two poses, a vertex shared by two joints, a lit surface under a joint of uneven size whose shade is wrong when the joint's own matrix turns the normal, and a small box carried by `gfxSkinJoint`; a refusal and a mutant for each guard; a page with meshes and no skeleton makes no joint buffer.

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

## WP114 S5 — nish/host/save, one save on a page and on the desktop

**Owns:** `std/host/save.ts` (new), `std/host/save.wasm32.ts` (new), `std/host/save-place.ts` (new), `runtime/page-save.*` (new), `runtime/page-parts.mjs`, `runtime/page-game.d.ts`, `examples/break-web/build.mjs`, `examples/game-net-chat/build.mjs`, `examples/game-starter/build.mjs`, `examples/gfx/demos/build.mjs`, `scripts/security-scope.mjs`, `scripts/ci-scope.mjs`, `tests/host-save/**` (new), `tests/gfx/checks/save.js` (new), `runtime/nish.d.ts`, `tests/link/std_host_save*/**` (new), `tests/nish/windows-save.ts` (new), `tests/suite/{net,link,wasm,ci}.js`, `docs/security/host-save.md` (new), `docs/guide/using-nish/browser-games.md`

**Pre-approved:** `scripts/ci-scope.mjs` — one entry, `runtime/page-save.mjs`, in `GFX_PATHS`; `scripts/security-scope.mjs` — `page-save.mjs` in the list of page files, `save` in the pattern of `std/host` files, and both in the comment at its top that lists them. Any other change to either file is asked about.

Needs nothing from the other stages. It adds one option to `runtime/page-gfx.d.ts`, which is shared for that, so whichever of it and S1 lands second merges `main`.

```ts
import { saveOpen, saveRead, saveWrite } from "nish/host/save"

app.setup = (): void => {
  saveOpen("my-game")            // once, before the other calls
  const text: string = saveRead() // "" on a first run
}
// when there is something to keep
saveWrite(`{"best":65.2}`)
```

```js
await startGfx(canvas, "game.wasm", { save: "my-game" }) // the page turns its half on
```

- **The calls.** `saveOpen(name)` answers true when there is somewhere to keep a save. `saveRead()` answers the last text taken, a write of this run included, whether or not it was kept. `saveWrite(text)` answers true when the text was taken, and `saveState()` says whether it was kept. The two twins export the same names with the same signatures, as NL3063 asks.
- **16,384 bytes of UTF-8** is the limit, `SAVE_MAX_BYTES`, on both halves. `saveWrite` answers false, and the old text stays, when the text is over it, when nothing is open, or when there is nowhere to keep it.
- **It never stops the game.** No failure below ends the program or throws into it.

| `saveState()` | Means |
| --- | --- |
| `SAVE_CLOSED`, 0 | `saveOpen` was not called, or its name was refused |
| `SAVE_OFF`, 1 | nowhere to keep it: the page gave no `save` option, the browser blocks storage, no home folder is known, or the build is `wasm32-wasi` |
| `SAVE_READY`, 2 | working |
| `SAVE_REFUSED`, 3 | the last write was not kept, as on a full disk, a full quota, or a system that gives no random bytes for the temporary name. A later write tries again and may bring back `SAVE_READY` |

- **Names,** checked by `saveNameOk` in `save-place.ts` on both halves: 1 to 64 lowercase letters, digits and `-`, starting with a letter or a digit. The names Windows keeps for devices (`con`, `prn`, `aux`, `nul`, `com0` to `com9`, `lpt0` to `lpt9`) are refused everywhere, so a name that works on one system works on all. A second `saveOpen` answers what the first did and changes nothing.
- **The text is the player's to edit.** It is trusted for nothing. A stored save over the limit reads as "". The guide reads it with `jsonDecode` from `nish/json-typed` and starts fresh when that fails.
- **When the state is known.** On the desktop `saveState()` answers for a write as soon as `saveWrite` returns. On a page it answers after the step, when the page has stored it. The guide shows both by asking on a later step.
- **What allocates.** `saveRead` answers a new string, and on the desktop `saveWrite` makes its paths. The guide says to read in `setup` and to save when something changes, not every frame.

**On a page**

- **Built as `nish/host/fetch` is:** module storage, one page file, one entry in `PARTS` keyed by `SAVE_CTRL`, and no import for a program to declare. It works under `startGame` and `startGfx`. The option is written `save?: string` in both `.d.ts` files, with no type to import.
- **The page names the key.** It is `nish:` and the option's name in `localStorage`. The name the program gives is checked and otherwise not used, so a program cannot reach another key of the site. An option that breaks the name rule throws when the page attaches it.
- **Read before the game runs.** Both pages make their parts before they call the module's `init` or `start`, and `localStorage` answers at once, so `attachSave` puts the text in place then.
- **Written after a step.** `saveWrite` fills `SAVE_TEXT` and sets a request, and the page stores it in the part's `afterStep`, so several writes in one step are one store. **`close` and the window's `pagehide` event store a request still waiting,** so a save made in `setup`, while drawing, or in the last step before a stop or a reload is kept. `close` takes the listener away.
- **The page trusts nothing.** It holds the length it reads to the limit, and refuses to store bytes that are not UTF-8, which leaves `SAVE_REFUSED`. The desktop keeps such bytes as they are, and the guide says a save is text.

**On the desktop**

| System | The file |
| --- | --- |
| Linux | `$XDG_DATA_HOME/nish/<name>/save.txt` when that is an absolute path, else `$HOME/.local/share/nish/<name>/save.txt` |
| macOS | `$HOME/Library/Application Support/nish/<name>/save.txt` |
| Windows | `%APPDATA%\nish\<name>\save.txt` when that is an absolute path |

- **Chosen by `saveFolder`** in `save-place.ts`, a function of the system's name and the three variables, so every row is checked on every machine. `process.platform` answers `"win32"` on Windows; its comment in `runtime/nish.d.ts` leaves that out, and this stage adds it.
- **The `nish` folder** keeps a game called `steam` out of another program's folder, as `nish:` does on a page.
- **Folders.** `saveOpen` reads the file and makes nothing. The first write makes each missing folder from the one the variable names down, and for the Linux default `.local` and `.local/share` too, for this user only (0700). A folder that exists is used as it is, with the modes it has.
- **Written at once and whole.** `saveWrite` creates `save.txt.<token>.tmp` for this user only (0600, and only if it does not exist), writes it and renames it over `save.txt`. The token is 16 random bytes in hex, drawn once a run, so two copies of a game never write the same temporary file. A crash leaves the old save or the new one. A write that fails removes its temporary file.
- **Read with a bound.** A file over 16,384 bytes, a folder or a pipe in its place reads as "", and nothing waits on it: `fileOpen` already refuses what is not a regular file.
- **A link in place of `save.txt`** is read through, because `nish:fs` cannot refuse it, and only the same user can put one there. The next write replaces the link and leaves the file it named as it was.
- **Limits the guide and the record state.** Nothing asks the disk to flush, because `nish:fs` has no call for it, so a power cut can lose the last save. Two copies of a game running at once share the file and the last write wins. A crash between the two steps of a write leaves one small temporary file, which nothing removes.
- **What a program is granted.** Importing the module on the desktop adds `entropy`, `env`, `fs.read` and `fs.write` to its capabilities. The guide says so.
- **Not `std/credential.ts`.** Its file code asks for the owner's user id, which a Windows build refuses. `save.ts` uses only what all three systems have. A probe with the released compiler wrote, read back and replaced such a file on Linux, and its IR also built for `x86_64-w64-windows-gnu` and `wasm32-wasi`.

**Every list that names `page-fetch.mjs`**

| File | What it gets |
| --- | --- |
| `runtime/page-parts.mjs` | the entry in `PARTS` |
| `scripts/page-sizes.mjs` (shared) | a line for `page-save.mjs`, and `page-parts.mjs` raised |
| `scripts/ci-scope.mjs`, `scripts/security-scope.mjs` | the entries under **Pre-approved** |
| `tests/suite/wasm.js` | the `.d.ts` copies, and the files the npm package must hold |
| `tests/suite/ci.js` | the three path lists that hold `page-fetch.mjs` |
| the four `build.mjs` files under `examples/` | the file, beside `page-fetch.mjs` |
| `tests/suite/bench.js` (shared), `bench/instructions-exempt.txt` (shared) | the modules' lines and `EXEMPT_LINES` |

- **Checks on a page,** in a new `host-save` section beside `host-fetch` in `tests/suite/net.js`, run under Node with a stand-in for the browser's storage: a save in `setup`, in a step and while drawing, each followed by a stop or a `pagehide`; a store that throws on read and on write; a value edited to 20,000 bytes; two names on one site that do not see each other; no option at all; a mutant for each guard in the page file.
- **In a real browser,** `tests/gfx/checks/save.js` saves, reloads and reads back under both pages through `inChromium` in `tests/gfx/chromium.js`, as `tests/gfx/audio-page.mjs` does. CI's Linux `gfx` row already has a browser and fails on a skip. The `test` shards have none for a section like this one, so no Chromium check goes in `host-save`.
- **Checks on the desktop,** in the `host-save` section: two runs of `tests/link/std_host_save` with `XDG_DATA_HOME` set to a new folder, the second reading what the first wrote; the modes of the folder and the file; `save.txt` as a link, whose text is read and whose target a write leaves alone; `save.txt` as a folder and as a pipe; two copies saving at once, after which the file is one of the two texts whole; a folder that cannot be written, which gives `SAVE_REFUSED`; no `HOME`, which gives `SAVE_OFF`. Run with no arguments, as the link section runs it, the program checks only the name and folder rules and touches no file.
- **On Windows,** `tests/nish/windows-save.ts` runs under Wine in CI. This stage reads that row's skip count, because a cloud session has no Wine. macOS is checked by its row of `saveFolder` and shares all other code with Linux.
- **The record** covers both halves: a hostile site, a player who edits the save, another program of the same user, and a name that tries to leave its folder.

## WP114 S6 — a full-size scene, measured

**Owns:** `bench/realtime/big.ts` (new), `bench/realtime/big.mjs` (new), `bench/realtime/rows/big-*.mjs` (new), `bench/realtime/page.mjs`, `bench/realtime/README.md`, `docs/wp111-realtime-3d-pages.md`, `tests/suite/bench.js`, `tests/gfx.js`, `tests/gfx/checks/big.js` (new), `tests/gfx/big*` (new), `tests/gfx/grids/big.txt` (new), and for a fix only: `std/gfx.ts`, `std/gfx/{mesh,pass,skin}.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `runtime/page-gfx-mesh.mjs`, `docs/security/gfx.md`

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

The stage measures first and fixes second: the scene and its rows are committed and read for five rounds before any other file changes. A row that misses is fixed in this stage, or recorded with its cause. The budget is never quietly raised. A fix that would need a new public name, or a file outside this stage's list, is not made here: its cause and what it would take are recorded, and it is a follow-up.

**CI must not wait on it.** `realtime-bench` in `tests/suite/bench.js` runs `bench/realtime/run.mjs --quick` under one five-minute limit. The plain `--quick` leaves the `big` group out and says so, and a second check runs `--quick --only big` under a limit of its own, set from the slowest of five readings. As with the other rows, CI checks that the group answers and not how fast.

## WP114 S7 — a page call copies only the storage it touches

**Owns:** `src/features/module-storage/mirror.ts` (new), `src/codegen/arrays.ts`, `src/codegen/ir.ts`, `src/codegen/emit.ts`, `src/analysis/attributes.ts`, `runtime/runtime-wasm.c`, `scripts/build.sh`, `tests/suite/wasm.js`, `tests/wasm-memories/lazy.mjs` (new), `tests/module-storage/lazy.ts` (new), `tests/host-import/wasm-memories/hosted/**`, `tests/runtime-budgets.js`, `docs/wp59-wasm-arena-memory.md`, `docs/wp7-runtime.md`, `docs/security/wasm-host.md`

**Merges before** S2, whose pull request (#4361) waits for it. Added 2026-12-29 by the owner's decision on #4148.

A page build has two memories. The program's module storage is in memory 0, and the page reads and writes a copy of it in memory 1. The runtime copies every storage, whole, in at each exported call and out at its return, and the same around each host import (`nish_mirror` in `runtime/runtime-wasm.c`). S2's longer arrays add 280 KiB to that, about 40 µs a call, and the bench scene already moves 3.3 MB each way. The design below was read from the code, not built or timed. Where a reading or a test disagrees with it, the test wins, and the pull request says what changed.

- **A hull for each large storage.** A storage over 4,096 bytes gets `[lo, hi)`: the bytes that are current in memory 0 during this call. Smaller storages are copied whole, as today. An entry copies the small ones in and empties every hull. A return or a trap copies the small ones and the hulls out, then empties the hulls. Before a host import the hulls go out, and after it they come back in and are kept.
- **The compiler marks the use.** A function that names a large storage touches the whole of it at the function's entry, through one inlined test that calls the runtime only the first time in a call. Reading `.length` does not touch. The touch prints after the entry block's allocas, so none leaves that block. It is emitted only where `crossesPage` holds.
- **Two arrays are touched by element.** `GFX_PASS_COMMANDS` and `GFX_PASS_UNIFORMS` are named in a compiler table, matched by package and module as `bytesWalkOf` in `src/features/simd/kernels.ts` does. An index into one touches that element only, after the bounds check and the right-hand side. Any other use of them touches the whole. The table changes speed and never an answer.
- **A touch is a write.** `src/analysis/attributes.ts` gives a function that names a large storage a write effect, so it and its callers are not `readonly`.
- **Nothing public changes.** No new name, flag or builtin. The loader, `layout`, `views()` and the output over one memory stay as they are, and the page still cannot reach memory 0.

What must stay true, and the program that would break it:

| Rule | The program |
| --- | --- |
| Bytes outside a hull are never copied out | the page writes `S[9]`, an export that touches only `T` runs, and the write survives |
| Widening a hull copies the gap in first | the page writes `C[5000]`, and the module writes `C[0]` and `C[9000]` |
| A touch comes before every use | a storage named only in a branch, in a loop, in `S[i]++`, through `uncheckedGet`, or lent to a window |
| A hull survives a host import | a function given `BIG` calls a host function that writes `BIG`, then reads its parameter |
| A touch is a write effect | `const peek = (i) => BIG[i]` called on both sides of an import |
| An element's touch follows the right-hand side | `C[i] = host()`, where `host` writes `C` |

- **One case may differ from today, and is decided.** When a host function writes a view and then throws, the closing copy overwrites that write now. With hulls the write stays in a storage the call never touched. The module is dead by then, a build over one memory already keeps the write, and `docs/LANGUAGE.md` promises delivery only when the host function returns. A test pins the new answer.
- **No ceiling is raised.** The crossing code has a ceiling in `tests/runtime-budgets.js`, from the decision on #1953. The file is owned for its rows, not to move that ceiling. If the change does not fit, the pull request opens with `Blocked:` and the measurement.
- **Hot loops.** A small function that indexes a large storage gains a load and a branch a call. Time the `encoding` row, and a user-style loop over a storage of 64 KiB, against `main`. If either is slower outside its band, raise the 4,096-byte threshold rather than lengthen the table.
- **Rejected.** Working out which exports reach which storage still copies the whole of an array an export might draw with. Marking a storage as one-way is unsound, because either side may write any storage. A used length set in `std/gfx/pass.ts` misses user code that indexes the array. Finding what the page wrote means reading all of memory 1. Listing fewer storages is #4384, which waits for its own decision.

## Decisions

- **Approved:** by the owner, 2026-12-26, against main @ 5b49d877bac881cdeb4b56ced46d50e4d80edfd6
- **Approved again:** by the owner, 2026-12-28, against main @ b21815a263c956b050d07dbfd8c60f83870299e1, for 512 draws and 2,048 commands a frame in S2, in place of 256 and 1,024
- **Next in the queue.** Asked 2026-12-26: the end of the queue, next, or before the small 3D toolkit. S5 can start at once, and S1 to S4 and S6 still wait for WP113 S1 and S2.
- **Big meshes, skeletons and saves are one package.** Asked 2026-12-26: all of it, without skeletons, or without saves. S5 still stands alone and can be lifted out without touching the rest.
- **Saves work on the desktop too, with the same calls.** Asked 2026-12-26: on pages only, or also a file on the desktop. Menus in the page's HTML stay declined, as #3801 left them.
- **The old mesh pool is deleted.** Asked 2026-12-26: delete it, or keep it beside the new path. `GFX_MESH_POOL`, `GFX_MESH_INDICES`, `GFX_MAX_MESH_FLOATS` and `GFX_MAX_MESH_INDICES` are exported, so this is a breaking change, though the storage is marked for a runner only. S1's title says so with `feat!`.
- **The save files' lines in `scripts/ci-scope.mjs` and `scripts/security-scope.mjs` may merge without asking.** Asked 2026-12-26: those lines, or ask each time. S5's **Pre-approved** line says which. Any other change to either file is asked about.
- **Assumed:** on a page the page's option names the save, and on the desktop the program's `saveOpen` does. A program calls `saveOpen` in both, so forgetting it fails in both.
- **Assumed:** the folders in S5's table, which are where each system keeps a program's data, with a `nish` folder between, as `nish/break` has for its settings.
- **Asked, 2026-12-28:** a frame holds 512 draws, not the 256 this plan first said. The other option was to keep 256 and have the game merge more of its meshes. Changes S2 only.
- **Asked, 2026-12-29:** S2 does not merge while its longer arrays make a page call slower. The copy they lengthen is fixed first, in S7, which the owner chose over merging S2 and fixing the copy later. The decision is on #4148.
- **Assumed:** 1,024 meshes and 1,024 joints. Each is at least twice what the measured game uses.
- **Assumed:** the module names `nish/gfx/skin` and `nish/host/save`, and the number WP114.
- **S1 waits for WP113 S1 and S2, however long they take.** Building the same path twice would cost more than the wait. S5 is the stage to start meanwhile. If both are still open when S5 has merged, the run closes with the other stages open, and `/pickup` takes them later.
- **If binding 15 makes `encoding` worse outside its band on a page with skeletons:** it moves to a second bind group set once a pass.
- **If S6 misses a target it cannot fix inside its own files:** it records the cause and the reading, and the package closes with a follow-up.

**Run:** merges on its own · report as a file · deadline 16h

## Acceptance

1. A program declares 480 meshes of 750,000 vertices in all and draws them in 200 draws, natively and in headless Chromium, and the two pictures match one grid.
2. The same page runs with `--memory` pinned at 32 MiB and the default exchange area.
3. Eighteen characters on skeletons move in one frame, two of them from one mesh in one draw in different poses.
4. A ribbon changes shape every frame for 100 frames with no new buffer and no garbage over the 64 B a frame allows.
5. One program saves text and reads it back on its next run: in Chromium after a reload, on Linux, and as a Windows program under Wine. With nowhere to keep it, the program still starts and plays.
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
- More than one save for a name, sync between devices, IndexedDB, and a save on `wasm32-wasi`.
- Moving that game to Nish.

## Verification

Each stage's `verification` line lists its commands. The `gfx` checks need a GPU adapter; in a cloud session `apt-get install mesa-vulkan-drivers libvulkan1` gives the software one CI uses, and `scripts/fetch-gfx.sh` the libraries. A skip is not a pass, so CI's `gfx` and `windows` rows are read for their skip counts. A new grid is made there and looked at as a picture before it is committed. A stage that touches a page file or `std/gfx.ts` also runs:

```bash
node bench/realtime/run.mjs
```
