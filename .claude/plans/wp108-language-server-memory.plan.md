---
name: WP108 — what a long-lived, compiler-shaped program needs
priority: 380
overview: A language server is practical in Nish today, and the probe in bench/wp108-language-server holds 200 files flat over 40,000 edits. Three things made it harder than it should be. One region a file, the natural design, holds about 27 times the memory of a region a lifetime. An ordinary closure handler crossing modules hits compiler bugs. And no built-in string copy counts as a copy inside a region. Document the first, fix the second, and make one small checker change for the third
stages:
  - id: s1-lifetimes
    title: WP108 S1 — a region for each lifetime, documented and soaked
    goal: The regions guide shows state with two lifetimes in two regions, with the rewrites for the refusals on the way there, and a test holds that design flat where one region a file fails the same checks
    verification: node tests/run.js region_two_lifetimes_soak passes with its baseline failing the same checks, node docs/check-links.mjs exits 0, and the guide's examples check compiles the new blocks
    todos:
      - id: s1-soak
        content: Add tests/link/region_two_lifetimes_soak, modelled on region_sessions_soak, with 50 files that import each other and both layouts in one program — see S1 The soak
        status: pending
      - id: s1-guide
        content: Add a section "A region for each lifetime" to docs/guide/language/regions.md, with a nish:ok example of the two regions and a nish:err example of the child region it replaces — see S1 The guide
        status: pending
      - id: s1-rewrites
        content: In the same page add the empty root filled by enterWith (NL2614) and the callee that answers a string rather than storing it (NL2615) — see S1 The guide
        status: pending
  - id: s2-modules
    title: WP108 S2 — closures and classes that cross modules
    goal: A closure may capture an object of a class the module that calls it does not import, and an arrow parameter may be inferred as a class its module does not import; both build and run
    verification: node tests/run.js closure_capture_module and node tests/run.js arrow_param_unimported pass and each fails with the fix reverted, node tests/run.js closure_reject passes unchanged, and node tests/nish-cmp.js reports no IR change in a program that already compiled
    todos:
      - id: s2-struct
        content: Declare in a module the struct of every class captured by a closure that module dispatches, transitively through its fields, in structTypeDeclarations in src/codegen/classes.ts — see S2 The struct
        status: pending
      - id: s2-param
        content: Find why the emitter has no StructInfo for an inferred arrow parameter's class (structInfoOf in src/codegen/classes.ts) when a local of the same class compiles, and give it one — see S2 The parameter
        status: pending
      - id: s2-tests
        content: Move the bench's refused/capture-module and refused/unimported-class into tests/link as positives, and add the negative closure_reject_spawn_module — see S2 Tests
        status: pending
      - id: s2-nine
        content: Take issue 3507 in the same PR if the cause is shared, or leave it to its own issue and say so in the PR body — see S2 The third crash
        status: pending
  - id: s3-diagnostics
    title: WP108 S3 — two diagnostics that say the wrong thing
    goal: A region arrow that reads a local reports a code of its own under --json, and an enter whose arrow answers nothing is reported at the call, in words that name the rewrite
    verification: node tests/run.js region_reject_arrow_local and node tests/run.js region_reject_void_answer pass, node scripts/gen-diagnostic-codes.mjs --check exits 0, and no positive case's IR or diagnostics move
    todos:
      - id: s3-code
        content: Register the fragment of regionCapturedMessage (src/checker/generics.ts) under the next free NL2xxx code and correct the NL2335 row in docs/LANGUAGE.md — see S3
        status: pending
      - id: s3-void
        content: Refuse a void f at the enter or enterWith call under a new code whose message says to answer a number, in place of NL2183 inside std/region.ts — see S3
        status: pending
  - id: s4-copies
    title: WP108 S4 — a string built inside a region is the region's
    goal: A string a built-in always allocates, made while a region is entered, may be kept by that region, written in place or answered by a helper
    verification: node tests/run.js region_string_copy passes, node tests/run.js reject_region_string_alias still reports NL2610, node bench/wp108-language-server/run.mjs --instructions shows a region server copying with slice at or below 3.7 million an edit against 4.36 million for the byte loop, and node tests/nish-cmp.js reports no IR change in a program that already compiled
    labels: [needs-decision]
    todos:
      - id: s4-audit
        content: List every path by which each accepted form could answer its operand rather than a new string, in src/codegen/strings.ts, emitUncopied in src/codegen/emit.ts, src/features/accumulate and the C runtime, before accepting it — see S4 The audit
        status: pending
      - id: s4-rule
        content: Give the audited forms region origin in callOrigin and origin in src/features/region/rules.ts, and treat a helper answering only them as fresh for the region rules — see S4 The rule
        status: pending
      - id: s4-tests
        content: Add the positive region_string_copy and the negative reject_region_string_alias, one mutant for each accepted form — see S4 Tests
        status: pending
      - id: s4-message
        content: Make NL2610's advice name a copy that compiles, whichever option is chosen, and grep the old wording across tests and docs — see S4 The message
        status: pending
      - id: s4-bench
        content: Add a region-slice variant to bench/wp108-language-server/run.mjs beside arena-slice, and update its README and the note — see S4 The gate
        status: pending
