---
name: Panic-site documentation corrections
overview: Five statements about caller contracts in docs/LANGUAGE.md are wrong or incomplete, and NL2458 sends its readers to that text. One documentation stage corrects them and regenerates the reference page.
stages:
  - id: s1-contract-entry
    title: Correct the contract entry and the NL2458 example
    goal: The contract entry of Panic sites says what the compiler does for a guarded call beside an unproven one, for generic classes and for a guard on a field, and the NL2458 example names the call that is refused.
    verification: "! tr -s '\\n ' ' ' < docs/LANGUAGE.md | grep -qE 'every call reaches it as any call does|while every call holds it|calls a forward that another call leaves unproven' && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run lint && node tests/run.js deny_panics"
    todos:
      - id: s1-per-call
        content: Rewrite the sentence "One call nothing proves leaves the panic the callee's" in docs/LANGUAGE.md so an ordinary contract is held call by call and the all-or-nothing cases are listed — see Stage 1, item 1
        status: pending
      - id: s1-generic-class
        content: Extend the list of what holds no contract in docs/LANGUAGE.md with a method that has type parameters and with any method or constructor of a generic class — see Stage 1, item 2
        status: pending
      - id: s1-field-guard
        content: Add to the same entry of docs/LANGUAGE.md that a guard on a field is not carried to the call, with the rewrite that copies the fields into locals first — see Stage 1, item 3
        status: pending
      - id: s1-held-forward
        content: Correct the std_bytes_copy_held_forward example in the NL2458 bullet of docs/LANGUAGE.md to name copy3's direct call of copyBytes — see Stage 1, item 4
        status: pending
      - id: s1-second-copy
        content: Correct the same claim, "while every call holds it", in the standard library section of docs/LANGUAGE.md — see Stage 1, item 5
        status: pending
      - id: s1-regenerate
        content: Run node scripts/gen-reference.mjs to rewrite docs/reference/language/semantics-decisions.md, and read its diff — see Stage 1, Generated page
        status: pending
---

# Panic-site documentation corrections

## Context

