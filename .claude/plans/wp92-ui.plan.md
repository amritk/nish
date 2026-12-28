---
name: WP92 — std/ui, a signals-driven UI library on std/gfx
overview: std/ui keeps its state in a fine-grained signals graph (a port of alien-signals as std/signals) whose derivations, effects and handlers are top-level functions over a typed per-node context, and builds on it a retained widget library — flexbox layout, TrueType text, a CPU reference painter then a GPU SDF renderer, input and focus, DTCG design tokens, scrolling lists, text input, a game HUD pack and accessibility — that redraws only what a signal write dirtied, within a 240 Hz frame budget.
priority: 280
labels: [ready]
issue: 2417
stages:
  - id: s1-design
    title: WP92 S1 — the signals design note
    goal: docs/wp92-signals.md settles the graph, the Rt, Signal, Store and bridge API, memory, the dirty-marking rules and the four scenarios, each with a compiled sketch or a measurement
    verification: 'node docs/check-links.mjs && npm run lint && for f in docs/wp92-signals/*.ts; do build/seed/bin/nish run "$f" || exit 1; done'
    issue: 2418
    todos:
      - id: s1-note
        content: Write docs/wp92-signals.md — algorithm, API, memory, dirty rules, scenarios, rejected models — see WP92 S1
        status: completed
      - id: s1-sketches
        content: Re-run the probe sketches and the dispatch bench on the current seed and record each result in the note — see WP92 S1
        status: completed
  - id: s2-signals
    title: WP92 S2 — std/signals, the reactive runtime
    goal: std/signals.ts ships Rt, Signal, Store with computeds, effects and handlers, batch, effect scopes and dispose, ported from alien-signals with its notice, and the ported tests pass natively
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js signals && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2419
    todos:
      - id: s2-graph
        content: Add std/signals.ts — Rt with the flat link arrays, flags, propagate, checkDirty, batch and the effect queue — see WP92 S2
        status: completed
      - id: s2-store
        content: Add Signal and Store in std/signals.ts — typed contexts, function columns, cut-off, handlers as nodes, scopes and dispose, each derivation and handler passed as an argument typed through Derive (no staging fields) — see WP92 S2
        status: completed
      - id: s2-notice
        content: Add std/LICENSE-alien-signals, its THIRD_PARTY_NOTICES.md entries and its name in the three release.yml presence gates — see WP92 S2
        status: completed
      - id: s2-tests
        content: Port alien-signals' tests to tests/cases signals programs with the upstream notice, and add the string-growth check — see WP92 S2
        status: completed
      - id: s2-docs
        content: Register signals in src/checker/std-modules.ts, std/README.md and standard-library.md, add docs/guide/using-nish/signals.md with its route, regenerate docs/reference and the goldens — see WP92 S2
        status: completed
  - id: s3-bindings
    title: WP92 S3 — headless UI bindings and dirty marking
    goal: A retained UiNode's chained setters set a plain value, its bind setters take a signal or computed read handle, bindings mark the node layout- or paint-dirty when the value changes, and the four scenarios run headless
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2420
    todos:
      - id: s3-uinode
        content: Add std/ui/node.ts — UiNode with a value setter and a bind setter per property, as the S3 decision settles — see WP92 S3
        status: completed
      - id: s3-dirty
        content: Add std/ui/dirty.ts — the layout and paint dirty queues, the flush order and the requestRedraw hook — see WP92 S3
        status: completed
      - id: s3-scenarios
        content: Add the virtualList, textInput, theme hot-swap and HUD scenario programs to tests/cases and register them as differential goldens — see WP92 S3
        status: completed
      - id: s3-docs
        content: Register ui/node and ui/dirty in src/checker/std-modules.ts, add docs/guide/using-nish/ui.md with its route, regenerate docs/reference and the goldens — see WP92 S3
        status: completed
  - id: s4-gfx-loop
    title: WP92 S4 — std/ui on the std/gfx idle loop
    goal: A std/ui app runs on runApp's wait-for-events mode, sleeping while nothing is dirty and drawing only dirty nodes, natively and in the browser
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js gfx && node scripts/security-scope.mjs && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2421
    todos:
      - id: s4-runner
        content: Connect the std/ui dirty queue to runApp's requestRedraw and idle mode in std/ui/app.ts — see WP92 S4
        status: completed
      - id: s4-examples
        content: Add examples/ui/todos.ts and examples/ui/hud.ts on both backends — see WP92 S4
        status: completed
      - id: s4-docs-security
        content: Register ui/app, extend the ui guide page and docs/reference, and name std/ui/app.ts in docs/security/gfx.md's scope — see WP92 S4
        status: completed
  - id: s5-direct-api
    title: WP92 S5 — passing derivations directly (folded into S2)
    goal: Folded into S2, because WP93 S1 (#2410) shipped in 0.73.0 before S2 started — Store's methods take the derivation or handler as an argument from the first release, so no staging fields and no breaking change exist
    verification: S2's programs use only the direct form, and no staging field appears in std/signals.ts or the guide page
    issue: 2422
    todos:
      - id: s5-api
        content: Cancelled — S2 ships the direct form, typed through Derive, from the start — see WP92 S5
        status: cancelled
      - id: s5-docs
        content: Cancelled — the tests, examples and guide page are written in the direct form by S2 — see WP92 S5
        status: cancelled
  - id: s6-layout
    title: WP92 S6 — flexbox layout
    goal: std/ui/layout.ts lays out the UiNode tree by the CSS flexbox algorithm over flat per-node arrays, re-laying out only the dirty subtrees the S3 flush hands it, and replaces the S3 layout stub
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_layout && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check && node bench/ui-layout/run.mjs'
    issue: 2428
    todos:
      - id: s6-engine
        content: Add std/ui/layout.ts — the flexbox algorithm over flat f64 arrays, with a measure hook for text and images — see WP92 S6
        status: completed
      - id: s6-incremental
        content: Wire std/ui/dirty.ts to the layout pass so only dirty subtrees up to the nearest fixed-size box re-run — see WP92 S6
        status: completed
      - id: s6-fixtures
        content: Port a set of Taffy's flexbox fixtures to tests/cases/ui_layout_*.ts with the upstream MIT notice and THIRD_PARTY_NOTICES.md rows — see WP92 S6
        status: completed
      - id: s6-bench
        content: Add bench/ui-layout and its docs/BENCHMARKS.md table — see WP92 S6
        status: completed
      - id: s6-docs
        content: Register ui/layout, add the layout section to docs/guide/using-nish/ui.md, regenerate docs/reference and the goldens — see WP92 S6
        status: completed
  - id: s7-paint-cpu
    title: WP92 S7 — the display list and the CPU reference painter
    goal: Paint turns dirty nodes into a backend-neutral display list, and a CPU painter renders it into a nish/term-pixels Framebuffer with the same signed-distance maths the GPU shader will use, redrawing only the damaged rects
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js ui_paint && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2429
    todos:
      - id: s7-display-list
        content: Add std/ui/display-list.ts — rect, rounded rect, border, linear gradient, box shadow, clip push and pop, glyph run and image ops in flat arrays — see WP92 S7
        status: completed
      - id: s7-paint
        content: Add std/ui/paint.ts — the walk from dirty nodes to display-list ops and the damage-rect union — see WP92 S7
        status: completed
      - id: s7-cpu
        content: Add std/ui/paint-cpu.ts — SDF coverage for each op into a nish/term-pixels Framebuffer, clipped to the damage rect — see WP92 S7
        status: completed
      - id: s7-goldens
        content: Add tests/ui-pixels with one golden image per op and a section ui_paint in tests/suite/gfx.js that compares them — see WP92 S7
        status: completed
      - id: s7-docs
        content: Register the paint modules, add the painting section to docs/guide/using-nish/ui.md, regenerate docs/reference and the goldens — see WP92 S7
        status: completed
  - id: s8-text
    title: WP92 S8 — TrueType fonts, the glyph atlas and text layout
    goal: A pure-Nish TrueType parser and coverage rasterizer fill a per-size glyph atlas, and std/ui/text.ts lays out Latin text with kerning, line breaking and ellipsis as a layout measure function
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js font_ && node tests/run.js ui_ && bash scripts/fuzz.sh --build ttf && bash scripts/fuzz.sh --smoke && node scripts/security-scope.mjs && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2430
    todos:
      - id: s8-ttf
        content: Add std/font/ttf.ts — head, hhea, maxp, cmap 4 and 12, loca, glyf (simple and composite), hmtx, kern and GPOS pair kerning, bounded against the file length — see WP92 S8
        status: completed
      - id: s8-raster
        content: Add std/font/raster.ts — quadratic outlines to a signed-area coverage bitmap — see WP92 S8
        status: completed
      - id: s8-atlas
        content: Add std/ui/atlas.ts — a per-size shelf-packed alpha atlas keyed by glyph id and size, with eviction — see WP92 S8
        status: completed
      - id: s8-layout
        content: Add std/ui/text.ts — UTF-8 to glyph runs, kerning, greedy line breaking at spaces and hyphens, ellipsis, and the S6 measure hook — see WP92 S8
        status: completed
      - id: s8-fuzz
        content: Add tests/fuzz/targets/ttf.ts with a corpus — see WP92 S8
        status: completed
      - id: s8-font-licence
        content: Check in the fixture font under tests/fonts with its licence text and its THIRD_PARTY_NOTICES.md row — see WP92 S8
        status: completed
      - id: s8-docs
        content: Register the font and text modules, add docs/guide/using-nish/ui-text.md with its route, regenerate docs/reference and the goldens — see WP92 S8
        status: completed
  - id: s9-input-controls
    title: WP92 S9 — input routing, focus and the basic controls
    goal: Pointer and keyboard events from std/gfx reach the right node through hit testing, focus moves by Tab and pointer, and text, button, checkbox, toggle, slider and image controls ship as UiNode builders with their state in signals
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js gfx && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2431
    todos:
      - id: s9-hit
        content: Add std/ui/events.ts — hit testing over laid-out rects and clips, pointer capture, hover and pressed signals, wheel and key dispatch — see WP92 S9
        status: pending
      - id: s9-focus
        content: Add std/ui/focus.ts — the focus signal, Tab and Shift-Tab order, focus ring paint, and keyboard activation — see WP92 S9
        status: pending
      - id: s9-controls
        content: Add std/ui/controls.ts — text, button, checkbox, toggle, slider and an RGBA image control — see WP92 S9
        status: pending
      - id: s9-tests
        content: Add tests/cases/ui_input_*.ts scenario programs driven by synthetic events — see WP92 S9
        status: pending
      - id: s9-example-docs
        content: Add examples/ui/controls.ts, the controls section of the ui guide page, regenerate docs/reference and the goldens — see WP92 S9
        status: pending
  - id: s10-png
    title: WP92 S10 — std/png, decoding images for the image control
    goal: std/png.ts decodes PNG files to RGBA8 on std/compress/zlib, so the image control takes a file as well as raw pixels
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js png_ && node tests/run.js ui_ && bash scripts/fuzz.sh --build png && bash scripts/fuzz.sh --smoke && node scripts/security-scope.mjs && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2432
    todos:
      - id: s10-decoder
        content: Add std/png.ts — chunks with CRC, IHDR, PLTE, tRNS, IDAT through std/compress/zlib, the five filters, every colour type and bit depth, and Adam7 — see WP92 S10
        status: pending
      - id: s10-tests
        content: Add tests/cases/png_*.ts over the PNG suite images and tests/fuzz/targets/png.ts — see WP92 S10
        status: pending
      - id: s10-docs
        content: Register png, add it to the image section of the ui guide page and standard-library.md, regenerate docs/reference and the goldens — see WP92 S10
        status: pending
  - id: s11-theme
    title: WP92 S11 — Theme, DTCG design tokens and the token importer
    goal: Every control reads its styles from a Theme signal, themeFromTokens builds a Theme from a W3C DTCG token file at run time, and a std program, std/ui/import-tokens.ts, run as nish run nish/ui/import-tokens, generates a typed Theme preset module from the same file
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node examples/break-web/build.mjs --check && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2433
    todos:
      - id: s11-theme-presets
        content: Add std/ui/theme.ts — the Theme class, its default light and dark presets, and the controls reading it through a Signal of Theme — see WP92 S11
        status: pending
      - id: s11-tokens
        content: Add std/ui/tokens.ts — themeFromTokens over nish/json-value, alias resolution, type inheritance and a Result naming the bad token — see WP92 S11
        status: pending
      - id: s11-cli
        content: Add the token importer as a standalone Nish program run with nish run, generating a typed preset module — see WP92 S11 and its decision
        status: pending
      - id: s11-tests
        content: Add tests/cases/ui_tokens_*.ts and a tests/suite/ check that the generated module equals the run-time Theme — see WP92 S11
        status: pending
      - id: s11-docs
        content: Add docs/guide/using-nish/ui-theming.md with its route and the importer's command line, and regenerate the reference pages — see WP92 S11
        status: pending
  - id: s12-scroll
    title: WP92 S12 — scroll containers and virtualList
    goal: A scroll container clips and offsets its child by a scroll signal driven by wheel, drag and keys, and virtualList lays out and paints only the rows in view by recycling row nodes through setCtx
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check && node bench/ui-scroll/run.mjs'
    issue: 2434
    todos:
      - id: s12-container
        content: Add std/ui/scroll.ts — the scroll signal, clip, wheel and drag, keyboard paging, momentum and the scrollbar — see WP92 S12
        status: pending
      - id: s12-vlist
        content: Add std/ui/virtual-list.ts — fixed and measured row heights, overscan, row recycling through setCtx and a scroll-to-index — see WP92 S12
        status: pending
      - id: s12-tests-bench
        content: Add tests/cases/ui_scroll_*.ts and bench/ui-scroll with its docs/BENCHMARKS.md table — see WP92 S12
        status: pending
      - id: s12-docs
        content: Add the scrolling and lists section to the ui guide page, regenerate docs/reference and the goldens — see WP92 S12
        status: pending
  - id: s13-text-input
    title: WP92 S13 — textInput, the clipboard and IME
    goal: A single- and multi-line textInput edits its text in place in S1's text slot with cursor, selection, word moves, a byte-bounded undo and a password mask, and takes text from the OS clipboard and from IME composition on both backends
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js gfx-demos && node scripts/security-scope.mjs && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2435
    todos:
      - id: s13-widget
        content: Add std/ui/text-input.ts — the in-place text slot, cursor and selection signals, code-point moves, word moves, byte-bounded undo and redo, password mask and scrolling — see WP92 S13
        status: pending
      - id: s13-shim
        content: Add text-input, text-editing, input-area and clipboard calls to runtime/gfx/nish-gfx.c and the browser host, and their std/gfx wrappers — see WP92 S13
        status: pending
      - id: s13-security
        content: Record the clipboard and IME inputs in docs/security/gfx.md with their bounds and failing checks, and update its index row — see WP92 S13
        status: pending
      - id: s13-tests
        content: Add tests/cases/ui_text_input_*.ts and the shim checks in tests/suite/gfx.js — see WP92 S13
        status: pending
      - id: s13-docs
        content: Add the textInput section to docs/guide/using-nish/ui-text.md, regenerate docs/reference and the goldens — see WP92 S13
        status: pending
  - id: s14-gpu
    title: WP92 S14 — the GPU renderer and the 240 Hz budget
    goal: The display list renders on std/gpu as instanced quads through one SDF uber-shader and the glyph atlas in a few draw calls, matches the CPU painter within a stated tolerance, and a reference scene's layout plus encode fits the 240 Hz CPU budget
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js gfx && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check && node bench/ui-frame/run.mjs'
    issue: 2436
    todos:
      - id: s14-renderer
        content: Add std/ui/paint-gpu.ts — the instance buffer ring, batching by texture, scissor clips and atlas upload — see WP92 S14
        status: pending
      - id: s14-shader
        content: Add std/ui/ui-shader.ts — the WGSL uber-shader as a string constant, for rounded rect, border, gradient, shadow, glyph and image — see WP92 S14
        status: pending
      - id: s14-compare
        content: Add the GPU-against-CPU pixel comparison to tests/gfx.js with its tolerance — see WP92 S14
        status: pending
      - id: s14-bench
        content: Add bench/ui-frame, its reference scene, and its docs/BENCHMARKS.md table — see WP92 S14
        status: pending
      - id: s14-docs
        content: Make std/ui/app.ts choose the GPU painter, add the renderer and present-mode section to the ui guide page, regenerate docs/reference and the goldens — see WP92 S14
        status: pending
  - id: s15-hud
    title: WP92 S15 — the game HUD pack
    goal: std/ui/hud.ts ships bars, a radial cooldown, a minimap frame, floating damage numbers, toasts, a crosshair and safe-area anchors that draw over a game's frame in continuous mode
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js gfx && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2437
    todos:
      - id: s15-widgets
        content: Add std/ui/hud.ts — bar, radial cooldown, minimap frame, damage numbers, toast stack, crosshair and anchors — see WP92 S15
        status: pending
      - id: s15-tests
        content: Add tests/cases/ui_hud_*.ts and pixel goldens for each widget — see WP92 S15
        status: pending
      - id: s15-example-docs
        content: Extend examples/ui/hud.ts, add docs/guide/using-nish/ui-hud.md with its route, regenerate docs/reference and the goldens — see WP92 S15
        status: pending
  - id: s16-a11y
    title: WP92 S16 — the accessibility tree
    goal: Every control publishes a role, a name, a value, its states and its actions to an accessibility tree that follows the signals graph, and the platform's assistive technology can read and act on it
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js ui_ && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js gfx-demos && node scripts/security-scope.mjs && node tests/run.js third-party-licence && node tests/run.js instruction-coverage && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/gen-reference.mjs --check'
    issue: 2438
    todos:
      - id: s16-tree
        content: Add std/ui/a11y.ts — the node table, updates from bindings, and focus and action routing — see WP92 S16
        status: pending
      - id: s16-backend
        content: Add the AccessKit backend through accesskit-c in scripts/fetch-gfx.sh and the shim, the browser ARIA mirror, and the security record row — see WP92 S16
        status: pending
      - id: s16-docs
        content: Add the accessibility section to the ui guide page, regenerate docs/reference and the goldens — see WP92 S16
        status: pending
  - id: s17-demos
    title: WP92 S17 — std/ui demos on the demo site
    goal: demos.nishlang.com shows four std/ui demos beside the gfx ones, each with a card, a screenshot and its own address, and the ui guide pages link to them
    verification: 'npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node examples/gfx/demos/build.mjs --check && node tests/run.js gfx-demos && node tests/run.js gfx'
    issue: 3821
    todos:
      - id: s17-demos
        content: Add the ui-todos, ui-controls, ui-list and ui-hud demos to examples/gfx/demos with their gallery entries and screenshots, and rebuild demos/ — see WP92 S17
        status: pending
      - id: s17-tests
        content: Extend tests/gfx-demos/check.mjs and add tests/gfx/checks/ui-demos.js with its mutants — see WP92 S17
        status: pending
      - id: s17-docs
        content: Link the demos from the ui, ui-hud and games guide pages, and list them in docs/wp89-gfx.md — see WP92 S17
        status: pending
---

# WP92 — std/ui

## Context

std/ui is planned on WP89's std/gfx (#2235). WP89's frame model ([docs/wp89-gfx.md](../../docs/wp89-gfx.md) §4) is a game loop: every frame runs `step` (at most 8), `update(dt)` and `draw(alpha)`, and nothing tracks what changed. Nish has no GC, and module constants hold only numbers, booleans, strings and literal number arrays (a `new Array<App | null>(1)` root slot compiles). WP93 (#2409) shipped in 0.73.0 the two constructs this plan first waited for: generic function-type aliases (S1, #2410), so a `Store<C>` method can take and store a `Derive<C, T>`, and inline-environment closures that capture `const`s and parameters (S4, #2413; a `let` capture is NL2889). Both forms allocate nothing per derivation ([docs/wp93-closures.md](../../docs/wp93-closures.md) §2 and its S5 cost section).

**Confirmed understanding.**
- **Goal:** settle how a std/ui app holds and changes state and how widget events reach it, with one spelling for a derivation (the S1 decision). The model is signals: a retained tree, fine-grained updates and event-driven redraw, after [amritk/niv](https://github.com/amritk/niv) (alien-signals plus DOM bindings).
- **In scope:**
  - std/signals, a port of alien-signals' push-pull algorithm;
  - its explicit-runtime API, with each derivation passed directly (WP93 S1 has shipped, so there are no staging fields);
  - how signal writes mark retained UI nodes layout- or paint-dirty;
  - the wait-for-events loop mode WP89 S8 and S9 shipped (`requestRedraw()` in `std/gfx/clock.ts`).
- **Done when:** the design note settles the model, std/signals passes the ported alien-signals tests, the four scenarios (virtualList, textInput, Theme.fromTokens hot-swap, a game HUD) run headless with correct dirty sets, and a UI app idles on the gfx loop.

**Ordering.** WP92 sits after WP51 (priority 40), WP89 (260) and WP93 (#2409, 270), at 280. WP89 (#2235) is closed, with S5, S7, S8 and S9 (#2240, #2242, #2243, #2244) done, and WP93's stages S1 to S5 (#2410 to #2414) are closed, so no WP92 stage now waits on another plan. S5 is folded into S2. WP92 S2 is the std/signals port that WP93's parent issue calls "a separate plan".

**Confirmed understanding, the widget library (S6 to S16).**
- **Goal:** the layout, text, painting and widgets of std/ui, as stages on top of the state model above (S1 to S5) and WP89's std/gpu and std/gfx, adapting the "nish-ui" roadmap (FrameArena, flexbox, SDF, text, input, controls, theme tokens, virtualList, textInput, a HUD pack, 240 Hz and above) to this repository's rules.
- **In scope:**
  - flexbox layout;
  - a backend-neutral display list, painted first by a CPU reference rasterizer with pixel goldens, then by a GPU SDF renderer on std/gpu checked against it;
  - a pure-Nish TrueType parser with a coverage atlas and simple Latin text layout;
  - input routing, focus and the basic controls (text, button, checkbox, toggle, slider, image);
  - PNG decoding for the image control;
  - DTCG design tokens, at run time through `themeFromTokens` and as code through `nish run nish/ui/import-tokens`;
  - scroll and virtualList;
  - textInput with the clipboard and IME;
  - the game HUD pack;
  - accessibility.
- **Out of scope:** complex shaping (ligatures, bidi, complex scripts), mobile, JSX, and a second spelling for a derivation (the S1 decision picks one).
- **Done when:** every stage's goldens and pixel tests pass, the GPU renderer matches the CPU painter within its stated tolerance, and `bench/ui-frame` records a reference scene's layout plus encode against a 0.5 ms CPU target per 240 Hz frame.

**Ordering of S6 to S16.** The chain is S6, S7, S8, S9, then S10 and S11, then S12, S13, S14, S15 and S16. S6 needs S3. S7 to S13 run headless or on the CPU painter. S14 uses WP89 S5, S7, S8 and S9, all closed. Each stage names the earlier WP92 stage it builds on.

## Approach

### The model: signals over typed per-node contexts

A derivation, effect or handler is a **function over a typed context**, `(t: Todo) => string`, passed to the `Store` method that creates its node. A capturing closure is not a second documented spelling (decided on #2418); the plan is written in its default, the context form only. A **direct binding** (`ui.checkbox().checked(t.done)`) needs no function at all. Three pieces carry it:

| Piece | What it is | Why |
| --- | --- | --- |
| `Rt` | One per app, not generic. Holds flat `i32` arrays: flags, dependency and subscriber links, the owning store of each node, the node's index in that store. Also the active subscriber, the batch depth, the effect queue and `updaters: Array<Updater \| null>`. | The graph is one scheduler over every node. It is passed explicitly because a module constant cannot hold an object. `Signal<T>` keeps its `Rt`. |
| `Store<C>` | A table per context type. Holds `ctx: C[]`, one function column (`Derive<C, T>`, WP93 S1's generic function-type alias) and one value column per value kind (string, boolean, i32, f64, handler), and the cached values. | It keeps a node's context typed. No key lookup can go stale when a list row is removed. |
| bridge | One top-level function per store, `(rt: Rt, i: i32): boolean => APP[0].perTodo.update(i)`, reached through a module-private root slot `const APP = new Array<App \| null>(1)`. | `Rt` dispatches without generics. A method cannot be referenced (WP51 §2.2), so the bridge stands in for `store.update`. |

**A write, step by step:**
1. `t.done.set(true)` marks its subscribers Dirty or Pending and queues the effects.
2. The flush calls each dirty node's bridge, which calls `store.update(i)`, which re-runs the function on `ctx[i]`.
3. **Cut-off:** an unchanged value stops propagation there.
4. A changed value reaches its binding, which marks its UiNode layout-dirty or paint-dirty (S3).
5. The flush ends with one `requestRedraw()`.

**The app:**

```ts
class Todo {
  title: Signal<string>
  done: Signal<boolean>
}

const rowLabel = (t: Todo): string =>
  t.done.get() ? `[x] ${t.title.get()}` : `[ ] ${t.title.get()}`
const toggle = (t: Todo): void => t.done.set(!t.done.peek())

class App {
  rt: Rt
  perTodo: Store<Todo>
}
const APP = new Array<App | null>(1)
const updateTodo = (rt: Rt, i: i32): boolean => {
  const a = APP[0]
  if (a === null) return false
  return a.perTodo.update(i)
}

const todoRow = (a: App, t: Todo): UiNode =>
  ui.row().gap(8).padding(4)
    .child(ui.checkbox().bindChecked(t.done.ref))
    .child(ui.text().bindText(a.perTodo.computedStr(t, rowLabel)))
    .child(ui.button("x").onClick(a.perTodo.handler(t, toggle)))
```

The direct form compiles on 0.73.0: a generic `Store<C>` method taking `f: Derive<C, string>` and storing it in a field runs (sketch a11 below).

**Chaining stays.** A value setter (`.gap(8)`) sets a plain value. A bind setter (`.bindText(r)`) takes a read handle and creates a binding. Nish has no unions or overloads, so one setter cannot take all three forms; the S3 decision settles the names. `.onClick(h)` takes a handler node.

**Mapping from the libraries the request named.**
- A jotai atom is a `Signal`.
- A pinia store's getters are a `Store`'s computeds.
- A zustand store is the app class holding signals, with its actions as top-level functions over it.

None of the three needs a closure once a derivation is a function over a context.

### Rejected models

| Model | Why not |
| --- | --- |
| (a) Immediate mode: rebuild the tree each frame, query clicks by id | It burns CPU while idle. Scroll offsets, cursors and focus still need id-keyed side storage that outlives a per-frame arena. Every frame re-lays out everything. |
| (b) Function references plus one app state and an `i32` key | It works today, and was first chosen, then replaced. A key goes stale when a row is removed, and a whole-state parameter gives no fine-grained invalidation. Per-node typed contexts keep (b)'s dispatch and drop both problems. |
| (c) Elm-style `Msg` queue into one `update(state, msg)` | It works today, but every message invalidates the whole view, so it needs a diff to find what changed. The signals graph knows what changed. |
| (d) Retained widget state the library owns | Kept, as signals inside widgets: textInput's cursor and virtualList's scroll offset are `Signal`s the widget owns, in the same graph. |
| (e) Dirty tracking or idle redraw instead of reactivity | Kept as the loop mode, not as the state model. Signals produce the dirty set, and idle mode consumes it. |

### The widget library: what the roadmap became here

| Roadmap item | Here | Why |
| --- | --- | --- |
| `FrameArena` reset each frame | flat arrays per node and a display list rebuilt per dirty node; buffers reused, never freed per frame (S7, S14) | the tree is retained (rejected model (a)), so only dirty ranges are rebuilt |
| `///` TypeDoc | `/** */` doc comments with `@param` and `@returns`, checked by `node scripts/gen-reference.mjs --check` | this repo's rule for every public std/ declaration |
| `.flexCol().p(16)` builder | camelCase setters with Tailwind's vocabulary (`.flexCol()`, `.padding(16)`, `.itemsCenter()`), one per property value, with a bind setter where a property can follow a signal (S3, S6) | method names are vocabulary, not code, so nothing is copied |
| MSDF text | a coverage atlas per pixel size (S8) | no MSDF generator to port under an allowed licence, and per-size coverage is exact at 1x and 2x |
| SDF uber-shader, 1 to 3 draw calls | S14, with S7's CPU painter computing the same maths as its reference | pixel goldens run in CI without a GPU |
| `nish run nish/ui/import-tokens` | S11's importer, `std/ui/import-tokens.ts`, importing `std/ui/tokens.ts` (the S11 decision) | one resolver, so the generated preset and `themeFromTokens` cannot disagree, and the compiler binary does not grow |
| 240 Hz and above | WP89 S9's present modes, and `bench/ui-frame` against 0.5 ms | the frame rate is the display's, and the CPU cost is what std/ui controls |

Flexbox is written from the W3C specification, and Taffy's MIT fixtures, ported with their notice, are its goldens. Fonts and PNGs are untrusted bytes, so both parsers are `--deny-panics` clean and fuzzed.

### What closures change

Nothing in the graph. WP93 S4 (#2413) shipped inline-environment closures in 0.73.0, and WP93 S5 (#2414) ran the signals shape both ways: `tests/cases/closure_signals.ts` (the context form) and `tests/cases/closure_signals_inline.ts` (the closure form). Neither allocates per derivation; the closure form measured 1.809 ns per derivation against the context form's 1.778 ([docs/wp93-closures.md](../../docs/wp93-closures.md), S5 cost section). A capturing arrow typed as `Derive<C, T>` is accepted wherever a `Derive<C, T>` is (sketch q3), so one `Store` API admits both unless the S1 decision restricts it.

### Facts the sketches established (seed 0.73.0)

Re-probed on 2026-12-21 with `build/seed/bin/nish run` (0.73.0). The first table was taken on 0.44.0; the rows WP93 changed are marked.

| Sketch | Result on 0.73.0 |
| --- | --- |
| a1: a generic type alias `type F<C> = (c: C) => string` | compiles and runs (WP93 S1; on 0.44.0 the validator refused it) |
| a2: an inline function type on a method parameter | NL2338 still: use an alias |
| a3: a generic factory storing an inline-typed function parameter | NL2334 still: use an alias |
| a11: `Store<C>.computedStr(c, f: Derive<C, string>)` storing `f` in a field, then calling it | compiles and runs: the direct form, with no staging field |
| a4: an arrow capturing a `const`, stored in a field | compiles and runs (WP93 S4; NL2731 on 0.44.0) |
| q3: a capturing arrow passed as `Derive<Todo, string>` to that method | compiles and runs |
| b1: an arrow capturing a `let` | NL2889 |
| a5: a capture-free arrow in value position | compiles (NL2336 on 0.44.0) |
| a8, a9: a parameter typed `i32 \| Sig`, or overload signatures over `i32 \| string` | refused: "Union types other than `T \| null` are forbidden" |
| q2: a method as a function reference (`s.get`) | refused: "a function reference names a top-level function, and a method needs its receiver" |
| q4: a module constant holding an object | refused: a module constant is a number, boolean, string or literal number array |
| p1: a `const APP = new Array<App \| null>(1)` root slot, written and read | compiles and runs, with no `--allow-panics` (#2391 shipped) |
| JSX | parse error |
| `Store<C>` plus a bridge, with cut-off; chained `UiNode` setters | compiled and ran on 0.44.0; S1 re-runs them |

The entry module needs `export const main`.

**Dispatch cost (seed 0.44.0, to be re-run by S1).** 1024 nodes, 200k rounds, native `-O2`:
- direct call: 0.100 s, 0.49 ns per call;
- through a reference, a 1-member set: 0.188 s, 0.92 ns;
- through a reference, a 4-member set: 0.178 s, 0.87 ns.

So a stored reference costs about 1.8 to 1.9 times a direct call. A bridge adds a second indirect call per update, still under 2 ns per node.

**String growth.** A fresh string written into long-lived storage on every update grows without bound: 76 MB at 1,000 updates, 862 MB at 20M (`m2.ts`). A string computed therefore needs an in-place text slot or a region per node (S1 decides which, by measurement).

## WP92 S1 — the signals design note

**Owns:** `docs/wp92-signals.md`, `docs/wp92-signals/**` (new)

**Done when:** Every sketch in docs/wp92-signals/ compiles and runs under build/seed/bin/nish run, each refused spelling is quoted in the note with the code the compiler gave, the string-growth figure is re-measured, and node docs/check-links.mjs passes.

Write `docs/wp92-signals.md`, the spec S2 to S5 build from. It answers these, each with a compiled sketch or a figure. `docs/wp92-signals/` holds only sketches that compile and run, because the stage's verification loops over it; a spelling the note shows being refused is quoted in the note, with its diagnostic code.

- **Algorithm.** It ports alien-signals 3.2.1's `createReactiveSystem`: `link`, `unlink`, `propagate`, `checkDirty`, `shallowPropagate` and the batch. The flags are None 0, Mutable 1, Watching 2, RecursedCheck 4, Recursed 8, Dirty 16, Pending 32, HasChildEffect 64. Links are nodes in flat `i32` arrays (dep, sub, prevDep, nextDep, prevSub, nextSub) with a free list, in place of JS objects.
- **API:**
  - `Rt`, `Signal<T>` (`get`, `set`, `peek`);
  - `Store<C>`'s `computedStr`, `computedBool`, `computedI32` and `computedF64`, plus `effect`, `handler`, `update`, `read` and `setCtx`, each taking its context and its `Derive<C, T>` function directly;
  - the read handle a bind setter takes (S3's decision), held by its `Signal` or computed node and created once with it, never per call;
  - the bridge and root slot an app writes per store;
  - `batch`;
  - effect scopes and `dispose`.
- **Misuse** (the owner's panic policy on #2417: std keeps no `misuse`). The note gives the signature that answers each case, and S2 builds it:
  - `signal`, `computed` and `effect` each return their own handle type, and every call takes one, so a wrong kind or a made-up id cannot be written.
  - A handle from another runtime, or one whose node was freed, answers a `Result`, or `false` or an error code where the call already returns one. A freed slot that has been reused must not answer for the old handle, so the note says how a stale handle is told apart, and what that costs on a read.
  - Disposing a node twice is defined and answers `false`.
  - The explicit-runtime root owns its graph and closes with `using`.
- **Memory:**
  - A disposed node's slots and links return to free lists.
  - An effect scope owns the nodes created inside it, so disposing a virtualList row frees them.
  - For string computeds, the note chooses a per-node text slot or a region per node. It re-measures `m2` (n = 1,000 and 20M) and gives the figure for each option.
- **Dirty-marking rules (S3):**
  - Layout properties mark the node layout-dirty, and its ancestors up to the nearest fixed-size box. These are gap, padding, width, height, flex, font size, text content, and child lists.
  - Paint properties mark only the node's rect paint-dirty. These are colour, background, opacity, checked and pressed visuals.
  - The flush order:
    1. signal effects;
    2. bindings mark nodes;
    3. layout over the dirty subtrees;
    4. paint over the dirty rects;
    5. one `requestRedraw()`.
- **Scenarios:**
  - **virtualList.** Rows are recycled. The list owns `scroll: Signal<f64>`. `setCtx(i, item)` re-points a row's context and marks it dirty.
  - **textInput.** The widget owns cursor, selection and scroll signals, and its value is an in-place `Text` slot, which this note specifies, that the app binds both ways (S13).
  - **Theme.fromTokens hot-swap.** The theme is a `Signal<Theme>` every style binding reads. A swap is one `set` inside a batch: font tokens mark layout, colours mark paint.
  - **Game HUD.** The game's `step` writes `hp.set(x)`. Cut-off makes an unchanged value free, and the HUD re-lays out only the changed text.
- **Records.** It records the sketch table and the dispatch bench from the Approach. They are re-run on the then-current seed, with the bench's command line and noise band.
- **Rejected models.** It carries the rejected-models table, and what closures change.
- **One spelling.** It records the derivation-form decision below, and the S3 setter-name decision, as rules the S2 and S3 code follows.

### Decided: one spelling for a derivation (#2418)

The owner chose the context form only on 2026-12-21. `computedStr(t, rowLabel)` passes a top-level function over a typed context, which is the measured faster form (1.778 ns a derivation against 1.809 ns, WP93 S5) and keeps the typed per-node context virtualList's `setCtx` needs. A capturing arrow still type-checks where a `Derive<C, T>` is wanted; the guide, the examples and std/ui do not use one, and no `Store` method takes a context-free function.

## WP92 S2 — std/signals, the reactive runtime

**Owns:** `std/signals.ts` (new), `std/LICENSE-alien-signals` (new), `tests/cases/signals_*`, `docs/guide/using-nish/signals.md` (new), `bench/std-signals.*` (new), `.github/workflows/release.yml`

**Done when:** The tests/cases signals programs pass with goldens and llvm-as, the ported alien-signals suite passes under std/testing, the string-growth check stays inside its bound, every misuse case answers a Result or false without a panic, node tests/run.js third-party-licence passes, and node scripts/gen-reference.mjs --check passes.

- **`std/signals.ts`.** The S1 API, ported from alien-signals' `src/system.ts` and `src/index.ts`. The upstream MIT notice ("Copyright (c) 2024-present Johnson Chu") goes at the head of the file.
  - Every index into the link arrays is guarded or proven by `src/analysis/bounds.ts`, so a `--deny-panics` caller can use the module.
  - **The cycle counter.** alien-signals 3.2.1 bumps a module-level `cycle` on every effect run and computed update (`++cycle` in `esm/index.mjs`) and compares it only for equality, to skip a dependency already linked in this run. In JS it is a float; an `i32` would overflow after 2^31 runs, about 36 minutes at a million updates a second, and an unproven `+` is a panic site. It is a `u32`, which wraps by its type, and the note says why a wrapped equality is safe (a collision needs 2^32 runs inside one tracking pass). Every other counter (link and node counts) is bounded by the arrays' lengths and proven by `bounds.ts`.
  - **No `misuse`.** Each handle kind is its own type, a stale or foreign handle answers a `Result` or `false`, a second `dispose` answers `false`, and the explicit-runtime root closes with `using`, as S1's note specifies. A site that needs a constant-bound contract (WP96 S1, #2500) or a compile-time fault check (WP96 S2, #2501) waits for that stage and is named in the PR body.
  - **Direct form.** Each `Store` method takes its context and its `Derive<C, T>` function as arguments (WP93 S1, shipped). There are no staging fields, so S5's breaking change never happens.
- **Licensing** ([.claude/licensing.md](../licensing.md): a port is a copy).
  - Add `std/LICENSE-alien-signals` beside the module, as `std/LICENSE-fdlibm` is.
  - Add its entries in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md), for the module and for the ported tests.
  - Add `std/LICENSE-alien-signals` to the three package presence gates in `.github/workflows/release.yml` (the `for f in ...` lists beside `std/LICENSE-fdlibm`).
  - Check with `node tests/run.js third-party-licence`, which reads those gates.
  - Each ported test file carries the upstream notice. The PR body names the upstream (alien-signals 3.2.1) and says, function by function, whether the port keeps its structure.
- **Tests.** Port alien-signals' test files to `tests/cases/signals_*.ts`, each with `.out` and a golden `.ll`, asserting through `nish/testing`. Add:
  - one program per misuse case S1 settles: a second `dispose` answers `false`, and a handle from another runtime, a freed handle and a freed handle whose slot was reused are each refused without a panic;
  - a negative case that passes one kind of handle where another is wanted, and is refused at compile time;
  - one program that pins cut-off;
  - one that pins the effect order in a batch;
  - one that pins dispose freeing a scope's nodes;
  - the string-growth check from S1, with its bound.

  Register them with `node tests/differential/goldens.js --update`.
- **Docs.**
  - Add `signals` to `stdModuleNames` in `src/checker/std-modules.ts` (a string-only `src/` edit: no new construct, so no freeze issue; run `node tests/run.js wasi` and `node tests/run.js performance`). Add its rows in `std/README.md` and `docs/guide/using-nish/standard-library.md`.
  - Add `docs/guide/using-nish/signals.md` with its route in `scalar.config.json`, showing the Todo example in the context form.
  - Add a public-declaration doc comment for each export, with `@param` and `@returns`.
  - Run `node scripts/gen-reference.mjs` and `node tests/self/goldens.js --update`.
  - Add `DECLARED` entries in a file of its own under `tests/nish-cmp/` if a corpus program's IR moves.

## WP92 S3 — headless UI bindings and dirty marking

**Owns:** `std/ui/node.ts` (new), `std/ui/dirty.ts` (new), `tests/cases/ui_bind_*`, `tests/cases/ui_scenario_*`, `bench/std-ui-node.*` (new)

**Done when:** node tests/run.js ui_ passes, each scenario program asserts which nodes are dirty after each write, an unchanged write marks nothing, and requestRedraw fires once per flush.

- **`std/ui/node.ts`.** `UiNode` with chained setters. Nish has no unions or overloads (sketches a8 and a9), and a computed node id is an `i32` like `.gap(8)`'s value, so one setter cannot take a plain value, a `Signal<T>` and a computed node. Each property gets a value setter (`.text("x")`, `.gap(8)`) and a bind setter (`.bindText(r)`, `.bindGap(r)`) taking a typed read handle that a `Signal` and a computed both expose. A binding records the node and the property kind (layout or paint) as an effect in the node's scope. `.onClick(h)` and `.child(n)` return the node.
- **`std/ui/dirty.ts`.** Two queues, `layoutDirty` and `paintDirty`, deduplicated by a flag per node, and the S1 flush order. The `requestRedraw` hook is a function-reference field the runner sets, and is a no-op headless.
- **Scenarios.** Four programs in `tests/cases/ui_*.ts`: virtualList, textInput, theme hot-swap and HUD. Each writes signals and asserts the exact dirty sets after each flush. One write repeats an unchanged value and asserts an empty set.
- **Docs.**
  - Add `ui/node` and `ui/dirty` to `stdModuleNames`.
  - Add `docs/guide/using-nish/ui.md` with its `scalar.config.json` route, and its row in `standard-library.md`.
  - Regenerate `docs/reference` and the goldens.
  - Register the scenario programs with `node tests/differential/goldens.js --update`.
- No widget set, layout algorithm or painting lands here. Layout and paint are stubs that record what they were asked to do.

### Decided: a value setter and a bind setter (#2420)

The owner chose both on 2026-12-21: `.gap(8)` sets a value and `.bindGap(r: Ref<i32>)` binds one. `Ref<T>` is the read handle a `Signal<T>` holds (`sig.ref`) and a computed returns, made once with its node. A mismatched type is a compile error, and a constant style allocates no graph node.

## WP92 S4 — std/ui on the std/gfx idle loop

**Owns:** `std/ui/app.ts` (new), `examples/ui/todos.ts` (new), `examples/ui/hud.ts` (new), `tests/gfx/checks/ui.js` (new), `tests/cases/ui_app_*`, `docs/security/gfx.md`, `bench/std-ui-app.*` (new)

**Done when:** An example UI app idles at the CPU figure WP89 S9 pins, an input event whose handler sets a signal redraws within one frame, and the HUD example keeps the game loop's rate.

**Builds on** WP89 S8 (#2243) and S9 (#2244), both closed: `requestRedraw()` and the wait-for-events mode are in `std/gfx/clock.ts`, and `bench/gfx-idle` pins the idle-CPU and redraw-latency bounds this stage is judged by.

- **`std/ui/app.ts`.**
  - Sets the runner's `requestRedraw` from the dirty flush.
  - Runs the S3 layout and paint stubs from `draw`.
  - Runs a game HUD on continuous mode, where the game loop already draws every frame.
  - Draws the UI after the game's own pass in the same frame, through one hook S14 keeps when it swaps the painter, so S15 draws over a scene without editing this file.
  - Hands each input event to the app's update. Routing an event to the node under the pointer is S9's.
- **`examples/ui/todos.ts`** (idle mode) and **`examples/ui/hud.ts`** (continuous mode) run natively and in the browser from `tests/gfx/checks/ui.js`, which `tests/gfx.js` runs in the gfx job. Each carries the `// smoke: skip` line every gfx example has, because the `examples` job installs neither SDL3 nor wgpu-native.
- **Docs and scope.**
  - Register `ui/app` in `stdModuleNames` (`src/checker/std-modules.ts`).
  - Add the runner section to `docs/guide/using-nish/ui.md`, and regenerate `docs/reference`.
  - `std/ui/app.ts` reads input events through std/gfx, so name it in [docs/security/gfx.md](../../docs/security/gfx.md)'s scope, which `node scripts/security-scope.mjs` checks. It adds no new reader of the network, terminal or another process.

## WP92 S5 — passing derivations directly (folded into S2)

**Cancelled: folded into S2.** S5 existed to replace S2's staging fields once WP93 S1 (#2410) admitted `type Derive<C, T> = (ctx: C) => T`. WP93 S1 shipped in 0.73.0, before S2 started, and the direct form compiles (sketch a11). S2 ships `computedStr(c: C, f: Derive<C, string>)`, `handler(c: C, f: Derive<C, void>)` and the other kinds from its first release, so a second spelling (staging fields) never ships and no breaking change follows. The bridge stays, because a method still cannot be referenced (sketch q2).

## WP92 S6 — flexbox layout

**Owns:** `std/ui/layout.ts` (new), `std/ui/node.ts`, `std/ui/dirty.ts`, `tests/cases/ui_layout_*`, `tests/cases/ui_bind_*`, `tests/cases/ui_scenario_*`, `tests/cases/LICENSE-taffy` (new), `bench/ui-layout/**` (new), `bench/std-ui-layout.*` (new)

**Done when:** The ported Taffy fixtures pass in tests/cases/ui_layout_*.ts, a dirty-subtree relayout touches only the nodes the scenario names, and bench/ui-layout records a 10k-node full and incremental layout in docs/BENCHMARKS.md.

**Blocked by** WP92 S3 (#2420), which adds `UiNode`, its setters and the layout stub this replaces.

- **`std/ui/layout.ts`.** The flex layout algorithm of CSS Flexible Box Layout Module Level 1, §9, written from the W3C specification.
  - **Properties:**
    - `direction`, with the reverse forms, and `wrap`;
    - `justifyContent`, `alignItems`, `alignSelf` and `alignContent`;
    - `grow`, `shrink` and `basis`;
    - `gap`, for rows and for columns;
    - `padding`, `margin` and border width;
    - `width` and `height`, with their `min` and `max` forms, in pixels, percent or `auto`;
    - `aspectRatio`;
    - absolute position (`top`, `left`, `right`, `bottom`).
  - **Builder names.** The setters use camelCase forms of Tailwind's words: `.flexRow()`, `.flexCol()`, `.gap(8)`, `.padding(16)`, `.itemsCenter()`, `.justifyBetween()`, `.grow(1)`. The property list above names what the engine models; these setters are its only spelling, so there is no `.direction(d)` beside `.flexRow()`, and no `.wFull()` beside `.widthPct(100)` (width is `.width(px)`, `.widthPct(p)` or `.widthAuto()`, one setter per unit). Each has a doc comment with `@param` and `@returns`.
  - **Storage.** Inputs and outputs (`x`, `y`, `w`, `h`) live in flat `f64` arrays indexed by node id, not in per-node objects.
  - **Measure cache.** Each node keeps a small cache from available size to result, so a deep tree is not measured more than once per constraint.
  - **Pixel snapping.** Positions snap to device pixels at the window's scale.
  - **Measure hook.** A switch on node kind:
    - a text node calls S8's measure;
    - until S8 lands, a text node uses std/raster's 5×7 font advance;
    - an image node uses its intrinsic size.
- **Incremental layout.** The S3 flush hands layout its dirty roots, each lifted to the nearest ancestor with a fixed size, as S1's rule says. Only those subtrees re-run. A scenario program asserts which nodes were visited.
- **Fixtures** ([.claude/licensing.md](../licensing.md): ported fixtures are a copy).
  - Port Taffy's flexbox fixtures (DioxusLabs/taffy, `test_fixtures/flex/`, MIT) to `tests/cases/ui_layout_*.ts`, with their Chrome-measured expected rects. The rule is every `flex/` fixture whose styles use only the properties S6 implements, about 100; the PR lists the fixtures skipped and the property each needs.
  - Each file carries Taffy's notice. Add the licence text, verbatim, as `tests/cases/LICENSE-taffy`, a ``### `tests/cases/LICENSE-taffy` `` section with its ```` ```notice ```` fence in `THIRD_PARTY_NOTICES.md`, and one `## Files` row per fixture file, so `node tests/run.js third-party-licence` checks each copy carries the notice.
  - The PR body says which fixtures were taken. It also says the engine follows the specification, not Taffy's code, and compares the two function by function.
- **Bench.** `bench/ui-layout` lays out a 10,000-node tree, then changes one leaf's text and lays out again. Its `docs/BENCHMARKS.md` table names the commit `main` reaches, the noise band and both figures.
- **Docs.** Add `ui/layout` to `stdModuleNames`, the layout section to `docs/guide/using-nish/ui.md`, and regenerate `docs/reference` and the goldens.

## WP92 S7 — the display list and the CPU reference painter

**Owns:** `std/ui/display-list.ts` (new), `std/ui/paint.ts` (new), `std/ui/paint-cpu.ts` (new), `std/ui/app.ts`, `std/ui/node.ts`, `std/ui/dirty.ts`, `tests/ui-pixels/**` (new), `tests/cases/ui_paint_*`, `tests/cases/ui_bind_*`, `tests/cases/ui_scenario_*`, `bench/std-ui-paint.*` (new), `tests/cases/ui_app_*`, `tests/cases/ui_layout_*`, `examples/ui/**`, `tests/gfx/checks/ui.js`, `tests/suite/gfx.js` (the `std/ui` sections), `bench/instructions.json` (the `std-ui-*` rows and their raises), `std/README.md` (the `ui/*` rows), `docs/guide/using-nish/ui.md` (sentences the painter makes untrue), `docs/wp92-signals.md` section 7 (the same), `docs/security/gfx.md` (the "nish/ui/app" section and its rows), `docs/wp10-ci.md` (the sentence that lists the `std/ui` programs)

**Done when:** Pixel goldens for every display-list op match in node tests/run.js ui_paint, a paint-only write repaints only its damage rect, and the S3 paint stub is gone.

**Blocked by** WP92 S6.

- **`std/ui/display-list.ts`.** The ops, in flat arrays (an op code plus `f64` parameters and `u32` colours):
  - rect and rounded rect, with four radii;
  - arc, a ring segment by start and sweep angle (S15's radial cooldown);
  - opacity push and pop, over the ops between them (S15's fading text);
  - border;
  - linear gradient, with up to 4 stops;
  - box shadow;
  - clip push and pop, rounded or not;
  - glyph run;
  - image.

  Each node owns a range of the list, so a paint-dirty node rebuilds only its range.
- **`std/ui/paint.ts`.**
  - Walks the paint-dirty nodes and rebuilds their ranges.
  - Takes the union of each node's old and new rects as damage, merged into at most 8 rects, or the whole window past that.
- **`std/ui/paint-cpu.ts`.** It renders the list into a `nish/term-pixels` `Framebuffer` (opaque `0xRRGGBB` in an `i32[]`, the frame nish/raster draws into), clipped to the damage.
  - **Coverage.** Coverage is the signed distance to a rounded box, clamped to 0.5 minus the distance. The rounded-box distance comes from Inigo Quilez's published `sdRoundBox` formula, cited as an idea.
  - **Borders and shadows.** A border is the difference of two distances. A shadow is the erf-based rounded-rect approximation, cited to its published description.
  - **Blending.** Each op's coverage and alpha are composited over the opaque frame in sRGB space, as browsers blend, so a CSS mock-up matches. Goldens compare RGB.
  - **Shared maths.** S14's shader computes exactly this, which is what makes this painter its reference.
- **Presenting.** Until S14, `std/ui/app.ts` (S4) presents this painter's framebuffer through WP89 S8's `std/gfx/framebuffer.ts`.
- **Goldens.**
  - `tests/ui-pixels/<case>.png` holds one image per op and per clip and damage case.
  - A section, `ui_paint`, in `tests/suite/gfx.js` runs each program, takes its RGBA output and compares it, decoding the golden with `node:zlib`.
  - `--update` rewrites them. They are generated, never edited by hand.
  - `uiProgramsSections` in `tests/suite/gfx.js` picks its programs by the pattern `ui_(app|bind|layout|scenario)_`, so `ui_paint_*` joins it, or no check runs those programs.
- **Docs.** Register the three modules, add the painting section to the ui guide page, and regenerate `docs/reference` and the goldens.

## WP92 S8 — TrueType fonts, the glyph atlas and text layout

**Owns:** `std/font/**` (new), `std/ui/atlas.ts` (new), `std/ui/text.ts` (new), `std/ui/layout.ts`, `std/ui/node.ts`, `std/ui/display-list.ts`, `std/ui/paint.ts`, `std/ui/paint-cpu.ts`, `tests/fuzz/targets/ttf.ts` (new), `tests/fuzz/corpus/ttf/**` (new), `tests/fuzz/regressions/ttf/**` (new), `scripts/fuzz.sh`, `tests/fonts/**` (new), `tests/cases/font_*`, `tests/cases/ui_text_*`, `tests/ui-pixels/**`, `docs/guide/using-nish/ui-text.md` (new), `docs/security/font.md` (new), `bench/std-font.*` (new)

**Done when:** The font parser is proven panic-free and its fuzz target runs in fuzz-smoke, glyph bitmaps match pixel goldens for the fixture font, text measurement goldens pass, and text nodes lay out through the S6 measure hook.

**Blocked by** WP92 S6 (the measure hook) and S7 (the glyph-run op).

**Fonts are untrusted bytes.** Every read is checked against the file's length and returns a `Result`. The module is clean under `--deny-panics`, and a fuzz target runs in CI's `fuzz-smoke` ([tests/fuzz/README.md](../../tests/fuzz/README.md)).

- **`std/font/ttf.ts`.** Parses TrueType outlines:
  - `head`, `hhea`, `maxp` and `hmtx`;
  - `cmap`, formats 4 and 12;
  - `loca` and `glyf`, with composite glyphs and their transforms;
  - `kern` format 0, and `GPOS` lookup type 2 (pair adjustment), formats 1 and 2.

  CFF outlines (`OTTO`) return an error naming them. There is no hinting.
- **`std/font/raster.ts`.** It flattens quadratic outlines and accumulates signed area into an alpha coverage bitmap, with x placed at quarter-pixel offsets.
  - It is written from the published description of signed-area accumulation.
  - The closest upstream is font-rs (Raph Levien, Apache-2.0 or MIT). The PR compares the two function by function, as `.claude/licensing.md` → "Name the closest upstream" asks.
- **`std/ui/atlas.ts`.**
  - A 1024² alpha atlas per pixel size, packed in shelves.
  - Keyed by glyph id, size and offset.
  - Least-recently-used glyphs are evicted by frame stamp.
  - A dirty rect records what changed, for S14's upload.
- **`std/ui/text.ts`.**
  - Decodes UTF-8 to glyph runs, with `.notdef` for a missing glyph, and applies kerning.
  - Breaks lines greedily at spaces and after hyphens, and inside a word longer than the line.
  - Truncates with an ellipsis.
  - Exposes the S6 measure hook. Text nodes emit S7's glyph-run op.
  - Breaking and ellipsis work on code points. UAX #14 and grapheme clusters are out of scope.
- **No font given.** A text node renders in std/raster's 5×7 bitmap font scaled to the size, so a program works before it loads a font.
- **Tests.** Glyph bitmaps and measurements against goldens for a fixture font checked in under `tests/fonts/`, with its licence text beside it and its `THIRD_PARTY_NOTICES.md` row. The fuzz target is `tests/fuzz/targets/ttf.ts`, with a corpus.
- **Docs.** Register `font/ttf`, `font/raster`, `ui/atlas` and `ui/text`. Add `docs/guide/using-nish/ui-text.md` with its route, and regenerate `docs/reference` and the goldens.

### Decided: no bundled font

The owner chose no bundled font on 2026-11-28. `.claude/licensing.md` does not allow OFL-1.1, which covers most UI fonts, and the policy stays as it is. A program loads its own font file, and the 5×7 bitmap font covers the zero-setup case. The fixture font under `tests/fonts/` is one released under an allowed licence (Roboto's 2.x releases were Apache-2.0), or one generated by a test helper.

## WP92 S9 — input routing, focus and the basic controls

**Owns:** `std/ui/events.ts` (new), `std/ui/focus.ts` (new), `std/ui/controls.ts` (new), `std/ui/node.ts`, `std/ui/app.ts`, `examples/ui/controls.ts` (new), `tests/gfx/checks/ui.js`, `tests/cases/ui_input_*`, `tests/ui-pixels/**`, `bench/std-ui-controls.*` (new), `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`, `docs/security/gfx.md`

**Done when:** Headless scenario programs drive synthetic events and assert handler calls, focus order and dirty sets, and examples/ui/controls.ts runs natively and in the browser.

**Builds on** WP92 S8 (the text control). WP89 S8 (#2243), which delivers real events, is closed. The headless scenario programs inject events.

- **`std/ui/events.ts`.**
  - **Hit testing.** A hit test walks the laid-out rects in reverse paint order. It honours clips, and skips a node set with `.pointerEvents(false)`.
  - **Capture.** A pointer down captures the pointer until up.
  - **Handlers.** `.onClick`, `.onPointerDown`, `.onPointerUp`, `.onKey` and `.onWheel` take S2 handler nodes, as `.onClick` does in S3. A handler reads the current event from the app's one event record (`app.event`), which the dispatcher overwrites in place before each call, so it keeps the one-context signature `(c: C) => void` and no event allocates. A handler that keeps an event field copies it out; a test asserts that dispatching 10,000 events allocates nothing.
  - **State signals.** `hovered`, `pressed` and `focused` are `Signal<boolean>` on each interactive node, so a style binding reacts to them.
  - **Scale.** `GfxInput`'s pointer, wheel and window sizes are already device pixels, so the hit test compares them with the laid-out rects through the app's one device-pixel ratio and never scales them twice. A scenario pins it at a ratio of 2.
- **`std/ui/focus.ts`.**
  - One focus signal per app.
  - Tab and Shift-Tab move in tree order, overridden by `.tabIndex(n)`.
  - Enter and Space activate; Escape blurs.
  - The focus ring paints from a constant until S11's Theme.
- **`std/ui/controls.ts`.** The controls and their bindings:

  | Control | Binding |
  | --- | --- |
  | `text` | S8's text node |
  | `button(label)` | — |
  | `checkbox` | a `Signal<boolean>` |
  | `toggle` | a `Signal<boolean>` |
  | `slider(min, max, step)` | a `Signal<f64>`, moved by pointer drag and the arrow keys |
  | `image(rgba, w, h)` | takes its pixels, with `contain`, `cover` and `fill` fits |

  Each control's state is a signal it owns or binds, as S1's virtualList and textInput scenarios do.
- **Tests.** `tests/cases/ui_input_*.ts` inject pointer and key sequences. They assert:
  - the handler calls;
  - the focus order;
  - the signal values;
  - the dirty sets.
- **Example and docs.** `examples/ui/controls.ts` runs natively and in the browser. Add the controls section to the ui guide page, and regenerate `docs/reference` and the goldens.

## WP92 S10 — std/png, decoding images for the image control

**Owns:** `std/png.ts` (new), `std/ui/controls.ts`, `std/ui/paint-cpu.ts`, `examples/ui/controls.ts`, `tests/cases/png_*`, `tests/cases/ui_input_*`, `tests/fuzz/targets/png.ts` (new), `tests/fuzz/corpus/png/**` (new), `tests/fuzz/regressions/png/**` (new), `scripts/fuzz.sh`, `tests/ui-pixels/**`, `docs/security/png.md` (new), `bench/std-png.*` (new)

**Done when:** The generated test images decode to their reference pixels, the decoder is proven panic-free, its fuzz target runs in fuzz-smoke, and the image control loads a PNG in examples/ui/controls.ts.

**Blocked by** WP92 S9, whose image control and example it extends.

`std/compress` already has inflate and the zlib wrapper (`std/compress/zlib.ts`, RFC 1950), so a decoder is mostly chunk parsing and filters.

- **`std/png.ts`.** Written from the W3C PNG Specification. It decodes to RGBA8.
  - **Chunks.** Signature and chunk walk, each CRC checked with `std/compress/checksum.ts`.
  - **Header and colour.** IHDR, PLTE and tRNS.
  - **Image data.** IDAT through zlib inflate, the five filters, Adam7 interlace, and every colour type and bit depth. A 16-bit sample is reduced to 8 bits.
  - **Ignored.** gAMA and iCCP; colour management is out of scope.
  - **Limits.** The caller passes a pixel budget (`decodePng(bytes, maxPixels)`; the guide's example uses 16,777,216, a 4096×4096 image, 64 MiB of RGBA8), and IHDR's width × height past it is an error before anything is allocated. Width and height are each also capped at 16,384. Sizes are computed in `i64` and checked: at 16,384×16,384 and 16-bit RGBA the inflated size is 16,384 × (131,072 + 1) = 2,147,500,032 bytes, past the `i32` range, so an `i32` product would overflow. The inflated size is passed as inflate's output limit (`DEFLATE_ERR_OUTPUT_LIMIT`), so a decompression bomb stops at the size its header states, and that size is bounded by the caller's budget.
- **Untrusted bytes.** The module is clean under `--deny-panics`, with a fuzz target at `tests/fuzz/targets/png.ts`.
- **Specs.** It cites the W3C specification, not RFC 2083. If the PR does cite RFC 2083, the module lands spec-first under `node scripts/rfc-specs.mjs`.
- **Tests.**
  - `tests/cases/png_*.ts` decode images that a `tests/suite/` helper writes with `node:zlib`, covering every colour type, depth, filter and interlace. No third-party image set is needed.
  - Each case asserts its pixels and the error for a truncated, a bad-CRC, an over-budget and an oversized file. One case sets IHDR to 16,384×16,384 at 16-bit RGBA and asserts the error, so the checked size arithmetic is reached.
- **Docs.** Register `png`, add its rows in `std/README.md` and `standard-library.md`, add `image(png)` to the controls section, and regenerate `docs/reference` and the goldens.

## WP92 S11 — Theme, DTCG design tokens and the token importer

**Owns:** `std/ui/theme.ts` (new), `std/ui/tokens.ts` (new), `std/ui/import-tokens.ts` (new), `std/ui/controls.ts`, `std/ui/focus.ts`, `src/compile.ts`, `src/driver/**`, `examples/ui/controls.ts`, `tests/cases/ui_tokens_*`, `tests/cases/ui_input_*`, `tests/ui-pixels/**`, `docs/guide/using-nish/ui-theming.md` (new), `docs/guide/using-nish/cli.md`, `bench/std-ui-tokens.*` (new), `std/ui/app.ts`, `std/ui/node.ts`, `std/ui/text.ts`, `std/ui/paint.ts`, `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`, `docs/security/gfx.md`

**Done when:** The DTCG conformance programs pass (aliases, type inheritance, cycles, every token type std/ui reads), a hot swap marks layout only for font tokens and paint only for colours, and the generated preset compiles and equals the run-time Theme.

**Blocked by** WP92 S9, whose controls read the Theme.

- **`std/ui/theme.ts`.** The `Theme` class:
  - colour roles (`surface`, `onSurface`, `primary`, `onPrimary`, `border`, `focus`, `danger`, and their hover and pressed forms);
  - a spacing scale, radii and shadows;
  - typography: a font handle, sizes, weights and line heights;
  - durations.

  Default `lightTheme()` and `darkTheme()` presets.
  - **Reading it.** Each control's style bindings read the app's `theme: Signal<Theme>`, so a hot swap is one `set` in a batch. Font tokens mark layout, and colours mark paint (S1's rule, pinned by a scenario).
  - **Signal-free.** `theme.ts` and `tokens.ts` import neither std/signals nor std/ui's nodes, so the importer program (below) links only the parser and the Theme.
- **`std/ui/tokens.ts`.** `themeFromTokens(json: string): Result<Theme, TokenError>` over nish/json-value, by the DTCG Format Module (the version is pinned in the guide page).
  - **What it resolves:**
    - groups, with `$type` inherited from the group;
    - `$value` aliases (`{color.primary}`), with cycle detection;
    - `$deprecated`;
    - `$extensions`, ignored.
  - **Token types:** `color` (the object form, and the hex strings Tokens Studio exports), `dimension`, `fontFamily`, `fontWeight`, `duration`, `number`, `shadow` and `typography`.
  - **Mapping.** A documented path map (`color.surface`, `space.2`, `radius.md`, …) fills the Theme. Other tokens stay readable through `themeToken(theme, path)`.
  - **Errors.** A `TokenError` names the token path and what is wrong with it.
- **The importer, `nish run nish/ui/import-tokens <tokens.json> [-o theme.ts] [--name Brand]`** (decided below), is `std/ui/import-tokens.ts`. `nish run` learns to take a `nish/<module>` name in `src/compile.ts`: an unknown name, and a std module with no `main`, each refuse with a message a test pins, and a path that exists on disk is still a path.
  - A standalone Nish program shipped in the package beside std/ui, importing `std/ui/tokens.ts`, so the importer and the run time share one resolver. The compiler binary does not grow, and `tokens.ts` stays out of the rolling freeze.
  - It writes a module exporting `brandTheme(): Theme` built from literals, so a shipped app parses no JSON.

### Decided: a std program, run by name (#2433)

The owner chose on 2026-12-21 to ship the importer as `std/ui/import-tokens.ts`, beside `std/ui/tokens.ts`, and to teach `nish run` to accept a std module name. Users run `nish run nish/ui/import-tokens tokens.json -o theme.ts --name Brand`. The compiler does not import or carry the token parser, and `tokens.ts` stays outside the rolling freeze.
- **Tests.**
  - `tests/cases/ui_tokens_*.ts` cover each token type, aliases, a cycle, a bad type, and the hot-swap dirty sets.
  - A `tests/suite/` check runs the importer on a fixture and compiles the output. It asserts the output equals `themeFromTokens` on the same file, field by field.
- **Docs and generated files.**
  - Add `docs/guide/using-nish/ui-theming.md` with its route: the Figma, Tokens Studio or Variables export to the importer workflow, with its command line.
  - Regenerate `docs/reference` and the goldens. Document `nish run nish/<module>` in `nish --help` and `docs/guide/using-nish/cli.md`, regenerate `examples/break-web/help.ts` and `docs/site/break/`, and run `node tests/run.js wasi` and `node tests/run.js performance`.

## WP92 S12 — scroll containers and virtualList

**Owns:** `std/ui/scroll.ts` (new), `std/ui/virtual-list.ts` (new), `std/ui/node.ts`, `std/ui/layout.ts`, `std/ui/paint.ts`, `std/ui/app.ts`, `std/ui/events.ts`, `tests/cases/ui_scroll_*`, `tests/ui-pixels/**`, `bench/ui-scroll/**` (new), `bench/std-ui-scroll.*` (new), `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`, `docs/security/gfx.md`, `std/ui/controls.ts`

**Done when:** A 1,000,000-row list keeps a fixed node count, a scroll step re-lays out only recycled rows, scenario programs assert the visible range, and bench/ui-scroll records the per-frame CPU cost in docs/BENCHMARKS.md.

**Blocked by** WP92 S11, so the scrollbar reads the Theme from the start.

- **`std/ui/scroll.ts`.**
  - A container that clips its child and offsets it by `scroll: Signal<f64>` on each axis. An offset change is paint-only, plus the S6 relayout of the newly visible rows.
  - **Wheel.** Pixel deltas from touchpads, line deltas times the line height.
  - **Drag and keys.** Pointer drag on touch, and PageUp, PageDown, Home and End.
  - **Momentum.** An effect asks for a redraw each frame while velocity is not zero, and stops at rest, so the idle loop sleeps again.
  - A themed scrollbar.
- **`std/ui/virtual-list.ts`.** `virtualList(count: Signal<i32>, rowHeight, buildRow)`:
  - `buildRow` is a top-level function over the row's context, which holds `index: Signal<i32>`.
  - Rows within the viewport plus an overscan are kept. Scrolling re-points them with `setCtx`, as S1's virtualList scenario says, so the node count stays fixed.
  - Measured row heights are cached per index, starting from an estimate. The first visible row stays anchored when an estimate is corrected.
  - `scrollToIndex(i)`.
- **Tests and bench.**
  - `tests/cases/ui_scroll_*.ts` assert the visible range, the recycled contexts and the dirty sets after wheel and key input.
  - One program builds a 1,000,000-row list and asserts its node count.
  - `bench/ui-scroll` records the CPU time per scroll step in `docs/BENCHMARKS.md`.
- **Docs.** Add the scrolling and lists section to the ui guide page, and regenerate `docs/reference` and the goldens.

## WP92 S13 — textInput, the clipboard and IME

**Owns:** `std/ui/text-input.ts` (new), `std/ui/text.ts`, `std/ui/events.ts`, `std/ui/focus.ts`, `std/ui/app.ts`, `std/gfx/input.ts`, `std/gfx/framebuffer.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `src/capabilities/c-symbols.ts`, `tests/runtime-budgets.js`, `tests/gfx/checks/**`, `examples/ui/controls.ts`, `tests/cases/ui_text_input_*`, `tests/ui-pixels/**`, `docs/guide/using-nish/ui-text.md`, `docs/security/gfx.md`, `bench/std-ui-text-input.*` (new), `std/gpu/sys.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/ui/node.ts`, `std/ui/paint.ts`, `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`, `std/ui/controls.ts`

**Done when:** Scenario programs drive keystrokes, composition and paste and assert the value, cursor and dirty sets, a million-keystroke program keeps its memory flat, the shim's new reads are bounded and recorded in docs/security/gfx.md with a before-and-after check, and node tests/run.js c-symbols and budget pass.

**Builds on** WP92 S12 (its own scrolling, and S8's text measure and S11's Theme before it). WP89 S8 (#2243) and S7 (#2242), the two backends' event paths, are closed.

- **`std/ui/text-input.ts`.** `textInput(value: Text)` and `.multiline()`, where `Text` is the in-place text slot S1 chooses (a growable UTF-8 byte buffer with a change signal). A `Signal<string>` would build a fresh string on every keystroke, the growth S1's `m2` measured (862 MB at 20M updates); the slot edits its bytes in place and reuses its capacity. The app reads it as a string only when it asks for one.
  - The widget owns cursor, selection and scroll signals, as S1's textInput scenario says.
  - **Moves.** By code point, by word (with Ctrl or Alt), by line, Home and End.
  - **Selection.** By Shift, by double click, and select-all.
  - **Editing.** Undo and redo, grouping typing runs, kept in one ring of edit records whose byte total is capped (a caller-given budget, 64 KiB by default); the oldest group is dropped past it. A password mask. Horizontal scroll that keeps the cursor in view.
  - **Memory.** A test types a million keystrokes, with undo groups, and asserts the slot's and the undo ring's capacities stop growing after warm-up.
- **Shim and host.** `runtime/gfx/nish-gfx.c` copies only the event kinds it lists (`nishgfx_events_poll`) and drops every other kind. This stage adds:
  - **Events.** SDL's text-input and text-editing events. The composition text is copied into the ring with a byte cap and a NUL, as error messages are.
  - **Input calls.** `SDL_StartTextInput`, `SDL_StopTextInput` and `SDL_SetTextInputArea`, so the IME candidate window sits at the cursor.
  - **Clipboard.** `SDL_GetClipboardText` and `SDL_SetClipboardText`.
  - **Browser.** The host gets a hidden `<textarea>` that receives composition events, and the paste and copy events.
  - **Wrappers.** Their std/gfx wrappers.
- **Security.** The clipboard holds another process's data, and IME text comes from the input method. Both are new outside inputs to the shim.
  - Each gets a row in [docs/security/gfx.md](../../docs/security/gfx.md)'s "What reaches the shim from outside": a byte cap, UTF-8 validation, and the failing `tests/suite/` check for each bound.
  - Update the record's row in `docs/security/README.md`.
  - Run `node tests/run.js c-symbols`. If `tests/runtime-budgets.js` has a row for the shim, move its ceiling with the measurement.
- **Tests.**
  - `tests/cases/ui_text_input_*.ts` inject keystrokes, a composition sequence and a paste, and assert the value, cursor, selection and dirty sets, plus the million-keystroke memory check.
  - The shim checks prove each cap by a helper's exit status.
- **Docs.** Add the textInput section to `docs/guide/using-nish/ui-text.md`, and regenerate `docs/reference` and the goldens.

## WP92 S14 — the GPU renderer and the 240 Hz budget

**Owns:** `std/ui/paint-gpu.ts` (new), `std/ui/ui-shader.ts` (new), `std/ui/app.ts`, `std/ui/display-list.ts`, `tests/gfx/checks/ui.js`, `tests/gfx/checks/ui-gpu.js` (new), `bench/ui-frame/**` (new), `bench/std-ui-paint-gpu.*` (new), `std/gpu/texture.ts`, `std/gpu/texture.wasm32.ts`, `std/gpu/sys.ts`, `std/gpu/web.ts`, `std/ui/atlas.ts`, `runtime/gfx/**`, `runtime/page-gpu.mjs`, `src/capabilities/c-symbols.ts`, `tests/runtime-budgets.js`, `docs/security/gfx.md`, `examples/ui/controls.ts`, `examples/ui/hud.ts`, `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`

**Done when:** The offscreen comparison against the S7 goldens passes within its tolerance natively and in the browser, the draw-call count per frame is pinned, and bench/ui-frame records the reference scene's CPU time per frame in docs/BENCHMARKS.md against the 0.5 ms target.

**Builds on** WP92 S12, whose virtualList is in the reference scene (S7's display list and S8's atlas come before it), and these WP89 stages, all closed:
- S5 (#2240), std/gpu;
- S7 (#2242), the browser;
- S8 (#2243), the runner and the SpriteBatch pass the HUD draws over;
- S9 (#2244), the present modes and `bench/gfx-idle`.

- **`std/ui/paint-gpu.ts`.**
  - **Instances.** Converts the display list to one instance per op in a ring buffer, an instance holding the rect, four radii, fill or gradient, border, shadow, a UV rect, a clip rect and the kind.
  - **Textures.** Binds the glyph atlas (R8) and an RGBA image atlas. A batch breaks only when an image misses the atlas.
  - **Clips.** Applied per instance in the shader, so they break no batch.
  - **Atlas upload.** Uploads S8's atlas dirty rect with the queue's texture write. `std/gpu/texture.ts` has only RGBA8 textures and whole-texture writes today, so this stage adds an R8 format and a write of a sub-rectangle, natively and in the browser. Both check the rectangle and the byte count against the texture before the call, with a check that fails without each guard, and `docs/security/gfx.md` records them.
  - **Target.** At most 3 draw calls for the reference scene.
- **`std/ui/ui-shader.ts`.** One WGSL shader with S7's coverage maths, held as an exported string constant and passed to std/gpu's shader creation, which takes the source as a string (`nishgfx_shader_create`, `std/gpu/sys.ts`). A `.ts` module ships through `scripts/std-module-paths.mjs` and the release gates, where a `.wgsl` file would not.
- **Present.** Uses WP89 S9's present modes: FIFO by default, so it runs at the display's rate (240 Hz on a 240 Hz panel), or Mailbox where the driver has it.
- **No per-frame growth.** A frame in steady state reuses its buffers. A check asserts the display list's and the instance ring's capacities stop changing after a warm-up of 100 frames.
- **CPU against GPU.**
  - A `tests/gfx.js` check renders every S7 golden through the offscreen target and compares it with the CPU painter's image.
  - The tolerance is at most 2 levels per 8-bit channel, and at most 0.5% of pixels past it, for edge antialiasing. It is stated in the check.
  - It runs where WP89's gfx checks run. The browser runs it if WP89 S7 ships a WebGPU page check.
- **Bench.** `bench/ui-frame` uses a reference scene: a settings panel of about 2,000 nodes, a 1,000,000-row virtualList, and S4's HUD example (S15's pack comes later). It measures the CPU time per frame for:
  - a HUD value change;
  - a theme swap (full relayout);
  - a scroll step.

  Against a 0.5 ms target: an eighth of the 4.17 ms frame at 240 Hz. The `docs/BENCHMARKS.md` table follows its rules: the commit, the noise band, and a maximum quoted as a maximum.
- **Quality bar.** A screenshot of `examples/ui/controls.ts` through the GPU painter goes in the PR, judged against criterion 17.
- **Switching painters.** `std/ui/app.ts` uses the GPU painter where std/gpu has a device, and keeps the CPU painter as the fallback and the reference.
- **Docs.** Add the renderer and present-mode section to the ui guide page, and regenerate `docs/reference` and the goldens.

## WP92 S15 — the game HUD pack

**Owns:** `std/ui/hud.ts` (new), `examples/ui/hud.ts`, `tests/cases/ui_hud_*`, `tests/ui-pixels/**`, `tests/gfx/checks/ui-hud.js` (new), `docs/guide/using-nish/ui-hud.md` (new), `bench/std-ui-hud.*` (new)

**Done when:** Each HUD widget has pixel goldens, an unchanged HUD value costs no relayout, and examples/ui/hud.ts runs over a SpriteBatch scene natively and in the browser.

**Blocked by** WP92 S14: the pack draws over the game's SpriteBatch pass in the same GPU frame, which the CPU painter's framebuffer present would overwrite. Its pixel goldens need only S7.

- **`std/ui/hud.ts`.** Each widget is a builder over signals:
  - `bar(value, max)`, horizontal or vertical;
  - `radialCooldown(t)`;
  - `minimapFrame(image)`;
  - `damageNumbers()`, which spawns floating text that rises and fades;
  - `toastStack()`;
  - `crosshair()`;
  - anchors to the window's corners and edges, with an inset signal.
  - It draws after the game's SpriteBatch pass in the same frame, loading what is there. Continuous mode redraws each frame anyway, so an unchanged value costs no relayout (S1's cut-off).
- **Tests.**
  - Pixel goldens for each widget, through S7's `ui_paint`.
  - `tests/cases/ui_hud_*.ts` assert that `hp.set(sameValue)` dirties nothing, and that a changed value re-lays out only its text.
- **Example and docs.**
  - `examples/ui/hud.ts` grows from S4's into a SpriteBatch scene with the pack, natively and in the browser.
  - Add `docs/guide/using-nish/ui-hud.md` with its route.
  - Attach a screenshot of the example to the PR, judged against criterion 17's bar for the HUD.
  - Regenerate `docs/reference` and the goldens.

## WP92 S16 — the accessibility tree

**Owns:** `std/ui/a11y.ts` (new), `std/ui/app.ts`, `std/ui/controls.ts`, `std/ui/text-input.ts`, `std/ui/virtual-list.ts`, `scripts/fetch-gfx.sh`, `src/capabilities/c-symbols.ts`, `runtime/gfx/**`, `runtime/page-gfx.mjs`, `tests/runtime-budgets.js`, `tests/gfx/checks/ui-a11y.js` (new), `tests/cases/ui_a11y_*`, `docs/security/gfx.md`, `bench/std-ui-a11y.*` (new), `scripts/build.sh`, `std/gpu/sys.ts`, `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/ui/node.ts`, `std/ui/dirty.ts`, `std/ui/events.ts`, `std/ui/focus.ts`, `examples/ui/**`, `tests/cases/ui_*`, `tests/section-reads.json`, `docs/wp92-signals.md`, `docs/wp10-ci.md`

**Done when:** A headless check in CI asserts the tree for examples/ui/controls.ts and its updates after each write, and the PR records a manual screen-reader pass on each supported platform.

**Blocked by** WP92 S13, for the full control set.

- **`std/ui/a11y.ts`.** The accessibility tree:
  - A node table with a role, a name, a value, states (focused, checked, disabled, expanded) and actions (press, focus, set value, scroll), filled from the controls.
  - The bindings that mark a node dirty also queue its accessibility update, so the tree follows the signals graph and sends only changes.
  - An action request from the platform runs the node's S2 handler.
- **Backend.** AccessKit natively and an ARIA mirror in the browser (decided below). `scripts/build.sh` links it beside SDL3 and wgpu-native, only for a program that uses it. Assistive technology is another process that sends this process requests, so the backend lands with its `docs/security/` record and index row.
- **Tests.**
  - A headless check asserts the tree for `examples/ui/controls.ts`, and its updates after each write.
  - The headless check is the CI gate. A manual screen-reader pass on each supported platform is recorded in the PR body, because CI has no assistive technology.
- **Docs.** Add the accessibility section to the ui guide page, and regenerate `docs/reference` and the goldens.

### Decided: AccessKit

The owner chose AccessKit on 2026-11-28. The native backend is accesskit-c (MIT OR Apache-2.0), whose one C API covers Windows UI Automation, macOS NSAccessibility and Linux AT-SPI.
- It is fetched and checksummed like SDL in `scripts/fetch-gfx.sh`, and its licence text ships beside it with a `THIRD_PARTY_NOTICES.md` row.
- The browser gets an ARIA DOM mirror in the page host.
- The shim's new calls are reserved in `src/capabilities/c-symbols.ts`, and the shim file's `docs/security/gfx.md` scope covers the tree updates it forwards.

## WP92 S17 — std/ui demos on the demo site

**Owns:** `examples/gfx/demos/gallery-list.mjs`, `examples/gfx/demos/ui-*.ts` (new), `examples/gfx/demos/web/ui-*.ts` (new), `examples/gfx/demos/web/shots/ui-*.jpg` (new), `examples/gfx/demos/web/index.html`, `examples/gfx/demos/web/gallery.mjs`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/shoot.mjs`, `examples/ui/**`, `tests/gfx-demos/check.mjs`, `tests/gfx/checks/ui-demos.js` (new), `docs/guide/using-nish/gfx-games.md`, `docs/guide/using-nish/ui-hud.md`, `docs/wp89-gfx.md`

**Done when:** demos.nishlang.com's built gallery holds a `ui-todos`, a `ui-controls`, a `ui-list` and a `ui-hud` card, and each opens at its own address and answers the pointer and the keyboard in headless Chromium.

**Blocked by** WP92 S15 and WP92 S16: the demos show the finished controls, HUD pack and accessibility mirror.

- **The demos.** Four entries in `gallery-list.mjs`, built like the gfx ones and sharing code with `examples/ui/` rather than copying it:
  - `ui-todos`: the to-do list of `examples/ui/todos.ts`, the same source and not a copy;
  - `ui-controls`: every control on one page, with text input and a button that swaps the theme while it runs;
  - `ui-list`: a 1,000,000-row virtualList with its live node count on screen;
  - `ui-hud`: the HUD pack over a running SpriteBatch scene.
- **Tests.**
  - `tests/gfx-demos/check.mjs` covers the four new addresses.
  - `tests/gfx/checks/ui-demos.js` drives each demo by pointer and keyboard and asserts what changed, with a mutant for each behaviour it is written for.
- **Docs.**
  - The ui, ui-hud and games guide pages link to the demos they describe, and `docs/wp89-gfx.md` lists them with the gallery's others.
  - Take the screenshots with `shoot.mjs`, attach them to the PR judged against criterion 17's bar, and rebuild `demos/` with `build.mjs`.

## Slicing

One stage is one PR. S5 is folded into S2 and has no PR of its own; its issue closes with S2's.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `docs/README.md`, `docs/guide/using-nish/standard-library.md`, `docs/guide/using-nish/ui.md`, `docs/guide/index.md`, `scalar.config.json`, `tests/run.js`, `tests/suite/*.js`, `tests/gfx.js`, `tests/nish-cmp/*.js` (one new file for each change), `docs/BENCHMARKS.md`, `docs/security/README.md`, `docs/wp7-runtime.md`, `THIRD_PARTY_NOTICES.md`, `bench/run.mjs`, `bench/README.md`, `bench/instructions.json`, `bench/instructions-exempt.txt`, `web/modules.mjs`, `scripts/ci-scope.mjs`, `scripts/old-idioms.txt`, `scripts/gen-reference.mjs`

S3 creates `docs/guide/using-nish/ui.md`; each later stage adds its own section.

**Generated, never merged by hand:** `docs/reference/**`, `tests/self/goldens/checked/**`, the `tests/differential/` goldens, `demos/**`, `docs/site/break/**`, `examples/break-web/help.ts` and `docs/IR_COOKBOOK.md`. Sync with `npm run sync-main`, then regenerate.

**Third run (2026-12-28):** S9, S11, S12, S13, S14, S16, one after another, each starting when the one before it has merged: each pair shares `std/ui/app.ts` or `std/ui/node.ts`. S10, S15 and S17 are left for a later run. S11 starts from S9, whose `image(rgba, w, h)` takes raw pixels, so it needs nothing from S10. Those three then land after this run and take its files as they find them. S13 reads the phone prototype's result on #2435 before it starts.

**Merge order (all stages):** S1, S2, S3, then S4 and S6 side by side, then S7 (after both: it edits S4's `app.ts` and S6's `node.ts`), S8, S9, S10, S11, S12, S13, S14, then S15 and S16 side by side, then S17.
- S10 lands before S11 because both edit `std/ui/controls.ts`.
- S16 lands after S14 because both edit `std/ui/app.ts`.
- S15 and S16 share no owned file: the arc and opacity ops S15 draws with are S7's (CPU) and S14's (GPU), and its place in the frame is S4's.

**Each new std module is counted or exempted.** A module a counted program can reach gets one: the stage adds or extends a `bench/std-*.ts` program with its `.args`, its row in `bench/run.mjs` and `bench/instructions.json`, and its line in `bench/README.md`. A module that reaches nish/gfx or nish/gpu (`ui/app`, `ui/paint-gpu` and what imports them) cannot run under the counter, so it gets a line in `bench/instructions-exempt.txt`, and `EXEMPT_LINES` in `tests/suite/bench.js` rises with it, as that check's comment says.

**Each guide page's programs are run.** A stage that writes a guide page or a section runs every complete program on it and compares the output with what the page prints; its PR body names each one.

**Finding ids are shared numbers.** S4, S13, S14 and S16 add findings to `docs/security/gfx.md`. They merge in that order, and each takes the next free id after its last sync with `main`.

**S2 edits a release workflow.** The licence file joins the presence lists in `.github/workflows/release.yml`, so S2's PR waits for the owner's merge.

## Acceptance criteria

Derived from the goals above, and checked on `main` once every stage has merged.

1. A program that imports `nish/signals` creates signals, computeds and effects over a typed context. An effect reruns only when a value it read has changed, once per batch.
2. Disposing a node twice answers `false` the second time. A handle from another runtime, or one used after its dispose, answers a `Result` or `false`, never a panic.
3. A computed string updated a million times keeps the process's memory flat.
4. `.gap(8)` creates no graph node, `.bindGap(r)` takes only an `i32` read handle, and passing it an `f64` one is a compile error.
5. The four scenarios (virtualList, textInput, theme hot-swap, HUD) run headless, and an unchanged write marks no node.
6. `examples/ui/todos.ts` sits idle without redrawing, and an input event that changes a signal redraws it by the next frame.
7. A flexbox tree lays out as the ported Taffy fixtures say, and a change in one subtree does not re-lay out its clean siblings.
8. A malformed TTF or PNG is refused with a `Result`, and neither parser can panic.
9. Every control in `examples/ui/controls.ts` works by pointer and by keyboard, with a visible focus ring and a Tab order that follows the tree.
10. `nish run nish/ui/import-tokens tokens.json -o theme.ts --name Brand` writes a module that compiles, and its theme equals `themeFromTokens` on the same file. An unknown module name is refused with a message.
11. A 1,000,000-row virtualList keeps a fixed number of nodes while it scrolls end to end.
12. textInput edits, selects, copies, pastes and composes text, in one line and in many.
13. The GPU renderer matches the CPU painter within 2 levels a channel on all but 0.5% of pixels, in at most 3 draw calls, and the reference scene's CPU time per frame is recorded against the 0.5 ms target.
14. Each HUD widget draws over a running game scene, and an unchanged value costs no relayout.
15. The accessibility tree of `examples/ui/controls.ts` names every control's role, label and state, and follows a write.
16. Each guide page's program compiles and prints what the page says: signals, ui, ui-text, ui-theming and ui-hud.
17. **Quality bar.** A screenshot of `examples/ui/controls.ts` shows aligned rows with even spacing, readable antialiased text, rounded corners with no jagged edge, one clear focus ring, a decoded image, and nothing clipped or overlapping. A screenshot of `examples/ui/hud.ts` shows the scene with every widget legible over it.
18. demos.nishlang.com's gallery shows the `ui-todos`, `ui-controls`, `ui-list` and `ui-hud` demos, each at its own address, and each answers the pointer and the keyboard.

## Out of scope

- A second spelling for a derivation. The context form is the one form; the closure form is not documented or used by std/ui.
- Complex text shaping: ligatures, bidi, complex scripts, UAX #14 line breaking and grapheme clusters. S8's text is Latin with kerning.
- Mobile: touch keyboards, safe areas and app lifecycle.
- CSS grid, animation and transitions beyond the HUD pack's own.
- Colour management (gAMA, iCCP) in std/png.
- JSX. It is a parse error today.
- WP60 `Dyn`.
- Signals across threads.

## Tests

- **S2.** `tests/cases/signals_*.ts` (ported alien-signals cases, cut-off, batch order, dispose, string growth) with `.out` and goldens, mirroring `tests/cases/region_*`.
- **S3.** `tests/cases/ui_*.ts` scenario programs asserting dirty sets.
- **S4.** The examples, and the idle and latency checks from WP89 S9's bench.
- **S5.** Folded into S2: S2's programs are in the direct form.
- **S6.** `tests/cases/ui_layout_*.ts`, the ported Taffy fixtures, and incremental-visit assertions.
- **S7, S15.** `tests/ui-pixels/*.png` goldens through the `ui_paint` section.
- **S8, S10.** Glyph and PNG goldens, error cases, and `tests/fuzz/targets/ttf.ts` and `png.ts` in `fuzz-smoke`.
- **S9, S12, S13.** `tests/cases/ui_input_*.ts`, `ui_scroll_*.ts` and `ui_text_input_*.ts` driven by injected events, and the shim's cap checks.
- **S11.** `tests/cases/ui_tokens_*.ts`, and the importer equality check.
- **S14.** The GPU-against-CPU comparison in `tests/gfx.js`, and the buffer-capacity check.
- **S16.** The headless accessibility tree check.
- **S17.** The gallery-address check, and `tests/gfx/checks/ui-demos.js`.

## Verification

- **Every stage:**

  ```bash
  npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
  ```
- **S2 and S3:**

  ```bash
  node tests/run.js signals
  node tests/run.js ui_
  node tests/run.js third-party-licence
  node tests/run.js wasi
  node tests/run.js performance
  node scripts/gen-reference.mjs --check
  node tests/self/goldens.js --update
  ```

  Read the diff from the goldens update. Run nish-cmp.
- **S1:** `build/seed/bin/nish run <sketch>.ts` for every sketch the note quotes.
- **S6 to S16:**

  ```bash
  node tests/run.js ui_
  node tests/run.js third-party-licence
  node scripts/gen-reference.mjs --check
  node tests/self/goldens.js --update
  node tests/differential/goldens.js --update
  ```
- **S10:** `node tests/run.js png_`.
- **S7 on:** `node tests/run.js ui_` includes the `ui_paint` section S7 adds.
- **S8 and S10:** `bash scripts/fuzz.sh --build ttf` (and `png`), then `bash scripts/fuzz.sh --smoke`.
- **S11:** the importer equality check, `node tests/run.js wasi`, `node tests/run.js performance`, and `node examples/break-web/build.mjs --check`.
- **S13:** `node tests/run.js c-symbols`, `node tests/run.js budget`, and `node scripts/security-scope.mjs`.
- **S6, S12, S14:** each bench's recorded run, named by its commit in `docs/BENCHMARKS.md`.
