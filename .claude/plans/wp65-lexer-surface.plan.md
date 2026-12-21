---
name: WP65 — the surface a lexer port asked for
overview: A C++ formatter port asked for byte search, allocation without the zero fill, non-literal field initializers and a number toString. indexOfByte has landed; the rest of byte search waits on a decision, the zero-fill work and non-literal field initializers are open, and toString was decided and is built.
spec: docs/wp65-lexer-surface.md
priority: 60
issue: 1884
stages:
  - id: s1-byte-search
    title: WP65 S1 — byte search on u8[], indexOf with fromIndex, indexOfByte, equalBytes and compareBytes
    goal: std/bytes has equalBytes and compareBytes through memcmp beside the indexOfByte that landed, with no panic site a --deny-panics caller must opt out of, and the constant-table docs shown to a lexer author.
    verification: node tests/run.js bytes && node tests/run.js c-symbols && node tests/run.js performance && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1629
    related: [1633]
    todos:
      - id: s1-index-of-byte
        content: indexOfByte(b, byte, from, to) in std/bytes, sixteen bytes at a time through nish:simd with no unproven panic site — done in #3398 (f3a3a0ed)
        status: completed
      - id: s1-std-bytes
        content: Add equalBytes and compareBytes to std/bytes through memcmp in the form the S1 decision picks, reserving any new libc call in src/capabilities/c-symbols.ts — see WP65 S1
        status: pending
      - id: s1-docs-measure
        content: Add the golden .ll, negative, LANGUAGE.md rule, cookbook entry, guide page, constant-table docs and a Measured trailer — see WP65 S1
        status: pending
  - id: s2-no-zero-fill
    title: WP65 S2 — allocation without the zero fill, withCapacity and grow
    goal: std/array has withCapacity and grow, where growth copies the old elements once and fills only the new slots (design note §3), then a fill is dropped where a counted loop overwrites it before any read, measured on its own.
    verification: node tests/run.js array && node tests/run.js c-symbols && node tests/run.js performance && npm run check && npm run lint
    status: pending
    issue: 1630
    todos:
      - id: s2-grow
        content: Add withCapacity and grow to std/array with a realloc-backed grow that never exposes stale memory — see WP65 S2
        status: pending
      - id: s2-drop-fill
        content: Drop the zero fill where a counted loop overwrites it before any read, in its own measured commit — see WP65 S2
        status: pending
      - id: s2-docs-measure
        content: Pin a golden .ll whose grow path fills only the new slots and whose withCapacity fills nothing, plus negative, docs and a Measured trailer — see WP65 S2
        status: pending
  - id: s3-field-initializers
    title: WP65 S3 — field initializers that are not literals
    goal: A class field initializer that is not a literal, such as new Map<K, V>(), new Array<T>(n) or a call to a top-level function, runs in declaration order before the constructor body.
    verification: node tests/run.js cls_field_init && node tests/run.js cls_initializers && npm run check && npm run lint
    status: pending
    issue: 1889
    todos:
      - id: s3-initializers
        content: Accept the design note §4 initializers (not reading this, a parameter or a constructor local) in checkLiteralInitializer, src/checker/structs.ts, and emit them in declaration order before the constructor body — see WP65 S3
        status: pending
      - id: s3-tests-docs
        content: Native round trips for a Map, new Array(n), a call and declaration order; negatives for this, a parameter and each refusing place; LANGUAGE.md rule and guide page — see WP65 S3
        status: pending
  - id: s4-number-tostring
    title: WP65 S4 — toString() on a number
    goal: n.toString() with no argument is refused naming the template literal, with a quick-fix.
    verification: node tests/run.js reject_num_tostring && npm run lint
    status: completed
    issue: 1890
    todos:
      - id: s4-verify-close
        content: D1b stands and is built — n.toString() is refused naming the template literal (tests/cases/reject_num_tostring, reject_num_tostring_f64); #1890 closed on 2026-11-22
        status: completed
---

# WP65 — the surface a lexer port asked for

