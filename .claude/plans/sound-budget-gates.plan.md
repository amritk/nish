---
name: Checks that hold the sound budgets, and cheaper placing of 256 voices
overview: Three of WP112's performance budgets have a gap in what holds them. Nothing fails when a stream call allocates, nothing in CI runs the full mix natively or as WebAssembly, and 256 moving voices cost 2.04 to 2.13 % of a core against 2 %. Add the two missing kinds of check first, then work on the mixer with those checks in place.
issue: 4552
stages:
  - id: checks
    title: Sound budgets S1 — checks for the stream calls and the full mix
    goal: A check fails when a call of nish/gfx/stream allocates, natively or on wasm32, and CI counts the instructions of 64 moving voices with a room and a full song, natively and as simd128 WebAssembly, and fails when either count rises.
    verification: node tests/run.js performance && node tests/run.js selfhost && node tests/run.js instructions && node tests/run.js instruction-raises && WASI_SYSROOT=/usr node tests/run.js sound-wasm-count && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    todos:
      - id: stream-allocates-nothing
        content: Add the check that no function of nish/gfx/stream allocates, for the native and the wasm32 module, with a mutant of each that it refuses — see Sound budgets S1
        status: pending
      - id: full-scene
        content: Add bench/sound-full.ts (64 moving voices, a room with five walls and a full song) and its native row in bench/instructions.json — see Sound budgets S1
        status: pending
      - id: wasm-count
        content: Count the instructions of the same scene as simd128 WebAssembly, check the count in CI, and fail a raise that has no recorded reason — see Sound budgets S1
        status: pending
      - id: full-times
        content: Measure the full mix in time against the 3 % and 5 % budgets, by a command that can be run from main, and write the table in docs/BENCHMARKS.md — see Sound budgets S1
        status: pending
  - id: placing
    title: Sound budgets S2 — cheaper placing of 256 moving voices
    goal: SoundWorld.mix places 256 moving voices of which 64 are heard for less, with every output sample unchanged, and docs/BENCHMARKS.md says whether that row is now under 2 % of a 3 GHz core or by how much it still misses.
    verification: node tests/run.js sound && node tests/run.js performance && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instructions && WASI_SYSROOT=/usr node tests/run.js sound-wasm-count && NISH_BOOTSTRAP=$PWD/build/seed/bin/nish node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    todos:
      - id: same-samples
        content: Before changing the mixer, record a checksum of every output sample of the sound benches, to compare each step with — see Sound budgets S2
        status: pending
      - id: try-each
        content: Try each listed change to std/sound/mixer.ts, measure it alone, and keep the ones that lower the count and leave the samples unchanged — see Sound budgets S2
        status: pending
      - id: placing-times
        content: Measure the 256-moving row before and after, in cycles a frame, and record the result in docs/BENCHMARKS.md as met or as a miss with its size — see Sound budgets S2
        status: pending
---

# Checks that hold the sound budgets, and cheaper placing of 256 voices

## Context

