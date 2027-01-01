---
name: WP22 — arrow functions as the declaration form
overview: Arrows are accepted and the corpus is rewritten; what is left is stage D, a breaking minor the owner decided to do on 2026-11-23, in two pull requests, first the tooling and the sweep and then the refusal.
spec: docs/wp22-arrow-functions.md
priority: 80
issue: 1866
stages:
  - id: d-arrow-tooling
    title: WP22 D, tooling — arrows in host modules, async arrows in the codemod, and the sweep
    goal: Host modules and the arrowify codemod take arrows, async ones included, the corpus is rewritten, and the entry diagnostics name the arrow spelling, while `function` still compiles.
    verification: node tests/run.js arrow-corpus && node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 4600
    todos:
      - id: d-host-arrow
        content: "Teach the host-module reader (src/features/module-storage/host.ts, and the export lookup that prints `Module ... has no exported function`) to read `export const f = (...): T => ...` as it reads `export function f`, move the host module src/features/module-storage/page.ts spells out as text to arrows, with a host-import round trip in the arrow form, and rewrite std/gpu/web.ts (54 definitions). The `function` form of a host module still works after this stage — see WP22 D, tooling"
        status: pending
      - id: d-arrowify-async
        content: "Let scripts/arrowify.mjs rewrite `async function` to an `async` arrow (seed 0.73.0 compiles `const g = async (x: i32): Promise<i32> => x + 1`), and run it over bench/, tests/ and std/; its header and SKIP_REASONS still call `async` forbidden by Phase 0. The `arrow-corpus` check asks the codemod what it would rewrite, so this change and the sweep of tests/ land together — see WP22 D, tooling"
        status: pending
      - id: d-entry-text
        content: Reword the NL2229 and NL2149 messages from export function main to the arrow spelling and grep every expected file — see WP22 D, tooling
        status: pending
      - id: d-allowlist
        content: "Take out of tests/function-spelling-allowlist.txt (63 entries on 2027-01-01) every entry whose subject is not the `function` spelling, the pinned-position goldens included, and rewrite the Nish sources embedded in test harnesses and bench generators (tests/suite/*.js, tests/*.js, tests/abi-conformance, tests/page-c, bench/wp60-dyn/gen.mjs, bench/wp93-dispatch/gen.mjs). Keep `declare function`, the compat programs, and the programs that exist to show `function` is accepted or how it is diagnosed: `function` still compiles after this stage — see WP22 D, tooling"
        status: pending
  - id: d-reject-function
    title: WP22 D — reject a function definition
    goal: A function declaration is a compile error with a quick-fix to the arrow spelling.
    verification: node tests/run.js arrow-corpus && node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 1923
    todos:
      - id: d-rule
        content: "Add the rejection of function definitions, its code and its `--fix` in src/ with a tests/link negative, and the rule in docs/LANGUAGE.md and the guide. The stage starts only after `d-arrow-tooling` and #4588 have merged — see WP22 D"
        status: pending
      - id: d-compat
        content: "Keep the rejection out of WP28's opt-in compat features, whose overload and optional-parameter programs (tests/cases/compat_overloads, compat_optional_params, tests/link/compat_overloads_*) can only be written with `function`, and say so in the rejection's LANGUAGE.md rule — see WP22 D"
        status: pending
      - id: d-last-definitions
        content: "Recount with the pattern of section 7 on the day's main, rewrite what is left (examples/wasm-arena, anything merged since the sweep), and reduce tests/function-spelling-allowlist.txt to rejection cases, parser fixtures, fix inputs, compat programs and `declare function` — see WP22 D"
        status: pending
---

# WP22 — arrow functions as the declaration form

## Context
Stages A to C landed: both compilers accept `const f = (...) => ...`, both spellings emit byte-identical IR, docs, examples, `src/`, `std/` and tooling are rewritten, a Biome rule blocks new `function` declarations, and the test corpus is arrows (the `arrow-corpus` check keeps it). See [the design note](../../docs/wp22-arrow-functions.md). Spec: [design note](../../docs/wp22-arrow-functions.md).

