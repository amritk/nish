---
name: WP66 — C libraries from their headers, callbacks, and a cheap crossing
overview: nish c-import, opaque classes, array fields, named buffer pairs and package-linked C all landed. This run builds S6, C callbacks (the owner's decision of 2026-11-23 on #1997), and cuts the instructions a program pays to cross between Nish and C in both directions, measured against C twins with SQLite as the use case.
spec: docs/wp66-c-headers.md
priority: 80
issue: 1996
stages:
  - id: s6-callbacks
    title: WP66 S6 — C callbacks, a top-level function passed as a C function pointer
    goal: A top-level function named at a call of a declare function is passed to C as the address of its C-ABI entry, C calling it costs a measured handful of instructions over a C callback, and the three decided rules (registering thread only, never after the registering call returns, a panic aborts) are each enforced and each provoked by a test.
    verification: node tests/run.js ffi && node tests/run.js c_callback && node tests/run.js c-import && node tests/run.js std-panics && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/c-callback/run.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 1997
    todos:
      - id: s6-decide
        content: Record the owner's S6 decision of 2026-11-23 (#1997) in section 8 S6 and section 9 of docs/wp66-c-headers.md, with the guard's design and its cost — see WP66 S6 — C callbacks
        status: pending
      - id: s6-check
        content: Accept a top-level function named at the call as a function-typed parameter of a declare function in the src/ checker, and refuse an arrow, a method, a capture, a generic and a reference held in a variable, each with a diagnostic code and a tests/link negative — see WP66 S6 — C callbacks
        status: pending
      - id: s6-lower
        content: Lower the argument to the address of the function's C-ABI entry (the function itself where its signature is already C's, as an export is), analysed as an export, with the registration guard and the abort-on-panic entry — see WP66 S6 — C callbacks
        status: pending
      - id: s6-tests
        content: Add a tests/cases/c_callback_* program (golden .ll, llvm-as, native round trip) and tests/link/c_callback_* cases that call it from another thread, after the call returned and with a panic, each failing with its own message — see WP66 S6 — C callbacks
        status: pending
      - id: s6-sqlite
        content: Add the SQLite use case, a program that runs sqlite3_exec with a Nish row callback, and bench/c-callback with its C twin measuring instructions per callback invocation under cachegrind for a scalar-only callback, one reading its char ** with readStruct and one copying a column with readCString, with --base and --check — see WP66 S6 — C callbacks
        status: pending
      - id: s6-minimal
        content: Cut the callback entry to the least the rules need, measured row by row against the C twin (no arena work for a callback that does not allocate, the guard one load and one branch), and record what each instruction over C is for — see WP66 S6 — C callbacks
        status: pending
      - id: s6-docs
        content: Update docs/LANGUAGE.md, the cookbook, docs/guide/using-nish/c-import.md and docs/security/c-import.md for callbacks — see WP66 S6 — C callbacks
        status: pending
  - id: s9-crossing-ledger
    title: WP66 S9 — what a call from Nish into C costs, shape by shape, and the string crossing cut to C's
    goal: Every argument and result shape a declare function takes has a recorded instructions-per-call figure against a C caller of the same library function, and the string shapes (the ffi-nul search and the returned-string copy) cost measurably fewer instructions than on main, with no safety check removed.
    verification: node bench/ffi-crossing/run.mjs --check && node tests/run.js ffi && node tests/run.js c-symbols && node tests/run.js std-panics && node tests/run.js performance && node bench/run.mjs --instructions --check && node examples/break-web/build.mjs --check && WASI_SYSROOT=/usr node tests/run.js wasi && NISH=build/nish bash docs/cookbook/regen.sh --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3376
    todos:
      - id: s9-ledger
        content: Add bench/ffi-crossing, a Nish program and its C twin making the same calls to one small C library for each shape, with a cachegrind instructions-per-call table, --base and --check — see WP66 S9 — the crossing ledger
        status: pending
      - id: s9-nul
        content: Cut the ffi-nul test's cost per string argument in src/emit-strings.ts (natively a direct memchr or inline scan in place of the nish_str_index_of call chain, wasm32 unchanged, and NUL-free proofs widened in src/bounds.ts) — see WP66 S9 — the crossing ledger
        status: pending
      - id: s9-result
        content: Cut the returned-string copy's cost in src/emit-strings.ts (one pass where strlen and memcpy are two), keeping the arena copy and the ffi-null test — see WP66 S9 — the crossing ledger
        status: pending
      - id: s9-record
        content: Record the before and after table in docs/wp27-ffi.md sections 8c and 8d and in docs/BENCHMARKS.md, each shape's figure against its C twin — see WP66 S9 — the crossing ledger
        status: pending
  - id: s10-sqlite-crossing
    title: WP66 S10 — nish/sqlite's crossings cut to what its C twin pays
    goal: The instructions per call that nish/sqlite pays over its C twin on bench/sqlite's feed and cursor workloads fall by more than the run's spread, with no API change, the same failure codes, and every guard still provoked.
    verification: node bench/sqlite/run.mjs --validate && node bench/sqlite/run.mjs --instructions && node tests/run.js sqlite && node tests/run.js budget && node scripts/gen-reference.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 3377
    todos:
      - id: s10-profile
        content: Add feed against twin.c to bench/sqlite/run.mjs --instructions, then attribute the feed and feed-cursor-walk gaps between the build and twin.c / twin-cursor.c to their sites under callgrind, crossing by crossing — see WP66 S10 — nish/sqlite's crossings
        status: pending
      - id: s10-cut
        content: Cut the crossings that cost more than the C twin pays in std/sqlite.ts and runtime/sqlite/nish-sqlite.c (a text column read with its length and no strlen, fewer calls per row), each cut kept only where it measures — see WP66 S10 — nish/sqlite's crossings
        status: pending
      - id: s10-record
        content: Record the before and after instructions per call in bench/README.md's SQLite section and docs/BENCHMARKS.md, and regenerate every pin the std/sqlite.ts line moves reach — see WP66 S10 — nish/sqlite's crossings
        status: pending
