---
name: WP33 — the round trip to TypeScript
overview: --emit-ts, the portability pass and the fix tiers are built, and the two --emit-ts gaps (#1827, #930) are fixed; what is left is compatibility mode (WP28, R6) and a deferred Bun adapter. Each makes the way back out to TypeScript safe enough to widen the way in.
spec: docs/wp33-round-trip.md
priority: 40
issue: 1877
stages:
  - id: r6-compat
    title: WP33 R6 — compatibility mode (WP28) lands
    goal: WP28's staging is finished, which is what R6 means, and the round-trip note's R6 row is ticked.
    verification: node tests/run.js compat && npm run lint
    status: pending
    issue: 1887
    todos:
      - id: r6-track-wp28
        content: Track WP28's remaining stages (C-lib and C4; C2b, C3 and C5 to C7 are cancelled) through its parent issue and close R6 when the last closes — see WP33 R6 — compatibility mode (WP28) lands
        status: pending
      - id: r6-note
        content: Update the R6 row and staging text in docs/wp33-round-trip.md once WP28 is done — see WP33 R6 — compatibility mode (WP28) lands
        status: pending
  - id: bun-adapter
    title: WP33 R7 — a Bun runtime adapter (deferred)
    goal: runtime/core/ has a Bun host adapter beside the Node and browser ones, and the emit-ts differential runs under it.
    verification: node tests/run.js emit-ts && npm run lint
    status: pending
    labels: [deferred]
    issue: 1888
    todos:
      - id: bun-adapter-file
        content: Add a Bun adapter beside the Node and browser adapters under runtime/ — see WP33 R7 — a Bun runtime adapter (deferred)
        status: pending
  - id: emit-ts-u32-const-fold
    title: WP33 — emit-ts folds a u32 constant-table element from an i64 constant in the element type
    goal: tests/cases/const_table_u16_u32.ts agrees under --emit-ts and type-checks under tsc --strict, with no new row in tests/differential/emit-ts-known.txt.
    verification: node tests/run.js emit-ts && npm run lint
    status: done
    issue: 1827
    todos:
      - id: u32-fold-emit
        content: Emit a constant-table element folded from an i64 constant as a number in the table's element type in src/emit-ts/*.ts — see WP33 — emit-ts folds a u32 constant-table element
        status: done
      - id: u32-fold-test
        content: Confirm tests/cases/const_table_u16_u32.ts passes the live differential and tsc --strict — see WP33 — emit-ts folds a u32 constant-table element
        status: done
  - id: emit-ts-nl4014
    title: WP33 — NL4014 stops refusing uncalled generics whose zero or copy every instance writes alike
    goal: An uncalled generic whose body makes no instance-dependent choice is emitted, and the refused fixtures that still depend on T stay refused.
    verification: node tests/run.js emit-ts && npm run lint
    status: done
    issue: 930
    todos:
      - id: nl4014-narrow
        content: Narrow changedText in src/emit-ts/edits.ts and the record check in src/emit-ts/records.ts to the element types that can reach the body — see WP33 — NL4014 stops refusing uncalled generics
        status: done
      - id: nl4014-fixtures
        content: Revisit tests/emit-ts/refused/uncalled-zero.ts, uncalled-copy.ts, uncalled-ctor-zero.ts, uncalled-field-zero.ts and uncalled-wide-zero.ts — see WP33 — NL4014 stops refusing uncalled generics
        status: done
---

# WP33 — the round trip to TypeScript

## Context
R0 to R5 have landed: the note and ledger, the `portability` class behind `--warn-portability`, typed-array names without `push`/`pop`, the runtime split by host, `--emit-ts <dir>` with its live differential, and both `fix` tiers (see [the design note](../../docs/wp33-round-trip.md)). Open are R6 (compatibility mode, which is WP28 on its own staging) and a deferred Bun adapter. The two `--emit-ts` issues this plan carried are closed: #1827 by PR #3308 and #930 by PR #3309, both merged on 2026-12-17. Spec: [design note §9](../../docs/wp33-round-trip.md#9-staging).

## WP33 R6 — compatibility mode (WP28) lands
R6 is done when [WP28](../../docs/wp28-compatibility-mode.md) (#1907) is. C0 and C1 are built (WP28 note §7); as of 2026-12-21 every later WP28 stage, #1910 to #1924, is open; the next stage is C-lib (`Date`, `JSON`, `RegExp`, `Buffer` under compat), then C2b to C7. This stage is a tracking stage with no code of its own: tick R6 on the roadmap page and update the note when WP28's last stage ships.
Likely files: `docs/wp33-round-trip.md`.

## WP33 R7 — a Bun runtime adapter (deferred)
The roadmap lists "A Bun runtime adapter" as deferred. R3 split the runtime into `runtime/core/` with Node and browser adapters; Bun would be a third host. Not planned until a user needs it.
Likely files: `runtime/`.

## WP33 — emit-ts folds a u32 constant-table element from an i64 constant in the element type
#1827: `const MASKS: readonly u32[] = [..., TOP, TOP + 294967295, ...]` with `const TOP: i64 = 4000000000` folds natively to 4294967295, but `--emit-ts` keeps `TOP` a `bigint` and writes the sum into a `number[]`: TS2322, TS2365, and a run-time `TypeError` (exit 1 against native 0). Found by CI on #1826. Expected: fold in the element type, or convert with `Number(...)` for a u32 or u16 table. `tests/cases/const_table_u16_u32.ts` exists on main and is not in `tests/differential/emit-ts-known.txt`; check whether it still fails before changing anything.
Likely files: `src/emit-ts/*.ts`, `tests/differential/emit-ts-known.txt`.

Done: PR #3308 (merge 810968969a) folds the element in `src/emit-ts/numbers.ts` (then `src/emit-ts-numbers.ts`, before the move in #3529) and adds `tests/emit-ts/numbers/tables.ts`; `tests/cases/const_table_u16_u32.ts` has no row in `tests/differential/emit-ts-known.txt`.

## WP33 — NL4014 stops refusing uncalled generics whose zero or copy every instance writes alike
#930: NL4014 refuses an uncalled generic whose body zero-fills `new Array<T>(n)` or copies an element into a slot in a program keeping records inline, because the untyped walk knows nothing about `T`. It over-refuses where every type `T` could take gives the same TypeScript. Fixes the issue names: type uncalled generic bodies in the checker (which also removes the NL8012 stubs), or narrow the choice to the element types that can reach the body. Remember the rule that an untyped emit-ts walk knows nothing: use `walk.typeAt` and `walk.missType()`.
Likely files: `src/emit-ts/edits.ts` (`changedText`), `src/emit-ts/records.ts`, `tests/emit-ts/refused/`.

Done: PR #3309 (merge 32e9c7b289) narrows the record check in `src/emit-ts/records.ts` (then `src/emit-ts-records.ts`) and adds the accepted fixture `tests/emit-ts/records/uncalled-empty.ts`, an uncalled generic whose body makes no instance-dependent choice. The five fixtures under `tests/emit-ts/refused/` (`uncalled-zero.ts`, `uncalled-copy.ts`, `uncalled-ctor-zero.ts`, `uncalled-field-zero.ts`, `uncalled-wide-zero.ts`) still depend on `T` and stay refused, as the goal says. Typing uncalled generic bodies in the checker, the issue's other fix, was not done, so those bodies still emit as NL8012 throwing stubs. Three follow-ups filed from that PR on 2026-12-17 are open and are not stages of this plan: #3313 (an uncalled generic returning a 64-bit integer or `f32` constant is written unstubbed and `tsc --strict` rejects it), #3314 (`push` of an inline record in an uncalled generic is a stub while an indexed store is refused) and #3315 (no check runs `tsc --strict` on the `tests/emit-ts/records/*` expected TypeScript).