---

## Context

The probe and its measurements are in
[`docs/wp108-language-server-memory.md`](../../docs/wp108-language-server-memory.md)
and [`bench/wp108-language-server`](../../bench/wp108-language-server/README.md).
In short, at 8,000 edits over 200 files:

- a region for each lifetime holds 50.5 MB, and 53.8 MB at 20,000;
- a region for each file holds 1,388 MB;
- the arena alone holds 2,830 MB already at 4,000.

The region server's edits are no slower than the arena's.

It builds on WP46 (regions), WP93 (stored closures) and
[WP106](wp106-let-capture.plan.md), and changes none of their decisions.
The stages do not depend on each other. S1 and S2 matter most.

## Approach

The smallest thing that closes each gap: a page and a test for the first, bug
fixes for the second, text for the third, and one checker rule for the fourth.
Four guarantees hold in every stage:

- no garbage collector and no reference counts;
- no use after free, and a stale handle stops the program;
- no allocation when a closure is made or called;
- the same IR for every program that compiles today.

## S1 The soak

`tests/link/region_two_lifetimes_soak` keeps 50 files that import each other. An
edit replaces one and re-resolves its importers. The program runs two layouts:

- *two regions a file*: `Arena.mark()` does not move, and resident memory after
  the warm-up stays within a bound the test names;
- *one region a file*, the baseline: the same checks must fail.

The probe says the two can be told apart at that size. With 50 files, 8,000 edits
end at 13.9 MB with two regions and 238.1 MB with one.

**Negative test:** the baseline. If one region a file ever passes, the test
proves nothing and goes red.

## S1 The guide

`docs/guide/language/regions.md` gains a section after "A region inside a
region". The example is
[`accepted/two-regions.ts`](../../bench/wp108-language-server/accepted/two-regions.ts),
which compiles today. The counter-example is
[`refused/child-fill.ts`](../../bench/wp108-language-server/refused/child-fill.ts)
(NL2615). Two shorter rewrites follow, for NL2614
([`accepted/builder.ts`](../../bench/wp108-language-server/accepted/builder.ts))
and for a callee that stores a string into what it is handed.

`docs/guide/language/memory.md` gets one sentence that links there.

## S2 The struct

[`refused/capture-module`](../../bench/wp108-language-server/refused/capture-module/main.ts)
exits 3 today with `use of undefined type named 'struct.Server'`. The dispatcher
in the calling module passes the slot to a function whose parameter is
`%struct.Server*`, and that module declares no such type. `structTypeDeclarations`
in [`src/codegen/classes.ts`](../../src/codegen/classes.ts) writes the
declarations; the set of closures a module dispatches is in
[`src/features/fnrefs/fnrefs.ts`](../../src/features/fnrefs/fnrefs.ts).

Only a module that dispatches such a closure gains a declaration, and that module
does not build today, so no working program's IR moves.

## S2 The parameter

[`refused/unimported-class`](../../bench/wp108-language-server/refused/unimported-class/main.ts)
exits 70 today, from `structInfoOf`. A local whose class is not imported
compiles (`const f = make()`, then `f.pos`), so accepting the parameter adds no
new rule.

## S2 The third crash