Issue [#3886](https://github.com/amritk/nish/issues/3886) lists four errors about caller contracts in [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md). The first is also made in a second place, which the issue does not name, so there are five statements to correct. A **caller contract** is a function's leading `panic` guards, which a caller can prove false so that its call cannot panic. The compiler is right in each case; only the text is wrong. It matters because NL2458's message sends its reader to this entry.

Each claim was checked at `a8751cfd` with a compiler built from that tree, under `--deny-panics`:

| Claim | What the compiler does |
| --- | --- |
| A guarded call beside an unproven call to the same function | The guarded call compiles; only the unproven one is refused |
| A guarded call of a generic class's method or constructor, or of a method with its own type parameters | Refused; the same method or constructor on a plain class compiles |
| `if (b.w < 0 \|\| b.h < 0) { return 0 }` before `longer(b.w, b.h)` | Refused; with `const w = b.w` and `const h = b.h` first, and the guard and the call on `w` and `h`, it compiles |
| `tests/link/std_bytes_copy_held_forward` | `copy3`'s direct call of `copyBytes`, the forward's target, is refused although `copy3` proves its range |

## Approach

Text only: no change to `src/`, `std/`, a diagnostic or a test. The rule is already described correctly in three places, which the new text should agree with: the comment on `holdCallerContracts` in [`src/analysis/panics.ts`](../../src/analysis/panics.ts), `mayHoldContract` in [`src/contracts/caller.ts`](../../src/contracts/caller.ts), and the `copyBytes` paragraph of `docs/LANGUAGE.md` ("The proof is per call").

## Stage 1: Correct the contract entry and the NL2458 example

**Owns:** `docs/LANGUAGE.md`, `docs/reference/language/semantics-decisions.md`

Line numbers are at `a8751cfd`.

1. **Held call by call** (line 18717). Replace the sentence "One call nothing proves leaves the `panic` the callee's, and every call reaches it as any call does". The new text says:
   - A call nothing proves reaches the callee's `panic`, which stays the callee's own unproven site. Every other call is judged alone: one whose guard proves the comparisons cannot panic, even beside the unproven one. Cite `tests/link/std_bytes_copy_held_mixed`.
   - The exceptions are all or nothing, so there one unproven call leaves every call reaching the `panic`: a function that ends in a forward, a forward's target, and a function passed as a value or dispatched. A holder and its target stand or fall together: an unproven call of the holder also drops the proof of every direct call of the target. Cite `tests/link/std_bytes_copy_held_forward` and `std_bytes_copy_held_value`.
   - Keep the three fixtures the sentence cites now, attached to the claim that the unproven call leaves the `panic` the callee's.
   - Read the sentences just before it, from "The callee's `panic` is held only when every call into it is proven", and reword them where they would contradict the new text. That sentence is about the callee's own site, not about each call.
2. **What holds no contract** (line 18679). After "a generic function", add a method with type parameters, and a method or constructor of a generic class.
3. **A guard on a field** (the same *What proves it away* paragraph). Say that a guard on a field is not carried to the call, and that copying the fields into locals first, then guarding and passing the locals, compiles. Cite `ofFields` and `ofLocals` in `tests/link/no_panic_contract_and_index`.
4. **The NL2458 example** (line 18893). `std_bytes_copy_held_forward` guards a direct call of a forward's target, and the call is refused because another call into that target is unproven.

5. **The second copy of item 1** (line 19078, "Panics the standard library keeps"). "A call into a caller contract while every call holds it" has the same error. Say that a call that proves the contract is a `contract` site, that one that does not reaches the `panic` through a plain `call` site, and point to the `contract` entry for the all-or-nothing cases. Keep the sentences about `obligation` as they are.

**Generated page.** `node scripts/gen-reference.mjs` writes `docs/reference/language/semantics-decisions.md`. Never edit it by hand.

**Conflict with an open PR.** [#3758](https://github.com/amritk/nish/pull/3758) rewrites the same paragraphs and splits the generated page. It already conflicts with `main`, so this stage does not wait for it. If #3758 merges first, make the four corrections in its new text, regenerate, and own the pages it splits the section into.

## Out of scope

- **NL2335's message.** The issue asked whether its advice fits a captured parameter that is itself a function. It does not: such a parameter cannot be declared at the top level, and `regionWith(f, …)` is refused too, because a function parameter is not a value. Correcting it changes `src/` and its goldens, so it gets its own follow-up issue at close-out.
- **The comments in `tests/link/caller_contract_unproven` and `panic_caller_unproven`.** They speak only of the unproven call, and are right.
- **`docs/guide/using-nish/standard-library.md`.** It already says the proof is held call by call.

## Tests

No new test: the behaviour does not change, and existing fixtures pin all of it except generic classes and a forward's holder, which the probes under **Verification** compile. `node tests/run.js deny_panics` includes the check that reads the Panic sites table in `docs/LANGUAGE.md`.

## Verification

```bash
node scripts/gen-reference.mjs --check
node docs/check-links.mjs
npm run lint
npm run lint:dead
npm run check
node tests/run.js deny_panics
```

Each exits 0, and `git diff --stat main` lists only the two owned files. The stage's `verification` line also fails while any of the three wrong phrases is still in `docs/LANGUAGE.md`, so it fails before the edit.

These programs, each compiled with `build/nish <file> --deny-panics -o /dev/null`, show that items 1 and 2 match the compiler. `need` starts with `if (n < 0) { panic("negative") }`.

| Program | Answer |
| --- | --- |
| `need(3)` on a plain class | Compiles |
| `need(3)` on `Box<i32>`, and `new Box<i32>(1, 3)` with the guard in the constructor | Refused |
| `need<T>(x: T, n: i32)` on a plain class, called as `b.need(1, 3)` | Refused |
| `need(3)` beside `put(xs[0])`, where `put(n)` only calls `need(n)` | `need(3)` is a `call` site that reaches the `panic` |
