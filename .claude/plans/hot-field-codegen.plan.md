---
name: Hot field codegen — fewer reloads in array and field heavy code under --allow-panics
overview: Two codegen gaps make array and field heavy loops reload what LLVM could keep in registers. A field compound assignment (`this.end += 1`) emits its load and store with no TBAA tag. An array pointer loaded from a field or an element carries no nonnull, dereferenceable or align fact, so the array's data pointer reloads every iteration. Close both, add a 20-record to JSON micro-bench, and ship one PR with interleaved before/after numbers and a finding for each of the five points asked about.
stages:
  - id: s1-field-codegen
    title: Hot field codegen — TBAA on field compound assignment, header facts on loaded array pointers, and the record-to-JSON bench
    goal: Field compound assignment is tagged like a plain field access, and array pointers loaded from fields and elements carry !nonnull, !dereferenceable !{i64 24} and !align !{i64 8}, so the record-to-JSON micro-bench and the counted HTTP/JSON rows run fewer instructions with byte-identical output. The PR body holds interleaved before/after numbers and a finding for each of the five points.
    verification: npm run build && node tests/run.js cls_ && node tests/run.js arr_ && node tests/run.js record_json && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/self/goldens.js && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && NISH=build/nish bash docs/cookbook/regen.sh --check && node bench/run.mjs --instructions --check && node bench/record-json/run.mjs --pairs 5 --cpu x86-64-v3
    todos:
      - id: s1-baseline
        content: Build the base compiler and record the baseline before touching src. Take valgrind instruction counts and wall time for bench/record-json.ts (added first, compiled by both), json-feed, std-http1, std-json-typed and bench/sqlite-feed (--validate), each built with --allow-panics --cpu x86-64-v3, plus an A-vs-A run — see Measurement
        status: pending
      - id: s1-bench
        content: Add bench/record-json.ts, a 20-record to JSON loop through an Out-style field writer (byte, int, string) checked byte for byte against JSON.stringify. Add its .args, its COUNTED row in bench/run.mjs, and bench/record-json/run.mjs, which builds it with two compilers and runs interleaved pairs, an A-vs-A pair and an output diff — see The micro-bench
        status: pending
      - id: s1-compound-tbaa
        content: In src/emit-classes.ts, tag the load and store of the field compound-assignment path (`p.f op= e`, around the structFieldPointer call that feeds `emitValue(load …)`) with fieldTbaa, as loadField and storeField already do — see Field compound assignment
        status: pending
      - id: s1-array-load-facts
        content: Emit !nonnull, !dereferenceable !{i64 ARRAY_HEADER_BYTES} and !align !{i64 8} on every load of an array value from a class field or an array element, with its proof stated beside the parameter attribute's in src/attributes.ts. Do the same with sizeof for class pointers where the same proof holds — see Array pointer facts
        status: pending
      - id: s1-cases
        content: Add tests/cases goldens with expected .ll for both changes (a field compound in a loop, a field array read under `k < n && k < toI32(a.length)` with a call in the body), each failing when its change is reverted, plus a negative case for any shape the facts must not cover. Register them with node tests/differential/goldens.js --update
        status: pending
      - id: s1-regen
        content: Regenerate the moved tests/cases .ll goldens (npm run test:update), tests/self/goldens/checked, docs/IR_COOKBOOK.md. Add nish-cmp DECLARED entries for each corpus program whose IR moves. Lock the gains with node bench/run.mjs --instructions --update and confirm no row rises
        status: pending
      - id: s1-measure
        content: Rerun the measurement against the branch compiler, interleaved with the base and with an A-vs-A pair. Write the PR body with the table, the output diffs, the changelog strings and the five findings — see Measurement and The five points
        status: pending
---

# Hot field codegen

## Context

