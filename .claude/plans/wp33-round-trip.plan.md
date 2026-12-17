---
name: WP33 — the round trip to TypeScript
overview: --emit-ts, the portability pass and the fix tiers are built; what is left is compatibility mode (WP28, R6), a deferred Bun adapter, and two --emit-ts gaps that over-refuse or emit wrong TypeScript. Each makes the way back out to TypeScript safe enough to widen the way in.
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
        content: Track WP28's remaining stages (C-lib to C7) through its parent issue and close R6 when the last closes — see WP33 R6 — compatibility mode (WP28) lands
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
    verification: node tests/run.js emit-ts && node tests/differential/emit-ts.js --only const_table && npm run lint
    status: pending
    issue: 1827
    todos:
      - id: u32-fold-emit
        content: Emit a constant-table element folded from an i64 constant as a number in the table's element type in src/emit-ts-*.ts — see WP33 — emit-ts folds a u32 constant-table element
        status: pending
      - id: u32-fold-test
        content: Confirm tests/cases/const_table_u16_u32.ts passes the live differential and tsc --strict — see WP33 — emit-ts folds a u32 constant-table element
        status: pending
  - id: emit-ts-nl4014
    title: WP33 — NL4014 stops refusing uncalled generics whose zero or copy every instance writes alike
    goal: An uncalled generic whose body makes no instance-dependent choice is emitted, and the refused fixtures that still depend on T stay refused.
    verification: node tests/run.js emit-ts && npm run lint
    status: pending
    issue: 930
    todos:
      - id: nl4014-narrow
        content: Narrow changedText in src/emit-ts-edits.ts and the record check in src/emit-ts-records.ts to the element types that can reach the body — see WP33 — NL4014 stops refusing uncalled generics
        status: pending
      - id: nl4014-fixtures
        content: Revisit tests/emit-ts/refused/uncalled-zero.ts, uncalled-copy.ts, uncalled-ctor-zero.ts, uncalled-field-zero.ts and uncalled-wide-zero.ts — see WP33 — NL4014 stops refusing uncalled generics
        status: pending
---

# WP33 — the round trip to TypeScript

