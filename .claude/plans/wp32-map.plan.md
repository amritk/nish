---
name: WP32 — Map and Set
overview: Map and Set landed; what is left rewords the two refusals of a key/value for...of over a Map, so they state a rule and name forEach, since no new walk is added.
spec: docs/wp32-map.md
priority: 80
issue: 1862
stages:
  - id: s8-map-entries-walk
    title: WP32 S8 — the refusals of a Map's entries read as rules
    goal: A for...of over a Map and any use of entries() are refused with a message that states the rule and names every rewrite, forEach included, and no message, guide page or reference page says the form is missing from this version.
    verification: node tests/run.js reject_ && node tests/diagnostic-coverage.js --require-coverage --strict-refusals && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && node tests/run.js selfhost && npm run check && npm run lint
    status: pending
    issue: 1575
    todos:
      - id: s8-messages
        content: Reword the NL2375 message in src/checker/statements.ts and the NL2356 message in src/checker/members.ts to the exact texts in the stage, and update their fragments in src/diagnostics/codes.ts under the same codes, in the table's length order — see WP32 S8
        status: pending
      - id: s8-pins
        content: Re-pin the .err files that quote the two messages (six under tests/cases, two under tests/wordings) and correct the header comments of the programs that give the tuple as the reason — see WP32 S8
        status: pending
      - id: s8-docs
        content: State the rule in docs/LANGUAGE.md, docs/AI.md, runtime/nish.d.ts, docs/wp32-map.md and the two guide pages, and regenerate docs/reference and the self goldens — see WP32 S8
        status: pending
---

# WP32 — Map and Set

**Run:** defaults

## Context
S1 to S7 (global `Map` and `Set`, iteration, fusion, `nish/map`, `StringMap`, measured against Node) and `Map` reads inside a parallel body have landed (#227 to #244). See [the design note](../../docs/wp32-map.md). Stage id S8 is this plan's numbering.

## Decisions

- **2026-11-25, owner (#1862):** signed off; agents may build this plan.
- **2026-12-21, owner (#1575):** no new spelling. S8 adds no key/value walk, because `m.forEach((v, k) => ...)` already is one, with no allocation and no second lookup. The stage shrinks to rewording the NL2375 and `entries()` refusals as rules, dropping "in this version".
- **2026-12-25, refinement:** the exact texts below, and the tuple reason goes with "in this version", as option 1 of the decision said. NL2375 gains `forEach` as a rewrite: today it names only `keys()` and `values()`, which is the second lookup the decision rests on avoiding.

## WP32 S8 — the refusals of a Map's entries read as rules
Issue #1575, as the owner's decision of 2026-12-21 narrows it. The issue's own text asks for a new loop form; that is **not** built.

**Owns:** `src/checker/members.ts`, `src/checker/statements.ts`, `src/diagnostics/codes.ts`, `tests/cases/reject_map_entries.*`, `tests/cases/reject_set_entries.*`, `tests/cases/reject_map_iter_entries.*`, `tests/cases/reject_map_iter_entries_call.*`, `tests/cases/reject_map_iter_recovery.*`, `tests/cases/reject_destructure_for_of_map.*`, `tests/cases/reject_thread_region_parent_map_entries_walk.*`, `tests/wordings/nl2356_map_entries.*`, `tests/wordings/nl2375_map_iter_entries.*`, `tests/nish-cmp/map-entries-refusals.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/wp32-map.md`, `docs/guide/language/maps-and-sets.md`, `docs/guide/language/destructuring.md`, `runtime/nish.d.ts`

**Generated:** `tests/self/goldens/**`, `docs/reference/**`, `scalar.config.json`

**Model:** sonnet

Probed with the seed (nish 0.75.0) at c84ac3eb: `for (const [k, v] of m)` and `for (const e of m)` exit 1 with NL2375; `m.entries()` and `s.entries()` anywhere exit 1 with NL2356; `m.forEach((v, k) => ...)` compiles.

The new texts, for a `Map<string, i32>` called `m`:

- **NL2375** (`src/checker/statements.ts`, `checkCollectionWalk`): `` `for...of` over `Map<string, i32>` is refused: walk `keys()` or `values()`, as in `for (const k of m.keys())`, or call `forEach((value, key) => ...)`, which visits each key with its value ``
- **NL2356** (`src/checker/members.ts`): `` `entries` is not available on `Map<string, i32>`: a `Map` or `Set` has no `entries`; `forEach((value, key) => ...)` visits each key with its value ``

Rules for the change:

- **Same codes, same places.** Each fragment in `src/diagnostics/codes.ts` is replaced in place of the old one under its own number, chosen as the header of `scripts/gen-diagnostic-codes.mjs` says and sorted where its new length puts it. No program changes from refused to accepted or back, and no IR moves.
- **Pins.** The files that quote the old texts are `reject_map_entries`, `reject_map_iter_entries_call`, `reject_map_iter_entries`, `reject_map_iter_recovery`, `reject_destructure_for_of_map` and `reject_thread_region_parent_map_entries_walk` in `tests/cases/`, and `nl2356_map_entries` and `nl2375_map_iter_entries` in `tests/wordings/`. `reject_set_entries.err` pins only the first words and stays. Header comments that give the tuple as the reason say the rule instead.
- **The pages say the same rule.** `docs/LANGUAGE.md` near 15501 and 15832, `docs/AI.md` near 2638, `docs/wp32-map.md` near 357, `runtime/nish.d.ts` near 36, 7184 ("there is no destructuring", which is no longer true) and 7192, `docs/guide/language/maps-and-sets.md` near 217 and `docs/guide/language/destructuring.md` near 96. Each names `forEach` for a walk of keys with values, and `keys()` with `get` for one that has to stop early, since a `forEach` callback cannot `break` or `return` out of the enclosing function.
- **Out of scope:** the four iterator refusals (NL2358, NL2372 to NL2374) and NL2355 for `new Map(entries)`, which also say "in this version". The decision names two refusals.
- `tests/nish-cmp/map-entries-refusals.js` is written only if `node tests/nish-cmp.js` reports a difference.

## Acceptance criteria

1. Compiling `for (const [k, v] of m)` and `for (const e of m)` over a `Map<string, i32>` exits 1 with NL2375, and the message names `keys()`, `values()` and `forEach((value, key) => ...)` and does not contain "in this version", "this version does not have" or "tuple".
2. Compiling `m.entries()` on a `Map` and `s.entries()` on a `Set`, as a statement and as a `for...of` iterable, exits 1 with NL2356, and the message names `forEach` and contains none of those three phrases.
3. Following each message works: a program rewritten with `forEach((value, key) => ...)`, and one with `keys()` and `get`, compile and print every key with its value in insertion order.
4. A reader of the Maps and sets guide page, the destructuring page, the language reference and the diagnostics reference finds the same rule and the same rewrites, and none of them says the walk is missing from this version or that Nish lacks destructuring.
