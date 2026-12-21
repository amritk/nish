---
name: WP100 — std/fsm, a table-driven state machine for protocol code
priority: 320
overview: Add enum ordinals to the language, then std/fsm, which validates a declarative rule list over three enums (states, events, effects) once into a packed u32 matrix and steps it with one guarded lookup that allocates nothing and answers a Result. Diagnostics, a port of std/net/postgres.ts's connection lifecycle and a guide page follow.
issue: 2947
stages:
  - id: s1-enum-ordinals
    title: WP100 S1 — enum ordinals, an enum value's dense index and an enum's member count
    goal: A builtin maps any enum value to its 0-based declaration index as a ranged integer, and another gives the enum's member count as a constant, both usable on a type parameter inside a generic body.
    verification: node tests/run.js enum && node tests/run.js wasi && node tests/run.js performance && node tests/capabilities.js && node tests/nish-cmp.js && npm run check && npm run lint && npm run lint:dead && NISH=build/nish bash docs/cookbook/regen.sh --check
    status: pending
    labels: [needs-decision]
    issue: 2948
    todos:
      - id: s1-rule
        content: Write the enum-ordinal rule in docs/LANGUAGE.md under Enums (ordinal over distinct values, ranged result, count as a constant, generic use) — see WP100 S1
        status: pending
      - id: s1-checker
        content: Register the two builtins in src/checker/builtins.ts and type them in the checker, refusing a non-enum argument with a new NL code from src/diagnostics/codes.ts, and add their src/capabilities/capabilities.ts rows — see WP100 S1
        status: pending
      - id: s1-emit
        content: Lower the ordinal in src/codegen/builtins.ts to the value itself for a dense 0..n-1 enum and to a switch otherwise and the count to a constant, add the runtime/nish.mjs and --emit-ts lowerings, and check that the ranged result discharges a table index with no src/analysis/bounds.ts change — see WP100 S1
        status: pending
      - id: s1-tests
        content: Add tests/cases/enum_ordinal goldens (dense, sparse, string, generic, indexed), their negatives, a tests/link negative for the new code, the unfrozen.txt and emit-ts-known.txt lines and the nish-cmp DECLARED entries — see WP100 S1
        status: pending
      - id: s1-docs
        content: Declare the builtins in runtime/nish.d.ts with doc comments, add the cookbook entry and the docs/guide/language/types.md section, and regenerate docs/reference — see WP100 S1
        status: pending
  - id: s2-fsm-core
    title: WP100 S2 — std/fsm core, fsmBuild and the zero-allocation step
    goal: std/fsm.ts builds a Machine over three enums from a rule list, refusing an empty list, an oversized table, a duplicate edge and an unreachable state, and steps it with no allocation and no counted panic site.
    verification: node tests/run.js std_fsm && node tests/run.js std-panics && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check
    status: pending
    issue: 2949
    todos:
      - id: s2-prototype
        content: Prototype the step lookup under --emit-panics and settle whether the prover discharges the matrix index or needs teaching in src/analysis/bounds.ts — see WP100 S2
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
        content: Add tests/link/std_fsm plus one case per FsmBuildError and FsmStepError variant, each with its _f64 twin, and a tests/run.js check named "std_fsm ..." that step's IR calls no allocator — see WP100 S2
        status: pending
  - id: s3-fsm-diag
    title: WP100 S3 — FsmTrace and the Mermaid and DOT export
    goal: A fixed-capacity trace records the last N transitions with no allocation after construction, and a Machine prints itself as deterministic Mermaid and DOT text.
    verification: node tests/run.js std_fsm && node tests/run.js std-panics && npm run check && npm run lint && npm run lint:dead && node scripts/gen-reference.mjs --check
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
    title: WP100 S4 — std/net/postgres.ts's connection lifecycle on std/fsm, and a step microbench
    goal: The postgres connection's six states move through a std/fsm Machine with the same wire behaviour and no rise in bench/instructions.json, and a microbench measures step.
    verification: node tests/run.js postgres && node tests/run.js std-panics && node bench/run.mjs --instructions --check && npm run check && npm run lint && npm run lint:dead && node tests/nish-cmp.js
    status: pending
    labels: [needs-decision]
    issue: 2951
    todos:
      - id: s4-home
        content: Settle where the postgres Machine is built and held, by the decision in WP100 S4, and measure its cost on the pg-carrier and pg-codec rows — see WP100 S4
        status: pending
      - id: s4-model
        content: Write the lifecycle as PgState, PgEvent and PgEffect enums and a rule list, turning the ordered comparisons at postgres.ts lines 1939, 1962 and 2016 into events or per-state queries — see WP100 S4
        status: pending
      - id: s4-port
        content: Delete the PG_STATE_ constants so every missed use fails to compile, replace their assignments and reads in std/net/postgres.ts (canSend included) with Machine.step, can and an effect switch, and regenerate the std/net/postgres.ts line pins — see WP100 S4
        status: pending
      - id: s4-bench
        content: Add bench/std-fsm-step.ts and its .args, register it in bench/run.mjs and bench/README.md, record its row with node bench/run.mjs --instructions --update, and regenerate tests/self/goldens/checked — see WP100 S4
        status: pending
      - id: s4-record
        content: Update docs/security/postgres.md and its docs/security/README.md row for the new lifecycle, and add nish-cmp DECLARED entries for any corpus program whose IR moves — see WP100 S4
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
        content: Add the template and a pointer to docs/AI.md and llms.txt — see WP100 S5
        status: pending
