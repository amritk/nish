---
name: wp51-fnref-set-sharing
overview: >-
  Share one instantiation of a generic callee per per-place reference set
  ($fn.ref.<set>) in place of one per call site, the follow-up the owner
  scheduled on #1476 (issue #3361; design note docs/wp51-function-references.md
  §9). Code size only: every program's output is unchanged, and every check a
  reference argument passes today still runs on what replaces the arrow.
stages:
  - id: s1-set-sharing
    title: One instantiation per reference set
    goal: >-
      A function reference passed as an argument to a callee with a
      function-typed parameter instantiates that callee once per per-place set
      (`<callee>$fn.ref.<set>`), its slot holding the set's dispatcher, in place
      of one instantiation per call site of a per-site FLAG_REFERENCE_ARROW
      arrow. Every reader of `Instantiation.functionArgs` runs on the
      dispatcher or refuses; nothing is let through unchecked.
    verification: >-
      npm run build && node tests/run.js fnref && node tests/run.js fnarg &&
      node tests/run.js res_module_arms && node tests/run.js caller_contract_value_field &&
      node tests/differential/goldens.js && node scripts/gen-reference.mjs --check &&
      node scripts/gen-diagnostic-codes.mjs --check &&
      node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi &&
      node tests/self/goldens.js && node tests/nish-cmp.js &&
      NISH=build/nish bash docs/cookbook/regen.sh --check &&
      node bench/run.mjs --instructions --check &&
      npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    todos:
      - id: t1-ordering
        content: >-
          Settle the ordering problem and record it in §9 before coding:
          instances are requested in pass 2 (generics.ts `instantiateHere`
          ~1443/1506, keyed by `withFunctionArguments` ~1943), but place sets
          and dispatchers are only made by `resolveReferences`
          (src/fnref-places.ts:1158, called from src/compilation.ts:2012) after
          every body is checked. Choose and justify one route (for example:
          key the instance on a placeholder per reference type and bind the
          set after resolution; or re-instantiate after resolution; or defer
          the callee body), naming what it costs in compile time. Re-instantiating
          adds new reference sites, so the cost is a fixpoint of walk/solve
          rounds, not one pass. Say which place keys the instance: the set must
          come from each caller local's place, not from the shared instance's
          parameter place (which would merge every site's set into one union
          and collapse "two sites, two sets"). Dispatchers are deduped per
          module (`module:type:members`), so "one instance per set" means per
          module and set.
        status: pending
      - id: t2-instantiate
        content: >-
          Replace the per-site arrow rewrite in `referenceArgument`
          (generics.ts ~2401-2490) for the admitted case: one instance per
          set, named `$fn.ref.<set>`, whose call through the parameter is a
          call of the set's dispatcher. Keep `laterArgumentAssigns` and the
          by-value read-once semantics (a `let` local reassigned after the
          call still passes its value at the call). Remove FLAG_REFERENCE_ARROW
          (src/nodes.ts:455, read at generics.ts:2931) if nothing needs it.
        status: pending
      - id: t3-readers
        content: >-
          Teach or guard every `functionArgs` reader against a dispatcher:
          region-rules.ts ~1401, secret.ts ~2085 (`paramNames[1]` is `i+1`
          on a dispatcher, §2.3), ~2498, ~2744, parallel.ts ~281 and ~1212,
          inline-arrays.ts ~774, panics.ts ~594. Each reader either runs on
          the dispatcher's arms' join or refuses with a named diagnostic; a
          reader may never see an empty or arm-less list and pass.
        status: pending
      - id: t4-tests
        content: >-
          Regenerate tests/cases/fnref_arg*.ll and fnref_place_set_arg.ll and
          read the diff, with tests/cases/res_module_arms.ll (it passes a
          reference to `apply`) and tests/link/*/expected.panics dispatcher
          names (`--update-link-goldens`, e.g. caller_contract_value_field);
          add one positive case where two call sites pass two
          different sets (two instances) and two pass the same set (one), and
          one negative case per reader (the same-set pair in one module) that a dispatcher could slip past (at
          least `--deny-panics` through a panicking set member), each run
          once with its guard reverted to show it fails. The
          reject_fnarg_ref_* refusals stay byte-identical. Regenerate
          tests/self/goldens/checked, tests/differential goldens, the cookbook
          and add nish-cmp DECLARED entries for any corpus program whose IR
          moves (res_module_arms has a corpus row). If a reader now refuses a
          program that compiled, add `file: "exit"` DECLARED entries, grep
          docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old
          rule, and land each new code with a tests/link negative and its
          expected.err. The squash subject contains every added `changelog:`
          string verbatim.
        status: pending
      - id: t5-docs
        content: >-
          Update docs/wp51-function-references.md (the §2.1 row at line 152,
          the inventory row at line 1033, §9 stage 2 "As shipped" and the
          #1476 decision bullet for criterion 2), and any docs/LANGUAGE.md,
          docs/guide/language/function-references.md (lines ~307-311, "the call
          passes an arrow that calls the reference") or docs/IR_COOKBOOK.md
          (~1657, "`apply` is instantiated for the call") text that shows the
          per-site `$arrow` instance; regenerate docs/reference with
          `node scripts/gen-reference.mjs`. No user-visible language change: say "No API
          change" in the PR body.
        status: pending
---

# WP51 follow-up: one instantiation per reference set

Issue #3361, scheduled by the owner's decision on #1476 (2026-11-21, "schedule
both"); #3362 (evaluate-once field and element arguments) follows once this
lands and touches the same `referenceArgument`, so it is not part of this run.

## One instantiation per reference set

**Owns:** `src/generics.ts` · `src/fnref-places.ts` · `src/fnrefs.ts` ·
`src/emit-fnrefs.ts` · `src/compilation.ts` · `src/program.ts` · `src/nodes.ts` ·
`src/region-rules.ts` · `src/secret.ts` · `src/parallel.ts` ·
`src/inline-arrays.ts` · `src/panics.ts` · `src/codes.ts` ·
`tests/cases/fnref_*` · `tests/cases/reject_fnarg_ref_*` · `tests/cases/reject_fnref_*` ·
`tests/link/**` (new negatives only) · `tests/wordings/**` ·
`tests/self/goldens/**` · `tests/differential/goldens/**` ·
`docs/wp51-function-references.md` · `docs/LANGUAGE.md` · `docs/guide/language/functions.md` ·
`docs/guide/language/function-references.md` · `docs/reference/language/**` · `docs/MASTER_PLAN.md` ·
`docs/reference/diagnostics/**` · `docs/IR_COOKBOOK.md` · `docs/cookbook/**` ·
`bench/instructions.json`

**Shared (append-only):** `tests/run.js` · `tests/nish-cmp.js`

Starting map, from a read of the tree at `cc70c182` (lines approximate):
detection in `resolveFunctionArgument` (generics.ts 2215-2255), the rewrite in
`referenceArgument` (2401-2490), capture in `captureOuter` (~2900-2965),
the instance key in `instantiateHere` (1443, 1506) and `withFunctionArguments`
(1943), dispatchers in `src/fnref-places.ts` 1197-1230 (named
`$ref.<module>.<type>.<n>`, deduped by module:type:members). The refusal for
expose/exposeWith/parallel*/spawn/region/enterWith is the `captureMode !==
CAPTURE_CALL` test at generics.ts 2416-2425 (NL2734); it stays.

The rolling freeze holds: `src/` may not use the new behaviour until the next
release ships it.
