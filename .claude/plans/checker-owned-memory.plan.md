---
name: Checker — let a parallel body or task own the objects it builds
overview: A `parallelFrom` body or a `scope().spawn` task that builds a `JsonTokenizer` or `JsonDecoder` is refused today, because the checker cannot tell an object's own allocations from its caller's memory. Two PRs teach it to (fresh origins and per-element containment, then per-field marks), which unblocks parallel NDJSON.
stages:
  - id: s1-owned-memory
    title: Checker S1 — let a parallel body own memory it stores into an object of its own
    goal: A body or task may write through fields its objects' constructors, field initializers or plain-argument fresh helpers allocated, and a data-parallel body that writes nothing shared may store its allocations anywhere; every shape that reaches the caller's memory stays refused.
    verification: node tests/run.js par_owned && node tests/run.js reject_par_owned && node tests/run.js thread_task_owned && node tests/run.js par && npm run check && npm run lint
    status: in_progress
    todos:
      - id: s1-adopt
        content: Adopt branch claude/loving-bell-qio69r (built, local checks green but wasi), open its PR, review and merge — see Checker S1
        status: in_progress
  - id: s2-field-marks
    title: Checker S2 — track an object's foreign memory per field
    goal: An object that keeps its caller's memory in one field may still be written through its other, self-allocated fields, composed through nested constructors and through the methods that write them, so a body or task can build and step a `JsonTokenizer` or `JsonDecoder`.
    verification: node tests/run.js par_owned && node tests/run.js par_json && node tests/run.js thread_task_json && node tests/run.js reject_par_owned && node tests/run.js par && node tests/run.js json && npm run check && npm run lint
    status: pending
    todos:
      - id: s2-markcovers
        content: In src/attributes.ts, make a DIRT_INIT mark and a DIRT_STORE of a `new C(args)` cover only the paths C's constructor keeps (a `markCovers` helper read by `reachesForeign`, composing through nested constructors, depth 8, whole-object fallback) — see Checker S2
        status: pending
      - id: s2-method-paths
        content: In src/attributes.ts `pastBelow`, judge a method's write below an own receiver by the method's recorded write paths (memWrites rooted at the receiver, argEdges from it, composed on demand, depth 8, whole fallback for aliases, wholeReaches, unknown callees) — see Checker S2
        status: pending
      - id: s2-tests
        content: Positives tests/link/par_owned_beside_capture, par_owned_nested, par_json_tokenizer, par_json_decode, thread_task_json_decode; negatives tests/cases/reject_par_owned_param_field_write, _repoint_beside, _nested_src_write, _alias_field, _this_to_call, _method_alias; a mutation per new condition — see Checker S2
        status: pending
      - id: s2-docs
        content: docs/LANGUAGE.md own-object rules (parallel and task), docs/wp29-thread-surface.md §4 and §11, docs/guide/using-nish/threads.md example; regenerate goldens and docs/reference; nish-cmp DECLARED exit entries — see Checker S2
        status: pending
---

# Checker — let a parallel body or task own the objects it builds

## Context

Parallel NDJSON (`nish/json-lines` on `nish/threads`) stopped at its spike:
the checker refuses any `parallelFrom` body or `spawn` task that builds a
`JsonTokenizer` or `JsonDecoder`. Building one stores a helper's array, an
initializer's object, or the caller's bytes beside the reader's own stack, and
the checker treats a write through any of those as a write into the caller's
memory. This plan teaches it otherwise in two PRs; NDJSON resumes after.

## Stages

### Checker S1 — let a parallel body own memory it stores into an object of its own

Owns: `src/attributes.ts`, `src/parallel.ts`, `src/codes.ts`,
`tests/link/par_owned_*/**`, `tests/link/thread_task_owned/**`,
`tests/cases/reject_par_owned_*`, `tests/cases/reject_thread_task_owned_*`,
`tests/cases/reject_par_alloc_escapes.*`, `tests/wordings/nl2352_*`,
`tests/wordings/unreachable.txt`, `tests/nish-cmp.js` (DECLARED entries),
`docs/LANGUAGE.md`, `docs/wp29-thread-surface.md`,
`docs/guide/using-nish/threads.md`; generated: `tests/self/goldens/**`,
`docs/reference/**`.

Built on `claude/loving-bell-qio69r` (G1 implicit initializers, G2
fresh-answer helpers via `returnsForeign`, G4 `elementContained`). The run
adopts it: open the PR, review, merge.

### Checker S2 — track an object's foreign memory per field

Owns: the same `src/` and docs files as S1, plus `tests/link/par_owned_beside_capture/**`,
`tests/link/par_owned_nested/**`, `tests/link/par_json_*/**`,
`tests/link/thread_task_json_decode/**`, `tests/cases/reject_par_owned_*`.
Depends on S1 (development and merge): it builds on S1's code.

Design (all in `src/attributes.ts`):

1. `markCovers(f, d, steps, below, depth)`, called by `reachesForeign` in place
   of its inline `stepsUnder` pair. For a `DIRT_INIT` mark with a known
   constructor (`ctorFacts`), it covers the mark's steps plus each of the
   constructor's active `"this"` marks that is `unknown`, or that names a kept
   parameter whose argument is dirty (`settleDirt`'s test), with that mark's
   `below`. It allocates nothing.
2. `noteStore` of a single `new C(args)` value records the constructor and the
   per-argument `ValueDesc`s on the mark, as `noteFreshInit` does, so
   `this.tok = new JsonTokenizer(src, …)` covers `.tok` plus the tokenizer's
   kept paths. It recurses through constructor marks that are themselves
   composed. Past depth 8, with an unknown constructor, a
   `DIRT_ESCAPE`/`DIRT_CALL` mark, or a value mixing a `new` with other
   sources, it falls back to the slot and everything below it (today's
   answer).
3. In `pastBelow`'s `ROOT_OWN` branch, the method's writes rooted at that
   parameter (its `memWrites` paths, and its `argEdges` from the parameter
   recursed with the composed prefix, depth 8) are tested instead of
   "anything below". It falls back to anything below for an alias, an
   unknown path, `wholeReaches`, a callee not in the table, or an escape.

Unchanged and fail-closed: `isDirty` / `valueUnknown` (an own object stored or
passed elsewhere is judged whole), `this` handed out in a constructor, and
element steps.

## Acceptance criteria

1. A `parallelFrom` body that builds a `JsonTokenizer` over a chunk of its
   caller's bytes and steps it with `next()` compiles, and prints the serial
   loop's answer under 1, 2 and 8 threads.
2. The same holds for a `JsonDecoder` decoding into a class of scalars, both in
   a `parallelFrom` body and in a `scope().spawn` task.
3. A body or task that builds objects owning what their constructor, their
   field initializers or a helper handed only numbers and strings allocated,
   and writes through those objects, compiles and matches its serial answer.
   Its per-element arena release is still in the IR.
4. Every way to reach the caller's memory through such an object is still
   refused with the existing shared-write message. That covers:
   - a write through a field holding the caller's array;
   - a field re-pointed at it;
   - a helper handed it;
   - a helper that returns its parameter;
   - an alias of the field;
   - `this` handed out by a constructor;
   - a write to the caller's bytes nested in a decoder.
5. No nish-cmp corpus program's IR changes. The only differences are the
   declared exit flips of the new positive programs, and CI is green on each
   merged head.
6. `docs/LANGUAGE.md`, `docs/wp29-thread-surface.md` and the threads guide
   page state the new rules, and every test they cite exists.