## Context
Landed: array module constants for a byte-class table, as [constant tables](../../docs/LANGUAGE.md#constant-tables). See [the design note](../../docs/wp65-lexer-surface.md). Spec: [design note](../../docs/wp65-lexer-surface.md). S1 to S3 do not depend on one another. Not planned: an array whose `length` covers uninitialised slots, `memchr` for elements wider than a byte, `toString` on arrays or classes. Issues #1629 and #1630, items of the formatter tracker #1633, are S1's and S2's issues.

## WP65 S1 — byte search on u8[]
Spec: [§2](../../docs/wp65-lexer-surface.md#2-byte-search-on-u8-s1). Reported as #1629: programs write byte loops or build a string with `String.fromBytes` to compare a token. `indexOfByte(b, byte, from, to)` has landed in `std/bytes.ts` (#3398): sixteen bytes at a time through `nish:simd`, the tail one at a time, every load behind a test `bounds.ts` proves (`tests/link/std_bytes_index_of_byte_deny_panics`, `std_bytes_index_of_byte_simd`). Left: a non-allocating sub-range compare on `memcmp`. `Array.indexOf` takes one argument today (probe: `b.indexOf(2, 2)` on a `u8[]` → "`indexOf` expects exactly 1 argument, got 2", exit 1).
Likely files: `std/bytes.ts`, `src/capabilities/c-symbols.ts`.

### Decision — S1's remaining surface
The note (§2) also adds `indexOf(x, fromIndex)` on every array, with a negative start counted from the end, and has `equalBytes` and `compareBytes` panic on a range past either end. The first is a second spelling of the byte search `indexOfByte` already is; the second puts a panic site in `std/` that every `--deny-panics` caller must prove away or opt out of.

1. **Strict (Recommended).** No `indexOf(x, fromIndex)`: a search from an index is `indexOfByte` on bytes and a loop elsewhere, and `Array.indexOf` keeps its one argument. `equalBytes(a, aFrom, b, bFrom, count)` answers `false` when either range does not lie inside its array (no equal pair of ranges exists there), and `compareBytes` returns a `Result` whose error names the range, so neither has a panic site.
2. **The note as written.** `indexOf(x, fromIndex)` on every array, lowered to `memchr` on `u8[]`, beside `indexOfByte`; `equalBytes` and `compareBytes` panic outside their arrays, as `copyBytes` does (with `tryCopyBytes` beside it).

Default if skipped: option 1.

## WP65 S2 — allocation without the zero fill, withCapacity and grow
Spec: [§3](../../docs/wp65-lexer-surface.md#3-allocation-without-the-zero-fill-and-grow-s2). Reported as #1630: parallel `i32[]` token tables are grown by allocating, zero-filling and copying. Soundness first: an element readable before written must never expose stale memory.
Likely files: `std/array.ts`, `src/` array allocation, `runtime/*.c`.

## WP65 S3 — field initializers that are not literals
Spec: [§4](../../docs/wp65-lexer-surface.md#4-field-initializers-that-are-not-literals-s3). Not done, though the tracker #1633 ticks #1631: an empty array literal `xs: i32[] = []` is accepted (`tests/cases/cls_field_init`), but every other non-literal is still refused. Probe with the seed: `m: Map<string, i32> = new Map<string, i32>()` → "Field `m` of class `Lexer`: initializers must be literals (assign other values in the constructor)", exit 1; `n: i32 = this.xs.length` → the same refusal, which §4 keeps. The stage builds §4's rule. Each initializer is the store the constructor would write, so it adds no allocation a hand-written constructor does not.
Likely files: `src/checker/structs.ts` (`checkLiteralInitializer`), `src/codegen/classes.ts`, `docs/LANGUAGE.md`, `docs/guide/`.

## WP65 S4 — toString() on a number
Spec: [§5](../../docs/wp65-lexer-surface.md#5-tostring-on-a-number-s4-open-question). Done.

### Decided — D1b
The owner chose D1b (#1632; #1890 closed 2026-11-22): `n.toString()` is refused and the message names the template literal. Probe with the seed: `n.toString()` on an `i32` → "Unknown method `toString` on i32; use a template literal: `${n}`", exit 1. `tests/cases/reject_num_tostring.err` and `reject_num_tostring_f64.err` pin it. D1a, building `n.toString()`, would have been a second spelling of the template literal.
