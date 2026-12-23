---
name: Give the region capture refusal its code, and correct three related messages
overview: An arrow given to region, regionWith, enter, enterWith, child or childWith that captures a name is refused with no code (NL0000) and a message that leaves out child and childWith, and the NL2394, NL2458 and NL2469 messages each state something the compiler does not do. One stage corrects the four messages, adds the missing tests and moves every pin of the old texts. What the compiler accepts and refuses does not change.
stages:
  - id: s1-messages
    title: Correct the four messages and test them
    goal: Every refusal of a name captured by a region arrow prints NL2335 and names all six calls, and the NL2394, NL2458 and NL2469 messages say what the compiler does, each held by a test that fails when the change is reverted
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check && node tests/run.js diagnostic && node tests/run.js region && node tests/run.js mutex && node tests/run.js destination && node tests/run.js deny_panics && node tests/run.js to_fixed && node tests/run.js no_panic && node tests/run.js std_bytes_copy_held && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi
    todos:
      - id: s1-region-message
        content: Name child and childWith in regionCapturedMessage and its remedy, in its doc comment and in the header of src/features/region/rules.ts — see The region refusal
        status: pending
      - id: s1-region-code
        content: Re-key the one NL2335 entry of src/diagnostics/codes.ts on the run both messages share, moved to its place in the length order, with RULE_COUNT unchanged — see The region refusal
        status: pending
      - id: s1-region-tests
        content: Add negative cases for a captured const, a captured this and an assignment to an outer name, with a link case that pins the diagnostic of each of the six calls, and cite them in docs/LANGUAGE.md — see Tests
        status: pending
      - id: s1-destination
        content: Name the six methods and for...of in destinationMessage, and drop the sentence in docs/LANGUAGE.md that explained "its methods" — see The three related messages
        status: pending
      - id: s1-panic-call
        content: Say in refuseSite's NL2458 message when a proof in the caller does remove the site, and add the case where a guarded toFixed call is accepted beside an unguarded one that is refused — see The three related messages
        status: pending
      - id: s1-guard-method
        content: Except a string's methods in guardMethodMessage, and correct the comments of the two cases that repeat the old claim — see The three related messages
        status: pending
      - id: s1-pins
        content: Move every pin of the old texts and regenerate the reference pages and the goldens — see What pins the old texts
        status: pending
---

# Give the region capture refusal its code, and correct three related messages