---

# WP66 — C libraries from their headers, callbacks, and a cheap crossing

## Context
Landed: S1 (`zeroext`), S2 (`nish c-import`), S3 (opaque classes), S4 (array fields), S5 (buffer pairs), S7 (a package links C) and S8 (c-import writes opaque classes, array fields and buffer pairs) — see [the design note](../../docs/wp66-c-headers.md). Parent issue #1996; S6 is #1997.

The owner widened the run: crossing between C and Nish should lose as few instructions as it can, in both directions, with SQLite as the use case. What a crossing costs today, read from the seed's IR and the benches:

- **C into Nish.** An export is its own C entry: `define noundef i32 @addOne(i32 noundef %x)`, no trampoline and no arena mark (the host scopes the arena with `nish_arena_mark`/`release`). A callback should cost the same plus its guard.
- **Nish into C.** A scalar, `CPtr` or opaque-handle argument is passed as is. A `string` argument is the header's bytes at +8 after the `ffi-nul` test, a call to `nish_str_index_of(s, "\0")` that scans the whole string, skipped for a NUL-free literal, `null` or a local `judgeForeignStrings` (`src/bounds.ts`) proves NUL-free. A `string` result is `strlen` + `memcpy` into the arena, after the `ffi-null` test. A buffer pair checks its count.
- **nish/sqlite.** Under callgrind the build runs 4.2 % more instructions per `feed` call than C, about 7,800 of 186,300 (`docs/BENCHMARKS.md`, "SQLite: nish/sqlite, SQLite's C API and rusqlite"). Measured in this session at `ee070151` with `node bench/sqlite/run.mjs --instructions` (cachegrind, 100 and 1,100 calls): `feed-cursor-walk` is 124,742 instructions a call against 122,389 for `twin-cursor.c` (+2,353, 1.9 %, about 118 a walked row), and 129,812 against 122,605 in the THREADSAFE=2 pair (+7,207, 5.9 %). Run #3293 (`ffi-call-overhead`) already cut the adapter's hit paths (`0ff6ed0`) and owns the Result ABI change in #3301; S10 measures from what that run leaves. Since `ee070151`, #3301 and #3334 (cursor entries check a missed handle's slot inline) merged, so S10 re-measures both pairs at its base and claims only its own change's delta.

