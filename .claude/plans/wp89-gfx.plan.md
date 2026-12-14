---
name: WP89 — nish-gfx, GPU graphics and a 2D game layer in std/
overview: Nish draws only into a software framebuffer the browser page presents, and has no native window or GPU access. Add std/gpu (a safe WebGPU core) and std/gfx (an engine-style app runner, input, an instanced SpriteBatch, dynamic resolution and a framebuffer-present mode), on Linux and macOS through a C shim over SDL3 and wgpu-native linked only into programs that call it, and in the browser through host imports, with Windows gated on WP79.
priority: 260
labels: [ready]
issue: 2235
stages:
  - id: s1-design
    title: WP89 S1 — the design note, the shim's ABI and the pinned toolchain
    goal: Settle the API, the shim ABI, the frame model, the web transport and the auto-scaling controller in docs/wp89-gfx.md before any code lands
    verification: docs/wp89-gfx.md answers every question in its section of the plan, each with a citation or a measurement, and node docs/check-links.mjs passes
    issue: 2236
    todos:
      - id: s1-note
        content: Write docs/wp89-gfx.md — API surface, shim ABI, frame model, web transport, auto-scaling, budgets — see WP89 S1
        status: done
      - id: s1-pins
        content: Pin the SDL3 and wgpu-native releases and their webgpu.h in the note, with each artifact's sha256 — see WP89 S1
        status: done
  - id: s2-typed-buffers
    title: WP89 S2 — numeric typed arrays as buffers a declared C function borrows
    goal: A declare function takes f32[], u16[], u32[] and i32[] (and readonly) buffers with an element count, under the u8[] buffer rule, so vertex data reaches C with no copy
    verification: tests/cases for each element type round-trip through C with goldens and llvm-as, the negatives fire with their codes, and node tests/run.js ffi, wasi and performance pass
    issue: 2237
    todos:
      - id: s2-checker-emit
        content: Accept numeric typed-array buffer runs in the checker, emitter and c-import, count in elements — see WP89 S2
        status: done
      - id: s2-rule-docs
        content: Rewrite the LANGUAGE.md buffer rule, its cookbook entry and the interop guide section — see WP89 S2
        status: done
      - id: s2-tests
        content: Add tests/cases goldens, a native round trip and tests/link negatives for each new refusal — see WP89 S2
        status: done
  - id: s3-shim
    title: WP89 S3 — the C shim, the link wiring, the fetch script and the CI lane
    goal: runtime/gfx/ builds against pinned SDL3 and wgpu-native, build.sh links it only for a program that declares a nishgfx_ function, and a C triangle draws on a software GPU in CI
    verification: The C triangle test reads back the expected pixels under lavapipe in the new gfx CI job, a program without nishgfx_ links none of it, and node scripts/security-scope.mjs passes
    issue: 2238
    todos:
      - id: s3-fetch
        content: Add scripts/fetch-gfx.sh to fetch the pinned SDL3 and wgpu-native into build/gfx/ with sha256 checks — see WP89 S3
        status: done
      - id: s3-shim-c
        content: Write runtime/gfx/nish-gfx.h and nish-gfx.c — window, surface, sync adapter and device, events, readback — see WP89 S3
        status: done
      - id: s3-build-sh
        content: Link runtime/gfx/ and SDL3 and wgpu-native in build.sh and run-cache.ts when the IR declares nishgfx_ — see WP89 S3
        status: done
      - id: s3-c-triangle
        content: Add the C triangle test and the gfx section in tests/run.js with a SKIP line naming the missing library — see WP89 S3
        status: done
      - id: s3-ci
        content: Add the gfx CI job with lavapipe and fetch-gfx.sh, and its ci-scope read set — see WP89 S3
        status: done
      - id: s3-security
        content: Write docs/security/gfx.md and its index row, and extend security-scope.mjs to runtime/gfx/ — see WP89 S3
        status: done
  - id: s3b-export-bindings
    title: WP89 S3b — a module exports its C bindings
    goal: A module may export an opaque declare class and a declare function, and a module that imports them calls them and carries ffi, so std/gpu/sys.ts stays the one generated binding the other std/gpu modules import
    verification: tests/link cases import an exported opaque declare class and declare function and run natively, the refusals that remain fire with their codes, and node tests/run.js ffi, c-import, wasi and performance pass
    issue: 2352
    todos:
      - id: s3b-export
        content: Lift the export refusals on an opaque declare class and a declare function, keeping the remaining refusals and their codes — see WP89 S3b
        status: done
      - id: s3b-doc-comments
        content: Carry a header declaration's doc comment onto the binding nish c-import writes — see WP89 S3b
        status: done
      - id: s3b-tests
        content: Add the tests/link positives that import the exported bindings and the negatives for what stays refused — see WP89 S3b
        status: done
  - id: s4-raw-bindings
    title: WP89 S4 — raw bindings by nish c-import and the clear-screen example
    goal: std/gpu/sys.ts is generated from the shim header with nish c-import, and a Nish program opens a window and clears it every frame
    verification: The regeneration check passes, examples/gfx/clear.ts reads back the clear colour in the gfx CI job, and the reference regenerates
    issue: 2239
    todos:
      - id: s4-cimport
        content: Generate std/gpu/sys.ts from runtime/gfx/nish-gfx.h with nish c-import and add a check that it is current — see WP89 S4
        status: done
      - id: s4-clear
        content: Add examples/gfx/clear.ts and its tests/run.js readback check — see WP89 S4
        status: done
  - id: s5a-owned-handles
    title: WP89 S5a — owned handles, a std class owns its native object, is exported, and closes with using
    goal: A std/ class can own a native object, be exported, be returned by a factory, own other handles as fields and close with using, at the cost of calling the C function directly, with one owner and no use after close proved at compile time
    verification: A tests/link case exports an owned handle class, builds it with a factory in another module, moves it into an owning class and closes it with using, with the C side counting releases in order; the golden .ll shows a method call is the same field load and C call as a direct declare function call; a negative covers each refusal; node tests/run.js ffi, link, wasi and performance pass
    issue: 2379
    todos:
      - id: s5a-handles
        content: Let a handle class be exported, returned by a factory, held as a field and closed with using, with the use-after-close proof — see WP89 S5a
        status: done
      - id: s5a-tests
        content: Add the multi-module tests/link case with counted releases, the golden .ll and a negative per refusal — see WP89 S5a
        status: done
      - id: s5a-docs
        content: Write the docs/LANGUAGE.md rule and its guide section — see WP89 S5a
        status: done
  - id: s5a-standard
    title: WP89 S5a-standard — write the owned-handle resource standard into the agent files
    goal: The rule S5a ships is the repository standard for a new std/ resource, recorded in CLAUDE.md, .claude/architecture.md, AGENTS.md and docs/AI.md
    verification: node docs/check-links.mjs and npm run lint pass, and each file links the docs/LANGUAGE.md rule S5a adds; the paths have code owners, so the owner merges it
    issue: 2380
    todos:
      - id: s5a-standard-write
        content: Record the owned-handle standard in CLAUDE.md, .claude/architecture.md, AGENTS.md and docs/AI.md, linking the LANGUAGE.md rule — see WP89 S5a-standard
        status: done
  - id: s5b-child-handles
    title: WP89 S5b — a handle class opens a child from its parent's pointer
    goal: A handle class opens a child native object from its parent's pointer, as every std/gpu object after the instance needs, under the owner's rules (a) to (c) in src/handles.ts
    verification: tests/cases/ffi_handle_lent (golden .ll and a native run whose C driver checks each child's parent and every close) and the multi-module tests/link/ffi_handle_lent pass, a negative fires for each refused path, the rule is in docs/LANGUAGE.md and the interop guide, and the goldens, wasi and performance gates pass
    issue: 2553
    todos:
      - id: s5b-rules
        content: Admit a constructor's own written field and a lent handle's field passed straight to one declare function call, and the conditional write of a parent that may be null — see WP89 S5b
        status: done
      - id: s5b-tests
        content: Add the ffi_handle_lent positives and a negative per refused path — see WP89 S5b
        status: done
      - id: s5b-docs
        content: Write the rule into docs/LANGUAGE.md and the interop guide page — see WP89 S5b
        status: done
  - id: s5-gpu-core
    title: WP89 S5 — std/gpu, the safe WebGPU core
    goal: Handle classes closed with using for device, surface, buffers, shaders, pipelines, textures, samplers and bind groups, with resize and device-lost handled
    verification: examples/gfx/triangle.ts draws an indexed coloured triangle that matches its reference pixels in CI, every public declaration is documented, and the guide page exists
    issue: 2240
    todos:
      - id: s5-context
        content: Add std/gpu/context.ts — instance, adapter, device, surface, resize, device lost — see WP89 S5
        status: done
      - id: s5-buffer
        content: Add std/gpu/buffer.ts — typed vertex, index and uniform buffers and writeBuffer — see WP89 S5
        status: done
      - id: s5-pipeline
        content: Add std/gpu/pipeline.ts — WGSL modules and a render pipeline builder — see WP89 S5
        status: done
      - id: s5-texture
        content: Add std/gpu/texture.ts — textures, uploads, samplers and bind groups — see WP89 S5
        status: done
      - id: s5-triangle
        content: Add examples/gfx/triangle.ts, its readback check and docs/guide/using-nish/gpu.md — see WP89 S5
        status: done
  - id: s6-target-files
    title: WP89 S6 — a module file chosen by target
    goal: A std module and a package export can offer one file for wasm32 and another for native, so std/gpu keeps one API over two backends
    verification: tests/link cases resolve the wasm32 and native files for std and for a package, the bootstrap fixed point holds, and the rule is in LANGUAGE.md
    issue: 2241
    todos:
      - id: s6-resolve
        content: Resolve a target-specific file for std modules and for a nish-wasm32 exports condition — see WP89 S6
        status: done
      - id: s6-docs-tests
        content: Add the LANGUAGE.md rule, the package guide paragraph and tests/link cases — see WP89 S6
        status: done
  - id: s7-web-backend
    title: WP89 S7 — std/gpu in the browser over host imports
    goal: The same std/gpu programs build for wasm32 and draw through a page-side WebGPU module that ships as nish/page/gpu
    verification: examples/gfx/triangle.ts builds for wasm32 unchanged and matches its reference pixels in headless Chromium on SwiftShader, and the guide page covers the browser
    issue: 2242
    todos:
      - id: s7-page-gpu
        content: Add runtime/page-gpu.mjs and its d.ts, the host side of std/gpu, exported as nish/page/gpu — see WP89 S7
        status: done
      - id: s7-wasm-backend
        content: Add the wasm32 backend file of std/gpu over host imports and the per-frame command ring — see WP89 S7
        status: done
      - id: s7-browser-test
        content: Add the headless Chromium readback check for the triangle and the browser section of the guide page — see WP89 S7
        status: done
  - id: s8-game-layer
    title: WP89 S8 — std/gfx, the app runner, input, SpriteBatch and framebuffer present
    goal: A 2D game is written against step, update and draw hooks, input and a batched sprite renderer, and the same source runs natively and in the browser
    verification: examples/gfx/sprites.ts runs on both backends in CI, game-starter runs natively through framebuffer present, and the runner's step accounting and wait-for-events frame accounting are pinned by Nish tests
    issue: 2243
    todos:
      - id: s8-runner
        content: Add std/gfx/app.ts — optional step, update and draw hooks, accumulator, frames in flight — see WP89 S8
        status: done
      - id: s8-input
        content: Add std/gfx/input.ts — keyboard, mouse, touch and gamepad over std/input types on both backends — see WP89 S8
        status: done
      - id: s8-sprites
        content: Add std/gfx/sprite.ts — instanced SpriteBatch, ring vertex buffer, ortho camera, atlases — see WP89 S8
        status: done
      - id: s8-framebuffer
        content: Add std/gfx/framebuffer.ts to present a nish/raster framebuffer, and run game-starter natively — see WP89 S8
        status: done
      - id: s8-examples-guide
        content: Add examples/gfx/sprites.ts and docs/guide/using-nish/gfx-games.md with its scalar.config.json route — see WP89 S8
        status: done
      - id: s8-idle
        content: Add the wait-for-events mode and requestRedraw to std/gfx/app.ts and nish/page/gfx, and its section in docs/wp89-gfx.md — see WP89 S8
        status: done
  - id: s9-performance
    title: WP89 S9 — auto-scaling, present-mode choice and the sprite bench
    goal: The runner holds the display rate by scaling internal resolution, picks the fastest present mode, and the 10,000-sprite cost is pinned and measured
    verification: The controller test converges under synthetic load, the CI sprite and idle benches stay inside their pinned budgets, and docs/BENCHMARKS.md records a real-GPU run at 60 FPS or better
    issue: 2244
    todos:
      - id: s9-controller
        content: Add the dynamic-resolution controller in std/gfx/scale.ts and its synthetic-load test — see WP89 S9
        status: done
      - id: s9-present
        content: Choose mailbox, immediate or fifo by what the surface offers and the runner's vsync option — see WP89 S9
        status: done
      - id: s9-bench
        content: Add bench/gfx-sprites with a pinned CPU budget per frame in CI and a real-GPU record in docs/BENCHMARKS.md — see WP89 S9
        status: done
      - id: s9-idle-bench
        content: Add bench/gfx-idle measuring idle CPU and redraw latency in wait-for-events mode, with pinned bounds — see WP89 S9
        status: done
  - id: s10-windows
    title: WP89 S10 — Windows, once WP79 ships its core runtime
    goal: std/gpu and std/gfx programs cross-link for x86_64-w64-windows-gnu and draw on DX12
    verification: sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu && node tests/run.js "gfx windows" passes with no check skipped, and CI's gfx (windows-latest, WARP) job passes the readback of examples/gfx/triangle.ts and tests/gfx/sprites-offscreen.ts on the PR head
    issue: 2245
    todos:
      - id: s10-fetch
        content: Teach scripts/fetch-gfx.sh a --target x86_64-w64-windows-gnu that fetches the pinned wgpu-native gnu build and SDL3 for mingw into build/gfx/windows-x86_64/ — see WP89 S10
        status: pending
      - id: s10-link
        content: Cross-link the shim through WP79's path in scripts/build.sh — drop the gfx refusal for Windows, pick the platform from the target, add the Windows system libraries — see WP89 S10
        status: pending
      - id: s10-shim
        content: Add the _WIN32 surface branch and the DX12 backend and WARP adapter pick to runtime/gfx/nish-gfx.c — see WP89 S10
        status: pending
      - id: s10-check
        content: Add the tests/run.js gfx windows section that cross-links the gfx programs for Windows and checks them on Linux, outside the dealt test shards — see WP89 S10
        status: pending
      - id: s10-ci
        content: Add the ubuntu cross-link job and the gfx (windows-latest, WARP) job whose tests/gfx/windows-readback.mjs applies the Linux checks' comparisons — see WP89 S10
        status: pending
      - id: s10-docs
        content: Put Windows in the guide's gfx and cross-compiling pages, docs/wp89-gfx.md and the gfx security record — see WP89 S10
        status: pending
  - id: s11-compute
    title: WP89 S11 — compute pipelines and storage buffers in the shim and std/gpu
    goal: A Nish program dispatches a WGSL compute shader over a storage buffer and reads the result back, natively and in the browser, so a demo can simulate on the GPU
    verification: examples/gfx/compute.ts matches its CPU reference on 1,048,576 f32 natively under lavapipe and in headless Chromium, the readback bound's check fails without its guard, and std/gpu/sys.ts regenerates clean
    issue: 2564
    todos:
      - id: s11-shim
        content: Add compute pipelines, compute passes, storage bindings and a bounded buffer readback to runtime/gfx/nish-gfx.h and nish-gfx.c — see WP89 S11
        status: done
      - id: s11-std
        content: Add ComputePipeline and ComputePass to std/gpu on both backends, with storage usage and readInto on Buffer — see WP89 S11
        status: done
      - id: s11-example
        content: Add examples/gfx/compute.ts, its native and Chromium readback checks, and the compute section of docs/guide/using-nish/gpu.md — see WP89 S11
        status: done
  - id: s12-demo-harness
    title: WP89 S12 — the demo harness, frame statistics and HUD
    goal: Every demo shares one harness that runs it fullscreen and uncapped at the display's native size, draws a frame-time HUD, prints a bench line, and renders a fixed frame offscreen for CI
    verification: examples/gfx/sprites.ts runs under the harness, its --bench line carries every field, the statistics test pins the percentiles, and the zero-allocation check passes in the gfx CI job
    issue: 2565
    todos:
      - id: s12-harness
        content: Add examples/gfx/demos/harness.ts — flags, fullscreen, uncapped present, preallocated frame statistics, the bench line — see WP89 S12
        status: done
      - id: s12-hud
        content: Add examples/gfx/demos/hud.ts — a bitmap-font HUD and frame-time graph drawn through SpriteBatch — see WP89 S12
        status: done
      - id: s12-shim-display
        content: Add fullscreen and the display mode query to the shim and std/gfx where S8 and S9 have not — see WP89 S12
        status: done
      - id: s12-tests
        content: Move examples/gfx/sprites.ts onto the harness and add the statistics test and the bench-line check — see WP89 S12
        status: done
  - id: s12b-render-passes
    title: WP89 S12b — custom render passes and post-process targets in std/gpu and std/gfx
    goal: A game run by runApp draws its own WGSL passes into its scene and chains post-process passes into the surface, with every target and pipeline made before the first frame and a frame allocating nothing
    verification: A runApp test draws a custom fullscreen pass into the scene, then two post passes through ping-pong targets into the surface, and its 16x9 readback grid matches under lavapipe and in Chromium; switching which passes run allocates nothing across 600 frames; a target of 0x0 or past NISHGFX_TEXTURE_MAX is refused by a check that fails when that guard is removed
    issue: 2639
    todos:
      - id: s12b-gpu
        content: Add sampled render targets of a chosen size, BindGroup.bindTarget and several passes a frame to std/gpu, in both twins — see WP89 S12b
        status: done
      - id: s12b-gfx
        content: Add the scene-pass hook and the post chain to std/gfx, in both twins — see WP89 S12b
        status: done
      - id: s12b-tests
        content: Add the native and Chromium grid cases, the 600-frame allocation check, the size refusal and tests/gfx/grid.js — see WP89 S12b
        status: done
      - id: s12b-docs
        content: Regenerate docs/reference, and add the guide sections, the docs/security/gfx.md rows and the design-note section — see WP89 S12b
        status: done
  - id: s13-demo-styles
    title: WP89 S13 — art styles, a post-process chain every demo can switch
    goal: A demo renders its scene into an offscreen target and a chain of style passes turns it into neon, ink and cel, pixel art, risograph print or CRT, switched live with one key
    verification: Each style's offscreen frame of a fixed test scene matches its reference grid under lavapipe, switching styles allocates nothing, and the chain's GPU cost per style is in the bench line
    issue: 2566
    todos:
      - id: s13-chain
        content: Add examples/gfx/demos/styles.ts — the offscreen scene target, ping-pong targets and the pass chain — see WP89 S13
        status: done
      - id: s13-passes
        content: Write the style passes in WGSL — bloom, ink outlines and cel bands, palette-quantised pixel art with ordered dither, risograph halftone, CRT — see WP89 S13
        status: done
      - id: s13-checks
        content: Add the per-style readback and zero-allocation checks to tests/gfx.js — see WP89 S13
        status: done
  - id: s14-demo-raymarch
    title: WP89 S14 — Raymarch, a signed-distance scene drawn in one fragment shader
    goal: A detailed, lit, animated 3D scene renders at the display's native size and refresh with one uniform write and one draw a frame, the scale controller holding the rate on a weaker GPU
    verification: The offscreen frame at a fixed time matches its reference grid under lavapipe, the zero-allocation check passes, and the wasm32 build matches the same grid in headless Chromium
    issue: 2567
    todos:
      - id: s14-scene
        content: Add examples/gfx/demos/raymarch.ts and its WGSL — the scene, camera path, quality presets, scale controller — see WP89 S14
        status: done
      - id: s14-checks
        content: Add the raymarch readback and zero-allocation checks to tests/gfx.js and its Chromium check — see WP89 S14
        status: done
  - id: s14b-raymarch-polish
    title: WP89 S14b — raymarch demo polish, glow, lit fog, grade and camera path
    goal: The raymarch demo looks finished at its default preset, with a sun glow, sun-lit and height fog, edge glow on the gilt, a graded and dithered tone curve and a camera path through the scene, at a preset-3 frame cost within the S14 budget
    verification: The raymarch ink and none grids are regenerated from the compiler's output and pass, the fog and scale mutants still miss by a clear margin, the --held check asserts each input path ran in the branch that handles it and fails when that branch is broken, the default preset stays 3, and a frame allocates nothing across 600 frames
    issue: 2736
    todos:
      - id: s14b-look
        content: Add the sun glow, lit and height fog, gilt edge glow, split-tone grade, vignette and dither, and retune the camera path — see WP89 S14b
        status: done
      - id: s14b-held
        content: Move the --held input-path counters into the branches they name and fix the stale step-count comment — see WP89 S14b
        status: done
      - id: s14b-docs
        content: Record Metal's scale reading beside lavapipe's in the check, docs/security/gfx.md and the design note — see WP89 S14b
        status: done
  - id: s15a-pass-compute
    title: WP89 S15a — compute, storage and instanced additive draws in the gfx pass API
    goal: A game run by runApp steps a GPU simulation with its own compute shader each frame and draws its result with one instanced additive draw without reading it back, with every buffer and pipeline made before the first frame and a frame allocating nothing
    verification: A runApp test dispatches a compute shader that writes a storage buffer, then draws it with gfxDrawInstanced through an additive-blend shader that reads it, and its 16x9 grid matches under lavapipe and in Chromium; recording allocates nothing across 600 frames; a storage of 0 bytes or past its cap, an instance count past 4,194,304, a dispatch after the first gfxPass and a dispatch past the draw capacity are each refused by a check that fails when that guard is removed
    issue: 2732
    todos:
      - id: s15a-gfx
        content: Add gfxStorage, gfxCompute, gfxDispatch, gfxDrawInstanced, gfxShaderBlend and gfxStorageBind to std/gfx, in both twins — see WP89 S15a
        status: done
      - id: s15a-shim
        content: Add NISHGFX_BLEND_ADD and the read-only storage entry of the pass layout to runtime/gfx, with c-symbols, the budget row and the regenerated sys.ts — see WP89 S15a
        status: done
      - id: s15a-page
        content: Replay the new commands in runtime/page-gfx.mjs, with a Chromium check — see WP89 S15a
        status: done
      - id: s15a-tests
        content: Add the compute-then-instanced grid cases, the allocation check and a failing check per refusal — see WP89 S15a
        status: done
  - id: s15-demo-particles
    title: WP89 S15 — Particles, a million particles simulated and drawn on the GPU
    goal: Up to 2^21 particles, the count fitted to the display's refresh, move in a compute shader through a strange-attractor mode and a curl-noise flow mode and are splatted into atomic sums by default, with the instanced additive draw behind --draw sprites, at a CPU cost per frame that does not grow with the count
    verification: The kernels and the splat match their Nish references on 1,024 particles, each mode's splat and sprite frames match their reference grids, the zero-allocation check passes, a frame at 2^20 records in at most 4 times the CPU time of one at 1,024, and the automatic count follows the device's speed
    issue: 2568
    todos:
      - id: s15-sim
        content: Add examples/gfx/demos/particles.ts and its compute and render WGSL — field, integration, instanced draw, pointer attractor — see WP89 S15
        status: done
      - id: s15-checks
        content: Add the particle step reference check, readback, zero-allocation and flat-CPU checks to tests/gfx.js — see WP89 S15
        status: done
  - id: s16-demo-swarm
    title: WP89 S16 — Swarm, a hundred thousand boids simulated in Nish on every core
    goal: The CPU half of the language on show — a boids simulation over a spatial grid, split across cores and SIMD lanes, drawn by SpriteBatch in one instanced draw
    verification: The step is deterministic against its single-threaded scalar form, the instruction-count row is pinned in bench/instructions.json, zero allocations per frame, and the step-time table prints for every count and variant
    issue: 2569
    todos:
      - id: s16-sim
        content: Add examples/gfx/demos/swarm.ts — struct-of-arrays boids, counting-sort grid, parallelMapInto, nish simd lanes — see WP89 S16
        status: done
      - id: s16-bench
        content: Add bench/gfx-swarm with the step-time table, its C twin column, the instruction-count row and the determinism check — see WP89 S16
        status: done
  - id: s17-demo-softraster
    title: WP89 S17 — Terrain, a landscape rendered on the CPU in Nish and presented at native size
    goal: A procedurally generated heightmap landscape is ray-cast column by column across every core into a nish/raster framebuffer and presented by std/gfx at 1080p, 1440p and 2160p
    verification: The offscreen frame at a fixed time matches its reference grid, the instruction-count row for one 320x180 frame is pinned, zero allocations per frame, and the megapixels-per-second table prints per core count
    issue: 2570
    todos:
      - id: s17-render
        content: Add examples/gfx/demos/terrain.ts — generated height and colour maps, the column caster, the parallel split, framebuffer present — see WP89 S17
        status: done
      - id: s17-bench
        content: Add bench/gfx-terrain with the throughput table, its C twin column, the instruction-count row and the readback check — see WP89 S17
        status: done
  - id: s18-demo-diorama
    title: WP89 S18 — Diorama, a 2D and 3D world in one scene
    goal: Hand-drawn-looking 2D cut-out layers and characters stand in a lit 3D world with a perspective camera, parallax, depth of field and shadows, then flatten to a 2D side view on a key, in one continuous camera move
    verification: The offscreen frames at fixed times in the 3D view, mid-transition and the 2D view match their reference grids, the cut-outs sort correctly in the ordering check, and zero allocations per frame
    issue: 2571
    todos:
      - id: s18-world
        content: Add examples/gfx/demos/diorama.ts — the raymarched 3D set, the cut-out instance pipeline, the generated sprite art and normal maps — see WP89 S18
        status: done
      - id: s18-camera
        content: Add the perspective-to-orthographic camera blend, parallax and depth of field to the diorama — see WP89 S18
        status: done
      - id: s18-checks
        content: Add the diorama readback, sort-order and zero-allocation checks to tests/gfx.js — see WP89 S18
        status: done
  - id: s19-demo-gallery
    title: WP89 S19 — the demos in the browser
    goal: Every demo that links for --profile wasm-host builds for wasm32 through a page entry (examples/gfx/demos/web/<name>.ts) over the same modules as its native entry and runs live on a gallery page with dynamic resolution, with each module's size on it; swarm and terrain go to S19b
    verification: The gallery's build check exits 0 in CI, headless Chromium runs each demo for 120 frames to a non-blank canvas, the page's auto-scale controller in runtime/page-gfx.mjs lowers the scale on a slow adapter, and the page states each wasm size the build printed
    issue: 2572
    todos:
      - id: s19-build
        content: Add examples/gfx/demos/build.mjs that builds every demo for wasm32 into docs/site/demos with a --check mode and its tests/run.js section — see WP89 S19
        status: done
      - id: s19-page
        content: Add the page entries, the gallery page, its fallback when WebGPU is missing, the page's dynamic resolution and its Chromium check — see WP89 S19
        status: done
  - id: s19b-wasm-threads
    title: WP89 S19b — swarm and terrain in the browser on wasm threads
    goal: Swarm and terrain run in the browser gallery on real wasm threads (shared memory, atomics, one worker per core), so nish/threads and nish:parallel code builds for --profile wasm-host and spreads its bands across cores instead of failing to link
    verification: swarm and terrain are gallery cards built by examples/gfx/demos/build.mjs; a tests/gfx-demos check proves more than one worker ran a band and fails with the pool forced to one; the page still runs single-threaded where it is not cross-origin isolated; node tests/run.js wasi, performance, c-symbols and gfx-demos pass
    issue: 2775
    todos:
      - id: s19b-design
        content: Write the design note — target features, worker stacks and TLS, the nish:parallel to Worker pool mapping, isolation and fallback — see WP89 S19b
        status: pending
      - id: s19b-runtime
        content: Build runtime-parallel and runtime-cross for wasm-host with shared memory and atomics, with c-symbols, budgets and security scope — see WP89 S19b
        status: pending
      - id: s19b-pool
        content: Spawn the worker pool from the page loader, falling back to one thread when not cross-origin isolated — see WP89 S19b
        status: pending
      - id: s19b-gallery
        content: Add swarm and terrain page entries and gallery cards, with a check that fails when only one worker runs — see WP89 S19b
        status: pending
  - id: s20-demo-record
    title: WP89 S20 — the demos measured on a real monitor
    goal: After S19b, each demo's frame rate, CPU and GPU time on a real GPU and a high-refresh display are recorded, and a guide page shows the demos and how to run them
    verification: docs/BENCHMARKS.md has the GPU demos table naming a main-reachable commit, the machine, the display and every figure's noise band, and docs/guide/using-nish/gfx-demos.md is routed and its links pass
    issue: 2573
    todos:
      - id: s20-runner
        content: Add bench/gfx-demos.mjs that builds every demo and runs interleaved fullscreen bench passes, printing the table — see WP89 S20
        status: pending
      - id: s20-owner-run
        content: Ask the owner on the stage's issue to run it on their machine and record the output in docs/BENCHMARKS.md — see WP89 S20
        status: pending
      - id: s20-guide
        content: Add docs/guide/using-nish/gfx-demos.md with its scalar.config.json route and the recorded figures — see WP89 S20
        status: pending
  - id: s21-demo-host
    title: WP89 S21 — the demos on Cloudflare, linked from the docs sidebar
    goal: The gallery is served from its own Cloudflare Worker (static assets) at demos.nishlang.com with COOP and COEP sent as headers, the old nishlang.com/demos/ address forwards to it, and the docs sidebar links to it
    verification: The Workers Builds deploy of main is green, demos.nishlang.com answers with COOP and COEP and the page reports crossOriginIsolated true, nishlang.com/demos/ forwards there, the sidebar shows the Demos link, and node tests/run.js gfx-demos and node docs/check-links.mjs pass
    issue: 2938
    todos:
      - id: s21-move-output
        content: Move build.mjs's output from docs/site/demos to demos/ and leave a redirect stub at docs/site/demos/index.html — see WP89 S21
        status: done
      - id: s21-headers
        content: Add demos/_headers with COOP, COEP and cache lifetimes, and a check that the gallery is isolated without coi-sw.js — see WP89 S21
        status: done
      - id: s21-workflow
        content: Add wrangler.jsonc so Workers Builds deploys demos/ to the Worker nish as static assets — see WP89 S21
        status: done
      - id: s21-sidebar
        content: Add the Demos link to the Using Nish group in scalar.config.json and point every gallery link in docs at demos.nishlang.com — see WP89 S21
        status: done
      - id: s21-owner-setup
        content: Owner connects the Worker nish to the repository in Workers Builds and adds the demos.nishlang.com custom domain — see WP89 S21
        status: pending
---

# WP89 — nish-gfx

## Context

Nish draws today only in the browser, and only in software. A wasm32 game writes 0xRRGGBB pixels into `GAME_FRAME` ([std/host/game.ts](../../std/host/game.ts), [std/raster.ts](../../std/raster.ts)). The page's presenter uploads them through WebGPU, WebGL 2 or Canvas 2D ([runtime/page-frame.mjs](../../runtime/page-frame.mjs)) and drives the fixed-step `init`/`step`/`draw` exports ([browser-games guide](../../docs/guide/using-nish/browser-games.md)). There is no native window, no GPU draw call from Nish, and no SDL, wgpu, Dawn or mobile plan or issue.

What the compiler offers this work, from the research:

| Fact | Where | Consequence |
| --- | --- | --- |
| C structs cross only by pointer, and nothing is passed by value | [LANGUAGE.md](../../docs/LANGUAGE.md) `declare class` | webgpu.h's by-value `WGPUStringView`, callback infos and `WGPUFuture` stay inside a C shim |
| C callbacks are refused: `nish c-import` refuses a function pointer, and NL2728 refuses a function reference to a declared C function; WP66 S6 is `needs-decision` | [c-import guide](../../docs/guide/using-nish/c-import.md), [wp66 plan](wp66-c-headers.plan.md) | the shim never calls back into Nish: adapter and device requests wait inside C, and Nish owns the native loop |
| The only array C takes is `u8[]` ("Only `u8` crosses") | LANGUAGE.md "A `u8[]` parameter", `tests/cases/reject_ffi_buffer_element` | vertex data in `f32[]` needs S2 |
| `nish c-import` writes bindings from a header | [c-import guide](../../docs/guide/using-nish/c-import.md) | it replaces the proposed `gen_bindings.py` |
| `build.sh` links SQLite only for a program that declares `sqlite3_`/`nishsqlite_`, and `src/run-cache.ts` (`callsSqlite`) mirrors the rule | [scripts/build.sh](../../scripts/build.sh) lines 372–440 | the same wiring for `nishgfx_`, in both places |
| Targets are Linux and macOS (x86_64, arm64), wasm32 and wasi | [src/target.ts](../../src/target.ts) | Windows waits on [WP79](wp79-windows-target.plan.md); iOS and Android need targets of their own |
| Function references (WP51 S1/S2) are built: a top-level, non-generic, non-async function passes as an argument or sits in a class field or `| null` | LANGUAGE.md "Function references" | `runApp` takes the game's hooks natively |
| Host modules turn typed TS exports into wasm imports, with `HostHandle` tables | [interop guide](../../docs/guide/using-nish/interop.md) | the browser backend of `std/gpu` |
| No module or export chooses a file by target | LANGUAGE.md packages, `nish` condition | S6 |
| `async` is refused on wasm (NL2652) | LANGUAGE.md | `std/gpu` startup is synchronous on native and page-awaited on web |

## Approach

Settled with the owner when the plan was drafted:

- **It lives in `std/`, wired the way SQLite is:** `std/gpu` and `std/gfx` in Nish, a small C shim in `runtime/gfx/`, and SDL3 and wgpu-native linked only into a program whose IR declares a `nishgfx_` function. The compiler release ships no graphics binaries. A program finds them on the system, or `scripts/fetch-gfx.sh` downloads pinned prebuilts.
- **The browser runs the same API over Nish's own host imports**, not emscripten: a page-side WebGPU module (`nish/page/gpu`), the WP50 loader, and CI's headless Chromium on SwiftShader.
- **Platforms:**
  - Linux and macOS natively, plus the browser.
  - Windows is S10, gated on WP79.
  - iOS and Android are out of scope here. Each needs its own target work package (triple, runtime port, cross-link, Xcode or Gradle template).
- **The best of both game layers:**
  - Kept from the browser layer: the fixed step decoupled from the display, `alpha` interpolation, capped catch-up, recovery from a lost GPU, `std/input`'s types, and `nish/raster` framebuffers, which `std/gfx` presents as a texture.
  - Added: native windows, GPU draw calls and an instanced `SpriteBatch`.
  - The existing `nish/host/game` page API does not change.
- **An engine-style update model** (Unity, Godot, Bevy, and "Fix Your Timestep!"). Each hook is optional:
  - `step()` at a fixed rate (60 Hz by default, configurable) for simulation;
  - `update(dt)` once per frame, for the camera, animation, particles and UI;
  - `draw(alpha)` once per frame, at display rate or uncapped.

  A game with only `update` is a plain variable-`dt` game, and the runner skips the accumulator for it.
- **Performance is a goal, not a polish item.** The levers are:
  - frames in flight, so the CPU builds frame N+1 while the GPU draws N;
  - no allocation per frame;
  - instancing from a ring buffer;
  - sprites sorted by texture;
  - the fastest present mode the surface offers;
  - a dynamic-resolution controller that holds the display's rate.

  Each is measured (S9).
- **The roadmap as written is adjusted to this repo:**
  - Files are `.ts`. `src/` is the compiler, so the bindings go in `std/gpu/sys.ts`.
  - `tools/gen_bindings.py` becomes `nish c-import` over the shim header, which is written to be c-import-clean.
  - CMake is not needed: `build.sh` compiles the shim as it compiles `runtime/sqlite/`.

## WP89 S1 — the design note, the shim's ABI and the pinned toolchain

Write `docs/wp89-gfx.md`. It answers each of these, with a citation or a measurement:

- **The shim ABI.** It uses only types c-import accepts: scalars, opaque handles, and structs by pointer. It has no unions, by-value structs, callbacks or variadics. Each webgpu.h descriptor that Nish fills in is flattened into a pointer-to-struct the shim translates.
  - Adapter and device requests block inside C, on `wgpuInstanceWaitAny` or a poll loop, so no callback reaches Nish.
  - Device-lost and uncaptured errors are queued in C and drained by a Nish poll call.
- **The surface.** It is created from SDL3's window: Metal layer on macOS, Wayland or X11 on Linux. There is also an offscreen mode that renders to a texture and reads it back, which every test uses.
- **The frame model.** How the `step`/`update`/`draw` hooks are registered:
  - natively, function references from WP51 S1/S2, passed to `runApp` and called from Nish's own loop. The note states their limits: each hook is a top-level, non-generic, non-async function, held in a class field or `| null`, never module storage; a capture-free arrow waits on WP51 S3;
  - in the browser, exports that `nish/page/gfx` drives. Today's `nish/page/game` exports are `init(seed)`, `step(nowMs)` and `draw(alpha, frameMs)`; the note says how `nish/page/gfx` maps them onto `step()`, `update(dt)` and `draw(alpha)`, and leaves the existing page API as it is.

  One game source must build for both targets without edits.
- **The web transport.** Host imports for creating resources, which happens rarely. A per-frame command ring in module storage ([std/host/ring.ts](../../std/host/ring.ts)) for encoding, which is hot. The note measures one import per call against the ring on the triangle and on 10,000 sprites, and keeps the ring only if it wins.
- **The auto-scaling controller.**
  - Input: GPU timestamp queries where the adapter has them, otherwise the CPU frame time.
  - Target: the display's refresh interval.
  - Output: an internal render scale between configured bounds, with hysteresis so it does not oscillate.
- **The budgets that S9 pins:** CPU time per frame for 10,000 sprites, and allocations per frame (zero).
- **Pins.** SDL3 and wgpu-native release tags, the webgpu.h revision wgpu-native ships, and each prebuilt's URL and sha256. Also list the differences between wgpu-native's webgpu.h and the browser's WebGPU that `std/gpu` hides.
- **Capabilities and security scope.**
  - A program using `std/gpu` reaches `ffi`.
  - The shim reads input devices and talks to the window system (another process), so it gets a record in S3.
- **Licensing.** SDL3 is zlib, wgpu-native is MIT/Apache-2.0, and webgpu.h is BSD-3. Nothing is vendored, but if a header is ever vendored it goes into [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) per [.claude/licensing.md](../licensing.md).

## WP89 S2 — numeric typed arrays as buffers a declared C function borrows

Extend the buffer rule in [docs/LANGUAGE.md](../../docs/LANGUAGE.md) ("A `u8[]` parameter: a buffer and its count") from `u8[]` to `f32[]`, `u16[]`, `u32[]` and `i32[]`, and their `readonly` forms.

- **The count is in elements**, the same for every buffer in a run, which for `u8[]` is the byte count it already is. A run that mixes element types is refused, because one count cannot mean both.
- **The borrow, the escape-analysis treatment and the `ffi` capability are those of `u8[]`.** `f64[]` and `i64[]` follow if the design note finds a caller for them.
- **Module storage.** `Float32Array` module storage already lends to a `Float32Array` parameter; the rule says whether it lends to a declared C function's `f32[]` buffer the same way.
- **`nish c-import`** emits a typed buffer run for `const float *`, `const uint16_t *`, `const uint32_t *` and `const int32_t *` followed by a count, as it does for `const uint8_t *`, so S4's generated bindings take `f32[]` directly.
- **Touches:**
  - the checker's `declare function` parameter rule and the emitter's buffer lowering (data pointer plus count);
  - the refusal text at LANGUAGE.md's FFI rule ("the only array a declared C function takes is a `u8[]`") and "Only `u8` crosses", with every `.err` golden that pins them (`tests/cases/reject_ffi_buffer_element` and friends);
  - the cookbook entry (`docs/cookbook/regen.sh`), the interop and c-import guides, and `docs/reference/` (`node scripts/gen-reference.mjs`).
- **Tests:**
  - goldens in `tests/cases/ffi_buffer_<type>` with a native round trip through a C helper, registered with `node tests/differential/goldens.js --update`;
  - `tests/cases/reject_ffi_buffer_*` cases for each new refusal (mixed element types, a count of the wrong type), and a `tests/link` negative with an `expected.err` for each new diagnostic code, checked with `node scripts/gen-diagnostic-codes.mjs --check`;
  - the existing refusal of `f64[]` checked again, and its wording updated.
- **Compiler-change rules.** This is a `src/` change, so:
  - regenerate `tests/self/goldens/checked/` with `node tests/self/goldens.js --update`;
  - run `wasi` and `performance` before pushing, and grep the old "Only `u8` crosses" wording across the docs and tests;
  - a corpus program it flips gets a `file: "exit"` `DECLARED` entry in [tests/nish-cmp.js](../../tests/nish-cmp.js);
  - `std/` can use the construct at once; `src/` cannot until the next release.

## WP89 S3 — the C shim, the link wiring, the fetch script and the CI lane

| File | Role |
| --- | --- |
| `scripts/fetch-gfx.sh` | downloads the pinned SDL3 and wgpu-native for the host into `build/gfx/<platform>/`, verifies each sha256, `--force` refetches; `NISH_GFX_PREFIX` names an existing install instead |
| `runtime/gfx/nish-gfx.h` | the shim API: `nishgfx_` functions over opaque handles, c-import-clean |
| `runtime/gfx/nish-gfx.c` | window and surface creation, sync adapter and device, event poll into a queue, surface configure and present, offscreen target and pixel readback |
| `scripts/build.sh` | when the IR declares `@nishgfx_`, compile `runtime/gfx/*.c` and add `-I`/`-L` from `NISH_GFX_PREFIX` or `build/gfx/`, `-lSDL3 -lwgpu_native`; error naming the fetch script when they are missing; refuse under `--profile wasm`/`wasm-host`/`wasi` (unlike SQLite, which builds on wasi: wasi has no window or GPU) |
| `src/run-cache.ts` | `callsGfx` beside `callsSqlite`, so `nish run`'s link cache asks for the shim's objects by the same rule; a `tests/run.js` check like the sqlite-link ones pins that the two rules agree |
| `tests/gfx/triangle.c` | a C hello-triangle against the shim, rendered offscreen and read back |
| `tests/run.js` section `gfx` | builds and runs it; a `SKIP` line names the missing library or adapter, never a silent pass |
| `.github/workflows/ci.yml` job `gfx` | ubuntu, installs Mesa lavapipe (Vulkan in software), runs `fetch-gfx.sh` and `node tests/run.js gfx`; a macOS job links and runs offscreen if a Metal adapter answers, else reports the SKIP; `scripts/ci-scope.mjs` read set traced per the CLAUDE.md rule |
| `docs/security/gfx.md` + index row | scope `runtime/gfx/`: window-system and input-device input, readback bounds, the libraries' trust boundary |
| `scripts/security-scope.mjs` | its surface lists only top-level `runtime/*.c` today, so `runtime/gfx/*.c` would pass unseen: extend the surface to it, with a `tests/run.js` check that an unscoped file under `runtime/gfx/` is refused |

`node tests/run.js c-symbols` reads `llvm-nm` over the runtime's own objects against `src/c-symbols.ts`. The stage checks whether that includes optional units such as `runtime/sqlite/`; if not, it adds the shim's objects, and reserves each libc call the shim makes.

## WP89 S3b — a module exports its C bindings

Added during the run ([#2352](https://github.com/amritk/nish/issues/2352)), decided by the owner on S4. S4 found three refusals that kept a second module from the generated bindings: `export declare function`, `export declare class`, and a handle class redeclared in a second module. S3b lifts the first two for opaque handles and C functions, so `std/gpu/sys.ts` stays the one binding the other `std/gpu` modules import, and `nish c-import` carries a header declaration's doc comment onto the binding. Blocks S4.


## WP89 S4 — raw bindings by nish c-import and the clear-screen example

- **`std/gpu/sys.ts`** is generated by `nish c-import runtime/gfx/nish-gfx.h`, with a header comment naming the command. A `tests/run.js` check regenerates it and fails on a diff, the way the reference check does.
- **`examples/gfx/clear.ts`:** open a window (offscreen under test), clear to a colour that changes each frame, and exit after N frames. The `gfx` section reads back pixels and compares them with the expected colour.
- `node scripts/gen-reference.mjs` regenerates `docs/reference/` for the new module. Every public declaration carries its doc comment.

## WP89 S5a — owned handles

Added during the run ([#2379](https://github.com/amritk/nish/issues/2379)); the owner chose a compiler stage first, on S5, with performance first and one standard. A `std/` class owns its native object: the C pointer natively, so a method call is one field load and the C call, and a `HostHandle` in the `wasm32` twin (S6), so S7 keeps the same API on a page. It may be exported, returned by a factory, held as a field and closed with `using`, with one owner and the use after close proved at compile time.

## WP89 S5a-standard — the owned-handle resource standard

Added during the run ([#2380](https://github.com/amritk/nish/issues/2380)). S5a's rule is written into `CLAUDE.md`, `.claude/architecture.md`, `AGENTS.md` and `docs/AI.md` as the standard for a new `std/` resource: one owner holds the native object directly, a table id only for a shared object. Code-owned paths, so the owner merges it.

## WP89 S5b — a handle class opens a child from its parent's pointer

Added during the run ([#2553](https://github.com/amritk/nish/issues/2553)); the owner approved rules (a) to (c) on S5. A constructor may pass a native field it has already written straight to a `declare function`, a constructor or method may pass a lent handle's native field straight to one call, and a handle-class parameter is exempt from S3b's rule on an exported class. This is what `nishgfx_buffer_new(device, …)` and every `std/gpu` object after the instance need.


## WP89 S5 — std/gpu, the safe WebGPU core

Handle classes own their `CPtr` and are closed with `using`, which calls `wgpu*Release` through the shim.

| Module | Holds |
| --- | --- |
| `std/gpu/context.ts` | `GpuContext.open(options)`: instance, adapter, device, surface; `resize(w, h)` reconfigures; device lost is a result the frame call returns, never a panic |
| `std/gpu/buffer.ts` | `Buffer` of `f32`, `u16` or `u32` elements with vertex, index, uniform usage; `write(queue, data, offset)` over S2's buffers |
| `std/gpu/pipeline.ts` | `ShaderModule.fromWgsl(source)`, `RenderPipelineBuilder` for vertex layouts, blend states and topology |
| `std/gpu/texture.ts` | textures, `writeTexture` from `u8[]`, samplers, `BindGroupBuilder` |
| `std/gpu/frame.ts` | acquire, command encoder, render pass, submit, present |

The milestone is `examples/gfx/triangle.ts`: an indexed, coloured triangle from a vertex buffer and a WGSL shader, read back and compared with reference pixels within a tolerance. The guide page is `docs/guide/using-nish/gpu.md`, with its route in [scalar.config.json](../../scalar.config.json).

## WP89 S6 — a module file chosen by target

`std/gpu` has one API and two backends, and nothing chooses a file per target today.

- **Proposed rule:**
  - A package's `exports` may offer a `nish-wasm32` condition before `nish`, and a wasm32 build takes it.
  - A `std/` module resolves `<name>.wasm32.ts` beside `<name>.ts` under a wasm32 target.
  - The two files must export the same names and signatures, and a mismatch is a diagnostic in each build.
- The rule goes in LANGUAGE.md's package section and the package guide.
- `tests/link` covers std and package resolution on both targets, plus the mismatch negative with its new code.
- This is a `src/` change, so it gets the same gates as S2: self goldens, `wasi` and `performance`, `gen-diagnostic-codes.mjs --check` and the `docs/reference/diagnostics` page for the new code, and a `DECLARED` entry for any corpus program it moves.

## WP89 S7 — std/gpu in the browser over host imports

- **`runtime/page-gpu.mjs`** with its `.d.ts`, exported as `nish/page/gpu`. It is the host side: it keeps WebGPU objects in `HostHandle` tables, awaits `requestAdapter`/`requestDevice` before calling the module's `init`, and decodes the per-frame command ring if S1 kept it.
- **The wasm32 backend file of each `std/gpu` module** (S6) calls those host imports.
- **Test:** `examples/gfx/triangle.ts` builds with `--target wasm32 --profile wasm-host` unchanged. A headless Chromium check on SwiftShader (the setup WP50 uses, [docs/wp50-wasm-host.md](../../docs/wp50-wasm-host.md)) reads the canvas back against the same reference pixels.
- `docs/security/gfx.md` gains `runtime/page-gpu.mjs` in its scope: the page decodes handles and the command ring from module memory, so each bound it checks (handle table index, ring record length) cites the check that fails without it.
- `docs/guide/using-nish/gpu.md` gains its browser section.

## WP89 S8 — std/gfx, the app runner, input, SpriteBatch and framebuffer present

- **`std/gfx/app.ts`.** `runApp({ step?, update?, draw, stepsPerSecond, maxStepsPerFrame, framesInFlight })`.
  - The accumulator keeps the browser layer's rules: at most `maxStepsPerFrame` (8) steps per frame, and a stall counts as at most a quarter second.
  - `draw(alpha)` gets interpolation.
  - The `nish/page/gfx` page module drives the same hooks in the browser.
  - A Nish test pins the step accounting with a fake clock.
- **`std/gfx/input.ts`:** keys, mouse, touch and gamepad. SDL3 events natively, page events in the browser, both in `std/input`'s `StepInput`/`KeyState` shapes.
- **`std/gfx/sprite.ts`:**
  - `SpriteBatch` with per-instance position, rotation, scale, tint and atlas rect;
  - one instanced draw per texture run;
  - a ring vertex buffer sized for `framesInFlight`;
  - sorting by texture, an orthographic `Camera2D`, and `TextureAtlas`.
- **`std/gfx/framebuffer.ts`** presents a `nish/raster` `Int32Array` framebuffer as a nearest-sampled texture. `examples/game-starter` gains a native entry built on it.
- **Wait-for-events mode** (`runApp({ ..., mode: RunMode.WaitEvents })`, default `RunMode.Continuous`), for WP92's std/ui:
  - Natively, when nothing has asked for a frame, the runner blocks in `SDL_WaitEventTimeout` (the timeout is the next timer, or none) instead of spinning.
  - In the browser, `nish/page/gfx` stops requesting animation frames and resumes on an input event or a `requestRedraw`.
  - Any input event, a resize, or a `requestRedraw()` call (exported from `std/gfx/app.ts`, callable from any hook) schedules exactly one frame. Several requests before it coalesce into one.
  - The accumulator is reset on wake, so a long idle never runs a burst of `step` calls.
  - A Nish test with the fake clock pins it: no frames while idle, one frame per coalesced request, and no step burst after a wake.
  - `docs/wp89-gfx.md` §4 gains the mode.
- **`examples/gfx/sprites.ts`:** bouncing sprites on both backends.
- **`docs/guide/using-nish/gfx-games.md`**, with its route in `scalar.config.json`, linked from the browser-games page. `docs/reference/` is regenerated for `std/gfx`.

## WP89 S9 — auto-scaling, present-mode choice and the sprite bench

- **`std/gfx/scale.ts`.** The controller from S1: it renders to an offscreen target at the current scale and upscales it to the surface. Its test feeds synthetic frame times (a load step up, then down) and asserts that the scale converges inside its bounds without oscillating.
- **Present mode.** Use mailbox when the surface offers it, immediate when `vsync: false` asks for it, and fifo otherwise. The choice is reported on the context.
- **`bench/gfx-sprites`.** 10,000 sprites, measuring CPU time per frame and allocations per frame.
  - CI pins a CPU budget under lavapipe, and fails over it.
  - A real-GPU run is recorded in [docs/BENCHMARKS.md](../../docs/BENCHMARKS.md). It names the commit, the machine and the FPS, and gives each figure's noise band, per the CLAUDE.md benchmark rules. The commit carries a `Measured:` trailer with the same figures.

- **`bench/gfx-idle`.** An app in wait-for-events mode with one button.
  - It measures CPU time over 10 idle seconds and the latency from a synthetic input event (or `requestRedraw`) to the presented frame.
  - CI pins both bounds under lavapipe and fails over either.
  - WP92 S4 reads these figures for std/ui.

### Decided

The reference machine for the recorded real-GPU run is the owner's own machine, run by hand, as [sweep-followups](sweep-followups.plan.md) S13 does for WebGPU. CI's software GPU cannot show 60 FPS for 10,000 sprites, so the stage's agent prepares the bench and its command line, and asks the owner on the stage's issue to run it and paste the output, which the stage then records.

## WP89 S10 — Windows, once WP79 ships its core runtime

**Unblocked:** [WP79](wp79-windows-target.plan.md) S2 merged as #3076 (`61e6f06e`). `nish app.ts --link app.exe --target x86_64-w64-windows-gnu` links a static `.exe` from Linux with mingw-w64 from apt (`NISH_SYSROOT` defaults to `/usr`, [src/compile.ts](../../src/compile.ts)), and the ubuntu `test` shard the `windows` section is pinned to installs mingw-w64 and Wine and runs that section. WP79 S3 and S4 (files, terminal, processes, network) are not needed: `examples/gfx/triangle.ts`, `examples/gfx/clear.ts`, `examples/gfx/sprites.ts` and `tests/gfx/sprites-offscreen.ts` all compile for the triple with no NL2861 or NL2862 refusal (checked on `main` @ `e7dfb12a`).

What stops a gfx program on Windows today, on `main` @ `e7dfb12a`:

- [scripts/build.sh](../../scripts/build.sh) refuses the link ("the graphics shim (runtime/gfx/) … not yet ported to --target", lines 512-519). It picks the gfx platform directory from the host's `uname` (536-546). It compiles the shim with the host `$CC` (about line 975), and links `-pthread -ldl` by a `case "$(uname -s)"` on the host (about line 991).
- [scripts/fetch-gfx.sh](../../scripts/fetch-gfx.sh) keys the platform, its `installed()` stamp and SDL's cmake driver flags (lines 53-70, 137-140) on `uname`, so it cannot fetch for another target.
- [runtime/gfx/nish-gfx.c](../../runtime/gfx/nish-gfx.c) makes a surface only for Metal, Wayland and X11 (about lines 576-596). It creates the instance with `wgpuCreateInstance(NULL)` (line 243), and its adapter request sets only `powerPreference` and `compatibleSurface` (lines 751-756).
- No CI job runs on `windows-latest`. WP79 S3's manifest-driven native job (`docs/wp79-windows-target.md` §5.2) is not built, and WP79 S3 is waiting on a decision.

The work:

- **Fetch (`s10-fetch`).** `sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu` fills `build/gfx/windows-x86_64/` from the two Windows pins [docs/wp89-gfx.md](../../docs/wp89-gfx.md) already records. They are `wgpu-windows-x86_64-gnu-release.zip` (wgpu-native v29.0.1.1, sha256 `d471e361…`) and `SDL3-devel-3.4.20-mingw.tar.gz` (sha256 `d2d3bf3f…`), and every sha256 is checked as the Linux path does.
  - Prefer a self-contained `.exe`, because WP79 links `-static`. Take the routes in this order:
    1. the mingw tarball's static `libSDL3.a`, if it has one;
    2. otherwise the already-pinned SDL 3.4.20 source, built as a static library with a mingw cmake toolchain (`CMAKE_SYSTEM_NAME=Windows`, the mingw compilers) and a `windows-*` driver case beside the `linux-*` and `macos-*` ones;
    3. only if both fail, `SDL3.dll` shipped beside the `.exe`, and the guide says so.
  - The SDL build keeps the audio (WASAPI) and gamepad support `std/gfx` uses today: game audio since #3075, and gamepad and rumble input.
  - The `.fetched` stamp and `installed()` key on the target, so a second run does nothing.
  - Done when `build/gfx/windows-x86_64/` holds the files `build.sh` links, and `docs/wp89-gfx.md` names the route taken and why.
  - With no `--target`, the script behaves exactly as before.
- **Link (`s10-link`).** In `scripts/build.sh`:
  - Drop the `gfx` entry from the Windows refusal list.
  - Choose `build/gfx/windows-x86_64/` (or `$NISH_GFX_PREFIX`) when `$windows` is set.
  - Compile the shim with the same mingw cross compile the other Windows units use, not the host `$CC`.
  - Switch the `-pthread -ldl` case on `$windows` rather than the host's `uname`, and never link `-ldl` for Windows. The shim's `pthread_mutex_*` comes from mingw's winpthreads under `-static`.
  - Link `-lSDL3 -lwgpu_native` plus the Windows system libraries the archives need, found by linking rather than guessed. wgpu and SDL usually pull in names such as `ws2_32`, `userenv`, `ntdll`, `bcrypt`, `opengl32`, `gdi32`, `user32`, `ole32`, `oleaut32`, `setupapi`, `winmm`, `imm32` and `version`. DX12's shader compilers (`d3dcompiler_47.dll`, DXC) are loaded at run time, not linked.
  - A program that calls no `nishgfx_` links exactly as before, with no SDL or wgpu in it.
  - A gfx link whose Windows prefix is missing exits non-zero with a message that names `scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu`, as the Linux path does.
  - Keep `src/run-cache.ts`'s `callsGfx` and gfx fingerprint in step with any platform naming.
  - Done when `nish examples/gfx/triangle.ts --link triangle.exe --target x86_64-w64-windows-gnu` exits 0.
- **Shim (`s10-shim`).**
  - Add a `_WIN32` branch to the surface code that passes `SDL_PROP_WINDOW_WIN32_HWND_POINTER` and `SDL_PROP_WINDOW_WIN32_INSTANCE_POINTER` as a `WGPUSurfaceSourceWindowsHWND`, after checking that struct against the pinned `webgpu.h`.
  - On Windows, set `options.backendType` to D3D12 in `nishgfx_adapter_request` (line 753), so only a DX12 adapter can answer. On a machine with no GPU, that adapter is DX12's WARP software adapter.
  - Linux and macOS behaviour does not change.
  - Done when the shim compiles under the Windows link and `node tests/run.js c-symbols` passes (reserve any new libc call in `src/c-symbols.ts`).
- **Checks on Linux (`s10-check`).** Add a `tests/run.js` section whose word is `gfx windows`, so `node tests/run.js "gfx windows"` selects it the way `"gfx checks"` selects the gfx section.
  - It cross-links `examples/gfx/triangle.ts`, `examples/gfx/clear.ts` and `tests/gfx/sprites-offscreen.ts` against `build/gfx/windows-x86_64/`.
  - It checks that each output is a PE32+ x86-64 executable that imports no DLL the run does not ship.
  - It checks that a non-gfx Windows link carries no SDL or wgpu symbol, and that the missing-prefix message names the fetch command.
  - With no mingw-w64, or no Windows prefix, the section is one counted SKIP that names what is missing.
  - `tests/gfx.js`'s host-only `fetchPlatform` and `systemLibs` learn the Windows target where these checks need them.
  - Like `gfx checks`, the section is kept out of the dealt `test` shards and runs in the gfx Windows job's ubuntu step, so no shard gains a skip.
  - Each new check fails when its guard is removed (CLAUDE.md, "A test cited for a change fails without it").
- **CI (`s10-ci`).** In [.github/workflows/ci.yml](../../.github/workflows/ci.yml):
  - An ubuntu job installs mingw-w64 (no Wine is needed) and fetches the Windows prefix. It runs `node tests/run.js "gfx windows"`, which must report no skip, and uploads the cross-linked `.exe` files (and any DLL) as an artifact.
  - A `windows-latest` job, named `gfx (windows-latest, WARP)`, downloads them. It runs a readback script, `tests/gfx/windows-readback.mjs` under the runner's Node, that runs each `.exe` and applies the comparison the Linux checks apply:
    - `triangle.exe --offscreen` must exit 0 and print its "matches the reference pixels" line;
    - `sprites-offscreen.exe`'s printed pixels must match `SPRITE_PIXELS`, imported from `tests/gfx/checks/game.js` (exported if it is not) so the two lanes share one source;
    - `clear.exe` must exit 0 with its `presented N frames` line.
  - Exit 77 ("no adapter answered") fails there, because WARP is always present. The job also logs the runner's video adapters (for example `Get-CimInstance Win32_VideoController`) as evidence that no hardware GPU answered.
  - The jobs get a `scope` output, a lane in `scripts/ci-scope.mjs` (with its per-command check in `tests/run.js`) and a place in `ci-gate`'s needs.
  - WP79 S3 is not scheduled, so S10 lands first. S3's manifest job later takes over this job's `.exe` runs, or keeps it beside its own. Either way S3 rebases onto it, and neither job builds the other's programs.
- **Docs (`s10-docs`).**
  - [docs/guide/using-nish/gpu.md](../../docs/guide/using-nish/gpu.md) and [gfx-games.md](../../docs/guide/using-nish/gfx-games.md) list Windows (`x86_64-w64-windows-gnu`, DX12) beside Linux and macOS, with the fetch and cross-link commands and any DLL to ship.
  - [cross-compiling.md](../../docs/guide/using-nish/cross-compiling.md)'s Windows section says graphics links.
  - `docs/wp89-gfx.md` gains a Windows row in its §3 surface table, and the S10 choices.
  - `docs/wp79-windows-target.md` says the gfx shim is ported.
  - [docs/security/gfx.md](../../docs/security/gfx.md) records the Windows surface source, the DX12 adapter pick and the two fetched assets, with the check behind each claim, and updates its row in `docs/security/README.md`.

A windowed run on Windows (as opposed to `--offscreen`) is not something a hosted runner can be trusted to show. If the CI job cannot open a window, the windowed path, including the `_WIN32` surface branch, is recorded as untested in `docs/security/gfx.md` and `docs/wp89-gfx.md`, not claimed.

**Owns:**
- `scripts/fetch-gfx.sh`, `scripts/build.sh`, `runtime/gfx/**` (the shim, its header, overrides and README), and `std/gpu/sys.ts` (regenerated from the header only).
- `src/run-cache.ts` (`callsGfx` and the gfx fingerprint only) and `src/c-symbols.ts` (only if a libc call is new).
- `tests/gfx.js`, `tests/gfx/**`, `tests/run.js` (the new `gfx windows` section, the ci-scope check's read sets and per-command checks, and the `windows` section's pins if they move), `tests/shard-costs.json`, and `scripts/ci-scope.mjs`.
- `tests/runtime-budgets.js` and `docs/wp7-runtime.md` (gfx rows, only if a measured `.text` moves).
- `.github/workflows/ci.yml` (the `scope` output, the two new jobs and the `ci-gate` need), and `scripts/security-scope.mjs` (only if the record's scope must name a new file).
- `docs/guide/using-nish/{gpu,gfx-games,cross-compiling}.md`, `docs/wp89-gfx.md`, `docs/wp79-windows-target.md`, `docs/wp10-ci.md` (the scoped-lanes table, if it lists the lane), `docs/security/gfx.md` and its `docs/security/README.md` row.
- Regenerated by their tools: `demos/manifest.json` (it hashes `scripts/build.sh` and the runtime), `examples/break-web/help.ts`, `docs/site/break/**`, `tests/self/goldens/**`, `docs/reference/**` and `docs/IR_COOKBOOK.md`.

Not `std/gfx/**`, `examples/gfx/**` or the rest of `std/gpu/**`: a gap there is reported as a blocker, not patched.

**Depends on:** WP79 S2 (merged). **Sensitive:** `.github/workflows/ci.yml` is CODEOWNERS-owned, so the stage ends as a reviewed PR for the owner to merge.

## The tech demos (S11–S20)

Added after the core stages were filed: a set of demos that show detailed graphics at the display's full native size and refresh rate, the efficiency behind them, distinct art styles, and 2D and 3D in one scene.

| Stage | Demo | 2D or 3D | Signature style | Shows |
| --- | --- | --- | --- | --- |
| S14 | Raymarch | 3D | ink and cel | a detailed scene per pixel, almost no CPU |
| S15 | Particles | 3D | neon | a million GPU particles, flat CPU cost |
| S16 | Swarm | 2D | risograph | Nish on every core and SIMD lane |
| S17 | Terrain | 2.5D | pixel art | a software renderer in Nish at native size |
| S18 | Diorama | 2D in 3D | ink and cel, pixel art | cut-outs in a 3D set, a camera that flattens it to 2D |

S13's style chain gives every demo every style on Tab. Rules every demo stage keeps:

- **Demos are examples, not library surface.** They live in `examples/gfx/demos/`. The only `std/` and shim additions are compute (S11), which `std/gpu` needs for any GPU simulation, the fullscreen and display-mode gaps S12 fills, and the pass API that S12b and S15a added during the run so a demo can draw its own WGSL. 3D stays out of `std/`: the raymarch, particle and diorama demos do their 3D in their own WGSL.
- **Original work.** Every scene, shader, font and generated asset is written for these demos. Nothing is ported from Shadertoy, a demoscene production or a game; anything adapted follows [.claude/licensing.md](../licensing.md) and goes into [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md). No demo recreates a specific existing demo or game.
- **Three modes, one source.** Through S12's harness each demo runs fullscreen at native size with the present mode uncapped (mailbox, then immediate, as `nishgfx_surface_configure` already picks with vsync off), or `--vsync`; prints one JSON bench line with `--bench SECONDS`; and with `--offscreen --size WxH --time T` renders one deterministic frame for CI's readback under lavapipe.
- **Efficiency is measured, not claimed.** Each demo pins zero allocations per frame with S9's counter, style switches included, and the CPU-bound demos (S16, S17) pin an instruction-count row in [bench/instructions.json](../../bench/instructions.json), which CI checks and which only a recorded raise may move. Frame rates on a real monitor are recorded by the owner (S20), as S9's Decided section does, because CI's software GPU cannot show them.
- **Readback references are a grid, not a picture.** A test averages the frame into a 16×9 grid of colours and compares it with a stored grid within a tolerance, so a lavapipe or SwiftShader update does not break it on a pixel's rounding.

## WP89 S11 — compute pipelines and storage buffers in the shim and std/gpu

The shim draws but cannot compute: [runtime/gfx/nish-gfx.h](../../runtime/gfx/nish-gfx.h) has render pipelines, render passes and bind groups built from a render pipeline's layout, and no compute pipeline, compute pass, storage binding or buffer readback. A GPU simulation needs all four. Depends on S5 (`std/gpu`) and S7 (the browser backend), so both backends land together.

| File | Adds |
| --- | --- |
| `runtime/gfx/nish-gfx.h`, `nish-gfx.c` | `nishgfx_compute_pipeline_create(device, shader, entry)` and its release; `nishgfx_compute_pass_begin(encoder)`, `_set_pipeline`, `_set_bind_group`, `_dispatch(x, y, z)`, `_end`; `nishgfx_bind_group_desc_new` from a compute pipeline's layout as well as a render pipeline's; `nishgfx_buffer_read(device, buffer, offset, dst, bytes)`, which copies into a map-read staging buffer, maps it with the bounded `wgpuInstanceProcessEvents` loop the shim already uses, and copies out. Same ABI rules as S1: scalars, opaque handles, structs by pointer |
| `std/gpu/sys.ts` | regenerated by `nish c-import`; the S4 check fails if it is stale |
| `std/gpu/pipeline.ts`, `frame.ts`, `buffer.ts` and their `.wasm32.ts` twins | `ComputePipeline` (a handle class closed with `using`), `ComputePass` (`dispatch`), a storage usage on `Buffer`, and `Buffer.readInto(dst, offset)` over S2's typed buffers |
| `runtime/page-gpu.mjs` and its `.d.ts` | the host side: `createComputePipeline`, compute passes in the command ring, `mapAsync` readback awaited by the page between frames |
| `examples/gfx/compute.ts` | fills 1,048,576 `f32`, runs a WGSL kernel (`y = a·x + y` and a per-workgroup reduction), reads both back and compares them with the same computation in Nish |

- **The readback is a bound the security record lists.** `bytes` past the buffer's size or `dst`'s length is refused in C, and [docs/security/gfx.md](../../docs/security/gfx.md) gains the row, citing the `tests/gfx.js` check that reads past the end and fails when the guard is removed.
- `node tests/run.js c-symbols` reserves any new libc call; `docs/reference/` is regenerated; `docs/guide/using-nish/gpu.md` gains a compute section.

## WP89 S12 — the demo harness, frame statistics and HUD

One harness, imported by every demo, so the demos differ only in what they draw. Depends on S8 (`runApp`, `SpriteBatch`, input) and S9 (the scale controller, timestamp queries, the allocation counter).

- **`examples/gfx/demos/harness.ts`.**
  - Flags: `--bench SECONDS`, `--vsync`, `--windowed`, `--offscreen`, `--size WxH`, `--time T` (the simulation clock fixed at `T` for a deterministic frame), `--frames N`.
  - Default: borderless fullscreen at the display's native size, vsync off. The present mode the surface gave is reported.
  - Statistics: a ring of 4,096 frame times allocated before the first frame. From it: median FPS, 1% low FPS, p99 frame time, CPU time per frame (start of `update` to submit), GPU time per frame (S9's timestamp queries where the adapter has them, else absent), the render scale, and the allocation count.
  - `--bench` prints one JSON line: `{demo, adapter, presentMode, width, height, displayHz, frames, fpsMedian, fpsLow1, frameP99Ms, cpuMsMedian, gpuMsMedian, scale, allocsPerFrame}`.
- **`examples/gfx/demos/hud.ts`.** Toggled with F1: FPS, the frame-time graph of the last 240 frames against the display's interval, CPU and GPU time, scale, present mode and adapter. Text is drawn through `SpriteBatch` from a bitmap ASCII font whose glyphs are written as a table in the file, original to this repository.
- **Display gaps.** If S8 and S9 have not added them, the shim gains `nishgfx_window_set_fullscreen(window, on)` and `nishgfx_display_mode(window, out)` (native width, height and refresh from `SDL_GetCurrentDisplayMode`), with `std/gfx` wrappers.
- **Tests.**
  - `examples/gfx/sprites.ts` (S8) moves onto the harness, which shows the harness works on a demo that already exists.
  - A Nish test feeds the statistics synthetic frame times and pins the median, 1% low and p99.
  - `tests/gfx.js` runs sprites with `--offscreen --frames 600 --bench 0` and checks that every field is present and `allocsPerFrame` is 0.

## WP89 S12b — custom render passes and post-process targets

Added during the run ([#2639](https://github.com/amritk/nish/issues/2639)); the owner decided on 2026-12-02 that it lands before S13. S13, S14, S15 and S18 draw their scenes with their own WGSL, and `runApp`'s draw hook only filled a `SpriteBatch`. S12b adds sampled render targets of a chosen size to `std/gpu` and, in `std/gfx/pass.ts`, a scene-pass hook and a post chain through ping-pong targets into the surface, recorded by id and replayed by the loop natively and on a page (`docs/wp89-gfx.md` §12).


## WP89 S13 — art styles, a post-process chain every demo can switch

> **Removed after S20's first runs.** The chains that drew below the window's size made the demos grainy, so `chain.ts`, `styles.ts` and `--style` are gone and every demo presents its scene as drawn (`docs/wp89-gfx.md` §13). What follows is the stage as built.

The same scene can look like a neon poster, an inked comic or a 16-colour pixel-art game. This stage builds the chain once, in the demo harness's directory, so every later demo has its own signature style and can switch to the others live (Tab cycles, the HUD names the style). Depends on S5's textures and samplers, S9's offscreen scene target (the scale controller already renders the scene offscreen and upscales it), and S12.

- **`examples/gfx/demos/styles.ts`.** The scene draws into the S9 target; two ping-pong targets of the surface's size, made before the first frame and again only on a resize, carry the chain; the last pass writes the surface. A demo that writes depth or a normal into its target's alpha (raymarch, diorama) gets the outline passes' best result; one that does not falls back to colour edges.
- **The styles**, each a WGSL fragment pass or two, written for these demos:

| Style | What it does |
| --- | --- |
| Neon | threshold, a downsampled blur pyramid for bloom, chromatic fringe, film grain |
| Ink and cel | lighting quantised into 3 to 4 bands, outlines from depth and normal edges, a paper texture generated from noise |
| Pixel art | renders at 1/4 or 1/6 scale, quantises to a 16-colour palette with ordered (Bayer) dithering, nearest-neighbour upscale |
| Risograph | two or three spot-colour layers, each a rotated halftone screen, slightly misregistered |
| CRT | scanlines, an aperture mask, barrel curvature and a phosphor glow |

- **Cost.** Switching style only changes which pipelines run; it allocates nothing. The harness's bench line gains the style name and the chain's GPU time.
- **Checks.** A fixed test scene (coloured shapes and a gradient, drawn by the stage itself) through each style at `--offscreen --size 320x180`, against one reference grid per style; zero allocations while cycling styles for 600 frames.

## WP89 S14 — Raymarch, a signed-distance scene drawn in one fragment shader

The showcase for "detailed graphics at the display's rate": a whole lit 3D scene computed per pixel, with the CPU doing almost nothing. Needs only S5's primitives and S12's harness.

- **`examples/gfx/demos/raymarch.ts`** and its WGSL, held as a string constant in the module.
  - The scene is a signed-distance field: repeated architecture blended with smooth minimums, a reflective floor, soft shadows, ambient occlusion, distance fog and tone mapping, lit by an animated sun.
  - The camera flies a scripted spline path; the mouse or a touch takes over the view.
  - Quality presets on 1–4 set the march steps, shadow samples and reflection bounces.
- **Its look:** ink and cel by default (S13), the distance written into the target's alpha so the outlines follow the geometry; every other style is a Tab away.
- **Per frame on the CPU:** one 64-byte uniform write (time, resolution, camera) and one draw of a fullscreen triangle. `update` allocates nothing.
- **It holds the display's rate.** It renders at S9's internal scale and upscales; the HUD shows the scale the controller chose, so a weak GPU visibly trades resolution for rate instead of dropping frames.
- **Checks:** the frame at `--offscreen --size 320x180 --time 2.0` against its reference grid under lavapipe; zero allocations over 600 frames; the wasm32 build against the same grid in headless Chromium.

## WP89 S14b — raymarch polish

Added during the run ([#2736](https://github.com/amritk/nish/issues/2736)), so that S14 merged as reviewed. The sun glow, sun-lit and height fog, the gilt's edge glow, a split-tone grade with vignette and dither, and a livelier camera path, at S14's preset-3 budget, plus S14's round-3 carry-overs: the `--held` counters moved into the branches they name.

## WP89 S15a — compute, storage and instanced additive draws in the pass API

Added during the run ([#2732](https://github.com/amritk/nish/issues/2732)); the owner decided on 2026-12-04 that it lands as its own `std/` stage before S15, with the page at parity. S12b's pass API recorded only `gfxDraw`. S15a adds `gfxStorage`, `gfxCompute`, `gfxDispatch`, `gfxDrawInstanced` (up to 4,194,304 instances), `gfxShaderBlend` with additive blend and `gfxStorageBind`, replayed natively and by `runtime/page-gfx.mjs`, with `NISHGFX_BLEND_ADD` and a read-only storage entry in the shim's pass layout (`docs/wp89-gfx.md` §16).


## WP89 S15 — Particles, a million particles simulated and drawn on the GPU

Shows the CPU cost of a frame staying flat while the GPU does a million things. Depends on S11 (compute), S12 and S15a.

**As shipped** (`docs/wp89-gfx.md` §18): up to 2^21 particles, the count fitted to the display's refresh when `--count` is not given, in a strange-attractor mode and a curl-noise flow mode. The default draw splats the particles into atomic sums and shades each pixel once; the instanced additive draw below runs behind `--draw sprites`. The flat-cost check bounds a frame at 2^20 to 4 times the CPU time of one at 1,024. The plan as written follows.

- **`examples/gfx/demos/particles.ts`** and its compute and render WGSL.
  - 1,048,576 particles by default (`--count`), each 32 bytes (position and velocity as two `vec4<f32>`) in one storage buffer.
  - A compute pass integrates them through a time-varying force field (curl noise plus orbiting attractors); the pointer adds an attractor while held.
  - A render pass draws them as instanced camera-facing quads with additive blending, coloured by speed.
  - Its look is Neon (S13): bloom turns the dense regions into glowing filaments.
  - `+` and `-` double and halve the count. Only that rebuilds the buffer; a steady frame allocates nothing.
- **Per frame on the CPU:** one uniform write, one dispatch, one instanced draw, whatever the count.
- **Checks:**
  - after 60 steps on 1,024 particles, read back with S11's `readInto` and compared with the same integration written in Nish, within an `f32` tolerance;
  - the offscreen frame at a fixed time against its reference grid;
  - zero allocations;
  - the CPU time per frame at 2^14 and at 2^20 particles, within each other's noise band, which is the flat-cost claim as a failing check.

## WP89 S16 — Swarm, a hundred thousand boids simulated in Nish on every core

The demo for Nish's own speed rather than the GPU's: the simulation is Nish code on the CPU. Depends on S12; the drawing is S8's `SpriteBatch`.

- **`examples/gfx/demos/swarm.ts`.**
  - 100,000 boids by default (`--count`), struct-of-arrays in `Float32Array`s allocated once.
  - Each fixed `step` (120 Hz) rebuilds a uniform grid by counting sort into preallocated arrays, then applies separation, alignment and cohesion against the neighbouring cells.
  - The work splits across cores with `parallelMapInto` ([threads guide](../../docs/guide/using-nish/threads.md)) and the inner loops use `nish:simd` lanes. `--threads 1` and `--scalar` select the same kernel without each, for the comparison.
  - `draw(alpha)` interpolates between steps, writes one instance array and issues one instanced draw.
  - Its look is flat 2D: risograph print by default (S13), each boid a small paper-cut shape tinted by its heading.
- **`bench/gfx-swarm`.** Runs the step alone (no window, `--no-draw`), so it needs no GPU.
  - It prints step time per count (25k, 100k, 250k, 1M) for each variant: scalar single-thread, SIMD single-thread, SIMD on every core.
  - Determinism check: the SIMD and parallel forms give the same positions as the scalar single-threaded form after 100 steps (bitwise, since the grid order is fixed).
  - An instruction-count row for one step at 10,000 boids in `bench/instructions.json`, which CI's `--instructions --check` then guards.
  - Zero allocations per step.

### Decided

Measured against a C twin (owner, on planning). `bench/gfx-swarm/step.c` is the same kernel in C, compiled at `-O3` by `bench/run.mjs` with the clang the toolchain already uses, its default auto-vectorisation and `-ffp-contract=off` (so no fused multiply-add changes a bit), run single-threaded and with `pthread`s over the same split on every core. Its column sits beside each Nish variant in the step-time table, and it passes the same determinism check against the Nish scalar form, so the two compute the same answer. The twin is a bench side the bench wrote, and the table says so. S17's frame has its own twin.

## WP89 S17 — Terrain, a landscape rendered on the CPU in Nish and presented at native size

A software renderer in Nish, drawing every pixel on the CPU at full native size, presented through the GPU. Depends on S8 (`std/gfx/framebuffer.ts`) and S12.

- **`examples/gfx/demos/terrain.ts`.**
  - At start-up a height map and a colour map (2048×2048) are generated in Nish from fractal noise with erosion-like ridges, and a sky gradient with a sun.
  - Each frame casts one ray per screen column across the height map, front to back with a y-buffer, filling spans and blending to fog with distance. The camera flies a path; the pointer steers.
  - It presents the frame in full colour (S13's pixel-art pass, its first look, went with the style chains).
  - Columns split across cores with `parallelMapInto` into a `nish/raster` `Int32Array` framebuffer allocated once per size, presented by `std/gfx/framebuffer.ts` as one texture upload a frame.
  - On wasm32 it runs on however many threads the threads guide says `parallelMapInto` has there, and the stage states which.
- **`bench/gfx-terrain`.** Renders offscreen with no GPU and prints megapixels per second and FPS at 1920×1080, 2560×1440 and 3840×2160 for 1, 2, 4 and every core. It pins an instruction-count row for one 320×180 frame and zero allocations per frame, and checks the offscreen frame at a fixed time against its reference grid.
- **The C twin** (decided in S16). `bench/gfx-terrain/frame.c` is the column caster in C at `-O3`, built by `bench/run.mjs`, split over the same columns with `pthread`s. It prints its megapixels per second beside Nish's for each size and core count, and its frame at the fixed time matches the same reference grid.

## WP89 S18 — Diorama, a 2D and 3D world in one scene

2D art in a 3D world, and a 3D world that becomes a 2D game view. Depends on S12 and S13; the 3D set uses the raymarch technique of S14, written for this scene.

- **The set.** A small 3D world raymarched in WGSL (ground, cliffs, water with reflections, a lit sky), writing its depth into the target.
- **The cut-outs.** Layers of 2D art (trees, buildings, clouds) and animated characters drawn as textured quads standing in the 3D world: the demo's own instanced pipeline with a perspective camera, alpha-tested, sorted back to front each frame by an in-place sort over a preallocated array, so no depth buffer is needed. Each quad is depth-tested against the set's depth by sampling it. The art is generated at start-up in Nish (shapes, brush-like noise edges, a normal map from each shape's distance field), so the cut-outs catch the sun and cast soft shadows onto the set. No image assets.
- **The camera.** It orbits the diorama in perspective with depth of field. On Space it blends from perspective to orthographic in one second and lands on a flat 2D side view with parallax layers, where the arrow keys walk a character across them; Space again lifts back into 3D. The blend is one interpolated projection matrix, so the same scene is both views.
- **Its look:** ink and cel by default, which makes the 2D and 3D parts read as one drawing; Pixel art turns the side view into a retro platformer look.
- **Checks.** Offscreen frames at fixed times in the 3D view, halfway through the blend and in the 2D view, against their reference grids; a Nish test that the back-to-front sort orders a shuffled set of cut-outs by view depth; zero allocations per frame.

## WP89 S19 — the demos in the browser

The same demo sources, built for wasm32, live on one page. Depends on S7, S8 and the demo stages; a demo that has not landed is left off.

**As shipped** (`docs/wp89-gfx.md` §20): each demo has a page entry, `examples/gfx/demos/web/<name>.ts`, that wires the modules its native entry runs to the names `nish/page/gfx` calls, since the native flag parsing does not link for `--profile wasm-host`. The page runs dynamic resolution: an auto-scale controller in `runtime/page-gfx.mjs` starts the raymarch and the diorama at 960 by 540 and lowers the scale to a quarter on a slow adapter, which reverses S9's scale-1 rule for the page (§6). Swarm and terrain need threads that a page build lacked, so they went to S19b, and Terrain's presenter fallback below went with them.

- **`examples/gfx/demos/build.mjs`** builds each demo with `--target wasm32 --profile wasm-host` into `docs/site/demos/` and writes its manifest (name, wasm size raw and gzip). `--check` rebuilds into a temporary directory and exits non-zero on any difference, as `examples/break-web/build.mjs --check` does. The output is generated, never edited by hand.
- **The page.** A card per demo; selecting one starts it full-window through `nish/page/gfx` with the HUD on. With no WebGPU it says so and starts nothing; Terrain falls back to `nish/page/game`'s presenter, which has WebGL 2 and Canvas 2D paths.
- **Check.** Headless Chromium on SwiftShader runs each demo for 120 frames and checks the canvas is not blank, mirroring the WP50 presenter checks in `tests/run.js`.

### Decided

The gallery lives on the docs site (owner, on planning). `build.mjs` writes it to `docs/site/demos/`, built and committed the way `docs/site/break/` is, and linked from the docs site's landing page (`docs/site/`). A `tests/run.js` section dealt to the `test` shards, as `breakWeb` is, runs `build.mjs --check`, so the committed gallery cannot go stale against the demo sources.

## WP89 S19b — swarm and terrain in the browser on wasm threads

Added during the run ([#2775](https://github.com/amritk/nish/issues/2775)); the owner decided on S19 that swarm and terrain join the gallery on real wasm threads, not a single-threaded fallback alone. `--profile wasm-host --threads` builds with shared imported memory and atomics, `runtime-parallel.c` and `runtime-cross.c` get a configuration without libc, and the page loader spawns a Web Worker pool. The page is cross-origin isolated by a service-worker shim, since the docs host sets no response headers; without isolation the same build runs on one thread and the card says so. Channels are left out, and a second, non-shared build is deferred. Its design note, `docs/wp89-gfx.md` §21, lands with the stage.


## WP89 S20 — the demos measured on a real monitor

CI's lavapipe proves the demos are correct and allocation-free, not that they max out a 240 Hz panel. Depends on every demo stage.

- **`bench/gfx-demos.mjs`** builds each demo and runs `--bench 30` fullscreen three times, interleaved across demos, then prints a table: per demo, median FPS, 1% low, p99 frame time, CPU ms, GPU ms, scale, present mode, with each figure's spread across the runs as its noise band. With `--vsync` it shows whether each holds the display's refresh.
- **The owner's run.** As S9's Decided section does, the stage's agent prepares the command and asks the owner on the stage's issue to run it on their machine and paste the output.
- **The record.** A `## GPU demos` section in [docs/BENCHMARKS.md](../../docs/BENCHMARKS.md) names the commit `main` can reach, the CPU, GPU, driver, OS and display (resolution and refresh), and every figure as printed. A per-second maximum is quoted as a maximum. The commit carries a `Measured:` trailer with the same figures.
- **`docs/guide/using-nish/gfx-demos.md`**, with its route in [scalar.config.json](../../scalar.config.json): what each demo shows, how to run each one (`nish run examples/gfx/demos/raymarch.ts`, the flags), the recorded table, and a link to the gallery.

## WP89 S21 — the demos on Cloudflare, linked from the docs sidebar

Added after S19b shipped. S19 put the gallery on the docs site (its Decided section). That site is published by Scalar from `assetsDir: docs/site` ([scalar.config.json](../../scalar.config.json)), which sets no response headers. So S19b isolates the page with a service worker ([examples/gfx/demos/web/coi-sw.js](../../examples/gfx/demos/web/coi-sw.js)), and the first visit reloads once under it. The gallery also has no entry in the docs navigation: it is reachable only by its URL, and before #2937 `nishlang.com/demos` without the slash failed to load. This stage gives the gallery a host that sends its own headers, as [WP98 S4](wp98-playground.plan.md) does for the playground ([#2786](https://github.com/amritk/nish/issues/2786)), and links it from the sidebar. It does not depend on WP98 S4, and needs no repository secret: Workers Builds holds its own token.

| File | Change |
| --- | --- |
| [examples/gfx/demos/build.mjs](../../examples/gfx/demos/build.mjs) | Writes to `demos/` (default output) instead of `docs/site/demos/`; `--check` compares there |
| `demos/` | The built gallery, committed and checked as now (`index.html`, `gallery.mjs`, `coi-sw.js`, each `<name>.mjs` and `.wasm`, `manifest.json`), plus `_headers` |
| `demos/_headers` | `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on `/*`; a short cache lifetime on `index.html` and `manifest.json`, a long one on the `.wasm` and `.mjs` files |
| `docs/site/demos/index.html` | A stub that forwards to `https://demos.nishlang.com/` with the path, query and hash kept, so old links and the `?workers=N` query still work |
| `wrangler.jsonc` | The Worker `nish`, assets only, `assets.directory` `./demos`; Workers Builds runs `npx wrangler deploy` on a push to `main` (planned as a `wrangler pages deploy` workflow; the owner connected a Worker with Workers Builds instead) |
| [scalar.config.json](../../scalar.config.json) | A `"type": "link"` entry titled Demos in the Using Nish group, beside the gfx games page, to `https://demos.nishlang.com/` with `newTab` |
| [tests/gfx-demos/check.mjs](../../tests/gfx-demos/check.mjs) | Reads `demos/`; its local server already sends COOP and COEP, so add a check that `crossOriginIsolated` is true on the first load with the service worker unregistered, and one that `_headers` names both headers on `/*` |

- **Keep `coi-sw.js`.** With `_headers` it never registers (`gallery.mjs` checks `crossOriginIsolated` first). It still covers a copy of the gallery served by a host that sends no headers, and its two existing checks keep it working.
- **Every pointer moves** (CLAUDE.md, "Moving where a fact lives"). Today `docs/site/demos` or `nishlang.com/demos` appears in [docs/guide/index.md](../../docs/guide/index.md), [docs/guide/using-nish/gfx-games.md](../../docs/guide/using-nish/gfx-games.md), [docs/wp89-gfx.md](../../docs/wp89-gfx.md), [build.mjs](../../examples/gfx/demos/build.mjs), [web/gallery.mjs](../../examples/gfx/demos/web/gallery.mjs), [web/index.html](../../examples/gfx/demos/web/index.html), [knip.json](../../knip.json), [tests/gfx-demos/check.mjs](../../tests/gfx-demos/check.mjs) and `tests/run.js`; grep again at pickup. [#2912](https://github.com/amritk/nish/issues/2912)'s CLAUDE.md line names the new directory if it lands first.
- **S20's guide page** (`docs/guide/using-nish/gfx-demos.md`) links to `https://demos.nishlang.com/`. If S20 lands first, this stage moves its link.
- **Owner setup, once.** Connect the Worker `nish` to the repository in Workers Builds (production branch `main`, root `/`, the default deploy command, build watch paths `demos/*` and `wrangler.jsonc`) and add `demos.nishlang.com` as its custom domain. An agent cannot do these, and the stage's PR says so.

### Decision needed

1. **The address.** Default: its own project at `demos.nishlang.com`. The alternative is a path under the playground's project (`playground.nishlang.com/demos/`), which waits for WP98 S4 and ties the two deploys together.
2. **When it deploys.** Default: on every push to `main` that changes `demos/`, since the gallery is already rebuilt and checked byte for byte in the PR that changes it. The alternative is per release, as the playground does, which keeps the gallery on the version npm ships but leaves it stale between releases.
3. **Committed or built at deploy.** Default: keep the built gallery committed and checked, so a PR shows each size change and the deploy needs no toolchain. The alternative is to build at deploy with CI's LLVM 18 and stop committing the `.wasm` files. That ends the rebuild-in-the-same-PR rule (#2912), but the cards' sizes are then never reviewed.

## Out of scope

- iOS and Android targets and their packaging. Each becomes its own target work package.
- An emscripten target, emdawnwebgpu, and CMake.
- Vendoring SDL3 or wgpu-native binaries into the repository or the release.
- A 3D API in `std/` (meshes, depth-buffered scenes, cameras, model loading), audio beyond the existing [std/synth.ts](../../std/synth.ts), and SDF text. The S14, S15 and S18 demos draw 3D in their own WGSL and add none of it to `std/`.
- For the demos: music, video capture, and HDR or 10-bit output.
- C callbacks into Nish, which stay with WP66 S6.
- Any change to the existing `nish/host/game` page API or its guide, beyond a link.

## Tests

- **`node tests/run.js gfx`:** the C triangle, clear, triangle, sprites, framebuffer present and the binding-regeneration check. Each reads back pixels and compares them with references. Each prints a SKIP line naming what is missing.
- **`tests/cases/ffi_buffer_*` and `tests/link` negatives** for S2 and S6, mirroring `tests/cases/ffi_buffer_counted_by`, `tests/cases/reject_ffi_buffer_element` and `tests/link/ffi_buffer_counted_by_form`.
- **Nish tests** for the runner's step accounting and the scale controller.
- **Headless Chromium readback** for the web backend, mirroring the WP50 presenter checks in `tests/run.js`.
- **The demos (S11–S20):** each style's and each demo's offscreen reference grid and zero-allocation check in `tests/gfx.js`, the harness statistics test, the particle step against its Nish reference, the swarm determinism check, the diorama sort-order test, the instruction-count rows for swarm and terrain, and the gallery's Chromium run.

## Verification

```bash
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
bash scripts/fetch-gfx.sh && node tests/run.js gfx
node tests/run.js ffi                                     # S2
node tests/run.js wasi && node tests/run.js performance   # S2, S6 (src/ changes; read the wasi skip line)
node tests/run.js c-symbols && node scripts/security-scope.mjs   # S3
node scripts/gen-reference.mjs --check                    # S4 onwards
NISH=build/nish bash docs/cookbook/regen.sh --check       # S2
node tests/nish-cmp.js                                    # S2, S6, and any std/ change that moves corpus IR
node bench/run.mjs --instructions --check                 # S16, S17
node examples/gfx/demos/build.mjs --check                 # S19
node tests/run.js gfx-demos                                # S21
```

CI's `gfx` job and the nine `test` shards green on the head are the full gate. The `gfx` job's SKIP count is read like a local run.