Follow-up [#3825](https://github.com/amritk/nish/issues/3825). Decided there: fix the messages.

## Context

An arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child` or `childWith` captures nothing. [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md) gives that rule the code NL2335, but the compiler prints NL0000 for all six calls, because the NL2335 entry in [`src/diagnostics/codes.ts`](../../src/diagnostics/codes.ts) matches only the text written for `expose`. The message names four of the six calls. No negative test reaches it.

Three more messages say something the compiler does not do. Probed with the 0.74.0 seed:

- **NL2394** allows a destination "its methods". `push`, `pop`, `indexOf`, `set` and `fill` were accepted; `slice`, `sort`, `map`, `forEach` and `some` were refused. `docs/LANGUAGE.md` lists the same six (with `join`) and explains the phrase in a sentence of its own.
- **NL2458** says "nothing the caller proves can remove it". With `if (digits < 0 || toI64(digits) * toI64(digits) > toI64(10000)) { return "" }` before `toFixed(x, digits)`, the program compiles.
- **NL2469** says a guard "calls no method". A string's methods are allowed, in `docs/LANGUAGE.md` and in the check in [`src/features/parallel/parallel.ts`](../../src/features/parallel/parallel.ts).

## Approach

Only text, codes and tests change. No program changes from accepted to refused or back, and no emitted IR moves.

## Correct the four messages and test them

Owns: `src/checker/generics.ts`, `src/diagnostics/codes.ts`, `src/features/region/rules.ts`, `src/features/parallel/parallel.ts`, `src/analysis/panics.ts`, `tests/cases/**`, `tests/wordings/**`, `tests/link/**`, `tests/self/goldens/**`, `docs/LANGUAGE.md`, `docs/reference/**`

The PR body carries `Fixes #3825`.

### The region refusal

`regionCapturedMessage` in [`src/checker/generics.ts`](../../src/checker/generics.ts) becomes: "The arrow uses `x`, which belongs to the function it is written in: an arrow given to `region`, `regionWith`, `enter`, `enterWith`, `child` or `childWith` reads only its own parameters and the module's top-level names, so nothing of the function around it is captured; pass what it reads as `regionWith`'s, `enterWith`'s or `childWith`'s argument, and answer a value it would assign, to be stored after the call".

"Uses", because an assignment to an outer name prints this text too. It does not say that nothing outside the region is reachable: the argument of a `…With` form reaches outer memory.

A code may have only one entry: `scripts/gen-diagnostic-codes.mjs --check` refuses a second with "NL2335 names two rules". So the existing entry is re-keyed on the run that the `expose` and region messages share, `" reads only its own parameters and the module's top-level names, so nothing "`. It occurs in no other message, and a copy of the table with it in length order passes `--check`. `RULE_COUNT` does not change. The `expose` text itself does not change. That one entry covers the read of a name, `this`, an outer function parameter and the assignment to an outer name, which all go through `noCaptureMessage`.

### The three related messages

- **NL2394**, `destinationMessage`: "used only by index, `.length`, `for...of`, its `push`, `pop`, `indexOf`, `join`, `set` and `fill` methods and as a destination". Its code is keyed on the tail, which stays. In `docs/LANGUAGE.md` the quoted message moves and the clause "whose "its methods" are the six named here" goes.
- **NL2458**, `refuseSite` in [`src/analysis/panics.ts`](../../src/analysis/panics.ts): "outside the no-panic scope this call is in, where a proof here removes it only if the callee opens with checks on its own parameters (a caller contract): then guard this call with the same comparisons; otherwise call a function that cannot panic, or make the call from a module outside the scope". Each call is judged by itself: probed with the seed, a guarded `toFixed` is accepted while an unguarded one in the same module is refused. One fixed text for every callee, so the fragment stays one literal run; the listed and not-listed tails stay as they are.
- **NL2469**, `guardMethodMessage`: "reads and stores fields and elements and calls no method but a string's: an array's, a `Map`'s, a `Set`'s or a class's could keep what it reaches, or grow an array into a task's arena, which is freed when it is joined". The remedy after it stays.

NL2458's and NL2469's entries in `codes.ts` follow their new texts and move to their place in the length order.

### What pins the old texts

- NL2394: `tests/cases/reject_thread_sibling_destination_{new,read,this,void}.err`, `docs/LANGUAGE.md`.
- NL2458: `tests/wordings/nl2458_deny_panics_call.err`, `docs/LANGUAGE.md`, and `expected.json` in seven `tests/link` cases: `std_bytes_copy_held_{value,forward,ref,ref_field,mixed}`, `simd_deny_panics_unguarded`, `no_panic_default`.
- NL2469: `tests/cases/reject_mutex_guard_push.err`, `tests/wordings/nl2469_mutex_guard_method.err`, `docs/LANGUAGE.md`, and the comments of those two programs.
- Generated, never edited by hand: `docs/reference/**` by `node scripts/gen-reference.mjs`, `tests/self/goldens/checked/**` by `node tests/self/goldens.js --update`.
- `docs/wp48-layout-survey.txt` is a dated record and keeps the old text.

A new positive `tests/cases` program would also need `node tests/differential/goldens.js --update`; the plan adds none.

## Out of scope

- What the compiler accepts or refuses, including which guards the contract prover can follow.
- The `expose` message, and the messages of the other capture modes.
- `std/text.ts`: `toFixed` keeps its contract.

## Tests

Each new case is run once with its change reverted and has to fail then.

- `tests/wordings/nl2335_region_child_capture.ts` pins the code and the text for `childWith`, one of the two calls the old message left out.
- `tests/link/region_capture_refused` captures a `const` in each of the six calls. Its `expected.err` and `expected.json` pin line, column, code and message of all six, which a `tests/cases` `.err` cannot: it is one substring match. The program leaves out `free`, whose `T` cannot be inferred after the refusal (NL2301).
- `tests/cases/reject_region_capture_this.ts` reads `this`; `tests/cases/reject_region_capture_write.ts` assigns to an outer name.
- `tests/link/std_text_to_fixed_guarded` calls `toFixed` under `--deny-panics` with a digit count that is not constant, once inside the guard above and once without it. Its `expected.err` and `expected.json` hold exactly one NL2458, at the unguarded call, so it pins the new text and that the guard is what clears the other.
- NL2394, NL2458 and NL2469 are held by the pins listed above.

## Verification

The stage's `verification` command, then CI's full suite on the pull request. `npm run check` type-checks; the targeted sections cover the four messages; `performance` and `wasi` are required for any change to `src/`.