[#4552](https://github.com/amritk/nish/issues/4552) follows WP112 ([#3930](https://github.com/amritk/nish/issues/3930)), whose plan set performance budgets for `nish/sound` ([`wp112-sound.plan.md`](wp112-sound.plan.md)). Its acceptance check found three gaps:

1. **256 moving voices of which 64 are heard miss the 2 % budget.** They take 1,275 to 1,334 cycles a frame, 2.04 to 2.13 % of a 3 GHz core, where the budget is 1,250 cycles ([`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md)).
2. **No check fails when a call of `nish/gfx/stream` allocates.** The plan says those calls allocate nothing. Only the comment in [`std/gfx/stream.ts`](../../std/gfx/stream.ts) says so today. This is also a box of [#4220](https://github.com/amritk/nish/issues/4220).
3. **No CI job measures 64 voices with a room and a full song, natively or in a browser.** The budgets are 3 % natively and 5 % in a browser with SIMD. By hand, natively, the mix took about 1.9 % of a 2.3 GHz core, and 3.2 to 4.6 % as simd128 WebAssembly. The browser half is also a box of #4220.

**Decided (amritk, 2026-12-31):** "Add the checks and speed up the mixer": an allocation check for the stream calls, a CI row for the full mix natively and for the browser, and work on placing 256 voices until that row is under 2 %. The mixer work is a second pull request, and it may not reach the figure.

## Approach

Two stages, one after the other. The checks come first because they hold the mixer work: S2's gain shows in the rows S1 adds. They also share `bench/instructions.json` and `docs/BENCHMARKS.md`.

**What CI holds is an instruction count, not a time.** The time of a shared runner moves by more than the margins here. A count repeats, so CI can fail on a rise. A count does not say what share of a core the mix takes, so each stage also measures that by hand and records it.

A count of WebAssembly under Node repeats too. Measured for this plan on `bench/sound-mixer.ts` built for `wasm32-wasi`, with cachegrind around `node --single-threaded --predictable --no-wasm-tier-up --no-wasm-lazy-compilation --no-liftoff --hash-seed=1 --random-seed=1`:

| Node | blocks | runs | instructions |
| --- | ---: | ---: | --- |
| 22.24 | 100 | 3 | 667,649,811, 667,650,666 and 667,650,307 |
| 26.13.1 | 100 | 2 | 1,154,639,647 and 1,154,639,500 |
| 26.13.1 | 400 | 2 | 1,462,683,057 and 1,462,683,803 |

The difference of two block counts removes Node's start-up. The result depends on the Node version and on the CPU's features (`--no-enable-avx` moved it), so the row pins both.

**Node 26.13.1 for both stages.** A cloud session has an older Node, where the WebAssembly count is skipped. Install the pinned one outside the repository with `npm install --prefix <dir> node@26.13.1`, and put `<dir>/node_modules/node/bin` first on `PATH` for the count and the times. Set `WASI_SYSROOT=/usr` as well. A run that skips the count does not verify a stage: read its skip lines.

## Sound budgets S1 — checks for the stream calls and the full mix

Test and bench files only. Nothing in `std/`, `src/` or `runtime/` changes.

**The stream calls allocate nothing.** The check goes in the `performance` section of [`tests/suite/selfhost.js`](../../tests/suite/selfhost.js). That section already reads all of `std/gfx/`, so `tests/section-reads.json` does not change. The `gfx` section does not read `std/gfx/stream.wasm32.ts`, so the check does not go there.

- Mirror the rule of `gfxMat4AllocSections` in [`tests/suite/gfx.js`](../../tests/suite/gfx.js): every function a module's IR calls is an `llvm.*` intrinsic, is defined in the same module, or is on a short list of allowed names.
- The native half compiles a small program, written by the test and not named `stream.ts` (that name changes the module's file name), that imports `nish/gfx/stream` and calls all six exports. Compile with `--deny-panics -o <dir>/` and read `stream.ll`. The allowed names are `nishgfx_stream_open`, `nishgfx_stream_push`, `nishgfx_stream_queued` and `nishgfx_stream_close`.
- The wasm32 half compiles the same program with `--target wasm32 --deny-panics` and reads `stream.wasm32.ll`. No call leaves that module today, so nothing is allowed. Its symbols are `nish.gfxStream*`, as in the native module.
- All six exports (`gfxStreamNeeds`, `gfxStreamPush`, `gfxStreamLead`, `gfxStreamUnderruns`, `gfxStreamRefused`, `gfxStreamClose`) must be defined in each file, so a renamed file cannot pass empty.
- A mutant for each half: a copy of the module must be refused when `gfxStreamPush` makes an array whose length is known only at run time, behind a guard so that `--deny-panics` accepts it. The refusal names the call. An array of a fixed length becomes an `alloca`, which is not a heap allocation, and the check lets it pass. A copied module's symbols have no `nish.` prefix, so the mutant's check looks for `gfxStreamPush`.
- Say in the check's comment what it does not read: the C behind the four `nishgfx_stream_*` calls, arrays the compiler puts on the stack, and the two arrays the modules make once at start-up.

**The full scene.** `bench/sound-full.ts` is the scene the 3 % and 5 % budgets name: 64 moving voices, `nish/sound/room` with its five walls, and the full song of `bench/sound-music.ts`.

- Take the scene code from [`bench/sound-room.ts`](../../bench/sound-room.ts) and [`bench/sound-music.ts`](../../bench/sound-music.ts). With no argument it mixes a fixed number of blocks and prints a checksum. With an argument it prints nanoseconds a frame.
- The program makes its instruments before it mixes. Choose the block count so that mixing is at least half of the counted instructions, and say the share in the pull request.
- Register it in `bench/run.mjs` and `bench/instructions.json`, in the same order, and correct the program counts and list in `bench/README.md`. Then make its golden under `tests/self/goldens/checked/bench/`.
- Run `NISH_BOOTSTRAP=$PWD/build/seed/bin/nish node tests/nish-cmp.js` against a freshly fetched seed. Add a file under `tests/nish-cmp/` only if it reports the new program.

**The WebAssembly count.** Add a count mode to [`bench/sound-wasm.mjs`](../../bench/sound-wasm.mjs), which already builds simd128 modules and runs them under Node.

- It builds `bench/sound-full.ts` as simd128, runs it under cachegrind with the Node flags above at two block counts, and reports the instructions of one block from the difference.
- The Node version is pinned to 26.13.1, which CI's `test` job installs. On another version the check is a counted skip that names both versions. Pin the CPU features V8 may use with its flags, starting with `--no-enable-avx`.
- The count goes under a key of its own, `wasm`, in `bench/instructions.json`, with the Node version, the flags and a `tolerance` of its own (0.1 % to start). `node bench/sound-wasm.mjs --count` prints the count, and `--count --update` writes it. `bench/run.mjs --update` and `--raise` must keep that key.
- A new block beside the instruction check in [`tests/suite/bench.js`](../../tests/suite/bench.js), selected by the filter word `sound-wasm-count` (registered beside `instructions` in `tests/suite/harness.js`), fails when the count is above the stored one by more than that tolerance. It is a counted skip where that check is: no valgrind, no clang, not linux-x64, or no wasi-libc.
- `scripts/instruction-raises.mjs` compares the `wasm` rows as it compares `programs`, with the tolerance of the `wasm` key, so a raise with no `raises` entry fails. The entry's `row` is `wasm/sound-full`. Add fixtures for a raised row, a recorded row and a base with no `wasm` key. CI already runs this script, so no workflow file changes.
- Show that both counts catch a regression: make the mixer do more work in a scratch copy, run the two checks, and put the two failures in the pull request.

**The times.** Extend `bench/sound-wasm.mjs` to time `bench/sound-full.ts` too, and to measure the clock beside each round with a loop of known length. The loop WP112 used is not in the repository, so its cycle figures cannot be taken again from `main`. Write the table in `docs/BENCHMARKS.md` against the 3 % and 5 % budgets, under the rules of [`evidence.md`](../evidence.md#measurements). A miss is written as a miss.

**If the runners disagree.** Take the count from at least three CI runs before the pull request is ready. If they differ by more than 0.1 %, widen the tolerance of the `wasm` row alone, to no more than 1 %, and say so in the pull request. If they differ by more than that, ask the owner.

**Owns:** `tests/suite/selfhost.js`, `tests/suite/bench.js`, `tests/suite/harness.js`, `bench/sound-full.ts`, `bench/sound-wasm.mjs`, `bench/run.mjs`, `bench/instructions.json`, `bench/README.md`, `scripts/instruction-raises.mjs`, `tests/fixtures/instruction-raises/**`, `tests/self/goldens/checked/bench/sound-full.ts.txt`, `tests/nish-cmp/sound-full.js`, `docs/BENCHMARKS.md`

## Sound budgets S2 — cheaper placing of 256 moving voices

Runs after S1. Changes [`std/sound/mixer.ts`](../../std/sound/mixer.ts) and no public name.

**Every sample stays the same.** Record a checksum over every output sample of `bench/sound-mixer.ts` (64 still, 64 moving, 256 still, 256 moving), `sound-room`, `sound-music` and `sound-full` before the first change. Compare after each one. The benches' own `check()` adds up every 17th sample only, so it is not enough. A change that moves a sample is dropped, not argued for.

**What the other 192 voices cost.** In a block of 128 frames, 256 moving voices take about 780,600 instructions and 64 take about 719,500. That is about 318 for each voice that is not heard, including the bench's own `moveTo`. The budget needs a cut of 2 to 6 % of the whole row.

**What a first try gave.** The first three changes below together took 256 moving voices from 780,600 to 769,500 instructions a block (1.4 %), with the benches' checksums unchanged. The time fell from 410.7 to 408.2 ns a frame, which is inside the noise. So these three alone do not reach the budget, and the row may still miss after every change on the list.

Measure with `bench/sound-mixer.ts`, whose counted run has only 16 unheard voices, so count the 256-moving scene by its own block count under `valgrind --tool=cachegrind`. Take the times with `taskset -c 2`, at least five rounds with the old and new mixer interleaved, and turn them into cycles with the clock loop S1 commits.

Try each of these, and measure each one alone:

1. Work out a voice's `right`, `up` and `behind` in `render`, which alone reads them, and not for every voice in `choose`.
2. Settle a voice that is not live at the start of the next `advance`, and drop the pass over all voices at the end of the block.
3. Look up a voice's ring only for a live voice.
4. Find the first `loudest` voice inside the pass `advance` already makes. Ties must still go to the same voice.
5. Take the divisions out of the path each voice takes: `find`'s `/` and `%`, `Glide.step` and the distance in `sight`. A division that changes the last bit of a sample stays.

Stop when the 256-moving row is at or under 1,250 cycles a frame in every round, or when all five have been tried and measured. Put a table of the five in the pull request: instructions a block, time, and kept or dropped. Do not change the budget, the number of voices heard or the filter.

- A change to `settle` must still empty the ring of a live voice. Add a case to `tests/link/sound_mixer/` for any branch the change adds, and show that it fails without the branch.
- No allocation in `mix`, and no new performance warning: `node tests/run.js performance`.
- Lower the rows of `bench/instructions.json` that fall, the `wasm` row included (`node bench/sound-wasm.mjs --count --update`, on Node 26.13.1). A row that rises needs its cause measured first.
- Regenerate the goldens with `node tests/self/goldens.js --update`. `mixer.ll` moves in programs that import the mixer, so the move is declared in a new file, `tests/nish-cmp/sound-placing.js`.
- Two documents pin lines or layouts of the mixer: `docs/wp95-adoption.md` and `docs/wp48-layout-survey.txt`. `docs/reference/sound/mixer.md` moves only if a doc comment does.
- This pull request changes `std/`, so it takes its place in the merge order on [#4659](https://github.com/amritk/nish/issues/4659) before it merges.

**Owns:** `std/sound/mixer.ts`, `tests/link/sound_mixer/**`, `tests/self/goldens/checked/**`, `tests/nish-cmp/sound-placing.js`, `bench/instructions.json`, `bench/sound-mixer.ts`, `docs/BENCHMARKS.md`, `docs/wp95-adoption.md`, `docs/wp48-layout-survey.txt`, `docs/reference/sound/mixer.md`, `tests/std-panics.json`

## Decisions

- CI holds the full mix by instruction counts, and the share of a core is measured by hand in the same pull request. (What can a CI row for the full mix measure? The decision asks for the row and does not say what it counts.)
- **Assumed:** simd128 WebAssembly under Node stands for a page in a browser. It is the same engine as Chromium, and `bench/sound-wasm.mjs` took WP112's browser figures the same way.
- **Assumed:** a build without SIMD gets no row, because the plan gives it no budget.
- **Assumed:** the sixth and fifth boxes of #4220 that S1 settles are ticked there by the run's lead when it closes out, not by a stage, and its other boxes stay open.
- If S2 cannot reach 2 %: merge what was gained, and record the miss with its size.
- If nothing on S2's list lowers the count: close S2 without a change to `std/`, and record the five measurements in `docs/BENCHMARKS.md`.

**Run:** not approved yet. Asked on #4552.

## Acceptance

1. Adding an allocation to any of the six functions of `nish/gfx/stream`, natively or on wasm32, fails a check in CI that names the call.
2. CI counts 64 moving voices with a room and a full song natively, and fails when the count rises by more than 0.1 % with no recorded reason.
3. CI does the same for that scene as simd128 WebAssembly, on the pinned Node version, and the step is run there, not skipped.
4. `docs/BENCHMARKS.md` gives the full mix's share of a 3 GHz core against 3 % natively and 5 % with simd128, by a command that runs from `main`.
5. `docs/BENCHMARKS.md` gives the 256-moving row before and after S2 against 2 %, as met or as a miss with its size.
6. Every output sample of the sound benches is the same before and after S2.

## Out of scope

- The ten-minute music test ([#4554](https://github.com/amritk/nish/issues/4554)) and [#4555](https://github.com/amritk/nish/issues/4555).
- The other boxes of #4220.
- A CI job that times the mix, or runs it in a real browser.
- Changing a budget, the number of voices heard, or how a sound is heard.
- Allocation in the C behind the stream calls.

## Tests

- **S1:** the allocation check with its two mutants, the native row, the WebAssembly row, and the new fixtures for `instruction-raises`.
- **S2:** the existing `tests/link/sound_*` programs and their WebAssembly runs, the checksums over every sample, and a case for each new branch.

## Verification

```bash
npm run check && npm run lint && npm run lint:dead
node docs/check-links.mjs
node tests/run.js performance
node tests/run.js selfhost
node tests/run.js instructions
WASI_SYSROOT=/usr node tests/run.js sound-wasm-count
NISH_BOOTSTRAP=$PWD/build/seed/bin/nish node tests/nish-cmp.js
WASI_SYSROOT=/usr node tests/run.js wasi
WASI_SYSROOT=/usr taskset -c 2 node bench/sound-wasm.mjs --runs 5
```
