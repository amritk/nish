---
name: WP100 — std/fsm, a table-driven state machine for protocol code
priority: 320
overview: Add enum ordinals to the language, then std/fsm, which validates a declarative rule list over three enums (states, events, effects) once into a packed u32 matrix and steps it with one guarded lookup that allocates nothing and answers a Result. Diagnostics, a port of std/net/postgres.ts's connection lifecycle and a guide page follow.
issue: 2947
stages:
  - id: s1-enum-ordinals
    title: WP100 S1 — enum ordinals, an enum value's dense index and an enum's member count
    goal: A builtin maps any enum value to its 0-based declaration index as a ranged integer, and another gives the enum's member count as a constant, both usable on a type parameter inside a generic body.
    verification: node tests/run.js enum && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/capabilities.js && node tests/nish-cmp.js && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && NISH=build/nish bash docs/cookbook/regen.sh --check
    status: pending
    issue: 2948
    todos:
      - id: s1-rule
        content: Write the enum-ordinal rule in docs/LANGUAGE.md under Enums (ordinal over distinct values, ranged result, count as a constant, generic use) — see WP100 S1
        status: pending
      - id: s1-checker
        content: Register the two builtins in src/checker/builtins.ts and type them in the checker, refusing a non-enum argument with a new NL code from src/diagnostics/codes.ts, and add their src/capabilities/capabilities.ts rows — see WP100 S1
        status: pending
      - id: s1-emit
        content: Lower the ordinal in src/codegen/builtins.ts to the value itself for a dense 0..n-1 enum and to a switch otherwise and the count to a constant, add the runtime/nish.mjs and --emit-ts lowerings, and check that the ranged result discharges an index into a constant-length table, teaching src/analysis/bounds.ts if it does not — see WP100 S1
        status: pending
      - id: s1-tests
        content: Add tests/cases/enum_ordinal goldens (dense, sparse, string, generic, indexed), their negatives, a tests/link negative for the new code, the unfrozen.txt and emit-ts-known.txt lines and the nish-cmp DECLARED entries — see WP100 S1
        status: pending
      - id: s1-docs
        content: Declare the builtins in runtime/nish.d.ts with doc comments, add the cookbook entry and the docs/guide/language/types.md section, and regenerate docs/reference — see WP100 S1
        status: pending
  - id: s2-fsm-core
    title: WP100 S2 — std/fsm core, fsmBuild, the zero-allocation step and its microbench
    goal: std/fsm.ts builds a Machine over three enums from a rule list, refusing an empty list, an oversized table, a duplicate edge and an unreachable state, and steps it with no allocation, no counted panic site and no performance warning; bench/std-fsm-step.ts counts its instructions.
    verification: node tests/run.js std_fsm && node tests/run.js std-panics && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: pending
    issue: 2949
    todos:
      - id: s2-prototype
        content: Prototype the step lookup under --emit-panics and settle whether the ranged ordinals alone discharge the matrix index, or step folds a length guard into its NoTransition test — see WP100 S2
        status: pending
      - id: s2-build
        content: Add std/fsm.ts with FsmRule, FsmBuildError, Machine and fsmBuild (matrix fill, dense effect numbering, duplicate check, BFS reachability, opt-out) — see WP100 S2
        status: pending
      - id: s2-step
        content: Add Machine.step, next, effect, can and validEventsMask — see WP100 S2
        status: pending
      - id: s2-register
        content: Register fsm in src/checker/std-modules.ts, add its std/README.md row and its docs/guide/using-nish/standard-library.md section, regenerate docs/reference and tests/self/goldens/checked, and confirm std-panics passes with no std/fsm entry — see WP100 S2
        status: pending
      - id: s2-tests
        content: Add tests/link/std_fsm plus one case per FsmBuildError and FsmStepError variant, each with its _f64 twin, and a dealt std_fsm section whose check finds no allocator call in step's IR — see WP100 S2
        status: pending
      - id: s2-bench
        content: Add bench/std-fsm-step.ts and its .args over the illustrative postgres-shaped lifecycle, register it in bench/run.mjs and bench/README.md, and record its row with node bench/run.mjs --instructions --update — see WP100 S2
        status: pending
  - id: s3-fsm-diag
    title: WP100 S3 — FsmTrace and the Mermaid and DOT export
    goal: A fixed-capacity trace records the last N transitions with no allocation after construction, and a Machine prints itself as deterministic Mermaid and DOT text.
    verification: node tests/run.js std_fsm && node tests/run.js std-panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/run.js selfhost
    status: pending
    issue: 2950
    todos:
      - id: s3-trace
        content: Add FsmTrace and fsmTraceNew(machine, capacity) to std/fsm.ts with a power-of-two capacity, record and a dump in oldest-first order — see WP100 S3
        status: pending
      - id: s3-export
        content: Add Machine.toMermaid and Machine.toDot taking caller-supplied name tables, in ordinal order — see WP100 S3
        status: pending
      - id: s3-tests
        content: Add tests/link/std_fsm_diag pinning the wrap-around and both exports byte for byte, and cases for a bad capacity and a short name table, each with its _f64 twin, and regenerate tests/self/goldens/checked — see WP100 S3
        status: pending
  - id: s4-postgres-port
    title: WP100 S4 — the postgres connection lifecycle on std/fsm
    goal: PgConnection and PgHandshake move their six states through one std/fsm Machine that each pool builds once, with the same wire behaviour and no rise in bench/instructions.json.
    verification: node tests/run.js postgres && node tests/run.js selfhost && node examples/break-web/build.mjs --check && node examples/gfx/demos/build.mjs --check && node tests/run.js std-panics && node tests/run.js instruction-coverage && node bench/run.mjs --instructions --check && node tests/nish-cmp.js && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    status: pending
    issue: 2951
    todos:
      - id: s4-home
        content: Measure the Machine built per connection and per pool on the pg-carrier and pg-codec rows, record both figures in the PR body, and build it per pool — see WP100 S4
        status: pending
      - id: s4-model
        content: Write the lifecycle as PgState, PgEvent and PgEffect enums and a rule list, turning the four ordered comparisons on a state into events or per-state queries — see WP100 S4
        status: pending
      - id: s4-port
        content: Delete the PG_STATE_ constants so every missed use fails to compile, replace their assignments and reads in std/net/postgres.ts and std/net/postgres-async.ts with Machine.step, can and an effect switch, pass the Machine through every constructor call, and regenerate the line pins — see WP100 S4
        status: pending
      - id: s4-record
        content: Update docs/security/postgres.md, its docs/security/README.md row and docs/guide/using-nish/postgres.md for the new lifecycle and constructor, and add nish-cmp DECLARED entries for any corpus program whose IR moves — see WP100 S4
        status: pending
  - id: s5-guide
    title: WP100 S5 — the State Machines guide page and the LLM template
    goal: A guide page teaches std/fsm with a copy-paste template (three enums, fsmBuild, an exhaustive effect switch), and docs/AI.md points to it.
    verification: npm run lint && node docs/check-links.mjs && node tests/run.js guide
    status: pending
    issue: 2952
    todos:
      - id: s5-page
        content: Add docs/guide/using-nish/state-machines.md and its route in scalar.config.json — see WP100 S5
        status: pending
      - id: s5-ai
        content: Add the template and a pointer to docs/AI.md, and the page to docs/guide/index.md — see WP100 S5
        status: pending
