---
name: WP22 — arrow functions as the declaration form
overview: Arrows are accepted and the corpus is rewritten; the only box left is stage D, rejecting a function definition, a breaking minor the owner decided to do on 2026-11-23.
spec: docs/wp22-arrow-functions.md
priority: 80
issue: 1866
stages:
  - id: d-reject-function
    title: WP22 D — reject a function definition
    goal: A function declaration is a compile error with a quick-fix to the arrow spelling, and the diagnostics that name the entry say the arrow form.
    verification: node tests/run.js arrow-corpus && node tests/run.js link && npm run check && npm run lint
    status: pending
    issue: 1923
    todos:
      - id: d-host-arrow
        content: "Teach the host-module reader (src/features/module-storage/host.ts, and the export lookup that prints `Module ... has no exported function`) to read `export const f = (...): T => ...` as it reads `export function f`, with a host-import round trip in the arrow form, before the rejection lands; otherwise std/gpu/web.ts (54 definitions) and every host module are left with no legal spelling — see WP22 D"
        status: pending
      - id: d-arrowify-async
        content: "Let scripts/arrowify.mjs rewrite `async function` to an `async` arrow (seed 0.73.0 compiles `const g = async (x: i32): Promise<i32> => x + 1`), and run it over bench/, tests/ and std/; its header still calls `async` forbidden by Phase 0 — see WP22 D"
        status: pending
      - id: d-rule
        content: Add the rejection of function definitions and its code in src/ with a tests/link negative — see WP22 D
        status: pending
      - id: d-compat
        content: "Keep the rejection out of WP28's opt-in compat features, whose overload and optional-parameter programs (tests/cases/compat_overloads, compat_optional_params, tests/link/compat_overloads_*) can only be written with `function`, and say so in the rejection's LANGUAGE.md rule — see WP22 D"
        status: pending
      - id: d-entry-text
        content: Reword the NL2229 and NL2149 messages from export function main to the arrow spelling and grep every expected file — see WP22 D
        status: pending
      - id: d-allowlist
        content: Drain tests/function-spelling-allowlist.txt (59 entries on 2026-12-21) and the async definitions, keeping only the rejection cases, parser fixtures and `declare function` — see WP22 D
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
