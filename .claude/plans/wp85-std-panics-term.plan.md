---
name: WP85 — std panic-free for term, raster, synth and host
overview: The terminal, raster, synth and host modules hold 462 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (host/game 7, host/ring 17, host/text 4, raster 86, synth 6, term-pixels 101, term-io 24, term-rate 44, term-probe 2, term 171). This package removes or proves them, unblocking game-starter (host/ring.ts:67, synth.ts:108 and 51, raster.ts 454, 490, 337, 262, term.ts:1728), break-web (term-pixels.ts:156, plus game.ts's own sites) and term-probe (term-pixels.ts:213, term-io.ts:882). Its first todo adds an instruction-count bench for a term frame render and a raster fill, baselined before any site changes; no PR may raise a count.
priority: 220
labels: [ready]
issue: 2154
stages:
  - id: s1-host-raster
    title: WP85 S1 — host, raster and synth
    goal: host/game, host/ring, host/text, raster and synth are cleared; the frame-render benches land first and are baselined.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js wasi && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2155
    todos:
      - id: s1-bench
        content: Add instruction-count programs to bench/instructions.json (see bench/README.md, Instruction counts, and bench/run.mjs) that call the functions this package changes - a term frame render and flush, a raster fill and blit, a synth buffer fill; baseline them on CI's runner before any site is changed, and take every count from CI's table, never a local run — see WP85 S1
        status: pending
      - id: s1-fix
        content: 'Remove or prove every site in std/host/game.ts, std/host/ring.ts, std/host/text.ts, std/raster.ts, std/synth.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) — see WP85 S1'
        status: pending
      - id: s1-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP85 S1
        status: pending
      - id: s1-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP85 S1
        status: pending
  - id: s2-term-io
    title: WP85 S2 — term-pixels, term-io, term-rate and term-probe
    goal: The pixel, input/output, rate-limit and probe sites are cleared, so break-web and term-probe build without --allow-panics. Waits for WP96 S1 (#2500) for the caller contract sites of `pixelsCheckImageId`.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js term && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2156
    todos:
      - id: s2-fix
        content: 'Remove or prove every site in std/term-pixels.ts, std/term-io.ts, std/term-rate.ts, std/term-probe.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (term-pixels.ts:156, 213; term-io.ts:882 are the first sites the examples hit) — see WP85 S2'
        status: pending
      - id: s2-optout
        content: Drop the opt-out headers and smoke args of examples/break-web and examples/term-probe (game.ts's own sites are fixed here too), and the guide marker and sentence about them — see WP85 S2
        status: pending
      - id: s2-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP85 S2
        status: pending
      - id: s2-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP85 S2
        status: pending
  - id: s3-term
    title: WP85 S3 — term
    goal: term.ts is cleared, so game-starter builds without --allow-panics.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js term && node tests/run.js link && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/nish-cmp.js
    issue: 2157
    todos:
      - id: s3-fix
        content: 'Remove or prove every site in std/term.ts the way #2103 did (no nish:unsafe, no made-up-value guards, a Result where the failure is real, a proof where unreachable) (term.ts:1728 is the first site game-starter hits) — see WP85 S3'
        status: pending
      - id: s3-optout
        content: Drop the opt-out header and smoke args of examples/game-starter, and the guide marker and sentence about it — see WP85 S3
        status: pending
      - id: s3-pins
        content: Regenerate the pinned std line numbers, the checked goldens and docs/reference, and add the nish-cmp DECLARED and file exit entries the PR's IR moves need — see WP85 S3
        status: pending
      - id: s3-ratchet
        content: Lower tests/std-panics.json to the new exact per-module counts and lower each instruction count that fell to CI's figure, with the before and after table in the PR body — see WP85 S3
        status: pending
  - id: s4-framebuffer-step2
    title: WP85 S4 — Framebuffer step 2, private fields and no panicking factory or resize
    goal: Framebuffer's fields are private, its panicking constructor sizes and void resize are gone once src/break*, std/term-io.ts and std/raster.ts call tryFramebuffer and tryResize, the out-of-step kept panics leave the kept list, and examples/term-probe.ts builds without --allow-panics.
    verification: node tests/run.js std-panics && node tests/run.js instructions && node tests/run.js performance && node tests/run.js term && node tests/run.js break && node tests/run.js link && node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && node tests/nish-cmp.js
    issue: 2656
    todos:
      - id: s4-callers
        content: Move src/break/director.ts, src/break/break.ts, std/term-io.ts and std/term-pixels.ts's own callers from new Framebuffer and resize onto tryFramebuffer and tryResize — see WP85 S4
        status: pending
      - id: s4-private
        content: Make Framebuffer's width, height and pixels private behind pixelWidth, pixelHeight and pixelData, and drop the panicking resize and sized constructor — see WP85 S4
        status: pending
      - id: s4-kept
        content: Remove Framebuffer.get, Framebuffer.set, drawHalfBlocks, kittyFrame and scaleFramebuffer's out-of-step entries from the kept list in tests/std-panics.json and lower term-pixels' counts — see WP85 S4
        status: pending
      - id: s4-term-probe
        content: Drop --allow-panics from examples/term-probe.ts and its guide markers, and update docs/security/term.md — see WP85 S4
        status: pending
---

# WP85 — std panic-free for term, raster, synth and host

## Context

The terminal, raster, synth and host modules hold 462 distinct unproven, non-OOM, non-call, non-unchecked panic sites as of 071ed014 (host/game 7, host/ring 17, host/text 4, raster 86, synth 6, term-pixels 101, term-io 24, term-rate 44, term-probe 2, term 171). This package removes or proves them, unblocking game-starter (host/ring.ts:67, synth.ts:108 and 51, raster.ts 454, 490, 337, 262, term.ts:1728), break-web (term-pixels.ts:156, plus game.ts's own sites) and term-probe (term-pixels.ts:213, term-io.ts:882). Its first todo adds an instruction-count bench for a term frame render and a raster fill, baselined before any site changes; no PR may raise a count.

Examples unblocked: game-starter (S1, S3), break-web (S2), term-probe (S2). The diagnostic names only the first site per call, so more can appear after a fix.

## Rules every stage of this package follows

1. **The panic order is WP80's rule 1** ([wp80-std-panics-examples.plan.md](wp80-std-panics-examples.plan.md)): a compile error where the compiler can know (types, a caller contract, a total call), then a `Result`, and no `misuse` and no `kept` panic. A slice, index, overflow or array-length site is a proof first, and a prover gap stays counted. A wrap is spelled, never cast (`CLAUDE.md`). The compiler work is WP96 (#2499): comparisons against a constant are S1 (#2500), a fault check on a literal config is S2 (#2501).
2. Each PR lowers `tests/std-panics.json` to the new exact counts (`node tests/run.js std-panics` fails on a fall that is not written back).
3. Drop every opt-out the PR makes unneeded: the example's header comment, its `// smoke: args --allow-panics`, the guide markers and their sentences. The stale opt-out check (`node tests/run.js performance`) fails otherwise.
4. Regenerate every pinned `std/<file>.ts:LINE:COL` (`tests/link/*/expected.caps.json`, `tests/wordings/*.err`, `docs/reference/diagnostics/`; grep `std/<file>.ts:[0-9]`), the checked goldens (`node tests/self/goldens.js --update`) and the reference (`node scripts/gen-reference.mjs`).
5. Declare nish-cmp moves: `DECLARED` entries in a file of its own under `tests/nish-cmp/` for every corpus program whose IR moves, and `file: "exit"` entries for a program that flips between refused and compiled or calls a new `std/` export (the seed refuses it). Run nish-cmp locally with `MAX_ROWS` raised in an uncommitted scratch copy to see every row.
6. Performance must improve as the work goes. A PR that removes a panic site may not raise any count in `bench/instructions.json` (`CLAUDE.md`, "Definition of done"); a count that falls is lowered in that PR. Where a proof needs a slower form, teach the prover instead, as #2303 did for `new Array` lengths and slice ranges; only where that cannot be done is the raise recorded in the file's `raises`, with a measured reason (`node bench/run.mjs --instructions --update --raise <row> --why "..."`; `bench/README.md`, "Raising a baseline"). CI's `lint` job compares every row against the merge-base's file and fails on a raise `raises` does not record. Every new or lowered count is taken from the table CI's runner prints (the instructions check in the bench shard), never from a local cachegrind run, and `bench/instructions.json` is never lowered from a local run. Each PR body shows the before and after table.

## The tier each former kept panic takes

Each function below held an explicit panic the old policy kept as a caller's contract. Under WP80's rule 1 it takes one of these tiers, and none stays as `misuse` or `kept`.

- **types**, a type makes the bad value unwritable: `Framebuffer.set`, `Framebuffer.get`, `kittyFrame`, `drawHalfBlocks`.
- **caller contract (waits for WP96 S1 (#2500))**, the check stays in the callee as a caller contract: `pixelsCheckImageId`.
- **Result**, an error code, `null`, `false` or a `Result`: `pixelsArea`, `scaleFramebuffer`.
- **proof**, a proof, a prover gap until it lands: `sixelFrame`.

The types, total, `Result` and proof work starts now; a stage's caller-contract and compile-time-config sites wait for the WP96 stage named in its section.

## Stages

### S1 — host, raster and synth

host/game, host/ring, host/text, raster and synth are cleared; the frame-render benches land first and are baselined.

Sites as of 071ed014 (120): host/game 7, host/ring 17, host/text 4, raster 86, synth 6. Kinds: index 53, overflow 49, array-length 13, divide 4, slice 1.

### S2 — term-pixels, term-io, term-rate and term-probe

The pixel, input/output, rate-limit and probe sites are cleared, so break-web and term-probe build without --allow-panics.

Sites as of 071ed014 (171): term-pixels 101, term-io 24, term-rate 44, term-probe 2. Kinds: overflow 105, index 43, array-length 6, divide 6, slice 5, panic 4, pop 2.

Waits for WP96 S1 (#2500) for the caller contract sites of `pixelsCheckImageId`.

### S3 — term

term.ts is cleared, so game-starter builds without --allow-panics.

Sites as of 071ed014 (171): term 171. Kinds: overflow 105, index 38, array-length 11, panic 5, pop 5, divide 4, slice 3.

Explicit panics to fix, not kept (their reasons were internal invariants or unreachable guards, not a contract the doc states): `KeyDecoder.keep`, `Screen.flush`, `termBytesText`, `termDecodeEvents`, `termDecodeKeys`.

## WP85 S4 — Framebuffer step 2, private fields and no panicking factory or resize

From #2497 and #2400 (examples-strict S4b, step 1 of 2). Step 1 added `tryFramebuffer` and `Framebuffer.tryResize` beside the panicking API, and the seed (0.53.0) now ships both, so `src/` may call them under the rolling freeze.

As of main on 2026-12-02, [`std/term-pixels.ts`](../../std/term-pixels.ts) counts `panic 8, slice 1`. The kept list holds `Framebuffer.get`, `Framebuffer.set`, `drawHalfBlocks`, `kittyFrame`, `sixelFrame` and `scaleFramebuffer`: their reason is that the fields are public, so a caller can desync `pixels` from `width × height`.

- **Callers.** Move these from `new Framebuffer(w, h)` and `resize` to `tryFramebuffer` and `tryResize`:
  - `src/break/director.ts:674` (`fb.resize(w, h)`), which gets `tryResize`;
  - `src/break/break.ts:189`;
  - `std/term-io.ts:372-373` and `:584`;
  - `std/term-pixels.ts` itself;
  - `std/raster.ts` and `examples/break-web/game.ts`, if they construct one.
- **Private fields.** Make `width`, `height` and `pixels` private. The three readers `pixelWidth`, `pixelHeight` and `pixelData` stay. With the fields private, `pixels.length === width × height` is the class's own invariant, so the out-of-step checks go:
  - `Framebuffer.get` and `set`;
  - `drawHalfBlocks`, `kittyFrame` and `scaleFramebuffer`.
  - These leave `kept` and stop being counted.
- **The panicking API goes.**
  - `resize` and `pixelsArea`'s panics go.
  - `tryFramebuffer` stops reaching the constructor's size checks: the constructor is private or zero-sized.
  - `sixelFrame`'s register check stays kept until the prover follows `pixelsAtLeast`'s length.
  - The divisor and image-id checks become a `Result` or a caller contract, by the package's panic order.
  - `PixelBytes.text`'s slice is proven.
- **Opt-outs.**
  - [`examples/term-probe.ts`](../../examples/term-probe.ts) drops `--allow-panics` and its header list.
  - The guide markers for it go.
  - [`docs/security/term.md`](../../docs/security/term.md)'s S4b open findings are updated.
- **Generated files.**
  - Regenerate `examples/break-web/help.ts` and `docs/site/break/` (`node examples/break-web/build.mjs`) if `src/break*` output moves.
  - Regenerate the goldens and `docs/reference/`.