---

# WP100 — std/fsm

## Context

There is no state-machine module in std. Every protocol machine is hand-written: `i32` state constants and a `switch` or `if` chain, in [`std/net/http1-codec.ts`](../../std/net/http1-codec.ts) (lines 142–152, 2418–2494), [`std/net/tls/client.ts`](../../std/net/tls/client.ts), [`std/net/postgres.ts`](../../std/net/postgres.ts) (lines 309–314), and [`std/net/http2.ts`](../../std/net/http2.ts) (lines 247–250). Each one's transition graph exists only as scattered assignments, so no tool can list its edges, check that it has no dead states, or draw it.

The proposal is a static-table deterministic FSM: a declarative rule list validated once, then a `step` that is one lookup. Five facts of today's language reshape it:

| Proposal | Language today | This plan |
| --- | --- | --- |
| Generic `Machine<S, E, Eff>` indexes by enum | An enum is a distinct `i32`-backed type with no conversion to or from an integer ([LANGUAGE.md → Enums](../../docs/LANGUAGE.md#enums)) | S1 adds enum ordinals |
| `u16`-backed enums | Enums are always `i32` ([wp23 §10.2](../../docs/wp23-language-surface.md)) | Ordinals are capped at `0xFFFE`, so a cell still packs two `u16` |
| `Fsm.build` | `static` is refused (`reject_cls_static`) | `fsmBuild(...)`, a module function |
| `step` returns `{ state, effect }` | An object literal is an arena allocation | `step` returns `Result<u32, FsmStepError>`, which crosses a call packed in an `i64` with no allocation ([LANGUAGE.md → Result](../../docs/LANGUAGE.md#result-and-error-handling)), and `next`/`effect` unpack it |
| `FsmTrace<S, E, N>` | No const generics ([wp18 §13](../../docs/wp18-generics.md)) | The capacity is a constructor argument, allocated once |

The UI-store extension the proposal mentions belongs to WP92 (#2417), which builds std/ui on std/signals. This plan leaves a clean seam for it (a `Machine` is an immutable value), but adds nothing for it.

## Approach

- **Only the forward conversion.** `step` hands back the next state and the effect as enum values without a `fromOrdinal`. `fsmBuild` keeps two small tables, filled from the values the rules name:
  - `stateAt: S[]`, indexed by state ordinal and pre-filled with `initial`;
  - `effectAt: Eff[]`, indexed by a dense effect number given in first-appearance order and pre-filled with the first rule's effect.

  A cell's `u16` halves index those tables. Only entries a written cell points at are ever read, so the fill values are never observed. S1 therefore adds enum → ordinal and the member count, and nothing that makes an enum from an integer.
- **Dimensions come from the types.** The row and column counts are the member counts of `S` and `E`, constants per instantiation. Every typed state and event is therefore in range, so `step` has no out-of-bounds error. The proposal's `InvalidStateId`, `InvalidEventId` and `InvalidEffectId` cannot be written and are dropped.
- **One error per path, each reachable.** `FsmBuildError` is `EmptyRules`, `TooLarge`, `DuplicateTransition` and `UnreachableState`. `FsmStepError` is `NoTransition`. CLAUDE.md's rule that a new error path lands with the check that provokes it holds for every variant.
- **Caller-owned state.** The connection struct keeps `state: S` beside its own context. A `Machine` is never written after `fsmBuild`, so one can be shared.
- **Built at run time, by a function.** A module `const` holds only numbers, booleans, strings and numeric constant tables, and no top-level code runs ([LANGUAGE.md → Module constants](../../docs/LANGUAGE.md#module-constants)). So neither the rule list nor the `Machine` can be a module constant. A function returning `Result<Machine<...>, FsmBuildError>` builds it, and its caller holds it as a field. Where that caller is a constructor, which cannot fail, is S4's decision.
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

The rule list is illustrative. S4 derives the real one from the code.

## WP100 S1 — enum ordinals, an enum value's dense index and an enum's member count

std/fsm needs one thing the language refuses today: turning an enum value into a table index. This stage adds it as a construct and walks the full checklist in [`docs/ARCHITECTURE.md` → "How to add a construct"](../../docs/ARCHITECTURE.md).

**The rule (docs/LANGUAGE.md, under Enums).**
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
- a `tests/nish-cmp.js` `DECLARED` entry per new case and cookbook entry, since the seed answers "Unknown function".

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

### Decision needed

The spelling: two global builtins (`enumOrdinal`, `enumCount`, as above), or a `nish:enum` module exporting `ordinal` and `count`. A global builtin needs no import; a module keeps the global namespace as it is and groups any later enum helper (a flags form, wp23 §10.1). The draft takes the global builtins, matching `toI32` and the other conversions. Every stage is written with that spelling; the other choice changes only the names and the files S1 touches (a `nish:` module's registration in place of `isBuiltinFunction`).

**Recommendation: the global builtins**, as drafted: one spelling, no import, and the same shape as `toI32`. Whichever is chosen is the only one: the stage does not ship both, and the other spelling gets no alias. **Default if skipped:** the global builtins.

## WP100 S2 — std/fsm core, fsmBuild and the zero-allocation step

**Module surface ([`std/fsm.ts`](../../std/fsm.ts), new).**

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

**The index proof.** Today's prover carries no `matrix.length == rows * cols` fact across method calls (no rule in [`src/analysis/bounds.ts`](../../src/analysis/bounds.ts) does). The first todo prototypes `step` under `--emit-panics` and settles one of two outcomes:
- **(a)** The ranged ordinals plus a constant-length allocation already discharge the index.
- **(b)** The prover is taught the product fact for a `readonly` field whose length is fixed in the constructor, as #2303 did for `new Array` lengths. `FACT_PRODUCT` already exists for caller contracts.

An explicit guard with an unreachable error branch is not an option: no test could reach it.

**validEventsMask with more than 64 events** answers `0` and is documented as defined only for `eventCount <= 64`. It is total, not a panic.

**Registration.**
- Add `fsm` to `stdModuleNames` in [`src/checker/std-modules.ts`](../../src/checker/std-modules.ts).
- Add a row in [`std/README.md`](../../std/README.md)'s module table.
- Add no `tests/std-panics.json` entry. A module with no counted site is absent from that file, as std/base64 is, and `node tests/run.js std-panics` fails on its first site. The done-signal is that run passing with std/fsm absent.
- Add a `nish/fsm` section in [`docs/guide/using-nish/standard-library.md`](../../docs/guide/using-nish/standard-library.md).
- Regenerate `docs/reference/fsm.md` and its route, and `tests/self/goldens/checked/` (`node tests/self/goldens.js --update`).

std/fsm reads no network, terminal or process, so `scripts/security-scope.mjs` asks no record of it.

**Tests.**
- `tests/link/std_fsm`, mirroring [`tests/link/std_term_rate`](../../tests/link/std_term_rate): build a machine, walk a script of events, and print the states and effects.
- One `tests/link` case per build error and one for `NoTransition`. `TooLarge` uses a generated enum of 257 members against one of 256.
- Every case above has an `_f64` twin, whose `args` is `--number-mode f64` as in `tests/link/std_term_rate_f64`.
- A `tests/run.js` check that compiles `std_fsm` and finds no allocator call in `step`'s instantiation in the emitted `.ll`. It fails if `step` returns an object. Its check string starts `std_fsm`, so the stage's `node tests/run.js std_fsm` filter selects it.

## WP100 S3 — FsmTrace and the Mermaid and DOT export

**FsmTrace.** `fsmTraceNew<S, E, Eff>(machine: Machine<S, E, Eff>, capacity: i32): Result<FsmTrace<S, E>, FsmTraceError>` takes a power of two from 2 to 1024; anything else is `Err(FsmTraceError.BadCapacity)`. The machine argument is there so `S` and `E` can be inferred: type arguments are never written at a call site, and a function whose parameters name no type parameter is refused ([Generic functions](../../docs/LANGUAGE.md#generic-functions)). A class constructor cannot fail, so the type is built through that function, as other std types with a failing construction are. It holds:
- one `u64[]` of `capacity` entries, each packing `from | event << 16 | to << 32` as ordinals;
- a `head: u32`, which wraps by its type.

The other operations:
- `record(from, event, to)` writes `entries[head & (capacity - 1)]`.
- `length()` answers `min(head, capacity)`.
- `at(i)` answers oldest-first.
- `dump(stateNames, eventNames): string` formats one line per entry, for a log.

Nothing allocates after construction except `dump`.

**Export.** `Machine.toMermaid(stateNames: readonly string[], eventNames: readonly string[], effectNames: readonly string[]): Result<string, FsmExportError>` and `Machine.toDot(...)` are methods, since they walk the machine's cells. They take name tables indexed by ordinal. A table shorter than its enum's count is `Err(FsmExportError.MissingName)`. Edges come out in `(from, event)` ordinal order, so the output is deterministic. The initial state is marked (`[*] --> X` in Mermaid, an entry arrow in DOT).

**Tests.** `tests/link/std_fsm_diag` pins:
- a trace that wraps twice;
- both exports of the S4-shaped machine, byte for byte.

Cases for the error paths: `fsmTraceNew(m, 3)`, `fsmTraceNew(m, 0)` and a short name table. Every case has its `_f64` twin. Regenerate `tests/self/goldens/checked/`.

## WP100 S4 — std/net/postgres.ts's connection lifecycle on std/fsm, and a step microbench

**Model.** The connection's states are `PG_STATE_AUTH` through `PG_STATE_FAILED` ([`std/net/postgres.ts`](../../std/net/postgres.ts):309–314), set at lines 1920, 2038, 2281, 2338 and 2439, and read at 1794–2050, 2272–2293 and 2655 (`canSend`). Line numbers drift, so the port does not trust the list: deleting the `PG_STATE_` constants makes every missed use a compile error. Three reads compare by order, and enums have no `<`:
- `state >= PG_STATE_STARTING || size < 4` (line 1939);
- `state < PG_STATE_READY` (line 1962);
- `state < PG_STATE_STARTING` (line 2016).

Each becomes either an event whose absence from a state's rules is the refusal (`m.can(state, PgEvent.X)`), or a small per-state query written as a `switch`. Which one is chosen per site, by which keeps the wire behaviour identical. The rules come from the code, not from the sketch in Approach.

**Where the Machine lives.** `PgConnection` and `PgConfig` are built by constructors, which cannot fail, and `new PgConnection(...)` is public API (`std/net/postgres.ts:4298`, `std/net/postgres-async.ts:863`). `pgLifecycle()` answers a `Result`, but its rule list is fixed, so its `Err` arm is unreachable from any test. The first todo measures and settles it:
- **Per connection.** The constructor calls `pgLifecycle()`; the `Err` arm sets `failure` to an existing code. This costs one rule-list allocation, one matrix fill and one BFS per connection, so it is measured against the `pg-carrier` and `pg-codec` rows.
- **Per pool.** `PgPool` and the async client build it once and pass it in. This is cheaper per connection, but it changes the public constructor or adds a second one.

**Decision needed.** Per connection adds a heap allocation, a matrix fill and a BFS to every connect, which today allocates none of them: work that grows with the connection count for a table that never changes. **Recommendation: per pool, through the existing constructor**: `new PgConnection(...)` takes the built `Machine` as a parameter (a breaking change with a migration note in the PR body), never a second constructor beside the first, which would be a second spelling. The first todo still measures both and records the figures. **Default if skipped:** per pool through the one constructor. Per connection is taken only if the owner chooses it and the measurement shows no row of `pg-carrier` or `pg-codec` past its band.

Either way, the `Err` arm is the one branch no test reaches. CLAUDE.md allows that only when it is named as untested in the PR body and in [`docs/security/postgres.md`](../../docs/security/postgres.md)'s open findings, and S4 does both. A `tests/run.js` check that `pgLifecycle()` answers `Ok` pins the rule list itself.

**Port.** The `PG_STATE_` constants go. The `state` field becomes `PgState`, every assignment becomes a `step` plus an effect `switch`, and a step that answers `NoTransition` maps to the error the old branch returned (`PG_ERR_UNEXPECTED`). Error codes, frames and the pool's `PG_SLOT_*` states (line 4160 on) do not change. The slot pool is a separate machine, left out to keep the PR one lifecycle.

**Gate.**
- `node tests/run.js postgres` passes unchanged.
- `node bench/run.mjs --instructions --check` shows no rise. A rise is not recorded as a raise: the step is made cheaper or the port waits.
- `node tests/nish-cmp.js`: every corpus program whose IR moves gets a narrow `DECLARED` entry, whose `changelog` words the squash subject carries.

**Pinned line moves.** Editing `std/net/postgres.ts` moves every `std/net/postgres.ts:LINE:COL` pin and every `"module":"std/net/postgres.ts"` site, plus the `kept` and `residual` entries in `tests/std-panics.json`. The stage regenerates them from the compiler's output in the same PR:
- grep `tests/link/*/expected.caps.json`, `tests/link/*/expected.panics` (`--update-link-goldens`), `tests/wordings/` and `docs/reference/diagnostics/`;
- `node tests/run.js std-panics --update-std-panics`;
- `tests/self/goldens/checked/`.

**Microbench.** `bench/std-fsm-step.ts` and its `.args` follow [`bench/std-base64-encode.ts`](../../bench/std-base64-encode.ts): a `// bench:n` size line, LCG-driven events over the postgres-shaped machine, and an `i64` checksum. It is registered where `std-base64-encode` is:
- a row in `bench/run.mjs`;
- a mention in `bench/README.md`;
- its `tests/self/goldens/checked/bench/` golden;
- its `tests/nish-cmp.js` entries.

Its `bench/instructions.json` row is written by `node bench/run.mjs --instructions --update`, never by hand. Any wall-time claim in the PR body follows `.claude/testing.md` → "A `Measured:` trailer".

**Security record.** [`docs/security/postgres.md`](../../docs/security/postgres.md) describes the lifecycle. Its description and any finding that names a state constant move to the new names, and the row in [`docs/security/README.md`](../../docs/security/README.md) moves if its counts do. Any "never" or "only" the record states about state order keeps its cited check.

## WP100 S5 — the State Machines guide page and the LLM template

[`docs/guide/using-nish/state-machines.md`](../../docs/guide/using-nish/state-machines.md) (new), with its route in `scalar.config.json`, follows [`docs/README.md` → "Writing a guide page"](../../docs/README.md#writing-a-guide-page). It covers:
- when to reach for std/fsm, and when a `switch` is enough;
- the copy-paste template: three enums; a function that builds the rule list and calls `fsmBuild`, since neither can be a module constant; the `Machine` and the `state` held as fields; `step` with its error; and an exhaustive effect `switch`;
- events in place of guards;
- the trace on failure;
- the Mermaid export, with the postgres machine drawn.

[`docs/AI.md`](../../docs/AI.md) gets the template in its std section and a pointer to the page, and `llms.txt` gets the page if it lists guide pages.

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
| S2 | `tests/link/std_term_rate`, `std_term_rate_f64` | `std_fsm` and one case per error variant, each with its `_f64` twin; the no-allocation IR check |
| S3 | the same | `std_fsm_diag` and three error-path cases, each with its `_f64` twin |
| S4 | the existing postgres sections | none for behaviour (they must pass unchanged); a `pgLifecycle()` answers-Ok check; `bench/std-fsm-step.ts` |

Every snippet a PR adds to the tests shows its LLVM IR in the PR body.

## Verification

Each stage runs its own line above, plus CLAUDE.md's definition of done:
- `npm run check`, `npm run lint`, `npm run lint:dead` and `node docs/check-links.mjs`;
- `node scripts/gen-reference.mjs --check` and `node scripts/gen-diagnostic-codes.mjs --check`;
- for S1, the `src/` runs: `node tests/run.js wasi` with `WASI_SYSROOT=/usr`, `node tests/run.js performance`, and the cookbook check.

CI's nine test shards answer for the rest.
