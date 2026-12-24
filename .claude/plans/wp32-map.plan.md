---
name: WP32 — Map and Set
overview: Map and Set landed; one open follow-up accepts a key/value walk, for (const [k, v] of m.entries()), now that destructuring has landed, without a pair allocation or a second lookup.
spec: docs/wp32-map.md
priority: 80
issue: 1862
stages:
  - id: s8-map-entries-walk
    title: WP32 S8 — accept for (const [k, v] of m.entries()) and for (const [k, v] of m)
    goal: The exact [k, v] pattern over a Map walks the table once with the value read in place, with no allocation, no pair and no second lookup, and every other entries() use stays refused.
    verification: node tests/run.js map && node tests/run.js performance && node tests/nish-cmp.js && npm run check && npm run lint
    status: pending
    labels: [needs-decision]
    issue: 1575
    todos:
      - id: s8-lower
        content: Lower the [k, v] for...of head over a Map as the keys() table walk with the value slot read in place in src/ — see WP32 S8
        status: pending
      - id: s8-negatives
        content: Add negatives for entries() stored, returned or spread, defaults, rest, nesting and assignment patterns, and drop the needs-destructuring wording from NL2375 — see WP32 S8
        status: pending
      - id: s8-ir-measure
        content: Pin a golden .ll with no allocation, no pair alloca and one table walk, and measure against the keys() plus get loop with a noise band — see WP32 S8
        status: pending
      - id: s8-docs
        content: Update the LANGUAGE.md rule, cookbook entry, Map guide page and AI.md Map note, and register the case with the differential goldens — see WP32 S8
        status: pending
---

# WP32 — Map and Set

## Context
S1 to S7 (global `Map` and `Set`, iteration, fusion, `nish/map`, `StringMap`, measured against Node) and `Map` reads inside a parallel body have landed (#227 to #244). See [the design note](../../docs/wp32-map.md). Spec: [design note](../../docs/wp32-map.md). No open roadmap boxes; stage id S8 is this plan's numbering.

## WP32 S8 — accept for (const [k, v] of m.entries()) and for (const [k, v] of m)
Issue #1575. Both forms are refused today (`reject_map_entries`, `reject_map_iter_entries_call`, NL2375 `reject_map_iter_entries`); the workaround the plan was written against is `keys()` plus `get`, a second lookup per key. That is no longer the only walk: `m.forEach((v, k) => ...)` compiles and is the walk with the value read in place, and both refusals already name it as the rewrite. Destructuring declarations have landed (`tests/cases/destructure_array`), so the blocker named in the issue is gone. Only the exact `[k, v]` pattern (or a hole, `[, v]`) in a `const`/`let` head is accepted; `Set` stays as is.
Hard conditions from the issue: every program that compiles today keeps its IR (nish-cmp moves are defects, not `DECLARED` entries); the new loop allocates nothing and does one table walk; it is measured against the workaround on `Map<string, i32>` and `Map<i32, i32>` with a self-baseline noise band; peak RSS and allocation count do not rise; no new NL9xxx warning.
Likely files: `src/` Map for...of lowering, `docs/LANGUAGE.md` (around the NL2375 note), `docs/AI.md`.

### Decision — whether S8 adds a spelling

Probed with the seed (nish 0.73.0) on a `Map<i32, i32>`:

- `for (const [k, v] of m.entries())` exits 1: "`entries` is not available on `Map<i32, i32>`: … `forEach((value, key) => ...)` visits each key with its value".
- `for (const [k, v] of m)` exits 1: "`for...of` over `Map<i32, i32>` needs `entries()` … walk `keys()` or `values()` instead".
- ``m.forEach((v, k) => { console.log(`${k} ${v}`); });`` compiles. Its IR calls `@nish.forEachEntry$i32$i32$fn.16.nish_main$arrow0`, one template instantiated for that callback. The walk allocates nothing and does no closure call, and the value is read in place without a second lookup (`docs/LANGUAGE.md:15325`, "`forEach` is the `for...of` walk with the callback inlined").

So S8 as written adds two more spellings of a walk the language already has: the `entries()` head and the bare `of m` head. What the stage would really buy is a key/value walk that can `break` or `return` from the enclosing function, which a `forEach` callback cannot.

1. **No new spelling (Recommended).** S8 closes as not planned. `forEach((v, k) => ...)` is the one key/value walk. A walk that must stop early uses `keys()` plus `get` and pays the second lookup. Both refusals stay. Their wording loses "in this version" and the tuple reason, so they read as rules, not as a missing feature, and the stage shrinks to that wording change plus its `tests/wordings` pins.
2. **One head only.** Accept `for (const [k, v] of m)` under the hard conditions above, and keep `m.entries()` refused for good. That adds one spelling, which buys `break` and `return`.
3. **Both heads, as written.** Two new spellings.

Default if skipped: option 1.
