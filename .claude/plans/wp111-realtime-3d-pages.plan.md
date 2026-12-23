---
name: WP111 — fast 3D pages and real-time servers
priority: -5
overview: What Nish lacks for a fast real-time 3D page and the server behind it. Adds meshes, culling, reversed depth, shadow maps and MSAA to nish/gfx, a worker layout, pointer lock and gyro, filtered audio, WebTransport datagrams, and a bounded fetch. Cuts what a frame costs in the page runtime, races the server's sockets and process layout to find the fastest, and fixes the index check that refuses bitwise operators.
issue: 3788
stages:
  - id: s1-index-operators
    title: WP111 S1 — bitwise operators in an element index
    goal: An index written with & | ^ << >> >>> or ~ compiles as the same expression bound to a local does today
    verification: tests/cases/arr_index_bitwise has a golden .ll, an llvm-as pass and a native round trip, reject_non_numeric_index and the new reject_index_assignment are refused, and node tests/run.js performance and WASI_SYSROOT=/usr node tests/run.js wasi pass
    issue: 3789
    todos:
      - id: s1-validator
        content: Accept the six bitwise binary operators and unary ~ in isNumericIndexShape in src/checker/validator.ts — see WP111 S1
        status: pending
      - id: s1-cases
        content: Add tests/cases/arr_index_bitwise with reads, writes and compound assignment through each operator, and reject_index_assignment for an index that writes — see WP111 S1
        status: pending
      - id: s1-bounds
        content: Show in the golden .ll that xs[a & 3] over a four-element array has no bounds check, extending src/analysis/bounds.ts only if it does not already — see WP111 S1
        status: pending
      - id: s1-pins
        content: Add the DECLARED entries in tests/nish-cmp.js for what is newly accepted and regenerate the self and differential goldens in the same commit — see WP111 S1
        status: pending
      - id: s1-docs
        content: Correct the accepted index forms in docs/LANGUAGE.md and docs/AI.md and regenerate docs/reference — see WP111 S1
        status: pending
  - id: s2-bar
    title: WP111 S2 — the bar, the harness and the design note
    goal: Every later stage has a number to hit, and the names and size ceilings are fixed first
    verification: node bench/realtime/run.mjs prints every row that has code to run with its median, noise band and budget, node tests/run.js page-sizes fails when a page file grows past its ceiling, and docs/wp111-realtime-3d-pages.md is linked from docs/README.md with node docs/check-links.mjs passing
    issue: 3790
    todos:
      - id: s2-harness
        content: Write bench/realtime/run.mjs, which runs every bench/realtime/rows/*.mjs and server/rows.mjs and takes --only, and its README — the rows, how each is timed, the budgets, the band and the --gpu reading — see WP111 S2
        status: pending
      - id: s2-sizes
        content: Add scripts/page-sizes.mjs and a page-sizes section in tests/run.js with a ceiling per runtime/page*.mjs file — see WP111 S2
        status: pending
      - id: s2-note
        content: Write docs/wp111-realtime-3d-pages.md with the targets, the storage keys and each module's native answer — see WP111 S2
        status: pending
  - id: s2-check
    title: WP111 S2b — the server-count check waits for Node to close the handle
    goal: The realtime-bench check that counts servers after a row ends passes every time when none is left, and fails when one is
    verification: The check passes 50 runs in a row on a loaded machine, and fails with the close of the late server removed from bench/realtime/page.mjs
    issue: 3839
    todos:
      - id: s2-check-wait
        content: Give the event loop time to drop a closed server before the check in tests/run.js counts them, without letting an open one pass — see WP111 S2b
        status: pending
  - id: s15-page-parts
    title: WP111 S15 — page files loaded only when a program uses them
    goal: Sprites, audio and the unsupported-browser advice are their own page files, and one table says which file a module's layout needs, so later features add an entry and not another branch
    verification: node tests/run.js for each of gfx-demos, page-sizes, ci-scope, break-web and "gfx checks" passes, a check that fails before the change shows a page with no sprite requests no sprite file, and node scripts/page-sizes.mjs shows the bytes page-gfx.mjs always imports falling
    issue: 3817
    todos:
      - id: s15-split
        content: Move sprites, audio and the unsupported-browser advice to files imported when a program needs them, with a sprites-used word in std/gfx/sprite.ts, and update every list that names a page file — see WP111 S15
        status: pending
      - id: s15-table
        content: Add runtime/page-parts.mjs and its .d.ts, a table from a module's storage keys to its page file, options and step hooks, and move the socket in startGfx and startGame onto it — see WP111 S15
        status: pending
  - id: s3-meshes
    title: WP111 S3 — nish/gfx/mesh, indexed instanced meshes and culling
    goal: A nish/gfx program draws many instanced, indexed, back-face-culled meshes whose instances cross to the GPU in one write
    verification: tests/gfx/checks/meshes.js matches one reference grid natively on lavapipe and in headless Chromium, each refusal in the stage's table has a check that fails without its guard, 600 frames allocate nothing after the first, and a wasm32 program that does not import nish/gfx/mesh gains none of its storage
    issue: 3791
    todos:
      - id: s3-module
        content: Write std/gfx/mesh.ts — GfxShaderDesc, gfxShaderFrom, gfxMesh, GFX_MESH_INSTANCES, gfxFrameUniform and gfxDrawMesh, recorded into the pass tables of std/gfx/pass.ts — see WP111 S3
        status: pending
      - id: s3-native
        content: Replay the new records in std/gfx.ts over runtime/gfx/nish-gfx.c, adding the cull and second-buffer descriptor calls and regenerating std/gpu/sys.ts with nish c-import — see WP111 S3
        status: pending
      - id: s3-page
        content: Replay the same records in the page runtime with every offset and count checked first — see WP111 S3
        status: pending
      - id: s3-scene
        content: Write bench/realtime/scene.ts, about 450 boxes and 20 draws, and fill the harness rows it can — see WP111 S3
        status: pending
      - id: s3-checks
        content: Add tests/gfx/meshes.ts, tests/gfx/checks/meshes.js and its grid, the security record's row and a section of docs/guide/using-nish/gfx-games.md — see WP111 S3
        status: pending
  - id: s4-depth
    title: WP111 S4 — reversed depth, depth-only passes and bias
    goal: A program draws a depth pre-pass and then an equal-depth main pass with reversed 32-bit depth
    verification: tests/gfx/checks/depth.js matches one reference grid natively and in headless Chromium for less, greater and equal, a pre-pass with an equal pass draws the same grid as neither, and every existing grid of the passes check is unchanged
    issue: 3792
    todos:
      - id: s4-module
        content: Add depth format, compare, write and bias to GfxShaderDesc, gfxTargetWith for a depth format and gfxPassDepth for the clear value — see WP111 S4
        status: pending
      - id: s4-replay
        content: Carry them through the shim, the native replay and the page replay, with a pass that has no colour — see WP111 S4
        status: pending
      - id: s4-checks
        content: Add tests/gfx/depth.ts and tests/gfx/checks/depth.js with the three compares, bias and the refusals, and give bench/realtime/scene.ts its pre-pass — see WP111 S4
        status: pending
  - id: s5-direct
    title: WP111 S5 — shadow maps and an antialiased pass straight into the window
    goal: A 3D program draws its frame into the window's own texture with four samples and no scene copy
    verification: tests/gfx/checks/shadow.js matches one grid natively and in headless Chromium for a shadowed plane, a 4-sample edge pixel lies strictly between its two sides where the 1-sample one does not, and a fake device records exactly the program's own passes for a window frame with no sprite, no scene pass and no upscale
    issue: 3793
    todos:
      - id: s5-shadow
        content: Add a sampled depth target, gfxBindDepth at binding 8 and a comparison sampler at binding 9 — see WP111 S5
        status: pending
      - id: s5-window
        content: Add GFX_TARGET_WINDOW, GFX_FORMAT_WINDOW for a shader that draws into it, and the App options for its samples, depth and sRGB view, natively and on the page — see WP111 S5
        status: pending
      - id: s5-skip
        content: Skip the sprite writes, the scene pass and the upscale in a frame that draws into the window and has no sprites — see WP111 S5
        status: pending
      - id: s5-checks
        content: Add tests/gfx/shadow.ts and tests/gfx/checks/shadow.js, the security record rows, the guide section with a complete frame, and the shadow and window passes of bench/realtime/scene.ts — see WP111 S5
        status: pending
  - id: s6-frame-cost
    title: WP111 S6 — what a frame and a start cost in the page runtime
    goal: The page runtime makes no garbage of its own per frame, encodes less, and starts sooner
    verification: bench/realtime's encoding, garbage, first-frame and download rows each improve on the S5 commit outside the noise band or the change that did not help is dropped and recorded, the garbage row is within its 64 B budget, and the gfx and gfx-demos sections pass
    issue: 3794
    todos:
      - id: s6-garbage
        content: Reuse the pass descriptors, attachment arrays, target views and submit list in the page replay, and check each command as it is encoded instead of in a second walk — see WP111 S6
        status: pending
      - id: s6-bundles
        content: Add gfxStatic to std/gfx/mesh.ts, a no-op natively, replay it as render bundles on the page, and keep it only where the encoding row falls — see WP111 S6
        status: pending
      - id: s6-start
        content: Request the adapter and device while the module compiles, ask for the high-performance adapter and build pipelines in parallel — see WP111 S6
        status: pending
      - id: s6-upload
        content: Race how instances reach the GPU and which wasm build draws fastest, keep the winners and put them in the guide — see WP111 S6
        status: pending
  - id: s9-look
    title: WP111 S9 — pointer lock, late mouse look, physical keys and gyro
    goal: A program turns its camera with the newest mouse motion on every frame, whether or not a step ran in it
    verification: tests/gfx/checks/input.js covers every new record on both halves and fails with each guard removed, a headless Chromium run locks the pointer and finds motion that arrived since the last step in the draw of a frame that runs no step, and docs/guide/using-nish/gfx-games.md shows a mouse-look step
    issue: 3796
    todos:
      - id: s9-records
        content: Add motion, physical-key, lock and orientation records, gfxLockPointer and gfxLateLook to std/gfx/input.ts — see WP111 S9
        status: pending
      - id: s9-page
        content: Feed them from the page's input half, with the lock and the gyro permission asked for inside a user gesture — see WP111 S9
        status: pending
      - id: s9-native
        content: Feed motion and physical keys natively from the shim's events, with SDL's relative mouse mode behind gfxLockPointer — see WP111 S9
        status: pending
      - id: s9-rows
        content: Fill the input-to-draw and frame-interval rows of bench/realtime and set their budgets from this stage's commit — see WP111 S9
      - id: s9-tests
        content: Extend tests/gfx/checks/input.js and the input section of the guide page — see WP111 S9
        status: pending
  - id: s10-audio
    title: WP111 S10 — rate, low-pass and a soft limit in nish/gfx/audio
    goal: A program places a sound behind a wall, at a distance and at a pitch, and twenty-four at once do not clip
    verification: tests/gfx/checks/audio.js shows the page's per-voice nodes are built once and reused over 1000 plays, that a low-passed voice loses its high band natively and in headless Chromium, that a voice at rate 2 frees in half the time, and that the mixed peak stays at or below 1.0 on both
    issue: 3797
    todos:
      - id: s10-module
        content: Add gfxPlaySoundWith and gfxMasterVolume to std/gfx/audio.ts and raise GFX_VOICES to 24 — see WP111 S10
        status: pending
      - id: s10-page
        content: Pool a gain, filter and panner per voice and one soft clipper on the master in the page's audio half — see WP111 S10
        status: pending
      - id: s10-native
        content: Carry rate and cutoff through std/gfx.ts to the shim, filter as nishgfx_audio_play queues a sound, limit the mix in an SDL postmix callback, and free a voice by its rate — see WP111 S10
        status: pending
      - id: s10-checks
        content: Extend tests/gfx/checks/audio.js and the Sound section of docs/guide/using-nish/gfx-games.md — see WP111 S10
        status: pending
  - id: s7-worker
    title: WP111 S7 — a worker layout for nish/gfx
    goal: The program steps and draws in a worker, so the page's own work never delays a frame, wherever that measures faster
    verification: bench/realtime's worker comparison is filled for both layouts with an idle page and with 4 ms of page work a frame, tests/gfx/checks/worker.js matches the meshes grid from a worker and loses no input, sound or resize over 10000 events, startGfx and its callers are unchanged, and the layout that lost is removed or the reason it stays is recorded
    issue: 3804
    todos:
      - id: s7-rings
        content: Write the two channels of runtime/page-gfx-worker.mjs, input to the worker and page work back, in JavaScript over a SharedArrayBuffer and over postMessage, and check both with producer and consumer on separate threads — see WP111 S7
        status: pending
      - id: s7-start
        content: Add startGfxWorker, which moves the canvas to a worker and runs startGfx's loop, module, GPU and WebTransport there, leaving startGfx as it is — see WP111 S7
        status: pending
      - id: s7-page
        content: Split the page halves of input, gamepads, audio and resizing so each can feed or be fed by a channel, with a wake for an idle loop — see WP111 S7
        status: pending
      - id: s7-race
        content: Race the two layouts and the two channels in bench/realtime by the rule in the stage, and record all of it — see WP111 S7
        status: pending
      - id: s7-checks
        content: Add tests/gfx/checks/worker.js, the package export and .d.ts, the page-file lists, the security record row and the guide section — see WP111 S7
        status: pending
  - id: s11-datagrams
    title: WP111 S11 — nish/host/datagram, WebTransport datagrams for a page
    goal: A wasm32 program sends and receives unreliable datagrams through a WebTransport server
    verification: A headless Chromium page exchanges datagrams with a server built on nish/net/webtransport using a pinned certificate hash, the ring checks pass under Node with an injected fake, a module that does not import it is byte-identical, and node scripts/security-scope.mjs fails when the new record's scope row is removed
    related: [3116]
    issue: 3798
    todos:
      - id: s11-module
        content: Write std/host/datagram.wasm32.ts and its native twin std/host/datagram.ts — see WP111 S11
        status: pending
      - id: s11-page
        content: Write runtime/page-datagram.mjs and its .d.ts, attached by nish/page/game and nish/page/gfx when the layout has DATAGRAM_CTRL — see WP111 S11
        status: pending
      - id: s11-tests
        content: Add a host-datagram section to tests/run.js with the fake-driven checks and the Chromium round trip — see WP111 S11
        status: pending
      - id: s11-security
        content: Write docs/security/host-datagram.md with its index row, widen scripts/security-scope.mjs to both halves, and make it fail when a record scope row is missing though the index names the file (#3116) — see WP111 S11
        status: pending
      - id: s11-guide
        content: Add datagrams beside the WebSocket section of docs/guide/using-nish/browser-games.md, with falling back to nish/host/socket — see WP111 S11
        status: pending
  - id: s12-fetch
    title: WP111 S12 — nish/host/fetch, a bounded request from a page's module
    goal: A wasm32 program asks a server for something small before it opens a connection
    verification: tests/run.js's host-fetch section passes with an injected fake and against a nish/net/http-server on loopback, an answer past the bound ends as an error rather than a short body, and node scripts/security-scope.mjs fails when the new record's scope row is removed
    issue: 3800
    todos:
      - id: s12-module
        content: Write std/host/fetch.wasm32.ts and its native twin std/host/fetch.ts — see WP111 S12
        status: pending
      - id: s12-page
        content: Write runtime/page-fetch.mjs and its .d.ts, attached when the layout has FETCH_CTRL — see WP111 S12
        status: pending
      - id: s12-tests
        content: Add the host-fetch section to tests/run.js, docs/security/host-fetch.md with its index row, both halves in scripts/security-scope.mjs, and the guide section — see WP111 S12
        status: pending
  - id: s14-server-path
    title: WP111 S14 — a datagram server rig, and its process layout and build
    goal: A 64 Hz encrypted datagram echo and a load generator that is not the limit, with the path, process layout and build raced and the fastest recorded
    verification: node bench/realtime/run.mjs --only server prints the baseline and every path, layout and build candidate with its band and the generator's own load, and docs/wp111-realtime-3d-pages.md records the chosen set and the losers
    issue: 3805
    todos:
      - id: s14-rig
        content: Write bench/realtime/server, a 64 Hz echo over nish/net/webtransport, and a load generator grown from tests/link/net_webtransport/peer.ts, and measure today's baseline — see WP111 S14
        status: pending
      - id: s14-layout
        content: Race clients straight to the server against through a relay, then one group of clients a process against many groups in one pinned process a core, and the speed, x86-64-v3 and profile-guided builds — see WP111 S14
        status: pending
  - id: s16-server-io
    title: WP111 S16 — batched sends and finer wake-ups for a datagram server
    goal: How the server sends, receives and wakes is the fastest of the candidates raced on S14's rig, with ECN kept
    verification: node tests/run.js for each of net_http3_server, net_webtransport, net_http3, net_udp_batch, runtime-budget, c-symbols, performance and wasi passes, a loopback check reads ECN marks both ways on the winning send and receive, and bench/realtime/README.md has every candidate with its band
    issue: 3818
    todos:
      - id: s16-batch
        content: Race one udpSendBatch for the flights of all connections in std/net/http3-server.ts, and udpRecvBatch against the GRO receive, and carry ECN and the fallback into whichever wins — see WP111 S16
        status: pending
      - id: s16-wake
        content: Race the wake-ups, and if pollWaitUs wins add it to nish:net with its runtime budget row, reserved C symbol, goldens, DECLARED entry and docs — see WP111 S16
        status: pending
      - id: s16-buffers
        content: Race connection buffers sized for datagrams and one stream against today's sizes, on the memory and clients-a-core rows, as a config a program passes — see WP111 S16
        status: pending
      - id: s16-record
        content: Record the chosen set, the losers with their numbers and the profile in docs/wp111-realtime-3d-pages.md, add a guide page on a fixed-tick datagram server, and update the security record of each std file changed — see WP111 S16
        status: pending
  - id: s17-ui-over-3d
    title: WP111 S17 — std/ui drawn over a 3D frame
    goal: A program built on nish/gfx shows std/ui text and controls over its 3D scene, in the same frame and on the same device, on a page and natively
    verification: tests/gfx/checks/ui-over-3d.js matches a grid of a std/ui panel with text over the meshes scene on both halves, the scene shows through where the panel is clear, a click on a button reaches it and not the scene, and bench/realtime's encoding row with an unchanged panel stays in budget
    issue: 3819
    todos:
      - id: s17-texture
        content: Let a pass bind a texture the program writes, for the glyph and image atlases, in nish/gfx/pass and both runners — see WP111 S17
        status: pending
      - id: s17-paint
        content: Write std/ui/paint-pass.ts, recording WP92's display list as one instanced draw in a last window pass with WP92's shader — see WP111 S17
        status: pending
      - id: s17-input
        content: Offer each input event to std/ui first and pass on what it does not take — see WP111 S17
        status: pending
      - id: s17-tests
        content: Add tests/gfx/checks/ui-over-3d.js and a section on UI over a 3D scene to the guide — see WP111 S17
        status: pending
---

## Context

A real-time 3D page draws an instanced, shadowed, antialiased scene, reads a locked mouse or a phone's gyro, and talks to its server in datagrams. Nish can do little of that today. This plan adds the missing pieces, each usable on its own, and holds them to performance budgets rather than only to working.

**The server is close.** [`examples/relay`](../../examples/relay/README.md) already serves WebTransport with `nish/net/webtransport`, and `udpBind`, `udpSendBatch`, `nish/net/prefork` and `nish/net/websocket` exist. Nothing shows they are set up as fast as they could be: the HTTP/3 server makes a system call per connection it sends to, and `pollWait` counts in milliseconds. S14 and S16 race the choices.

**The page is not.** What exists, and what is missing:

| Need | Today | Stage |
| --- | --- | --- |
| Meshes | [`std/gfx/pass.ts`](../../std/gfx/pass.ts) draws WGSL with no vertex or index buffer, no culling, and 32 floats of uniform a draw | S3 |
| Depth | `depth24plus` with compare `less`, always with a colour target | S4 |
| Shadows, MSAA | No comparison sampler, no sampled depth, no bias, no sample count | S5 |
| A cheap frame | Every frame with passes also draws a sprite pass into a scene texture and copies it to the window, and the page replay builds new descriptor objects each time | S5, S6, S15 |
| Mouse look, gyro | [`std/gfx/input.ts`](../../std/gfx/input.ts) has absolute positions and keys by character | S9 |
| Distance and occlusion in sound | [`std/gfx/audio.ts`](../../std/gfx/audio.ts) has volume and pan, 16 voices | S10 |
| Datagrams | [`nish/host/socket`](../../std/host/socket.wasm32.ts) is one WebSocket; WebTransport was out of its scope | S11 |
| A request before connecting | None from a page's module | S12 |
| Text and menus over the scene | WP92 (#2417) is building `std/ui`; neither of its painters can draw into a `nish/gfx` frame | S5, S17 |

There is one compiler bug to fix as well. `xs[a & 15]` is refused with `Element access requires a numeric index in Nish (no dynamic property lookup)`, while `const i: i32 = a & 15` then `xs[i]` compiles. S1 fixes it.

## Approach

- **The fastest setup wins, and it is raced.** Where two designs both work, both are measured on the same rows and the faster ships, with its cost written down. Simplicity breaks a tie inside the noise band and nothing else. S14 and S16 race the server, S7 the page's threads and S6 the frame.
- **A budget is a floor, not a finish.** S2's numbers are what must be beaten. A stage goes on while a candidate it names still moves a row outside the band, and ends with a profile that says what is left. Once a row is measured on some code, a later change to that code may not make it worse outside the band. A missed budget is recorded with its cause, never averaged away or reworded.
- **3D goes on `nish/gfx`, not `std/gpu`.** A page's program is a set of exports called once a frame, so its GPU objects have to outlive a call. `std/gpu`'s are handle classes, closed by `using`, and root storage refuses them: `Root storage … cannot keep Game.gpu (GpuContext)`. That rule is what makes a close happen exactly once, and this plan does not loosen it. `nish/gfx/pass` already has the shape that works: ids declared in `App.setup`, a frame recorded into fixed tables, and a runner that replays the tables natively and on the page.
- **Meshes are their own module.** `nish/gfx/mesh` records into the pass tables, so there is one kind of pass, target and shader id. On wasm32 its buffers are linked only into a module that imports it. The native runner has to read them, so it imports the module, and there they are zero pages a program that draws no mesh never touches.
- **A page file per feature, loaded on demand.** New page code goes in its own file, imported dynamically when the module's layout or the browser needs it, so a page whose program does not use the feature need not serve the file. Comments stripped and gzipped, [`runtime/page-gfx.mjs`](../../runtime/page-gfx.mjs) is about 23 kB today. S2 puts a ceiling on every page file.
- **Module storage and a page half for the network,** as WP102 did for `nish/host/socket`: nothing for a program to declare, no import per call, and no page code when the module is not imported.
- **Native twins stay honest.** A `.wasm32.ts` twin exports the same names and signatures (NL3063). Meshes, depth, shadows, input and audio work natively. Datagrams and fetch answer an unsupported error there, as WP102's decision 1 chose for the socket.
- **No garbage and no new panics.** Nothing recorded or replayed in a frame allocates. Bad arguments answer `false` or -1, or mark the frame not ready, so no `std/` stage adds a panic site a `--deny-panics` caller can reach.
- **Pins.** S3 to S5, S9 and S10 grow `runtime/gfx/nish-gfx.c`, which has no ceiling in `tests/runtime-budgets.js`; each PR states its `.text` before and after, as `docs/wp89-gfx.md` §12 does. S16 may change `runtime/runtime-net.c`, which has one: its row in `tests/runtime-budgets.js` and `docs/wp7-runtime.md` move with it. No stage changes `runtime.c`. Each stage that edits `std/` regenerates the checked goldens, `docs/reference/` and the gallery manifest, and reads the `std/` line pins and `bench/instructions.json` rows it moves.
- **WebGPU only.** A browser without it gets the message `nish/page/gfx` already shows, not a second renderer (owner's decision, #3795).
- **Text and menus are `std/ui`'s** (WP92, owner's decision, #3801). This plan adds no HTML bridge. WP92's GPU painter (#2436) draws with `std/gpu` on a device of its own, so it cannot draw into a `nish/gfx` frame, and its CPU painter covers the whole window. S5 gives a last pass over a finished 3D frame and S17 is the painter that uses it.
- **Order.** S1 stands alone. S2 comes before the rest. S15, S3, S4, S5, S6 and S7 run one after another in that order, because each changes how `runtime/page-gfx.mjs` and the shim draw. S10 changes only the sound functions, so it is written beside S3 and merges after it. S9 changes only the input functions, so it starts once S3 has merged and runs beside S4 to S6; it adds the two rows that time input and page work, which need S3's scene. S7 is last because it splits input, the pointer lock and sound between two threads, and S9 and S10 write those. S11 follows S15, whose table it adds to, and S12 follows S11, which fixes the scope check it relies on. S7 also follows S11, since its worker owns the datagram session. S14 follows S2. S16 follows S14, S1 and S11, which edit guides and a record it also edits, and starts only once WP109's work on `std/net/http3-server.ts` (#3764, stages s3-flush and s6-h3) has merged.

**Shared (append-only):** `tests/run.js`, `tests/nish-cmp.js`, `tests/std-panics.json`, `bench/instructions-exempt.txt` (and with each line added there, the `EXEMPT_LINES` count in `tests/run.js`, raised by that line as the comment above it says), `bench/realtime/README.md`, `docs/wp111-realtime-3d-pages.md`, `docs/README.md`, `docs/security/README.md`, `std/README.md`, `docs/guide/using-nish/standard-library.md`, `scalar.config.json`, `package.json` (the `exports` map only), `scripts/ci-scope.mjs`, `scripts/security-scope.mjs`, `scripts/page-sizes.mjs` (a stage's own rows of `CEILINGS`, raised only with the measurement), `examples/gfx/demos/build.mjs` and `examples/break-web/build.mjs` (their `PAGE` lists), `runtime/page-gfx.d.ts` and `runtime/page-game.d.ts` (a page part's own option, beside `socket`), `src/checker/std-modules.ts` (one sorted list; keep both names). The last one is a `src/` file, so a stage that adds a `std/` module also runs `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`.

## WP111 S1 — bitwise operators in an element index

**Owns:** `src/checker/validator.ts`, `src/analysis/bounds.ts`, `tests/cases/arr_index_bitwise*`, `tests/cases/reject_index_assignment*`, `tests/differential/**`, `docs/LANGUAGE.md`, `docs/AI.md`

`isNumericIndexShape` in [`src/checker/validator.ts`](../../src/checker/validator.ts) runs before types exist and accepts an index only if it looks arithmetic. Its binary list is `+ - * / %` and its unary list `-` and `+`, so `& | ^ << >> >>>` and `~` are refused as if they were property names:

```ts
export const f = (xs: Int32Array, i: i32): i32 => xs[i >>> 5]; // refused
export const g = (xs: Int32Array, i: i32): i32 => {
  const w: i32 = i >>> 5;
  return xs[w]; // accepted by the checker
};
```

- Add the six operators, both operands still tested, and `~`.
- **Keep refusing an index that writes.** `xs[k = 1]`, `xs[k++]` and `xs[--k]` stay refused. The range proof in [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) (`provesByRange`) says the checker refuses them. `reject_index_assignment` pins it.
- **A ternary index stays refused.** `xs[c ? 0 : 1]` has a rewrite, `c ? xs[0] : xs[1]`, and the range proof does not read a conditional.
- With panics refused, `const i: i32 = a & 3` then `xs[i]` over a four-element array compiles today, so it is proved. The inline form must be too, and the golden shows no bounds check.
- Not every operator proves an index: `a & 3`, `(a & 15) >> 2` and `a >>> 30` do over four elements, while `|`, `^`, `<<` and `~` need a guard, so their cases have one.
- WP110 S2 (#3781) refuses any assignment read as a value. Whichever of the two lands second re-pins `reject_index_assignment` to the message that then fires.
- Nothing that compiles today changes. `src/` may not use the form until the release that ships it (the rolling freeze).
- `docs/LANGUAGE.md` lists the accepted forms under "Forbidden constructs" and in the element access section; `docs/AI.md` has the one-line rule.

## WP111 S2 — the bar, the harness and the design note

**Owns:** `bench/realtime/**`, `scripts/page-sizes.mjs`, `docs/wp111-realtime-3d-pages.md`

`bench/realtime/run.mjs` runs each row, prints its median and noise band beside its budget, and says which rows are over. The budgets are for a four-core x86 cloud machine at about 2.3 GHz; the README names the CPU of every recorded run.

| Row | How it is timed | Budget |
| --- | --- | --- |
| Tick lateness at 64 Hz | p99 of start time against schedule, 60 seconds | 1 ms |
| Datagram in to answer out | server side, p50 and p99, less the wait for the tick | set from S14's baseline; S14 and S16 have to lower it |
| Clients a core holds | at 64 Hz before p99 lateness passes 1 ms, traffic included | set from S14's baseline; S14 and S16 have to raise it |
| Memory | peak resident set with 16 clients, then for each further 16 | 12 MB, then 4 MB |
| Building a frame's draw data | culling the scene and writing its instances, blocks of 100 frames | 40 µs |
| Loop-thread time a frame | time inside the animation-frame callback on the thread the loop runs on, 1920x1080, 4 samples | p50 0.23 ms, p99 1.2 ms |
| Encoding a frame | the part of that spent replaying the recorded frame | set from S5's commit; S6 has to lower it |
| Input to draw | a mouse event's timestamp to the submit of the first frame that uses it, p50 and p99 | set from S9's commit; S7 may not raise it |
| Frame interval under page work | time between submits with 4 ms of work injected on the page's thread each frame, p99 | set from S9's commit; S7 has to lower it |
| Garbage a frame | bytes allocated over 2,000 frames under Node, on a fake device that returns the same objects each call, with collection held off | 64 B |
| GPU time a frame | `run.mjs --gpu`, on a real GPU named in the result | recorded, no budget |
| First-paint download | gzipped bytes before the first frame | 100 kB |
| Time to first frame | navigation to first presented frame, cold cache, loopback | set from S5's commit; S6 has to lower it |

- **Timing in a page.** A browser rounds `performance.now()` to 100 µs unless the page is cross-origin isolated, so the harness serves its pages isolated, which gives 5 µs, and times in blocks where a row is short. Chromium runs headless with `--disable-frame-rate-limit --disable-gpu-vsync`.
- **GPU time needs no change to the runtime.** With `--gpu` the harness wraps `requestDevice`, on whichever thread the loop runs, to ask for `timestamp-query` and adds timestamps to each pass. Without an adapter that has the feature, the row reads "not measured".
- **One scene and one echo.** The page rows run on `bench/realtime/scene.ts`: about 450 boxes and 700 moving parts in about 20 draws, with a shadow map and a pre-pass. S3 writes it and S4 and S5 extend it. The server rows run on S14's echo. Neither may be shrunk to meet a budget.
- **Memory is mostly connections.** [`examples/relay`](../../examples/relay/README.md) measured about 181 KB for each QUIC connection it holds, so 16 clients are about 2.9 MB before any state of the program's own.
- **Headless Chromium draws in software,** so its frame time says little about a GPU. The GPU row needs a machine with one. CI's `gfx-macos` job has Metal.
- **A row is a file.** `run.mjs` finds its rows in `bench/realtime/rows/*.mjs` and `bench/realtime/server/rows.mjs`, and `--only <group>` runs one group, so the server stages and the page stages never edit the same file.
- Rows start empty, and the stage that builds the code fills them in.
- CI runs the harness for correctness only. A shared runner's timing is not a gate.
- `scripts/page-sizes.mjs` strips comments, gzips each `runtime/page*.mjs`, and prints its own size and its size with everything it always imports. The `page-sizes` section holds a ceiling per file at the measured size plus 3 percent. A PR that needs more raises it with the measurement.
- `docs/wp111-realtime-3d-pages.md` holds the budgets, the storage keys the plan adds checked against every key in use, one row per module with its native answer.

## WP111 S2b — the server-count check waits for Node to close the handle

**Owns:** `bench/realtime/page.mjs`, `bench/realtime/run.mjs`, `bench/realtime/fixtures/**`, and in `tests/run.js` the `realtime-bench` section

The check "a page still opening when its row ends leaves no server behind", from S2, fails at random with no fault behind it. Node drops a closed server from `process.getActiveResourcesInfo()` two turns of the event loop after `server.close` calls back, and the check counts at once. Give it those turns, and keep it failing when a server is left open.

## WP111 S15 — page files loaded only when a program uses them

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, `runtime/page-parts*`, `runtime/page-game*`, `docs/security/host-socket.md`, `tests/break-web/**`, `docs/guide/using-nish/browser-games.md`, and the existing `page-sizes` lines of `tests/run.js` that name what `page-gfx.mjs` always loads

This comes before the drawing stages, so they and the sound, input and network stages each change a file of their own. It can be written before S2 merges, and merges after it: `scripts/page-sizes.mjs` and its ceilings are S2's, so merge `main` once S2 is in and set the new files' ceilings then.

- **Loading.** `createGfxRenderer` is the whole renderer: it replays passes, upscales, presents a framebuffer and draws sprites. Only its sprite half (the shader, the pipelines, the texture upload and the batch) moves, to `runtime/page-gfx-sprite.mjs`. The audio half moves to `runtime/page-gfx-audio.mjs` and the unsupported-browser advice to `runtime/page-gfx-advice.mjs`. A program with no sprite in it should not download the sprite shader. `nish/gfx`'s frame hook clears the sprite batch, so the sprite storage is in every module's layout today; the stage finds another sign that a program uses sprites, such as a flag the first `SpriteBatch` sets.
- **Lists that name page files by hand:** [`scripts/ci-scope.mjs`](../../scripts/ci-scope.mjs) (two), [`scripts/security-scope.mjs`](../../scripts/security-scope.mjs), the `PAGE` lists in [`examples/gfx/demos/build.mjs`](../../examples/gfx/demos/build.mjs) and [`examples/break-web/build.mjs`](../../examples/break-web/build.mjs), and the file lists in `tests/run.js`. A page file missing from the gallery's list is a 404 on the built gallery.
- **Two exports move.** `createGfxAudio` and `gfxUnsupportedAdvice` go to the new files and leave `nish/page/gfx`, because a re-export would download them anyway. No guide page names them and only this repository's checks import them, but the package exposes them, so the commit is marked as a break and the release note says where they went. `createGfxRenderer` and every other export stay.
- **One table.** The socket is wired by hand into `startGfx`, its loop and `startGame`: which storage key needs it, its option, a call before and after each step, and a close. `runtime/page-parts.mjs` holds those as one entry per part, `{ key, load, option, beforeStep, afterStep, close }`, and the loop calls whatever the table made. The socket is its first entry. S11 and S12 each add an entry and touch neither `page-gfx.mjs` nor `page-game.mjs`; the check adds a made-up part and sees each hook called. A part whose file fails to load is reported by name.

## WP111 S3 — nish/gfx/mesh, indexed instanced meshes and culling

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/*.mjs`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the page files and `nish/gfx` storage this stage changes

```ts
const setup = (): void => {
  const s = new GfxShaderDesc(WORLD_WGSL);
  s.vertexStride = 24; // position, normal
  s.attribute(GFX_VERTEX_F32X3, 0, 0);
  s.attribute(GFX_VERTEX_F32X3, 12, 1);
  s.instanceStride = 32;
  s.instanceAttribute(GFX_VERTEX_F32X4, 0, 2);
  s.instanceAttribute(GFX_VERTEX_F32X4, 16, 3);
  s.cull = GFX_CULL_BACK;
  IDS[0] = gfxShaderFrom(s);
  s.vertex = "vsHull";
  s.cull = GFX_CULL_FRONT;
  IDS[1] = gfxShaderFrom(s); // the same WGSL, stored once
  IDS[2] = gfxMesh(BOX_VERTICES, BOX_INDICES);
};
// in App.scene, after filling GFX_MESH_INSTANCES[0 .. 8 * count)
gfxDrawMesh(IDS[0], IDS[2], 0, count);
```

- **A descriptor, not more function names.** `gfxShader`, `gfxShaderBlend` and `gfxShaderDepth` stay as short spellings; `GfxShaderDesc` is where every further option goes, S4's and S5's included. It is an ordinary object made in `setup`, outside the frame.
- **Shared source.** A second shader from the same WGSL reuses its bytes in `GFX_PASS_SHADER_BYTES` and its module on the device. A program that draws one lit material on six meshes in four passes would otherwise fill the 64 KiB. `GFX_MAX_SHADERS` goes from 16 to 32, which every `nish/gfx` program pays for, and the PR gives the bytes.
- **Instances cross in one write.** `GFX_MESH_INSTANCES` is a `Float32Array` of 65,536 floats the program fills in place. The runner uploads the used part with one queue write straight from module memory. `gfxStorageWrite` copies into a staging array first, and this path does not.
- **An instance buffer rather than a storage read** in the vertex stage, because some devices allow no storage buffer in that stage.
- **`gfxFrameUniform(index, value)`** fills a block of 256 floats at binding 7, written once a frame and shared by every draw: camera, sun, lights. The 32 floats a draw at binding 4 stay.
- **Meshes** share one vertex and one index buffer, so changing mesh is a change of first index, not of buffer. Indices are 16-bit. `gfxMesh` is called in `setup` and copies into a 256 KiB pool.
- **Culling:** `GFX_CULL_NONE` (the default), `GFX_CULL_BACK`, `GFX_CULL_FRONT`; front faces wind counter-clockwise.

| Refused | Answer |
| --- | --- |
| An attribute outside its stride, a location used twice, an unknown cull or format value | `gfxShaderFrom` answers -1 |
| An index past the mesh's vertices, or a mesh past the pool | `gfxMesh` answers -1 |
| Instances past `GFX_MESH_INSTANCES`, a dead shader, a shader with no vertex layout | `gfxDrawMesh` answers `false` and the frame is not ready |

The page checks the same again when it replays, since module memory is not trusted there, and [`docs/security/gfx.md`](../../docs/security/gfx.md) gets the row. `std/gpu/sys.ts` is generated from [`runtime/gfx/nish-gfx.h`](../../runtime/gfx/nish-gfx.h) and is regenerated, never edited. `nishgfx_pass_draw_indexed` already takes a first index, base vertex and first instance.

## WP111 S4 — reversed depth, depth-only passes and bias

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/*.mjs`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the page files and `nish/gfx` storage this stage changes

```ts
s.depthFormat = GFX_FORMAT_DEPTH32F;
s.depthCompare = GFX_COMPARE_GREATER;
s.depthWrite = true;
s.fragment = ""; // depth only
gfxPass(world, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0);
gfxPassDepth(0.0); // reversed: 0 is far
```

- **Formats:** `GFX_FORMAT_DEPTH32F` beside today's `depth24plus`. Reversed depth needs the float format to be worth using.
- **Compares:** less, less-equal, greater, greater-equal, equal, always. Reversed depth is a compare and a clear value, not a mode.
- **`gfxTargetWith(desc)`** declares a target from a `GfxTargetDesc`, for the same reason `gfxShaderFrom` exists. It can name a depth format, no colour, and in S5 a sample count.
- **Depth only.** A shader with no fragment entry draws into a target's depth and leaves its colour alone. A target with no colour takes only such shaders. A pre-pass lets the main pass shade each pixel once.
- **Bias:** constant and slope-scaled, for shadow maps.
- `gfxShaderDepth` and `gfxTargetDepth` keep their format, compare and clear of 1.0, and the existing reference grids prove it.
- A shader whose depth format is not its target's marks the frame not ready, as a colour mismatch does.

## WP111 S5 — shadow maps and an antialiased pass straight into the window

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/*.mjs`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the page files and `nish/gfx` storage this stage changes

**Shadow maps.** A depth target declared `sampled` can be bound with `gfxBindDepth(target)`: `texture_depth_2d` at binding 8 and a linear `sampler_comparison` at binding 9. Binding a target while drawing into it is refused, as it is for colour. A map baked once is drawn in the first frame only and kept.

**The window as a target.** Today a frame with passes draws the sprites into a scene texture, then copies the scene to the window with a full-screen upscale. For a 3D program that is a pass, a full-screen read and write, and a texture the size of the window, all for nothing. `GFX_TARGET_WINDOW` names the window's own texture:

```ts
app.windowSamples = 4;
app.windowDepth = GFX_FORMAT_DEPTH32F;
app.windowSrgb = true;
// in App.scene
gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0);
```

- A shader for it names `GFX_FORMAT_WINDOW` as its colour format. The window's real format, sample count and sRGB view are known only when the device is, so the runner fills them in from the `App` when it builds the pipeline. Such a shader used on any other target, or another shader used on the window, marks the frame not ready.
- With 4 samples the runner owns the multisampled colour and depth, resolves into the window's texture at the end of the last pass on it, and discards both, which a phone's tiled GPU never has to write out. WebGPU guarantees counts of 1 and 4, so others are refused.
- `windowSrgb` gives the window an sRGB view, so blending and the resolve happen in linear light. On a page that is `viewFormats` on the canvas.
- A frame that draws into the window makes no scene pass and no upscale. Sprites and the overlay, when there are any, draw on top in one more pass, and so may a program's own last pass with `GFX_LOAD_KEEP`, which is where S17 draws `std/ui`. When there are none, their buffers are not written.
- Dynamic resolution needs the upscale, so a window frame runs at scale 1. A program that wants fewer pixels draws into a scaled target and presents it as now, or lowers `maxPixelRatio`.
- **Checks:** a plane with one box above it, sampled inside the shadow, outside it and at its edge; one edge at 1 and 4 samples; a grey written through the sRGB view and read back; a quad drawn over the resolved frame in a last loading pass; and the pass count on a fake device.
- The guide gets one complete shadowed, antialiased frame.

## WP111 S6 — what a frame and a start cost in the page runtime

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/*.mjs`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the page files and `nish/gfx` storage this stage changes

Each item is measured alone against the S5 commit, with `bench/realtime`'s rows. One that does not help is removed and the README says so.

- **Garbage.** The replay makes a pass descriptor, a colour attachment array, a clear colour and a view for every pass of every frame, and a submit array. Make them once per target and change their fields. What stays is what WebGPU itself hands out new each frame: the encoder, the pass encoders, the command buffer, and the window's texture and view.
- **Fewer checks.** `passesDrawable` walks every command, then the replay walks them again. Try one walk that checks a command as it encodes it and drops the encoder on a refusal.
- **Render bundles.** A static world is the same draws every frame. A draw marked `gfxStatic(true)` goes into a bundle that is made again only when its records change. Bundles save JavaScript calls and add a GPU state reset, so this ships only if the encoding row falls and a `--gpu` run on a real GPU shows no rise. Without that reading it does not ship. Natively `gfxStatic` compiles and does nothing.
- **Uploads.** Race `writeBuffer` against a ring of mapped buffers, and 32-byte float instances against 16-byte packed ones, which halve the upload.
- **Builds.** Race the module built for speed and for size, each with and without `--cpu simd128`, on the frame, first-frame and download rows. The guide recommends the winner.
- **Building draw data.** The scene culls with `nish:simd`, four boxes at a time, against a plain loop. GPU culling is not raced: a few hundred boxes are a small part of a 40 µs budget on the CPU.
- **Starting.** `startGfx` compiles the module, runs `start()`, and only then asks for an adapter. Ask for both at once, with `powerPreference: "high-performance"` unless the page says otherwise, and compile all pipelines in parallel. An answer that arrives after a failed load is destroyed.

## WP111 S9 — pointer lock, late mouse look, physical keys and gyro

**Owns:** `std/gfx/input.ts`, `std/gfx/touch.ts`, `tests/gfx/checks/input.js`, `tests/gfx/input*`, `runtime/page-gfx-input*`, `runtime/page-gfx.d.ts`, `std/gpu/sys.ts` (regenerated), `bench/realtime/rows/**`, `bench/realtime/*.mjs`, the input, event and frame-loop functions of `runtime/page-gfx.mjs`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/nish-gfx.c` and `runtime/gfx/nish-gfx.h`, the input section of `docs/guide/using-nish/gfx-games.md`, the input rows of `docs/security/gfx.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the files above and of `nish/gfx/input`'s storage

New record types on the `GFX_INPUT` ring, whose reader already drops a type it does not know:

| Record | Holds |
| --- | --- |
| `GFX_EVENT_MOTION` | dx, dy in 1/256 pixel, only while the pointer is locked |
| `GFX_EVENT_PHYSICAL_KEY` | a `GFX_KEY_*` position, press or release |
| `GFX_EVENT_LOCK` | 1 locked, 0 released |
| `GFX_EVENT_ORIENTATION` | the device's three angles in 1/256 degree, and the screen's rotation |

- **Late look.** On a 144 Hz screen a program with 60 steps a second runs most frames without a step, so a camera moved only by steps stands still or trails by up to one step. `gfxLateLook()` in `App.scene` gives the motion that has arrived since the last step, without consuming it, so every frame turns with the newest input and the next step still counts it once.
- **Motion** is summed over a step (`input.lookX`, `input.lookY`). The page asks for `unadjustedMovement` and falls back to a plain lock where that is refused. It listens to `pointerrawupdate` where the browser has it. When the ring is full, motion is held on the page and sent with the next, never dropped.
- **Physical keys.** Keys arrive by character today, so W A S D is Z Q S D on a French keyboard, and Shift changes the character. `GFX_KEY_W` names a position: `KeyboardEvent.code` on a page, SDL's scancode natively. The character records stay for typing. Losing focus releases every held key, as now.
- **The lock.** `gfxLockPointer(true)` sets a word of storage. A browser allows a lock only inside a user gesture, so the page acts on it at the next click. Escape ends it, and the program reads that as `GFX_EVENT_LOCK`. Natively it is SDL's relative mouse mode; the shim already receives the relative motion.
- **Gyro.** Off unless the page passes `orientation: true`. On iOS the page asks for permission inside a gesture. It delivers raw angles, and turning them into aim is the program's. Natively there is none.
- **Two rows.** Input to draw and the frame interval under page work, as the table of rows defines them, on `bench/realtime/scene.ts`. S7 is judged against both.

## WP111 S10 — rate, low-pass and a soft limit in nish/gfx/audio

**Owns:** `std/gfx/audio.ts`, `runtime/page-gfx-audio*`, `tests/gfx/checks/audio.js`, `tests/gfx/audio*`, `std/gpu/sys.ts` (regenerated), the sound functions of `std/gfx.ts`, `runtime/gfx/nish-gfx.c` and `runtime/gfx/nish-gfx.h`, the Sound section of `docs/guide/using-nish/gfx-games.md`, the sound rows of `docs/security/gfx.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the files above and of `nish/gfx/audio`'s storage

```ts
gfxPlaySoundWith(id, volume, pan, rate, cutoffHz); // answers the voice, as gfxPlaySound does
gfxMasterVolume(0.8);
```

- `rate` is 0.25 to 4 and `cutoffHz` 20 to 20,000, each clamped as `volume` and `pan` are; 20,000 is no filter. All are set when the sound starts and never again, so a playing voice costs the main thread nothing a frame. `gfxPlaySound` stays, at a rate of 1 with no filter.
- **The page** builds one gain, one `BiquadFilterNode` and one `StereoPannerNode` per voice, once, and one `WaveShaperNode` on the master. That node clips its input at -1 and 1, so a gain of 0.25 goes before it and its curve covers sums up to 4. A play makes only its `AudioBufferSourceNode`, which the browser makes single-use.
- **Natively** SDL mixes the voices, one stream each, so the shim has no mixer to change. The rate is the stream's input rate, the low-pass runs over the samples as `nishgfx_audio_play` queues them, and the limit is an SDL postmix callback on the sum. The callback keeps the highest value it has written, which the check reads.
- **A voice's length depends on its rate.** Both halves free a voice after length over sample rate; both now divide by `rate` as well.
- `GFX_VOICES` goes from 16 to 24 and `GFX_VOICE_WORDS` from 8 to 10, so `GFX_VOICE_TABLE` is 1,920 bytes where it was 1,024.
- The soft limit is the identity below a sum of 0.8, so a quiet program sounds the same, and the check pins that.

## WP111 S7 — a worker layout for nish/gfx

**Owns:** `std/gfx/**`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `tests/gfx-demos/check.mjs`, `bench/realtime/rows/**`, `bench/realtime/*.mjs`, `bench/realtime/scene.ts`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`, `runtime/page-socket*`, `runtime/page-datagram*`, `docs/security/host-socket.md`, `docs/security/host-datagram.md`, and the existing lines of `tests/run.js` that pin a size, count or file list of the page files and `nish/gfx` storage this stage changes

Today the module, the frame loop and the GPU calls share the page's one thread with layout, the garbage collector and every script on the page. A frame waits for all of them. A worker does not:

| Thread | Runs |
| --- | --- |
| Worker | the module, the frame loop, WebGPU on an `OffscreenCanvas`, and the WebTransport session, so a datagram never waits for the page |
| Page | input events, gamepads, pointer lock, WebAudio, the DOM and resizing, none of which a worker may do |

- **Only the worker touches the module's memory.** [`std/host/ring.ts`](../../std/host/ring.ts) needs no atomics because one thread uses it, and that stays true. Two threads on the module's storage would need atomic module storage, which Nish does not have, and would tie the program to a `--threads` build. The page writes input into a channel of its own, and the worker's JavaScript moves it into `GFX_INPUT` just before each step and before `App.scene`.
- **Two channels, raced.** A `SharedArrayBuffer` ring with JavaScript's own `Atomics` needs a cross-origin isolated page. `postMessage` does not, and costs a task on each side. If `postMessage` is inside the band it ships, because it works on every page.
- **Back to the page:** what `gfxPlaySound` and the audio half's per-frame work ask for, and the lock request, sent once after the frame is submitted. The audio half reads and clears the module's voice tables each frame today, so that part moves to the worker and only finished play and stop requests cross.
- **An idle program sleeps.** `GFX_RUN_WAIT_EVENTS` draws only on an event, so the page's channel wakes the worker when it is waiting.
- **Input times.** Each record in the channel carries its event's time, moved to one clock with `performance.timeOrigin`, which the input-to-draw row reads. `GFX_INPUT`'s own records do not change.
- **`startGfx` keeps its contract.** It hands back the live module and takes functions (`loader`, `gpu`, `onError`) that cannot be sent to a worker, and the gallery and the checks use both. So the worker layout is a new entry, `startGfxWorker(canvas, wasmUrl, options)`, which takes a loader URL and no functions but callbacks on the page.
- **How it is decided.** Four runs: both layouts, with an idle page and with 4 ms of page work a frame. The worker wins if the p99 frame interval under page work falls outside the band while input to draw, idle, does not rise outside it, and first paint and first frame stay in budget. The winner is what the guide recommends for a 3D page. If the worker loses it is removed and the README says why.
- **More threads for one frame** is a candidate for building draw data only, and only if that row misses its budget, since waking a worker can cost more than the 40 µs it would share.

## WP111 S11 — nish/host/datagram, WebTransport datagrams for a page

**Owns:** `std/host/datagram*`, `runtime/page-datagram*`, `runtime/page-parts*`, `runtime/page-game*`, `scripts/security-scope.mjs`, `docs/security/host-datagram.md`, `docs/security/{http2,crypto-aead,crypto-chacha20-hw,crypto-sha256-hw,runtime}.md`, `tests/link/std_host_datagram*/**`, `docs/guide/using-nish/browser-games.md`, `tests/host-datagram/**`

The shape is `nish/host/socket`'s, and the difference is what happens when a ring is full.

| Storage | Holds |
| --- | --- |
| `DATAGRAM_CTRL` | request, state, close code, largest datagram, the counts dropped each way |
| `DATAGRAM_URL` | the `https:` URL, UTF-8 |
| `DATAGRAM_CERT` | an optional 32-byte SHA-256 certificate hash, and whether it is set |
| `DATAGRAM_OUT`, `DATAGRAM_IN` | [`nish/host/ring`](../../std/host/ring.ts) byte rings, 16 KiB out and 64 KiB in |

- **API:** `datagramConnect(url, certHash)`, `datagramSend`, `datagramReceive`, `datagramState`, `datagramClose`, `datagramMaxSize`, `datagramDropped`. An empty `certHash` uses the browser's normal certificate check.
- **Drops, not queues.** A stale snapshot is worth less than a fresh one, and a queue is latency. When the program falls behind, the oldest unread datagram goes and is counted. The producer half of a ring may not move the consumer's head, so the page holds the newest few in its own fixed queue and moves them in before each step.
- **Unavailable is a state.** With no `WebTransport` in the browser, a refused handshake or 8 seconds of silence, the state is closed with a reason. The program then opens `nish/host/socket`. The fallback is the program's, since only it knows the other URL, and the guide shows it.
- **Untrusted input.** Lengths and bytes come from the server. A datagram longer than the ring, or a control word out of range, never reads or writes outside the ring. The record follows [`docs/security/host-socket.md`](../../docs/security/host-socket.md). Issue #3116 reports that the scope check still passes with that record's rows removed, because the index row names the same files. This stage fixes that, since S11 and S12 both rely on it.
- **The Chromium check** runs a `nish/net/webtransport` server with a self-signed P-256 certificate of under 14 days, which is what a browser accepts by hash. `examples/relay` already makes one.
- Natively every call compiles, and `datagramConnect` answers `false` with `DATAGRAM_UNSUPPORTED`.

## WP111 S12 — nish/host/fetch, a bounded request from a page's module

**Owns:** `std/host/fetch*`, `runtime/page-fetch*`, `runtime/page-parts*`, `runtime/page-game*`, `docs/security/host-fetch.md`, `tests/link/std_host_fetch*/**`, `docs/guide/using-nish/browser-games.md`, `tests/host-fetch/**`

A page often needs one small answer before it connects: which server, which token, which certificate hash. A wasm program cannot wait, and `async` on wasm32 is deferred (WP54, #1966), so this is a request the program starts and reads later:

```ts
if (fetchState() === FETCH_IDLE) fetchGet("/session");
if (fetchState() === FETCH_DONE) {
  const n = fetchBody(buffer); // bytes, or -1 when they do not fit
}
```

- One request at a time. `GET`, and `POST` with a body and a content type. A relative URL resolves against the page.
- `FETCH_BODY` is 64 KiB. A longer answer ends in `FETCH_FAILED` with `FETCH_TOO_LONG`, never a cut body. The page counts bytes as they stream, so a large answer is never read whole.
- The page sends no credentials to another origin, sets no header the program did not name, and gives up after 8 seconds unless told otherwise.
- The body is the server's, so the program parses it with a bounded parser. The guide uses `nish/json`.
- Natively it answers `FETCH_UNSUPPORTED`, and the guide points at `nish/net/fetch`.

## WP111 S14 — a datagram server rig, and its process layout and build

**Owns:** `bench/realtime/server/**`

The rig is an echo: groups of 16 clients, one datagram in from each and one of about 1 kB out to each, every tick at 64 Hz, over WebTransport with real encryption. Each choice below is raced on it, on the lateness, latency and clients-a-core rows, one change at a time.

| Choice | Candidates |
| --- | --- |
| Path | clients straight to the server (expected to win, since it removes a process, two system calls and a copy per datagram); through a relay |
| Layout | many groups in one process pinned to each core; one process a group |
| Build | `--profile speed`; with `--cpu x86-64-v3`; with `--pgo-use` from a recorded run |

- **The generator must not be the limit.** `std/` has no WebTransport client, so it grows from the test peer. It runs on the other cores, prints its own CPU use, and a run where any of its cores passes 80 percent is thrown away. More load than that needs a second machine.
- **A port a core, not a shared port.** Prefork can already share one UDP port and steer by connection ID, but a client picks its first ID at random, so it lands on any core, and a client whose state lives on one core has to reach that one. So each core's process has its own port, and the program tells its clients which.
- **No threads inside a tick.** A tick is tens of microseconds, less than handing it to another thread and waiting, and `nish:net`'s UDP calls are refused in tasks. Cores are filled with more clients instead.
- **What sharing a process gives up:** a crash ends every group on that core, not one. Nish refuses panics by default, which is what makes the trade reasonable, and the guide page says so. It also says not to use prefork's service channels here, since with them one worker's exit restarts them all.

## WP111 S16 — batched sends and finer wake-ups for a datagram server

**Owns:** `bench/realtime/server/**`, `bench/udp-batch/**`, `std/net/http3-server.ts`, `std/net/quic*.ts`, `std/net/webtransport.ts`, `src/checker/{builtins,nish-modules}.ts`, `src/codegen/{runtime,util,result}.ts`, `src/capabilities/c-symbols.ts`, `runtime/{runtime-net.c,nish.h,nish.d.ts,nish.mjs}`, `tests/cases/*net_udp_batch*`, `tests/cases/*net_poll*`, `tests/link/net_http3_server*/**`, `tests/link/net_webtransport*/**`, `tests/runtime-budgets.js`, `docs/{wp7-runtime,LANGUAGE,AI,RUN_UNDER_NODE,IR_COOKBOOK,wp79-windows-target}.md`, `docs/cookbook/builtin-net-*`, `docs/guide/using-nish/{networking,cross-compiling,datagram-server}.md`, `docs/security/{http3,quic,webtransport,runtime,net-uring}.md`

Raced on S14's rig, in the layout and build S14 chose, one change at a time.

| Choice | Candidates |
| --- | --- |
| Sending | one `udpSendTo` a connection, as now; one `udpSendBatch` for every connection after the tick |
| Receiving | `udpRecvFrom` with GRO, as now; `udpRecvBatch` without GRO, since the batch call does not report a coalesced run's segment size |
| Waking | `pollWait` in milliseconds; the same, then polling without sleeping for the last millisecond; a new `pollWaitUs` over `epoll_pwait2` |
| Connection buffers | as they are; sized for datagrams and one stream, where a program sends no others (about 44 KB of each connection is stream buffers) |

- **Batching has to prove itself.** `bench/README.md` measured `udpRecvBatch` at 1.28x on loopback, and `udpSendBatch` at 1.06x, inside the noise. With encryption around it the gain may be smaller still.
- **ECN must survive.** `udpSendTo` marks each flight and `udpRecvFrom` reports the marks. The batch calls do neither, so a batch that wins without ECN has only won half: the stage adds the argument to the builtin, measures again, and keeps the batch only if it still wins. Darwin and Windows keep the single calls, since a segmented batch is refused there.
- **It would be a library change.** [`std/net/http3-server.ts`](../../std/net/http3-server.ts) sends each connection's flight with its own call. One tick has an answer ready for every client at once, and `udpSendBatch` takes 64 messages a system call, each with its own segment size. Every HTTP/3 user would get it, so its request benches may not get slower.
- **A new builtin only if it wins.** `pollWaitUs` ships with everything a builtin needs here (golden, native round trip, negative test, language rule, guide), and falls back to `epoll_wait` where the kernel has no `epoll_pwait2`. If polling for the last millisecond wins at a full core, no builtin is added.
- **io_uring for UDP** is raced only if the profile of the winner still spends more than a fifth of its time in system calls; `nish:net` has no UDP ring today, so it would be its own stage.
- **The guide page** on a fixed-tick datagram server is written here, once the whole set is chosen, with a profile of the winner that names what is left.

## WP111 S17 — std/ui drawn over a 3D frame

**Owns:** `std/ui/paint-pass.ts`, `std/ui/app.ts`, `std/gfx/**`, `runtime/gfx/**`, `std/gpu/sys.ts`, `runtime/page-gfx*`, `tests/gfx/**`, `docs/security/gfx.md`, `docs/guide/using-nish/gfx-games.md`

**Blocked by** WP92 S14 (#2436), whose display list, shader and atlas this draws with, and by S5 and S7. WP92 is a separate plan with its own run, so this stage waits for it and holds nothing else up.

WP92's GPU painter makes its own device through `std/gpu`. A `nish/gfx` program's frame is on another device, and textures and passes do not cross devices. So the same display list needs a second way out: recorded into the pass tables, like the rest of the frame.

- **`std/ui/paint-pass.ts`** turns the display list into one instance buffer and one instanced draw, in a last `GFX_LOAD_KEEP` pass on the window. It uses WP92's shader and coverage maths, so text looks the same from either painter.
- **A texture a program writes.** Passes can bind targets and storage today, not an atlas. The stage adds one, uploaded only where it changed.
- **Input** goes to the UI first. A click or key it uses does not reach the scene; everything else does. While the pointer is locked, none of it goes to the UI.
- **An unchanged panel costs its draw and nothing else:** no layout, no upload, no garbage.

## Out of scope

- **An application.** No stage builds one; the scene and the echo under `bench/realtime/` are what the pieces are measured on.
- **Other language gaps.** `import { type X }`, `Math.tanh`, `Math.atan` and `Math.asin` are WP107's (#3530). `Infinity` is not a name in Nish, and `1.0 / 0.0` compiles in its place.
- **GPU handle classes kept between calls.** `std/gpu` stays as it is, for one call at a time.
- **Two threads on one module's memory.** S7 keeps each module on one thread. Atomic module storage would be a language change, and nothing here needs it.
- **A server on more than one machine.** One machine's cores are the unit.
- **WebGL 2** and **an HTML bridge** (both dropped by the owner), **`std/ui` itself** (WP92, #2417), **async on wasm32** (WP54), **a native pump** for the socket (#3103) or for datagrams, and **WebTransport streams**.
- **Safari's gaps.** Where WebTransport or pointer lock is missing the state says so. No check runs in Safari.

## Verification

Each stage runs its own line above, and before each push:

```bash
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/security-scope.mjs
node scripts/gen-reference.mjs --check
node examples/break-web/build.mjs --check
node examples/gfx/demos/build.mjs --check
node tests/run.js "gfx checks"
```

S1 adds `node tests/run.js performance` and `WASI_SYSROOT=/usr node tests/run.js wasi`. S15, S3 to S7, S9, S10 and S17 also need CI's `gfx` job, which runs the GPU checks on lavapipe: without an adapter those checks skip, and a skip is not a pass.

The plan is done when every stage's checks pass in CI and `bench/realtime/README.md` has every row filled in, the GPU row from a named machine.