## Context
R0 to R5 have landed: the note and ledger, the `portability` class behind `--warn-portability`, typed-array names without `push`/`pop`, the runtime split by host, `--emit-ts <dir>` with its live differential, and both `fix` tiers (see [the design note](../../docs/wp33-round-trip.md)). Open are R6 (compatibility mode, which is WP28 on its own staging), a deferred Bun adapter, and two `--emit-ts` issues. Spec: [design note §9](../../docs/wp33-round-trip.md#9-staging).

## WP33 R6 — compatibility mode (WP28) lands
R6 is done when [WP28](../../docs/wp28-compatibility-mode.md) is. C0 and C1 are built; the next stage is C-lib (`Date`, `JSON`, `RegExp`, `Buffer` under compat), then C2b to C7. This stage is a tracking stage with no code of its own: tick R6 on the roadmap page and update the note when WP28's last stage ships.
Likely files: `docs/wp33-round-trip.md`.

## WP33 R7 — a Bun runtime adapter (deferred)
The roadmap lists "A Bun runtime adapter" as deferred. R3 split the runtime into `runtime/core/` with Node and browser adapters; Bun would be a third host. Not planned until a user needs it.
Likely files: `runtime/`.

## WP33 — emit-ts folds a u32 constant-table element from an i64 constant in the element type
#1827: `const MASKS: readonly u32[] = [..., TOP, TOP + 294967295, ...]` with `const TOP: i64 = 4000000000` folds natively to 4294967295, but `--emit-ts` keeps `TOP` a `bigint` and writes the sum into a `number[]`: TS2322, TS2365, and a run-time `TypeError` (exit 1 against native 0). Found by CI on #1826. Expected: fold in the element type, or convert with `Number(...)` for a u32 or u16 table. `tests/cases/const_table_u16_u32.ts` exists on main and is not in `tests/differential/emit-ts-known.txt`; check whether it still fails before changing anything.

Checked at 0b5d5b31: it still fails, but the case no longer shows it. #1826 landed the case with the `u32` elements above 2^31 written as literals (its comment cites #1827), so the differential agrees on it. Folding from `const TOP: i64 = 4000000000` (`[0, 1, TOP, TOP + 294967295]`) still emits `const MASKS: readonly u32[] = [0, 1, TOP, ((TOP + 294967295) >>> 0)]` with `TOP` as `4000000000n`, and the emitted program throws under Node where native prints `4000000000 4294967295 294967294`. This stage puts the `i64` fold back in `tests/cases/const_table_u16_u32.ts` (or adds a case beside it that keeps it) and makes `--emit-ts` write that element as a `number` in the table's element type. `tests/differential/emit-ts-known.txt` is regenerated only under the Node CI pins, so the stage adds no row to it and does not regenerate it.
**Owns:** `src/emit-ts-numbers.ts` · `src/emit-ts-storage.ts` · `tests/cases/const_table_*` · `tests/emit-ts/numbers/**`

## WP33 — NL4014 stops refusing uncalled generics whose zero or copy every instance writes alike
#930: NL4014 refuses an uncalled generic whose body zero-fills `new Array<T>(n)` or copies an element into a slot in a program keeping records inline, because the untyped walk knows nothing about `T`. It over-refuses where every type `T` could take gives the same TypeScript. Fixes the issue names: type uncalled generic bodies in the checker (which also removes the NL8012 stubs), or narrow the choice to the element types that can reach the body. Remember the rule that an untyped emit-ts walk knows nothing: use `walk.typeAt` and `walk.missType()`.

Checked at 0b5d5b31: all five `tests/emit-ts/refused/uncalled-*.ts` fixtures still refuse with NL4014, and each makes a choice that depends on `T` (a zero of `0`, `0n` or `false`; a copy-in or a reference store), so each stays refused. The over-refusal is the body no instance could make take the branch: `new Array<T>(0)` has no slot to fill, and a copied slot no inline record type can reach stores a reference whatever `T` is. The stage emits such bodies and keeps refusing the rest; a new accepted fixture pins the first form at least, and the NL4014 wording in `docs/LANGUAGE.md`, the guide and `tests/wordings/nl4014_uncalled_zero_fill.*` moves with the rule.
**Owns:** `src/emit-ts-edits.ts` · `src/emit-ts-records.ts` · `src/emit-ts.ts` · `tests/emit-ts/refused/**` · `tests/emit-ts/records/**` · `tests/wordings/nl4014_*` · `docs/LANGUAGE.md` · `docs/guide/using-nish/to-typescript.md` · `docs/guide/using-nish/cli.md` · `docs/AI.md`

## Run notes

The two `--emit-ts` stages run at the same time: their `Owns` are disjoint and neither consumes the other's change, so there is no merge-order edge. R6 is a tracking stage with no code until WP28's last stage ships, and R7 is deferred: neither is built in this run, and both stay open on #1877.

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js`

**Generated:** `tests/self/goldens/checked/**` · `tests/differential/goldens/**` · `docs/reference/**` and its routes in `scalar.config.json` · `docs/IR_COOKBOOK.md`

## Acceptance criteria

1. A program whose `u32` constant table holds an element folded from an `i64` module constant (`const TOP: i64 = 4000000000`, elements `TOP` and `TOP + 294967295`) compiles with `nish --emit-ts`, the emitted TypeScript passes `tsc --strict`, and the emitted program, run under Node with the runtime the `--emit-ts` differential uses, prints exactly what the native build prints.
2. The same holds for a `u16` table whose element is an `i64` module constant (`const BIG: i64 = 65000`, element `BIG`): at 0b5d5b31 it emits `[1, BIG, 65535]` with `BIG` a `bigint`, so the fix is the element type's, not `u32`'s alone.
3. On `main`, `tests/cases/const_table_u16_u32.ts` (or a case beside it) holds an element folded from an `i64` constant, and `node tests/differential/emit-ts.js --only const_table` reports every program agreeing, with no `const_table` line in `tests/differential/emit-ts-known.txt`.
4. An uncalled generic whose body is `new Array<T>(0)`, which NL4014 refuses at 0b5d5b31, compiles with `nish --emit-ts`, type-checks under `tsc --strict`, and its program prints what the native build prints.
5. The five fixtures `tests/emit-ts/refused/uncalled-{zero,copy,ctor-zero,field-zero,wide-zero}.ts` still refuse with NL4014, each at the line it names today.
6. What `docs/LANGUAGE.md` and `docs/guide/using-nish/to-typescript.md` say NL4014 refuses matches what the compiler on `main` refuses: a reader following the guide can predict criteria 4 and 5.