Nine capturing arrows with no parameter crash the compiler
([amritk/nish#3507](https://github.com/amritk/nish/issues/3507),
[`refused/nine-commands.ts`](../../bench/wp108-language-server/refused/nine-commands.ts)).
It has an owner issue, and this stage does not depend on it.

## S2 Tests

- **Positive:** `closure_capture_module` and `arrow_param_unimported`, each run
  once with its fix reverted.
- **Negative:** `closure_reject_spawn_module`. A closure from another module,
  called inside a task, stays NL2471 (probed today), so the wider declarations do
  not open a way to another thread. `closure_reject_width` keeps five captures
  NL2886.

The bench's `refusals.mjs` fails once these build. Move both programs out of
`refused/` in the same PR.

## S3

- **The code.** [`refused/arrow-local.ts`](../../bench/wp108-language-server/refused/arrow-local.ts)
  reports `NL0000` under `--json`, while `docs/LANGUAGE.md` says NL2335. NL2335's
  fragment is `expose`'s wording, and the registry holds one fragment for each
  code, so the region wording takes a code of its own.
- **The void answer.** [`refused/void-callback.ts`](../../bench/wp108-language-server/refused/void-callback.ts)
  reports "Cannot declare a variable of type void" inside `std/region.ts`, a file
  the author did not write. It should name the call and say to answer a number.
  It stays refused: NL2611 already lists what `enter` answers, and accepting
  `void` would add a second way to write `return 0`.

**Negative tests:** both are negatives, `region_reject_arrow_local` and
`region_reject_void_answer`, in `tests/link` with an `expected.err` and an
`expected.json` that pins the code.

## S4 The audit

These allocate a new string each time, read from the source on `a1421c30`:
`slice` and `substring` (`nish_str_new`), `+` (`nish_str_concat`) and
`String.fromBytes`. A template of two or more parts concatenates; one of a single
part answers that part itself, so `` `${s}` `` *is* `s`. The audit confirms each
form, or drops it. Any path that answers an operand, such as a shortcut for an
empty operand of `+` or a `slice` of the whole string, disqualifies the form or the
path, including one added later. For that reason each accepted form gets a mutant.

## S4 The rule

`callOrigin` in
[`src/features/region/rules.ts`](../../src/features/region/rules.ts) gives a call
the origin of its receiver and arguments unless the callee is known to answer
fresh memory. That is why `s.slice(...)` has `s`'s origin. The audited forms get
region origin.

A helper is judged by `FreshJudge` in
[`src/features/secret/secret.ts`](../../src/features/secret/secret.ts), which the
secret rules share. Those rules must not widen: the stage passes the region's
answer in, and leaves `Secret`'s as it is.

`array.join` is left out. A one-element join may answer that element, and nobody
needs it for a copy.

## S4 Tests

- **Positive:** `region_string_copy` keeps the result of each form, in place and
  through a helper, frees the outer string's scope, and then reads the copy back.
- **Negative:** `reject_region_string_alias` keeps `` `${s}` ``, a bare `s`, and a
  helper that answers either its argument or a slice of it. Each stays NL2610.
  All of them are refused today.

## S4 The message

NL2610 ends "copy it into memory the region allocates instead". Followed today,
with `slice`, `+` or a template, that leads to the same error. The message names
a copy that compiles: `slice` under option 1, a helper that answers
`String.fromBytes` under options 2 and 3.

## S4 The gate

The byte loop costs the arena server 0.84 M instructions an edit (4.28 M against
3.44 M). The region server uses the same loop and counts 4.36 M, so with `slice`
it should count about 3.5 M. The gate is 3.7 M. Wall time is not the gate: the
difference is inside the band.

### Decision needed

Which strings built inside a region may that region keep?

1. **Every form that always allocates (recommended):** `slice`, `substring`,
   `String.fromBytes`, `+`, a template of two or more parts, and a helper that
   answers only those. This is the looser option. It costs a user nothing: the
   copy is written in the source, the memory is the region's, the IR of today's
   programs does not move, and it replaces a slower copy that is legal now.
2. **Only `String.fromBytes`, written in place.** The smallest rule, but a string
   still goes to bytes and back, so the 20% stays.
3. **Nothing.** Correct the message and document the helper.

Default if skipped: option 1.

## Kept refusals

| Form | Code | Write instead |
| --- | --- | --- |
| a fifth capture | NL2886 | capture an object that holds the values |
| a stored closure that assigns a `let` | NL2889, NL2890 | a field of a captured object |
| a region arrow that reads a local | S3's code | `regionWith`'s or `enterWith`'s argument |
| a second argument to `enterWith` | arity | an object, or a field of the first argument |
| an `f` that answers nothing | S3's code | answer a number |
| a string or object out of a region | NL2611 | write into a buffer made outside |
| growing an outer array inside a region | NL2615 | a fixed-size buffer, or grow it after `enter` |
| growing a child region's parent, or filling a child from a helper | NL2615 | a separate region (S1) |
| a pointer from one file's region to another's | NL2609 | the file and a position |
| one interner for every file | NL2615 | a copy for each file |
| scratch in `using arena()` that grows an object's array | NL2424 | a region for the scratch |
| regions in a parallel body | NL2351 | open the files on one thread |

## Out of scope

- Reference counting, which WP46 rejected. Nothing measured reopens it.
- WP106's stages. The note records one fact for its S3 decision: a visitor over a
  tree is recursive, so `for...of` is not its rewrite. A captured object is.
- Checking files in parallel. All 200 open in 30.5 ms, once a session.
- A `std/` store that owns the handles.

## Verification

```bash
node tests/run.js region_
node tests/run.js closure_
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
node bench/wp108-language-server/refusals.mjs
node bench/wp108-language-server/run.mjs --instructions
node tests/nish-cmp.js
node tests/nish-cmp.js --no-sidecars
node tests/self/goldens.js --update
node scripts/gen-diagnostic-codes.mjs --check
NISH=build/nish bash docs/cookbook/regen.sh --check
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
```

S2 to S4 change `src/`, so the goldens under `tests/self/goldens/checked/` move.
A corpus program that starts compiling gets a `file: "exit"` `DECLARED` entry in
`tests/nish-cmp.js`. No stage edits `std/` or `runtime/`, so no line pin there
moves and no row of `bench/instructions.json` should.