**Shared (append-only):** `tests/run.js` · `tests/runtime-budgets.js` · `docs/wp7-runtime.md` · `docs/BENCHMARKS.md` · `tests/nish-cmp.js` · `docs/security/README.md` · `bench/instructions.json` (regenerated, never hand-edited) · `THIRD_PARTY_NOTICES.md` · `tests/std-panics.json` (per-module counts: a stage changes only the rows its change moves) · `src/c-symbols.ts` (a reservation is one appended name)

**Generated (regenerate, never hand-merge):** `tests/self/goldens/checked/**` · `tests/differential/goldens/**` · `docs/IR_COOKBOOK.md` · `docs/reference/**` · `scalar.config.json` reference routes · `examples/break-web/help.ts` · `docs/site/break/**` · `demos/manifest.json` · the golden IR of cases a stage does not own (`tests/cases/*.ll`, `tests/link/*/*.ll`, `tests/link/*/expected.ir`), which an IR change moves

**Shared numbered registry:** diagnostic codes (`node scripts/gen-diagnostic-codes.mjs --check`): S6 adds codes, and a parallel run may take the next number; renumbering on an update is mechanical.

## WP66 S6 — C callbacks
Spec: [section 8, S6](../../docs/wp66-c-headers.md#s6-callbacks-open-question). Decided by the owner on 2026-11-23 (comment on #1997): build it with conservative rules. A C callback is a top-level function named at the call, analysed like an export, and (1) C may call it only on the registering thread, (2) never after the registering call returns, and (3) a panic inside it aborts rather than unwinding through C frames.

Design, for the worker to confirm or replace with a cheaper one that enforces the same rules:

- **Spelling.** A `declare function` parameter whose type is a function type, `(row: CPtr, n: i32, values: CPtr, names: CPtr) => i32`; every parameter and the result are types `--emit-header` can already write. The argument at the call is the bare name of a non-generic top-level function, as a `spawn` task is; the checker refuses an arrow, a method, a capture, a generic and a reference held in a variable (a WP51 reference is an `i32` tag, not an address), each with its own code.
- **Lowering.** The argument is the address of the function's C-ABI entry: the function itself where its ABI is already C's, as an export is. The function is `visibleOutside`, so `src/bounds.ts` gives it no entry fact the fixpoint cannot prove for an unknown caller.
- **The guard.** One thread-local count of registrations in flight, raised before the registering call and lowered after it (and on its error path). The entry tests it first: zero means another thread or a late call, and both end the program with a message naming the callback. About three instructions a call; the worker measures it. The count is a `thread_local` global the emitted IR defines, not a runtime symbol, so no `runtime/` file changes; on wasm32 without threads it is a plain global. If the guard cannot be pure IR, the PR opens `Blocked:` rather than edit `runtime/`.
- **Panics.** A Nish panic already never unwinds: `nish_panic` prints and exits 1 (`runtime/nish.h`). A panic inside a callback does the same, so rule (3) holds with no new code on the panic path; a guard failure exits the same way with its own message. The tests assert exit 1 and each message. Under `--deny-panics` a callback's panic sites count as the program's, as an export's do.
- **Arena.** The entry marks and releases the arena only when the callback allocates, so a callback that reads its arguments and returns pays nothing for it.
- **The use case.** A program that opens an in-memory SQLite database and runs `sqlite3_exec` with a Nish row callback, reading its `char **` arguments with `readStruct` and `readCString`, linked to the vendored SQLite as `tests/link/sqlite_link` links it (`scripts/build.sh` links SQLite for a program that declares an `sqlite3_*` function). `bench/c-callback/` runs it and a C twin at 100 and 1,100 rows under cachegrind and prints the instructions per callback invocation on both sides, in three rows: a scalar-only callback (the entry and guard alone), one that reads its `char **` with `readStruct`, and one that copies a column with `readCString`. `--check` fails when the scalar-only row costs more than its recorded figure over C. The `readCString` row moves when S9's copy cut lands, so it is reported on its own; acceptance re-measures it after both merge.
- **Rolling freeze.** `src/` cannot use callbacks until the next release ships them; the programs that do live under `tests/` and `bench/` and are compiled with `build/nish`.
- Late registration (`sqlite3_create_function`, `sqlite3_busy_handler`) stays out: rule (2) forbids it, and WP99 S10 (`docs/wp99-native-interop.md` §6.5) plans stored callbacks.

**Owns:** `src/declarations.ts` · `src/emit.ts` · `src/fnrefs.ts` · `src/emit-fnrefs.ts` · `src/checker.ts` · `src/types.ts` · `src/generics.ts` · `src/expressions.ts` · `src/program.ts` · `src/parallel.ts` · `src/escape.ts` · `src/attributes.ts` · `src/panics.ts` · `src/codes.ts` · `src/diagnostics.ts` · `src/interop-header.ts` · `src/interop-abi.ts` · `runtime/nish.d.ts` · `docs/wp66-c-headers.md` · `docs/LANGUAGE.md` · `docs/guide/using-nish/c-import.md` · `docs/guide/using-nish/interop.md` · `docs/security/c-import.md` · `docs/cookbook/**` · `docs/reference/diagnostics/**` · `tests/cases/c_callback*` · `tests/link/c_callback*/**` · `bench/c-callback/**`
Not `src/bounds.ts` or `src/emit-strings.ts` (S9's): an export's entry facts already come from `visibleOutside`, so a callback needs no change there; if one is needed, the PR opens `Blocked:`.
Merge order: `src/types.ts` was also changed by #3301 (run `ffi-call-overhead`), which merged before fan-out (main `cc70c182`), so S6 starts from it. #3354 (capture-free arrows in value position) also landed: an arrow passed as a C callback stays refused under the decided rule, with its own code. Likely touches: a function-typed parameter is a WP29 compile-time parameter today, refused on a `declare function` by `functionTypeHereMessage` (`src/declarations.ts:110`, `src/generics.ts:1911`) and skipped at `src/emit.ts:2108` and `src/checker.ts:1459`; `FunctionSig.visibleOutside` (`src/program.ts:345`) is set only by `exported || hidden`, so a callback needs its own way in; `isSpawnEntry` (`src/parallel.ts:299`) is the model for a function named at the call; `src/escape.ts` special-cases foreign calls. The call lowering at `src/emit.ts:2105` (`sig.isCompileTime(i)` passes nothing for a WP29 function argument today), `checkForeignSignature` in `src/declarations.ts`.

## WP66 S9 — the crossing ledger
What each shape a `declare function` takes costs per call, measured against C making the same call, and the string shapes cut.

- **The ledger.** `bench/ffi-crossing/`: a small C library (`lib.c`) whose functions do almost nothing (return an argument, `strlen` a string, fill a buffer), a Nish program that calls each N times through `declare function`, and a C twin making the same calls. `run.mjs` builds both, runs each at 100 and 1,100 calls under cachegrind, and prints instructions per call for each shape: `i32`, `f64`, narrow (`zeroext`), `CPtr`, an opaque handle, a `string` argument (literal, proven NUL-free local, unproven of 16 and 1,024 bytes), `string` and `string | null` results, a buffer pair. `--base <compiler>` runs the same table for another compiler; `--check` fails when any scalar, `CPtr` or handle shape costs more than C (target: zero), and when a string shape rises over the figure the PR records.
- **The `ffi-nul` search.** Today a call to `nish_str_index_of` with a one-byte needle, which reaches `memchr` through two runtime frames (`runtime/runtime-text.c`); `src/emit-strings.ts` says why the search stays in the runtime (`runtime.c`'s ceiling). Natively, a direct `memchr` over the header's length (already reserved in `src/c-symbols.ts`) or an inline scan saves those frames; wasm32's freestanding build has no `memchr`, so it keeps `nish_str_index_of`. The ledger measures the gain before the PR claims it, per length. Widen `judgeForeignStrings` to prove NUL-free what is plainly so: a concatenation or template of NUL-free parts, a number's text, a string read from a NUL-free source. The test stays wherever nothing proves the string NUL-free: a cut that drops a check is a blocking finding.
- **The returned string.** `strlen` then `memcpy` reads the C string twice; one pass reads it once, natively, with wasm32 as it is if its runtime has no cheaper form. The `ffi-null` test and the arena copy stay (§8d says why). `readCString` shares the copy (`emitCStringCopy`), so the cut also lowers what a callback pays to read a C string (S6's `readCString` row).
- **IR moves.** The cut changes the IR of every string crossing in `std/` and the corpus: the PR adds its `tests/nish-cmp.js` `DECLARED` entries and reads `node bench/run.mjs --instructions --check` against the same check at the base commit in the same container.
- **Record.** Before and after per shape in `docs/wp27-ffi.md` §8c/8d and a `docs/BENCHMARKS.md` section naming a commit `main` can reach, with `--base` runnable from main.

**Owns:** `src/emit-strings.ts` · `src/bounds.ts` · `bench/ffi-crossing/**` · `docs/wp27-ffi.md` · `tests/ffi-string.js` · `tests/cases/ffi_string*` · `tests/cases/ffi_nul*` · `tests/cases/panics_ffi_nul*` · `tests/link/ffi_nul*/**` · `tests/link/ffi_string*/**` · `docs/security/runtime.md` (rows RT-14, RT-15, RT-16: the string crossing's record)
Not `src/emit.ts` (S6's): the call site already hands each string argument to `emitForeignString` and each result to `emitForeignStringResult`, so the cuts live in `src/emit-strings.ts`.

## WP66 S10 — nish/sqlite's crossings
`bench/sqlite/run.mjs --instructions` measures `feed-cursor-walk` against `twin-cursor.c` and its THREADSAFE=2 pair; S10 adds `feed` against `twin.c` to it, so both gaps are rerunnable with `--base`. S10 first attributes each gap to its sites (a text column copied with `strlen` where `sqlite3_column_bytes` already knows the length, a call per column where C reads the row's columns in one, the table-id lookup per call), then cuts the ones that cost more than C pays, in `std/sqlite.ts` and the adapter. Each cut is kept only when it measures outside the A-vs-A band; a cut that drops a check (a stale handle, a misuse code) is a blocking finding. No API change: every exported signature of `std/sqlite.ts` stays as it is.

**Owns:** `std/sqlite.ts` · `runtime/sqlite/nish-sqlite.c` · `bench/sqlite/**` · `bench/README.md` · `docs/sqlite-cursor.md` · `docs/security/sqlite.md` · `docs/guide/**/sqlite*.md` · `tests/link/std_sqlite*/**` · `tests/wordings/*sqlite*` · the `std/sqlite.ts:LINE:COL` pins in `tests/link/std_sqlite_caps/expected.caps.json`, `tests/link/std_sqlite_deny_ffi/expected.err` (already under `std_sqlite*`) and `docs/wp48-layout-survey.txt`
Not `src/` (S6's and S9's). It builds on main's compiler; a gain that needs S9's shapes is a follow-up, not a reason to wait. The adapter takes no new libc call (that would need `src/c-symbols.ts`, S9's); a `.text` growth moves its row in `tests/runtime-budgets.js` and `docs/wp7-runtime.md` (shared) with the measurement, and the sqlite `.text` budget check runs before each push.