## WP22 D — reject a function definition
Rejecting `function` withdraws an accepted construct. Recounted on 2026-12-21 with [§7](../../docs/wp22-arrow-functions.md#7-the-surfaces-measured)'s pattern, `src std tests bench examples docs` hold 689 top-level definitions, 190 of them not `async`. The note's 542 and 101, counted on 2026-11-18, are stale. The 54 in `std/gpu/web.ts` are new since that count, and that file is a host module. The diagnostics naming the entry still say `export function main`; rewording them retires NL2229 and NL2149 for a spelling change, which is stage D's to do.

Three facts the earlier text got wrong or left out, each reproduced with the seed (nish 0.73.0):
- **`async` has an arrow spelling.** `const g = async (x: i32): Promise<i32> => x + 1;` with an `async` arrow `main` that awaits it prints `wrote af.ll`, exit 0. The "no arrow spelling" premise in the note's §7 and §10 and on #1923 is stale. `scripts/arrowify.mjs` still refuses `async function` (its header, line 6), so the async definitions need a codemod change, not a language change.
- **A host module accepts only `function`.** With `--target wasm32 --host host.ts`, `export const hostAdd = (a: i32, b: i32): i32 => a + b;` fails with `hm.ts:1:10: error: Module \`./host.ts\` has no exported function \`hostAdd\``, and the same function written as `export function hostAdd(...)` prints `wrote hm.ll`. Rejecting `function` without teaching the reader the arrow form would leave host modules with no legal spelling. The fix is to make the arrow the one spelling there too (todo `d-host-arrow`). Exempting host modules would keep the second spelling.
- **Compat mode needs `function`.** WP28's compat overloads and optional parameters (`tests/cases/compat_overloads.ts`, `tests/link/compat_overloads_*`) are bodiless signatures before one implementation, which §9 says has no arrow form. The seed refuses `compat_overloads.ts` without its `.args` (`5:1: error: Functions must have a body`), so these programs exist only under the opt-in compat features. The rejection is a strict rule that leaves them alone (todo `d-compat`).

Likely files: `src/syntax/parser.ts`, `src/checker/statements.ts` (`refuseBindingForm`, per the note's §9a), `src/features/module-storage/host.ts`, `scripts/arrowify.mjs`, `tests/function-spelling-allowlist.txt`.

### Decided — whether stage D happens
1. **Do it now (Recommended).** A breaking minor on 0.x is cheaper than a major after 1.0, and it leaves one spelling.
2. Leave it undone: no break, but two spellings stay accepted.

**Decided by the owner on 2026-11-23 (#1923): option 1.** Stage D rejects `function` definitions, rewords NL2229 and NL2149, and drains the allowlist, as a breaking minor while on 0.x. The `async` case is settled first. That case turned out to need only the codemod, as shown above.

### Decided — two stages

Asked on 2027-01-01 whether to split #1923, with the rewrite tool first and the `function` refusal last, the owner answered: "yes, split #1923 into two stages". That approves the split and nothing else: no merge in advance, no other change of scope. What goes in each stage below is the run's own slicing.

### Refined 2027-01-01, against `c752df88`

**Shared (append-only):** `tests/run.js`, `tests/suite/sections.js`, `scripts/shard-costs.mjs`, `tests/section-reads.json`, `tests/nish-cmp/**` (a new file)

Generated, regenerated and never merged by hand: `tests/self/goldens/**`, `tests/differential/goldens/**`, `docs/reference/**`, `docs/site/break/**`, `demos/**`.

**Recount.** §7's pattern finds 932 definitions, 197 of them not `async`, in 339 files: `src` 0, `std` 54 (all in `std/gpu/web.ts`), `tests` 832 (136 not `async`), `bench` 42 (3), `examples` 2 (2), `docs` 2 (2). The `async` ones grew by 236 since 2026-12-21, because nothing refuses a new one yet. Count again when the work starts.

**Why the sweep is in the first stage.** The `arrow-corpus` check asks `scripts/arrowify.mjs` which definitions it would rewrite. Once the codemod takes `async function`, every `async` definition under `tests/` fails that check, so the codemod and the sweep are one change.

**Settled while refining.** `docs/cookbook/fn-add-function.ts` and `tests/differential/arrow-parity/declared.ts` exist to show that the two spellings agree (§9a), so they stay through the first stage and go with the spelling in the second. The refusal is placed as §9a says: a flag set by the parser, refused in `refuseBindingForm` after NL2203 and the `export default` refusal.

### WP22 D, tooling — stage `d-arrow-tooling` (#4600)

**Owns:** `src/checker/checker.ts`, `src/checker/builtins.ts`, `src/checker/declarations.ts`, `src/checker/program.ts`, `src/diagnostics/**`, `src/features/module-storage/host.ts`, `src/features/module-storage/page.ts`, `src/capabilities/c-symbols.ts`, `src/driver/compilation.ts`, `src/interop/abi.ts`, `std/gpu/web.ts`, `scripts/arrowify.mjs`, `scripts/inline-functions.mjs`, `scripts/arrow-verify.mjs`, `scripts/smoke.sh`, `tests/function-spelling-allowlist.txt`, `tests/suite/*.js`, `tests/*.js`, `tests/abi-conformance/**`, `tests/gfx/checks/**`, `tests/page-c/**`, `tests/nish/run.ts`, `tests/self/diagnostics-*.txt`, `tests/differential/*.js`, `tests/cases/**`, `tests/link/**`, `tests/wordings/**`, `tests/emit-ts/**`, `tests/parser/**`, `tests/host-import/**`, `tests/host-window/**`, `tests/fix/**`, `tests/panic/**`, `tests/postgres/**`, `tests/differential/arrow-parity/**`, `bench/**/*.ts`, `bench/wp60-dyn/gen.mjs`, `bench/wp93-dispatch/gen.mjs`, `docs/cookbook/**`, `docs/IR_COOKBOOK.md`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/FAQ.md`, `docs/ARCHITECTURE.md`, `docs/RUN_UNDER_NODE.md`, `docs/wp10-ci.md`, `docs/wp21-packages.md`, `docs/wp22-arrow-functions.md`, `docs/wp27-ffi.md`, `docs/wp28-compatibility-mode.md`, `docs/wp50-wasm-host.md`, `docs/wp54-async-wasm.md`, `docs/guide/**`, `runtime/nish.d.ts`, `docs/wp51-function-references.md`, `docs/wp93-closures.md`

Nothing holds its start. `function` still compiles after it merges, and no existing program changes meaning. The order inside it: the host-module reader, the codemod, the rewrite with its goldens, the rewording. It edits none of `src/checker/statements.ts`, `src/syntax/` or `src/features/compat/`, and leaves `examples/wasm-arena/` to the second stage, because #4592 is changing it. Before its merge, every open pull request is scanned for an added `function` definition under `tests/`, which would fail `arrow-corpus` on `main`. It meets criteria 3 and 4, and most of 5.

### WP22 D, the refusal — stage `d-reject-function` (#1923)

**Owns:** `src/syntax/parser.ts`, `src/syntax/nodes.ts`, `src/checker/statements.ts`, `src/checker/checker.ts`, `src/diagnostics/**`, `src/features/compat/**`, `std/**`, `scripts/arrowify.mjs`, `tests/function-spelling-allowlist.txt`, `tests/suite/*.js`, `tests/*.js`, `tests/cases/**`, `tests/link/**`, `tests/wordings/**`, `tests/parser/**`, `tests/fix/**`, `tests/emit-ts/**`, `tests/abi-conformance/**`, `tests/gfx/checks/**`, `tests/page-c/**`, `tests/host-import/**`, `tests/differential/*.js`, `tests/differential/arrow-parity/**`, `bench/**`, `examples/**`, `docs/cookbook/**`, `docs/IR_COOKBOOK.md`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/FAQ.md`, `docs/ARCHITECTURE.md`, `docs/wp22-arrow-functions.md`, `docs/wp28-compatibility-mode.md`, `docs/guide/**`, `runtime/nish.d.ts`

Depends on `d-arrow-tooling` and on #4588, which goes first on `src/checker/statements.ts`: it starts when both have merged. The two stages' `Owns` overlap, and that is safe because they never run together. The definitions are counted again on that day's `main`. It merges last: before the merge, every open pull request's diff is scanned for an added `function` definition, and the merge waits for each one that has one, or that pull request moves to the arrow first. It meets criteria 1, 2 and 6, and finishes 5.

### Acceptance criteria

1. A top-level `function` or `async function` with a body is a compile error whose message names the function and the arrow spelling, and `--fix` rewrites it to an arrow that compiles.
2. `declare function`, and the overload and optional-parameter programs under the opt-in compat features, compile as before.
3. A host module that exports `export const f = (...): T => ...` is imported and called by a wasm32 program, and `std/gpu/web.ts` has no `function` definition.
4. The diagnostics that named `export function main` name the arrow spelling.
5. §7's pattern over `src std tests bench examples docs` finds only files the allowlist names as rejection cases, parser fixtures, fix inputs or compat programs.
6. `docs/LANGUAGE.md` states the rule and its exceptions, and no guide page shows a `function` definition as accepted code.