The profile names `FeedServer.readFeedCursors`, a loop over `u8[]`, `i64[]` and object arrays bounded by `k < n && k < arr.length`. Its time is spread evenly across the loop, with repeated loads of `0x10(%rax)` (an array's data pointer, field 2 of `%struct.nish_array = { i64, i64, i8* }`) and of `0x8(%r15)` and `0xc(%r15)` (i32 object fields). That source is not in this repo. [bench/sqlite-feed/main.ts](bench/sqlite-feed/main.ts) (`Feed.before`) is a port of it, with the [`Out`](bench/sqlite-feed/out.ts) JSON writer, and stands in for it here.

The lead compiled probes with seed 0.66.0 and `opt -O3` (LLVM 18.1.3) to locate the gaps:

| point asked | what the probe shows | change |
| --- | --- | --- |
| 1. bounds check under `k < n && k < toI32(arr.length)` | Already eliminated, and the length is hoisted (smin of n and len), for a parameter array and a field array alike | none: record it |
| 2. header loads reloaded | Array **parameters** carry `nonnull dereferenceable(24)` (src/attributes.ts, the `ARRAY_HEADER_BYTES` site), so their data pointer hoists. An array loaded **from a field** carries no fact, so its data pointer load stays in the loop body behind the `&&`. Hand-adding `!nonnull !dereferenceable !{i64 24} !align !{i64 8}` to that field load hoists it to the preheader. Without `!align` it does not hoist, and `!noundef` is not needed | **Array pointer facts** |
| 3. `this.field` reloads across calls | LLVM infers memory effects for in-module Nish functions. After a truly opaque call (C, sqlite) a reload is required | none beyond 2 and 5: record it |
| 4. Result returned in registers | `Result<T, E>` whose arms are both scalars returns by value (`docs/LANGUAGE.md`, the Result rule). With a non-scalar arm (`Result<boolean, string>`) it is boxed: `nish_alloc_struct(16)` plus arena mark/grow/release per call, even when inlined. The std HTTP, JSON and sqlite hot paths return scalar-arm Results only. `openCursor`, `reopenCursor` and `prepare` are pointer form, and they are not per-request | none: record it, and file the boxed shape as a follow-up |
| 5. `Out.byte` is a store plus an increment | `this.end += 1` emits its load and store **without TBAA** (the compound path in [src/emit-classes.ts](src/emit-classes.ts) writes `load`/`store` by hand, while loadField and storeField append `fieldTbaa`). Every inlined `out.byte` therefore reloads `end`, `buf` and `buf.length`, and repeats the `sadd.with.overflow` that `room(1)` already did | **Field compound assignment** |

## Approach

- **One stage, one PR.** The request asks for one PR. Both changes edit [src/emit-classes.ts](src/emit-classes.ts) and move the same goldens, cookbook, nish-cmp entries and `bench/instructions.json` rows. Two stages could not run concurrently and would only add a second review and regeneration cycle.
- **Compiler only.** No `std/` file and no public signature changes, so no migration note is needed. `Out` is app and bench code. The per-byte `room()` check that remains is that writer's design, and a reserve-then-store API would be an app change. The PR body reports what `out.byte` costs per byte after the fix.
- **No attribute without a proof.** The load facts claim what the parameter attribute claims: every array value points at a full header. The worker states why a field or element of array type can never hold null or a partial header in this language. If some read can see a zeroed slot (a field read before the constructor assigns it, an element of an array allocated with `new Array(n)`), the fact is limited to the proven shapes, and the excluded ones are pinned with a negative case.
- **The bounds check `Out.byte` keeps** (`end` could be negative, so `end + 1 <= len` does not give `ult sext(end), len`) is left alone. It needs a field range fact, and #3175 measured a ranged field costing more than it saves.

## Field compound assignment

In [src/emit-classes.ts](src/emit-classes.ts), the compound path (`structFieldPointer(emitter, info, kept.address, field)`, then `emitValue(\`load ${ty}, ${ty}* ${ptr}…\`)` and the matching `store`) appends `fieldTbaa(emitter, info, field)` to both. [src/tbaa.ts](src/tbaa.ts) `fieldTbaa` already returns `""` where a tag would be unsound (interfaces, implementing classes, layout classes, `--no-optimize-attributes`), so the change inherits those exclusions. `++`/`--` on a field is refused by the checker, so there is no second path. The element compound path in [src/emit-arrays.ts](src/emit-arrays.ts) is already tagged.

## Array pointer facts

Find every place a `%struct.nish_array*` is loaded from memory the program can name: a class field (loadField and the compound path), an element of an array of arrays, and a captured or boxed slot if one exists. Add `!nonnull !N, !dereferenceable !{i64 ARRAY_HEADER_BYTES}, !align !{i64 8}`. Reuse the existing constant and metadata emitter, not a literal 24. Where the same proof gives a class pointer a `sizeof`, as `pointer.size` does for parameters, add it there too.

## The micro-bench

`bench/record-json.ts` builds 20 records once, each with an i64 id, two strings that need escaping and a boolean. Each iteration writes them as a JSON array through an `Out`-style class (fields `buf: u8[]`, `end: i32`; methods `byte`, `int`, `string`, with the bench's `room` check), folds the bytes into a checksum and prints it. With `check` as an argument it prints the JSON once, and run.mjs diffs that against `JSON.stringify` of the same records, done by Node. Model the harness on [bench/json-writer/run.mjs](bench/json-writer/run.mjs) and the A/B in [bench/sqlite-feed/run.mjs](bench/sqlite-feed/run.mjs): `--base <compiler>` against `build/nish`, `--pairs N` (default 5), `--cpu`, and per pair a valgrind instruction count and a wall time, base and head interleaved. It also runs one A-vs-A pair and prints the median, min–max spread and the A-vs-A band.

## Measurement

- **Hardware and flags.** x86-64-v3 (`--cpu x86-64-v3`, on a host with AVX2, BMI2 and FMA), built with `--allow-panics` and the link and speed profile each bench already uses.
- **Instructions.** `perf stat -e instructions:u` cannot run in a cloud session (no `cpu` PMU, `perf_event_paranoid` 2, perf not installed). Use valgrind's instruction count (`bench/run.mjs --instructions`, Ir) instead. It is deterministic, so its A-vs-A band should be 0, and the PR states it. The owner can rerun `perf stat` on real hardware.
- **Wall time.** At least 5 interleaved base/head pairs and one A-vs-A pair, reporting median and spread. Cover `bench/record-json`, `bench/sqlite-feed` (`--validate`, with its built-in A-vs-A), and the counted `json-feed`, `std-http1`, `std-json-typed` and `std-router` rows.
- **Byte identity.** Each bench's stdout from base and head is diffed (the checksum and the `check` JSON for record-json, and `--validate` for sqlite-feed), and the PR body says so.
- **Base.** The base compiler is `build/nish` built from the branch point (`git worktree` or a second build directory), not the 0.66.0 seed, so the only difference measured is this PR.

## The five points

The PR body has one short section per point, with the IR excerpt or count behind it: what was found, what changed, and what was not changed and why. Point 4's boxed `Result<scalar, string>` shape becomes a follow-up issue, filed at close-out.

## Out of scope

- Field range facts (`end >= 0`) and the remaining bounds check in `Out.byte` (#3175).
- `!range` on array length loads, and `!invariant.load` (arrays grow, so their header is not invariant).
- Returning `Result<scalar, string>` by value, which is an ABI change with its own plan.
- Any `std/` change, and any change to `Out` or the sqlite-feed bench sources.
- `docs/BENCHMARKS.md`: the numbers go in the PR body. A table there would have to name a commit on main.

## Tests

- New `tests/cases` with golden `.ll` for each change, each run once with the change reverted to show it fails (CLAUDE.md, "A test cited for a change fails without it"). Mirror [tests/cases/cls_compound_field.ts](tests/cases/cls_compound_field.ts) and [tests/cases/arr_header_tbaa.ts](tests/cases/arr_header_tbaa.ts).
- A negative case for every shape the facts deliberately leave out.
- The record-json byte check, wired into `tests/run.js` under a `record_json` filter, so CI runs it.

## Verification

The stage's `verification` line, plus CI's nine shards, `examples`, `bootstrap` and `nish-cmp` jobs on the PR head. Before pushing, grep the diff for every `changelog:` string in new nish-cmp `DECLARED` entries and put each in the PR title.

**Owns:** `src/emit-classes.ts`, `src/tbaa.ts`, `src/attributes.ts`, `src/emit-arrays.ts`, `src/emit.ts`, `tests/cases/**`, `tests/self/goldens/**`, `tests/differential/goldens/**`, `tests/nish-cmp.js`, `tests/run.js`, `bench/record-json.ts`, `bench/record-json.args`, `bench/record-json/**`, `bench/run.mjs`, `bench/instructions.json`, `bench/README.md`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**` (+ generated: `docs/reference/**` if any reference page moves)