---

# WP100 — std/fsm

## Context

There is no state-machine module in std. Every protocol machine is hand-written: `i32` state constants and a `switch` or `if` chain, in [`std/net/http1-codec.ts`](../../std/net/http1-codec.ts) (lines 142–152, 2418–2494), [`std/net/tls/client.ts`](../../std/net/tls/client.ts), [`std/net/postgres.ts`](../../std/net/postgres.ts) (lines 331–336), and [`std/net/http2.ts`](../../std/net/http2.ts) (lines 247–250). Each one's transition graph exists only as scattered assignments, so no tool can list its edges, check that it has no dead states, or draw it.

The proposal is a static-table deterministic FSM: a declarative rule list validated once, then a `step` that is one lookup. Five facts of today's language reshape it:

| Proposal | Language today | This plan |
| --- | --- | --- |
| Generic `Machine<S, E, Eff>` indexes by enum | An enum is a distinct `i32`-backed type with no conversion to or from an integer ([LANGUAGE.md → Enums](../../docs/LANGUAGE.md#enums)) | S1 adds enum ordinals |
| `u16`-backed enums | Enums are always `i32` ([wp23 §10.2](../../docs/wp23-language-surface.md)) | Ordinals are capped at `0xFFFE`, so a cell still packs two `u16` |
| `Fsm.build` | `static` is refused (`reject_cls_static`) | `fsmBuild(...)`, a module function |
| `step` returns `{ state, effect }` | An object literal is an arena allocation | `step` returns `Result<u32, FsmStepError>`, which crosses a call by value, in registers, with no allocation: packed in an `i64` from an exported function, as `{ i1, i32, i32 }` between internal ones ([LANGUAGE.md → Result](../../docs/LANGUAGE.md#result-and-error-handling)), and `next`/`effect` unpack it |
| `FsmTrace<S, E, N>` | No const generics ([wp18](../../docs/wp18-generics.md): a type parameter ranges over types) | The capacity is a constructor argument, allocated once |

The UI-store extension the proposal mentions belongs to WP92 (#2417), which builds std/ui on std/signals. This plan leaves a clean seam for it (a `Machine` is an immutable value), but adds nothing for it.

## Approach

- **Only the forward conversion.** `step` hands back the next state and the effect as enum values without a `fromOrdinal`. `fsmBuild` keeps two small tables, filled from the values the rules name:
  - `stateAt: S[]`, indexed by state ordinal and pre-filled with `initial`;
  - `effectAt: Eff[]`, indexed by a dense effect number given in first-appearance order and pre-filled with the first rule's effect.

  A cell's `u16` halves index those tables. Only entries a written cell points at are ever read, so the fill values are never observed. S1 therefore adds enum → ordinal and the member count, and nothing that makes an enum from an integer.
- **Dimensions come from the types.** The row and column counts are the member counts of `S` and `E`, constants per instantiation. Every typed state and event is therefore in range, so `step` has no out-of-bounds error. The proposal's `InvalidStateId`, `InvalidEventId` and `InvalidEffectId` cannot be written and are dropped.
- **One error per path, each reachable.** `FsmBuildError` is `EmptyRules`, `TooLarge`, `DuplicateTransition` and `UnreachableState`. `FsmStepError` is `NoTransition`. CLAUDE.md's rule that a new error path lands with the check that provokes it holds for every variant.
- **Caller-owned state.** The connection struct keeps `state: S` beside its own context. A `Machine` is never written after `fsmBuild`, so one can be shared.
- **Built at run time, by a function.** A module `const` holds only numbers, booleans, strings and numeric constant tables, and no top-level code runs ([LANGUAGE.md → Module constants](../../docs/LANGUAGE.md#module-constants)). So neither the rule list nor the `Machine` can be a module constant. A function returning `Result<Machine<...>, FsmBuildError>` builds it, and its caller holds it as a field. Where that caller is a constructor, which cannot fail, S4 says how the `Err` arm is handled.
- **No guards or callbacks.** The caller normalises raw input into distinct events (`AuthOk`, `AuthSasl`), so every edge is in the rule list.

```ts
enum PgState { Auth, ScramFirst, ScramFinal, Starting, Ready, Failed }
enum PgEvent { AuthOk, AuthSasl, SaslContinue, SaslFinal, ReadyForQuery, Fatal }
enum PgEffect { None, SendSaslInitial, SendSaslResponse, Fail }

const pgLifecycle = (): Result<Machine<PgState, PgEvent, PgEffect>, FsmBuildError> => {
  const rules: FsmRule<PgState, PgEvent, PgEffect>[] = [
    { from: PgState.Auth, event: PgEvent.AuthOk, to: PgState.Starting, effect: PgEffect.None },
    { from: PgState.Auth, event: PgEvent.AuthSasl, to: PgState.ScramFirst, effect: PgEffect.SendSaslInitial },
    // ...
  ]
  return fsmBuild(rules, PgState.Auth, false)
}

// in a method, with this.lifecycle a Machine the connection holds
const m = this.lifecycle
const moved = m.step(this.state, PgEvent.AuthOk)
if (moved.isErr()) { return this.fail(PG_ERR_UNEXPECTED) }
this.state = m.next(moved.value)
switch (m.effect(moved.value)) { case PgEffect.None: break; /* ... */ }
```

The rule list is illustrative. S2's microbench and S3's export tests write it out in full; S4 derives the real one from the code.

## Order, and files the stages share

S1, then S2, then S3 and S4 side by side, then S5. S2 consumes S1's builtins, S3 and S4 consume S2's module, and S5 documents all of it, so each of those waits to start. S3 merges before S4, because S4's program imports the module S3 edits and its goldens are regenerated on top.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/LANGUAGE.md`, `docs/security/README.md`, `bench/run.mjs`, `bench/README.md`, `tests/differential/goldens/unfrozen.txt`, `tests/runner-costs.json`, `tests/shard-costs.json`

**Generated (regenerated with the repo's tooling, never edited or merged by hand):** `tests/self/goldens/checked/**`, `docs/reference/**`, `tests/differential/goldens/**`, `tests/section-reads.json`, `bench/instructions.json`. `tests/differential/emit-ts-known.txt` is regenerated only under the Node version CI pins.

The next free NL2xxx number is a shared numbered registry (S1): an open pull request may take it first, and `node scripts/gen-diagnostic-codes.mjs --check` after an update from `main` says so.

## WP100 S1 — enum ordinals, an enum value's dense index and an enum's member count

std/fsm needs one thing the language refuses today: turning an enum value into a table index. This stage adds it as a construct and walks the full checklist in [`docs/ARCHITECTURE.md` → "How to add a construct"](../../docs/ARCHITECTURE.md).

**Owns:** `src/checker/builtins.ts`, `src/checker/checker.ts`, `src/checker/program.ts`, `src/checker/constants.ts`, `src/codegen/builtins.ts`, `src/codegen/runtime.ts`, `src/codegen/util.ts`, `src/analysis/bounds.ts`, `src/capabilities/capabilities.ts`, `src/diagnostics/codes.ts`, `src/emit-ts/**`, `runtime/nish.mjs`, `runtime/nish.d.ts`, `tests/runtime/shim-exports.txt`, `docs/IR_COOKBOOK.md`, `docs/cookbook/**`, `docs/guide/language/types.md`, `tests/nish-cmp/enum-ordinals.js`, `tests/differential/emit-ts-known.txt`, `tests/cases/*enum_ordinal*`, `tests/cases/*enum_count*`, `tests/link/*enum_ordinal*/**`

**The rule (docs/LANGUAGE.md, under Enums).** The spelling is two global builtins, the same shape as `toI32`, declared once in `runtime/nish.d.ts`. There is no `nish:enum` module and no alias.
- `enumOrdinal(k)` takes a value of any enum `K`. It answers its 0-based index among `K`'s distinct values in declaration order, typed `integer<0, N-1>`, where `N` is that count. Two members of one value are one type ([Enums](../../docs/LANGUAGE.md#enums)), so they share an ordinal. A string enum's ordinal is the one it is already represented by.
- `enumCount(k)` takes a value of any enum `K` and answers `N` as an `i32` constant. It takes a value because there are no explicit type arguments at call sites; the argument is not evaluated for anything but its type.
- Inside a generic body, both work on a type parameter. An instantiation's body is checked with `T` bound to its concrete type ([Generic functions](../../docs/LANGUAGE.md#generic-functions)), so an instantiation whose `T` is not an enum is refused there, under the new code.
- An argument that is not an enum is refused under a new NL code: the next free number in the checker's band in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts).

**Builtin wiring** ([`.claude/selfhost.md` → "Adding a builtin"](../selfhost.md)):
- `isBuiltinFunction` and the checker rule in [`src/checker/builtins.ts`](../../src/checker/builtins.ts);
- the lowering in [`src/codegen/builtins.ts`](../../src/codegen/builtins.ts);
- a [`src/capabilities/capabilities.ts`](../../src/capabilities/capabilities.ts) row each, which `node tests/capabilities.js` audits;
- the `runtime/nish.mjs` side;
- an `--emit-ts` lowering, which must cover sparse and string enums, and the `tests/differential/emit-ts-known.txt` lines, regenerated only under the Node that `.github/workflows/ci.yml` pins;
- a `tests/differential/goldens/unfrozen.txt` line per new case;
- a `tests/nish-cmp/` `DECLARED` entry per new case and cookbook entry, since the seed answers "Unknown function".

**Lowering.** For an enum whose values are exactly `0..N-1` in order, the ordinal is the value itself: no instructions. Otherwise it is a `switch` from value to index, and a member constant folds to its index. `enumCount` is always a constant.

**The ranged result must discharge an index.** `table[enumOrdinal(s)]` into an array the prover knows is `N` long should need no check. The `s1-emit` todo checks this under `--emit-panics`. If the prover misses it, teaching [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) the fact joins this stage. The `enum_ordinal_indexed` case pins the answer.

**Rolling freeze.** `src/` may not *use* these builtins until the next release. `std/` may, from this stage on, except `std/cli.ts` ([`.claude/selfhost.md`](../selfhost.md)).

**Tests.** Goldens and native round trips:
- `tests/cases/enum_ordinal_dense`: no instructions;
- `enum_ordinal_sparse`: values `1, 2, 5`, lowered to a switch;
- `enum_ordinal_string`;
- `enum_ordinal_generic`: one generic function over two enums;
- `enum_ordinal_duplicate_value`;
- `enum_ordinal_indexed`: a constant-length table indexed by an ordinal, with no bounds check in the `.ll`.

Negatives: `reject_enum_ordinal_not_enum`, `reject_enum_ordinal_generic_not_enum` and `reject_enum_count_not_enum`, plus a `tests/link` negative with an `expected.err` for the new code. Register the positives with `node tests/differential/goldens.js --update`, and regenerate `tests/self/goldens/checked/`.

**Docs.** `runtime/nish.d.ts` declares both builtins with `@param` and `@returns`. The cookbook gets `docs/cookbook/enum-ordinal.ts`, and [`docs/guide/language/types.md`](../../docs/guide/language/types.md) gets a section in its enums part. Regenerate `docs/reference/` with `node scripts/gen-reference.mjs`.

## WP100 S2 — std/fsm core, fsmBuild, the zero-allocation step and its microbench

**Owns:** `std/fsm.ts`, `docs/guide/using-nish/standard-library.md`, `scripts/gen-reference.mjs`, `scripts/old-idioms.txt`, `tests/run.js`, `tests/suite/**`, `tests/nish-cmp/std-fsm-step.js`, `tests/link/std_fsm*/**`, `bench/std-fsm-step.ts`, `bench/std-fsm-step.args`

**Module surface (`std/fsm.ts`, new).**

```ts
export interface FsmRule<S, E, Eff> { from: S; event: E; to: S; effect: Eff }
export enum FsmBuildError { EmptyRules, TooLarge, DuplicateTransition, UnreachableState }
export enum FsmStepError { NoTransition }

export const fsmBuild = <S, E, Eff>(
  rules: readonly FsmRule<S, E, Eff>[], initial: S, allowUnreachable: boolean,
): Result<Machine<S, E, Eff>, FsmBuildError>

export class Machine<S, E, Eff> {
  step(state: S, event: E): Result<u32, FsmStepError> // the packed cell
  next(move: u32): S
  effect(move: u32): Eff
  can(state: S, event: E): boolean
  validEventsMask(state: S): u64                       // events 0..63; see below
  toMermaid(...): Result<string, FsmExportError>       // S3
  toDot(...): Result<string, FsmExportError>           // S3
  readonly initial: S
  readonly stateCount: i32
  readonly eventCount: i32
}
```

**fsmBuild.**
1. Check dimensions and the list. `EmptyRules` for an empty list. `TooLarge` when `stateCount * eventCount` passes 65,535 cells. That one cap bounds everything a cell packs:
   - a state ordinal is below `stateCount`, so at most `0xFFFE`;
   - effects are numbered densely in first-appearance order, at most one per rule, and duplicates are refused, so there are at most 65,535;
   - no cell can equal the `0xFFFF_FFFF` sentinel.

   So `TooLarge` has one condition, provoked by a 257 × 256 machine, and needs no 65,535-member enum.
2. Allocate the `u32` matrix, `stateCount * eventCount` cells filled with `0xFFFF_FFFF`, and `stateAt` and `effectAt` with the fills Approach names.
3. For each rule, compute `enumOrdinal(from) * eventCount + enumOrdinal(event)`. An occupied cell is `DuplicateTransition`. Otherwise:
   - give the effect its dense number `d`, from a build-time `i32[]` of `enumCount(Eff)` entries that starts at `-1`;
   - write `toU32(enumOrdinal(to)) | toU32(d) << 16`, both halves below 65,536, so the conversions are exact and wrap nothing;
   - record `stateAt[enumOrdinal(to)] = to` and `effectAt[d] = effect`.
4. Run a BFS from `initial` over a `u64[]` bitset of `ceil(stateCount / 64)` words. A state not reached is `UnreachableState`, unless `allowUnreachable`.
5. When `eventCount <= 64`, fill `masks: u64[]` with one word per state.

Build allocates. Step never does.

**step.** Compute the index from the two ordinals and load the cell. The sentinel is `Err(NoTransition)`; otherwise `Ok(cell)`. `next` and `effect` are a shift, a mask and one load from `stateAt` or `effectAt`.

**The indexes.** Every `std/*.ts` module must compile with no `performance` warning in both number modes ([`.claude/testing.md` → "The performance gate"](../testing.md#the-performance-gate)) and no counted panic site, so every index is proven or guarded. No rule in [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) carries `matrix.length == rows * cols` across method calls, and this stage does not add one. The first todo compiles a prototype with `--emit-panics`:
- **`step` and `can`.** If the ranged ordinals discharge the matrix index, there is no guard. Otherwise the guard joins the sentinel test, `if (i >= length || matrix[i] === NONE)`, and answers `NoTransition`. It costs the one compare a bounds check would. Removing it fails the performance gate, which is its test.
- **`next` and `effect`** take any `u32`, so a caller can pass a word `step` never gave. A `next` index past `stateAt` answers `initial`, and an `effect` index past `effectAt` answers the first rule's effect. Both are documented, and a `tests/link` case passes `0xFFFF_FFFF` to each.
- **`validEventsMask`** answers `0` when `masks` has no word for the state, which is also its answer over 64 events.
- **`fsmBuild`** guards its fills and its BFS the same way, or loops to the array's own `length`.

**validEventsMask with more than 64 events** answers `0` and is documented as defined only for `eventCount <= 64`. It is total, not a panic.

**Registration.**
- Add `fsm` to the module list in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts).
- Add a row in [`std/README.md`](../../std/README.md)'s module table.
- Add no `tests/std-panics.json` entry. A module with no counted site is absent from that file, as std/base64 is, and `node tests/run.js std-panics` fails on its first site. The done-signal is that run passing with std/fsm absent.
- Add a `nish/fsm` section in [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md).
- Regenerate `docs/reference/fsm.md` and its route, and `tests/self/goldens/checked/` (`node tests/self/goldens.js --update`).

std/fsm reads no network, terminal or process, so `scripts/security-scope.mjs` asks no record of it.

**Tests.**
- `tests/link/std_fsm`, mirroring [`tests/link/std_term_rate`](../../tests/link/std_term_rate): build a machine, walk a script of events, and print the states and effects.
- One `tests/link` case per build error and one for `NoTransition`. `TooLarge` uses a generated enum of 257 members against one of 256.
- Every case above has an `_f64` twin, whose `args` is `--number-mode f64` as in `tests/link/std_term_rate_f64`.
- A check that compiles `std_fsm` and finds no allocator call in `step`'s instantiation in the emitted `.ll`. It fails if `step` returns an object. `check()` does not filter by its message, so the check is a dealt section of its own: a `stdFsm` entry with `selects("std_fsm")` in `tests/suite/harness.js`, its body in a `tests/suite/` file, and its entries in `tests/section-reads.json`, `tests/runner-costs.json` and `tests/shard-costs.json`.

**Microbench.** `node tests/run.js instruction-coverage` fails on a std module no counted bench reaches, and `bench/instructions-exempt.txt` only shrinks, so the bench lands with the module. `bench/std-fsm-step.ts` and its `.args` follow [`bench/std-base64-encode.ts`](../../bench/std-base64-encode.ts): a `// bench:n` size line, LCG-driven events over Approach's lifecycle, and an `i64` checksum. It is registered where `std-base64-encode` is:
- a row in `bench/run.mjs` and a mention in `bench/README.md`;
- its `tests/self/goldens/checked/bench/` golden;
- a `DECLARED` entry in a file of its own under `tests/nish-cmp/`, since the seed does not know the builtins or the module.

Its `bench/instructions.json` row is written by `node bench/run.mjs --instructions --update`, never by hand. That count can drift between machines with no source change, so a surprising row is compared with the same run at the base commit. Any wall-time claim in the PR body follows `.claude/testing.md` → "A `Measured:` trailer".

## WP100 S3 — FsmTrace and the Mermaid and DOT export

**Owns:** `std/fsm.ts`, `docs/guide/using-nish/standard-library.md`, `tests/link/std_fsm_*/**`

**FsmTrace.** `fsmTraceNew<S, E, Eff>(machine: Machine<S, E, Eff>, capacity: i32): Result<FsmTrace<S, E>, FsmTraceError>` takes a power of two from 2 to 1024; anything else is `Err(FsmTraceError.BadCapacity)`. The machine argument is there so `S` and `E` can be inferred: type arguments are never written at a call site, and a function whose parameters name no type parameter is refused ([Generic functions](../../docs/LANGUAGE.md#generic-functions)). A class constructor cannot fail, so the type is built through that function, as other std types with a failing construction are. It holds:
- one `u64[]` of `capacity` entries, each packing `from | event << 16 | to << 32` as ordinals;
- a `head: u32`, which wraps by its type.

The other operations:
- `record(from, event, to)` writes `entries[head & (capacity - 1)]`.
- `length()` answers `min(head, capacity)`.
- `at(i: i32): u64` answers the packed entry, oldest first, and the exported `FSM_NO_ENTRY` (all ones, which no entry packs to) when `i` is outside `0..length() - 1`. Exported `fsmTraceFrom`, `fsmTraceEvent` and `fsmTraceTo` read an `i32` ordinal out of an entry.
- `dump(stateNames, eventNames): Result<string, FsmExportError>` formats one line per entry, for a log. A name table with no name for a recorded ordinal is `MissingName`.

Nothing allocates after construction except `dump`.

**Export.** `Machine.toMermaid(stateNames: readonly string[], eventNames: readonly string[], effectNames: readonly string[]): Result<string, FsmExportError>` and `Machine.toDot(...)` are methods, since they walk the machine's cells. They take name tables indexed by ordinal. A table shorter than its enum's count is `Err(FsmExportError.MissingName)`. Edges come out in `(from, event)` ordinal order, so the output is deterministic. The initial state is marked (`[*] --> X` in Mermaid, an entry arrow in DOT).

**Tests.** `tests/link/std_fsm_diag` pins:
- a trace that wraps twice;
- both exports of Approach's illustrative lifecycle, byte for byte (S4's real one may land later).

Cases for the error paths: `fsmTraceNew(m, 3)`, `fsmTraceNew(m, 0)` `at` one past the end, and a short name table for `dump` and for each export. The `nish/fsm` section of [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md) gains the trace and the exports. Every case has its `_f64` twin. New cases get their `tests/runner-costs.json` and `tests/shard-costs.json` entries if a check asks for them. Regenerate `tests/self/goldens/checked/` and `docs/reference/fsm.md`.

## WP100 S4 — the postgres connection lifecycle on std/fsm

**Owns:** `std/net/postgres.ts`, `std/net/postgres-async.ts`, `tests/std-panics.json`, `tests/suite/net.js`, `docs/security/postgres.md`, `docs/security/async.md`, `docs/security/crypto-k1.md`, `docs/guide/using-nish/postgres.md`, `docs/wp68-shared-libraries.md`, `docs/wp48-layout-survey.txt`, `scripts/old-idioms.txt`, `scripts/rfc-unspecified.txt`, `bench/instructions-exempt.txt`, `bench/wp68-be-load.ts`, `bench/pg-codec.ts`, `bench/pg-decode/**`, `tests/nish-cmp/postgres-lifecycle.js`, `tests/link/std_postgres*/**`

**Model.** `PG_STATE_AUTH` through `PG_STATE_FAILED` ([`std/net/postgres.ts`](../../std/net/postgres.ts):331–336) are used by three things: `PgConnection` (its `state` field, 2263), the internal `PgHandshake` (1209) that `std/net/postgres-async.ts` dials with, and `pgCheckAuth` (814), which both share. All three move to `PgState`. Line numbers drift, so the port does not trust a list: deleting the `PG_STATE_` constants makes every missed use a compile error. Four reads compare by order, and enums have no `<`:
- `PgHandshake`'s `state >= PG_STATE_STARTING` (line 1314);
- `PgConnection`'s `state >= PG_STATE_STARTING || size < 4` (line 2578);
- `state < PG_STATE_READY` (line 2601);
- `state < PG_STATE_STARTING` (line 2627).

Each becomes either an event whose absence from a state's rules is the refusal (`m.can(state, PgEvent.X)`), or a small per-state query written as a `switch`. Which one is chosen per site, by which keeps the wire behaviour identical. The rules come from the code, not from the sketch in Approach.

**Where the Machine lives: one per pool.** An exported `pgLifecycle()` builds it.
- `new PgConnection(...)` takes the built `Machine` as a parameter. There is no second constructor. This breaks the public API, so the commit is `feat!` with a `BREAKING CHANGE:` note and the PR body carries the migration: call `pgLifecycle()` once and pass its value.
- `PgPool` builds it once in its constructor and passes it to every connection it makes. `PgAsyncPool` does the same, and its dial path hands it to `PgHandshake`, which also takes it as a parameter. Neither pool's constructor changes its signature.
- A constructor cannot fail, and a new `panic` would raise `tests/std-panics.json`, which only shrinks. So a pool holds `Machine | null`. With a null one, `PgPool.wanted()` offers no slot, so `connect` refuses through the panic it already has for a slot that wants no connection, and `pgAsyncDial` answers its existing `-1`. No signature changes.
- Building it per connection would add a rule-list allocation, a matrix fill and a BFS to every connect. The first todo still measures both placements on the `pg-carrier` and `pg-codec` rows and records the figures in the PR body.

That null arm is the one branch no test reaches. It is named as untested in the PR body and in [`docs/security/postgres.md`](../../docs/security/postgres.md)'s open findings. A `tests/link/std_postgres_lifecycle` case that prints `pgLifecycle()`'s `Ok` pins the rule list itself, and fails when a rule is duplicated or a state is cut off.

**Port.** Every assignment becomes a `step` plus an effect `switch`, and a step that answers `NoTransition` maps to the error the old branch returned (`PG_ERR_UNEXPECTED`). Error codes, frames and the pool's `PG_SLOT_*` states do not change. The slot pool is a separate machine, left out to keep the PR one lifecycle.

**Constructor calls.** Besides the pool's own, `new PgConnection(` is called in `bench/pg-codec.ts`, `bench/pg-decode/main.ts`, `docs/guide/using-nish/postgres.md`, the module's header comment and about forty `tests/link/std_postgres*` programs. Those calls gain the argument; no expected output changes.

**Gate.**
- `node tests/run.js postgres` passes with every expected output unchanged. The volatile-wipe counts `tests/suite/net.js` pins under `PgHandshake.step` and `pgAsyncConnect.resume` hold: a lower count is a lost wipe, not a pin to update.
- `node bench/run.mjs --instructions --check` passes with no `--raise`. Its 0.1% tolerance is the meaning of "no rise" here. The benches that call `new PgConnection` build the Machine once, outside their loop. A row past the tolerance is made cheaper, or the stage stops with a `Blocked:` line carrying the figures.
- `node tests/nish-cmp.js`: every corpus program whose IR moves gets a narrow `DECLARED` entry in a file of the stage's own, whose `changelog` words the squash subject carries.

**Pinned line moves.** Editing the two modules moves their pins, which the stage regenerates from the compiler's output in the same PR:
- grep `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics` (`--update-link-goldens`), `tests/wordings/` and `docs/reference/diagnostics/`;
- `node tests/run.js std-panics --update-std-panics`, for the `kept` and `residual` entries; no count in it rises;
- `tests/self/goldens/checked/`, and the manifests `node examples/break-web/build.mjs --check` and `node examples/gfx/demos/build.mjs --check` read.

**Security record.** [`docs/security/postgres.md`](../../docs/security/postgres.md) describes the lifecycle. Its description and any finding that names a state constant move to the new names, and the row in [`docs/security/README.md`](../../docs/security/README.md) moves if its counts do. Any "never" or "only" the record states about state order keeps its cited check.

## WP100 S5 — the State Machines guide page and the LLM template

**Owns:** `docs/guide/using-nish/state-machines.md`, `docs/guide/index.md`, `README.md`, `docs/AI.md`, `scripts/long-paragraphs.txt`, `scripts/gen-reference.mjs`

`docs/guide/using-nish/state-machines.md` (new), with its route in `scalar.config.json`, follows [`docs/README.md` → "Writing a guide page"](../../docs/README.md#writing-a-guide-page). It covers:
- when to reach for std/fsm, and when a `switch` is enough;
- the copy-paste template: three enums; a function that builds the rule list and calls `fsmBuild`, since neither can be a module constant; the `Machine` and the `state` held as fields; `step` with its error; and an exhaustive effect `switch`;
- events in place of guards;
- the trace on failure;
- the Mermaid export, with the postgres machine drawn.

[`docs/AI.md`](../../docs/AI.md) gets the template in its std section and a pointer to the page, and [`docs/guide/index.md`](../../docs/guide/index.md) lists it. The template is compiled and run before it is written, and `node tests/run.js guide` compiles the page's snippets.

## Decisions

- **The ordinal builtins are global: `enumOrdinal(k)` and `enumCount(k)`.** Asked 2026-12-21 on #2948: global builtins, or a `nish:enum` module. Each is declared once in `runtime/nish.d.ts`, with no alias.
- **The postgres Machine is built once per pool, and `new PgConnection(...)` takes it as a parameter.** Asked 2026-12-21 on #2951: per connection, or per pool. It is a breaking change with a migration note, and never a second constructor.
- **Assumed:** `PgHandshake`, the async client's internal handshake, moves to the same Machine, which `PgAsyncPool` builds once. It shares `pgCheckAuth` and the state constants with `PgConnection`, so leaving it out would keep both spellings.
- **Assumed:** a pool whose Machine failed to build makes no connection, through the refusals it already has, not a new panic. No input reaches this: the rule list is fixed.
- **Assumed:** `step` guards its index if it must, and the compiler's bounds prover is not extended for it.
- **Assumed:** the step microbench lands in S2, not S4, because the suite refuses a std module with no counted bench.
- **If the port raises an instruction count that cannot be brought back:** S4 waits, and S1, S2, S3 and S5 ship without it. S5 then draws the illustrative lifecycle.

- **S4's PR waits for the owner's yes.** Asked 2026-12-26 on #2947: it changes the state checks in the postgres authentication code. It is reviewed and made green first, and S5 waits behind it. No other merge needs one, and none is approved in advance.

**Approved:** 2026-12-26, by the owner, via /feature on #2947.

**Run:** merges on its own · report as a file · deadline 12h

## Acceptance

1. A program that prints `enumOrdinal` for every member of a dense, a sparse and a string enum gets `0..N-1` in declaration order, and `enumCount` prints `N`, both directly and through a generic function.
2. `enumOrdinal(1)` and `enumCount(1)` are refused at compile time with the new NL code, whose entry is in `docs/reference/diagnostics/`.
3. A program built on `nish/fsm` walks a scripted list of events and prints the expected states and effects, in both number modes.
4. `fsmBuild` answers `EmptyRules`, `TooLarge`, `DuplicateTransition` and `UnreachableState`, and `step` answers `NoTransition`, each from a program that provokes it. The unreachable-state program builds when `allowUnreachable` is true.
5. `Machine.step` allocates nothing: its emitted IR has no allocator call, and `node tests/run.js std-panics` passes with no `std/fsm.ts` entry.
6. A trace of capacity 4 given ten transitions dumps the last four, oldest first, and a capacity of 3 is refused.
7. `toMermaid` and `toDot` give the same text on every run, with the initial state marked, and a name table that is too short is refused.
8. `grep -rn PG_STATE_ std/` finds nothing, and `node tests/run.js postgres` passes with no expected output changed from before the run.
9. `node bench/run.mjs --instructions --check` passes on `main`, with no raise recorded for a postgres row by this run and a `std-fsm-step` row present.
10. The State Machines guide page is routed on the site, its template compiles and runs as pasted, and `docs/AI.md` links to it.

## Out of scope

- The UI store (`fromAny` wildcards, a reducer, a dirty flag). It is WP92's (#2417), on std/signals.
- Guards, callbacks or context inside a transition.
- Per-byte parsers on std/fsm (`http1-codec.ts`, the `WsUtf8` DFA). The instruction-count rule makes a table lookup a regression risk there; a later plan can measure it.
- `u16`-width enums, and making an enum from an integer (`fromOrdinal`).
- The postgres pool's `PG_SLOT_*` machine, and every other std protocol machine.
- Using the ordinal builtins in `src/` before the next release (the rolling freeze).

## Tests

| Stage | Mirrors | New |
| --- | --- | --- |
| S1 | `tests/cases/enum_ir`, `reject_enum_not_i32` | `enum_ordinal_*` goldens, `reject_enum_ordinal_*`, one `tests/link` negative |
| S2 | `tests/link/std_term_rate`, `std_term_rate_f64` | `std_fsm` and one case per error variant, each with its `_f64` twin; the no-allocation IR check; `bench/std-fsm-step.ts` |
| S3 | the same | `std_fsm_diag` and three error-path cases, each with its `_f64` twin |
| S4 | the existing postgres sections | none for behaviour (every expected output stays); `std_postgres_lifecycle` |

Every snippet a PR adds to the tests shows its LLVM IR in the PR body.

## Verification

Each stage runs its own line above, plus CLAUDE.md's definition of done:
- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`;
- `node scripts/gen-reference.mjs --check` and `node scripts/gen-diagnostic-codes.mjs --check`;
- for S1 to S4, `node tests/run.js selfhost` (the performance ratchet is there, not in `performance`);
- for S1 and S2, which edit `src/`, `WASI_SYSROOT=/usr node tests/run.js wasi`, reading its skip line;
- for S1, the cookbook check;
- last, `npm run ci:local` on the finished, clean, unpushed commit, before every push to the pull request ([`.claude/testing.md` → "A receipt from ci:local"](../testing.md#a-receipt-from-cilocal)).

CI's nine test shards answer for the rest.
