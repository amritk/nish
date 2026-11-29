---
name: WP96 — a broken std contract is a compile error
overview: The standard library is moving off runtime panics. Where a std panic only fires on a caller's own mistake (a bad constant bound, an invalid config literal, a route pattern with the wrong number of parameters), the compiler should refuse that call instead. This package widens caller contracts to constant bounds, evaluates a fault guard's pure check on a literal argument at compile time, makes tests/std-panics.json count a contract's panic as the caller's obligation, and makes a call that provably breaks a contract an error under every rule. It goes ahead of the rest of WP80, which builds typed routes, typed flag handles and checked configs on it.
priority: 0
labels: [ready]
issue: 2499
stages:
  - id: s1-constant-bounds
    title: WP96 S1 — caller contracts compare against a constant
    goal: A contract run may test a parameter against a literal or an integer module const (p < C, p > C, p >= C, p <= C, p == C, p != C), and a caller proves each from constants, its own guards and the ranges src/bounds.ts already knows.
    verification: node tests/run.js caller_contract passes with the new proven and unproven link cases; a module const passed to a p < 0 contract proves it; npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; WASI_SYSROOT=/usr node tests/run.js wasi and node tests/run.js performance pass.
    issue: 2500
    todos:
      - id: s1-atoms
        content: Add constant-bound atoms to atomOf in src/caller-contract.ts (a decimal literal, toI32 of one, or a folded integer module const), with their width in preconditionAtoms — see WP96 S1
        status: pending
      - id: s1-prove
        content: Prove each new atom in provesPrecondition (src/bounds.ts) from constantValue, convertedRange and the caller's leaving guards, and make impliesNonNegative read constantValue — see WP96 S1
        status: pending
      - id: s1-tests
        content: Add tests/link caller_contract_const_proven, caller_contract_const_unproven, caller_contract_const_eq and caller_contract_const_module, and their .err goldens — see WP96 S1
        status: pending
      - id: s1-docs
        content: List the new comparisons in docs/LANGUAGE.md's contract rule and the src/caller-contract.ts header, and regenerate docs/reference — see WP96 S1
        status: pending
  - id: s2-fault-eval
    title: WP96 S2 — a fault guard's check runs at compile time on a literal
    goal: A call into a fault guard whose argument is a literal (a number, string, boolean or object literal of literals, or a const bound to one) is proven when the compiler, running the guard's pure F, gets an empty string; F may read a string's length and characters, so a route pattern's parameter count can be checked this way.
    verification: node tests/run.js fault_contract passes with the new literal cases; the evaluator's answer equals the compiled F's printed answer on every case of the new differential check; npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass; WASI_SYSROOT=/usr node tests/run.js wasi and node tests/run.js performance pass.
    issue: 2501
    todos:
      - id: s2-evaluator
        content: Write src/fault-eval.ts, an interpreter for the fault-pure subset over integer, boolean, string and object values, answering unknown on overflow, division by zero, a non-integer value or past its step and depth budget — see WP96 S2
        status: pending
      - id: s2-string-reads
        content: Admit length and charCodeAt on a string in isFaultPure and faultReadsOnly (src/fault-contract.ts), and let a free function forward a fault guard as a method does — see WP96 S2
        status: pending
      - id: s2-literal-proof
        content: Prove a PANIC_FAULT call in src/attributes.ts when its argument is a literal and the evaluator answers the empty string — see WP96 S2
        status: pending
      - id: s2-tests
        content: Add tests/link fault_contract_literal_proven, fault_contract_literal_fault, fault_contract_literal_object, fault_contract_literal_mutable, fault_contract_literal_budget and fault_contract_route_arity, and a tests/run.js check that runs each F natively and compares — see WP96 S2
        status: pending
      - id: s2-docs
        content: Add the literal proof to docs/LANGUAGE.md's fault rule and regenerate docs/reference — see WP96 S2
        status: pending
  - id: s3-obligations
    title: WP96 S3 — the std ratchet counts a contract's panic as the caller's
    goal: A panic in the leading check of a recognised window guard, fault guard or caller contract is listed by --emit-panics as the caller's obligation, and tests/std-panics.json lists those apart from kept panics, so turning a std panic into a contract lowers the kept count.
    verification: node tests/run.js std-panics passes after --update-std-panics, with every guard panic in std/ moved from kept to obligations and no other count moved; a planted contract-shaped panic in a scratch std module lands in obligations and a planted plain panic does not; npm run check, npm run lint, npm run lint:dead and node docs/check-links.mjs pass.
    issue: 2502
    todos:
      - id: s3-emit
        content: Mark a guard's own panic site obligation in siteJson (src/panics.ts) when its function holds a window, fault or caller contract — see WP96 S3
        status: pending
      - id: s3-ratchet
        content: Count obligation sites in a new obligations map in tests/std-panics.json, outside kept, toFix and modules, checked exactly like residual, and rewrite the file with --update-std-panics — see WP96 S3
        status: pending
      - id: s3-docs
        content: Rewrite the obligation sentences in docs/LANGUAGE.md's Panics the standard library keeps section and the contract rule's last sentence — see WP96 S3
        status: pending
  - id: s4-violation-error
    title: WP96 S4 — a call that breaks a contract is an error
    goal: A call whose constant arguments make a window, contract or fault guard fire is refused at compile time under every rule (inside or outside the no-panic scope, with or without --allow-panics), with the comparison or the guard's own fault message in the error.
    verification: the new tests/link negatives provoke both new codes; node scripts/gen-diagnostic-codes.mjs --check passes; tests/nish-cmp.js has a file exit DECLARED entry for each corpus program the new error flips; npm run check, npm run lint, npm run lint:dead, node docs/check-links.mjs, WASI_SYSROOT=/usr node tests/run.js wasi, node tests/run.js performance and node tests/run.js diagnostics pass; scripts/bootstrap.sh builds src/ with the new compiler.
    issue: 2503
    todos:
      - id: s4-contract-window
        content: Refuse a contract or window call whose atom evaluates true on constant operands, in a new src/contract-violation.ts called where src/attributes.ts records PANIC_CONTRACT and PANIC_WINDOW — see WP96 S4
        status: pending
      - id: s4-fault
        content: Refuse a fault guard call whose evaluator answer is a non-empty string, quoting it — see WP96 S4
        status: pending
      - id: s4-codes
        content: Register the two codes in src/codes.ts and add tests/link contract_violation_const, contract_violation_window, contract_violation_fault and contract_violation_allow_panics with expected.err — see WP96 S4
        status: pending
      - id: s4-corpus
        content: Run nish-cmp and the examples, add DECLARED entries for any program the error flips, and fix any std, src or examples call it refuses — see WP96 S4
        status: pending
      - id: s4-docs
        content: Add the rule to docs/LANGUAGE.md, a Contracts a call must meet section to docs/guide/language/errors.md, and regenerate docs/reference — see WP96 S4
        status: pending
---

# WP96 — a broken std contract is a compile error

## Context

The owner settled the std panic policy on 2026-11-29 (recorded on [#2128](https://github.com/amritk/nish/issues/2128)). A std panic becomes a compile error wherever it can, a `Result` everywhere else that makes sense, and std keeps no `misuse`. The sweep in WP80's tier table puts 23 functions in "make it a type" (enums, handles, typed routes, typed flag handles), 32 in "caller contract" and 22 in "config checked at compile time". The last two need compiler work that does not exist yet:

| Today | Where | Missing for std |
| --- | --- | --- |
| A contract atom compares a parameter with `0`, a length, another parameter, or a product with a literal cap | `atomOf`, [`src/caller-contract.ts`](../../src/caller-contract.ts) | `level > 9`, `bits < 8`, `kind == 0`: a parameter against a constant |
| A fault guard is proven only when the caller ran the same `F` just before the call | `faultProven`, [`src/fault-contract.ts`](../../src/fault-contract.ts) | `new Server({ maxHeaders: 0 })` or `route1("GET", "/users/:id/:x")`, checked where it is written |
| `F` names only params, locals and literal module consts, and calls only conversions | `isFaultPure`, `faultReadsOnly` | a route pattern's `:` count needs `length` and `charCodeAt` |
| No code runs a Nish function at compile time | [`src/constants.ts`](../../src/constants.ts) folds module constants only | an evaluator |
| A std contract's own `panic` is counted in `kept` | [`tests/std-panics.json`](../../tests/std-panics.json), `tests/run.js` std-panics section; LANGUAGE.md: "std's own counts … do not move" | a contract that moves a panic to its callers lowers std's count |
| An always-on error for a known-bad constant exists only for a C array field index | `refuseCArrayConstant`, NL2818, [`src/expressions.ts`](../../src/expressions.ts) | `deflate(data, 12)` refused under `--allow-panics` too |

## Approach

- **Unknown is never a proof and never an error.** Every new path falls back to today's rule when it cannot decide: the evaluator answers unknown, an operand that is not constant leaves the atom to `provesPrecondition`.
- **The evaluator is an interpreter of the fault-pure subset, not a general one.** It is separate from `constants.ts` (which stays module-constant folding) and from bounds' `constantValue`. It gets a fixed step and depth budget, so compile time is bounded.
- **Its answers are pinned against the compiled code.** A `tests/run.js` check builds each `F` the link cases use, runs it on the same literal and compares strings, so the evaluator cannot drift from codegen.
- **A literal argument means a value no other code can change.** An inline literal, a `const` local bound to one, a module `const` of a primitive literal, or a module `const` object literal whose type's fields are all `readonly`. A mutable object const is not a literal argument (`fault_contract_literal_mutable`).
- **The always-on error matches NL2818's precedent.** It fires at every call it sees, including one under a constant-false condition, because that call would panic if reached. The guide page says so.
- **Rolling freeze.** These are checker rules, not constructs. `src/` need not write a new shape in its own source. S4 is the one that can refuse code `src/` already holds, so it runs `scripts/bootstrap.sh`.

What WP80 builds on each stage:

| Stage | Unblocks in WP80 |
| --- | --- |
| S1 | constant-bound caller contracts (compression levels, window bits, flag kinds) |
| S2 | typed routes' pattern arity and config objects checked where they are written |
| S3 | an honest count: a contract lowers `kept` |
| S4 | the arity and config checks become errors, not unproven calls |

## WP96 S1 — caller contracts compare against a constant

**Owns:** `src/caller-contract.ts`, the caller-contract branch of `src/bounds.ts` (`provesPrecondition`, `contractArg`, `impliesNonNegative`), `tests/link/caller_contract_const_*`, the `contract` rule in `docs/LANGUAGE.md` (its comparisons and its "What proves it away" bullet, except the closing clause on `tests/std-panics.json`, which is S3's), the no-panic section of `docs/guide/language/errors.md` that names the comparisons a guard may test, and `tests/nish-cmp.js` (`DECLARED` entries only, if a newly proven call moves a corpus program's IR).

`atomOf` (src/caller-contract.ts:244) accepts a literal only as `0` on `<` and as the product cap through `productCap` (:172). Add atoms for a parameter `p` against a constant `C`, where `C` is a decimal literal up to `2147483647`, `toI32` of one, or a module `const` that `program.nodeConstants` folds to an integer:

| Test in the callee | Caller must show |
| --- | --- |
| `p < C`, `C > p` | `p >= C` |
| `p > C`, `C < p` | `p <= C` |
| `p >= C` | `p < C` |
| `p <= C` | `p > C` |
| `p == C` | `p != C` |
| `p != C` | `p == C` |

`ATOM_NEGATIVE` stays as the `C = 0` case of `p < C`, so existing contracts keep their atoms. Each new atom stores `C` in `preconditionAtoms`; raise `ATOM_WIDTH` if four entries cannot hold it.

In `provesPrecondition` (src/bounds.ts:3613), prove a new atom when the argument's value is known (`constantValue`, :1725), when `convertedRange` bounds it, or when a guard before the call leaves on the opposite test (`if (level > 9) { return … }`). `impliesNonNegative` (:2467) does not read `constantValue` today, so a module const passed to a `p < 0` contract may go unproven. Fix that and pin it with `caller_contract_const_module`.

Tests, each with `main.ts` and `expected.err` where refused:

- `caller_contract_const_proven`: literals, a module const and a guarded variable.
- `caller_contract_const_unproven`: a variable with no guard, NL2457.
- `caller_contract_const_eq`: `==` and `!=`.
- `caller_contract_const_module`: a module const into `p < 0` and `p > C`.

## WP96 S2 — a fault guard's check runs at compile time on a literal

**Owns:** `src/fault-eval.ts` (new), `src/fault-contract.ts`, the `PANIC_FAULT` branch of `noteCall` in `src/attributes.ts` (~2281), `tests/link/fault_contract_literal_*`, `tests/link/fault_contract_route_arity`, the new differential check in `tests/run.js` (a new section of its own, outside the std-panics section), the `fault` rule in `docs/LANGUAGE.md`, the no-panic section of `docs/guide/language/errors.md` where it describes a fault guard's proof, and `tests/nish-cmp.js` (`DECLARED` entries only, if a newly proven call moves a corpus program's IR).

**The evaluator.** `evaluateFault(program, F, arg): string | null` returns `null` for unknown.

- Values: integers (with their type's width), booleans, strings, and objects whose fields are values.
- Statements: `const`/`let`, assignment to a local, `if`/`else`, `while`, `for`, `break`, `continue`, `return`.
- Expressions:
  - literals, parameters, locals, and literal module consts;
  - integer arithmetic, comparisons and logic with Nish's semantics (an overflow, a division by zero or a shift past the width answers unknown);
  - `?:` and template literals with string or integer holes, formatted as the runtime formats them;
  - string `+`, `.length` and `.charCodeAt(i)` (out of range answers unknown);
  - reading a field of an object value;
  - `toI32`/`toI64` (out of range answers unknown);
  - calls to other fault-pure functions.
- Budget: 100 000 steps and a call depth of 32, past which it answers unknown.

**F's subset.** `isFaultPure` (:199) and `faultReadsOnly` (:128) also admit `.length` and `.charCodeAt(i)` on a string parameter or local. They still refuse objects made in `F`, `this` and everything else they refuse today. `noteFaultForward` (:365) admits a free function whose first statement hands the guard one of its own unassigned parameters, as constructors and methods do now. That gives `route1(method, pattern)` a guard on `pattern`.

**The proof.** At a `PANIC_FAULT` call, if `faultProven` fails, the argument is a literal argument (see Approach) and `evaluateFault` answers `""`, the site is proven. A non-empty answer leaves it unproven until S4.

**Tests:**

| Case | Shows |
| --- | --- |
| `fault_contract_literal_proven` | number, string, boolean and object literals, a `const` local, a module const |
| `fault_contract_literal_fault` | a literal `F` faults on: NL2457 today |
| `fault_contract_literal_object` | a `readonly`-field module const object |
| `fault_contract_literal_mutable` | a mutable module const object: not a literal, NL2457 |
| `fault_contract_literal_budget` | an `F` past the step budget: unknown, NL2457 |
| `fault_contract_route_arity` | an `F` that counts `:` segments, proven on `"/users/:id"` |

The `tests/run.js` differential check compiles each case's `F` with a `main` that prints `F(literal)`, runs it natively and compares the output with `evaluateFault`'s answer.

## WP96 S3 — the std ratchet counts a contract's panic as the caller's

**Owns:** `siteJson`/`panicsJson` in `src/panics.ts` (:1164), the std-panics section of `tests/run.js` (~7098–7430), `tests/std-panics.json` (its schema; S1, S2 and S4 only regenerate it), `docs/LANGUAGE.md` → "Panics the standard library keeps" and the `contract` rule's sentence "std's own counts in `tests/std-panics.json` do not move", and the guide sentence that repeats that count rule, if `docs/guide/` has one.

`tests/run.js` compiles each std module as a root, so a std contract's own `panic` is never held (`holdCallerContracts`, src/panics.ts:507, needs every call proven) and counts in `kept`. Yet every unproven call to it already counts at the call, as a `contract`, `window` or `fault` site, and a no-panic caller must prove it (NL2457/NL2458). So counting the guard too counts the same panic twice.

- `--emit-panics` adds `"obligation": true` to a `panic` site in the leading check of a function that holds a window guard, a fault guard or a caller contract, when the site is not already proven.
- The std-panics check counts obligation sites in a new `obligations` map (`module` → `function` → count), not in `modules`, `kept` or `toFix`. It is checked exactly as `residual` is (`residualMismatches`): an added or removed obligation fails until `--update-std-panics`, so a reviewer sees every new contract in the diff. Each needs no reason, because its shape is the reason.
- `--update-std-panics` drops a `kept` entry whose function has no counted `panic` site left.

**Tests:**

- a `tests/run.js` check that plants a contract-shaped and a plain `panic` in a scratch std copy and finds only the first in `obligations`;
- the rewritten `tests/std-panics.json`, whose diff moves only guard panics.

## WP96 S4 — a call that breaks a contract is an error

**Owns:** `src/contract-violation.ts` (new), its calls from `noteCall` in `src/attributes.ts`, two codes in `src/codes.ts`, `tests/link/contract_violation_*`, `tests/nish-cmp.js` `DECLARED` entries, `docs/guide/language/errors.md`, the new rule in `docs/LANGUAGE.md`, and any `std/**` or `examples/**` call the new error refuses (fixed in this PR). A refused call in another `src/` file is not fixed here: the PR opens as a draft naming it.

**Depends on:** S1 (constant atoms) and S2 (the evaluator).

At every call into a function that holds a contract, the check runs before the no-panic scope is consulted:

- **contract:** every operand of some atom is constant (`constantValue`, and `fixedLength` for a length), and the atom is true.
- **window:** `off`, `len` and the buffer's length are constant, and the window test is true.
- **fault:** the argument is a literal argument and `evaluateFault` answers a non-empty string.

It reports one of two new codes, the next free in band 2 when the stage lands (`node scripts/gen-diagnostic-codes.mjs` prints them; NL2828 and NL2829 today):

- `` this call breaks `deflate`'s contract: `level > 9` holds for `level = 12` ``
- `` `route1` refuses this argument: the pattern has 2 parameters, and `route1` takes 1 ``, where the text after the colon is `F`'s own answer

It fires under `--allow-panics`, outside the no-panic scope and in a function a host calls, because such a call can only panic.

**Tests (`tests/link`, each an `expected.err`):**

| Case | Provokes |
| --- | --- |
| `contract_violation_const` | the contract code |
| `contract_violation_window` | the window form |
| `contract_violation_fault` | the fault code |
| `contract_violation_allow_panics` | the error still fires under `--allow-panics` |

**Corpus.** Run nish-cmp (with `--no-sidecars` too, for wasm32) and the examples. Add a `file: "exit"` `DECLARED` entry for each program the error flips. Fix any std, src or examples call it refuses in the same PR. Grep `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for wording the rule changes.

**Docs:**

- the rule, in `docs/LANGUAGE.md` beside "The no-panic scope";
- a "Contracts a call must meet" section in `docs/guide/language/errors.md`, showing both errors and the dead-branch case;
- `docs/reference/`, regenerated.

## Running it

Refined for the `/feature` run (tracking issue `Feature: wp96-compile-time-contracts`).

**Merge order.** S1 → S2 → S3 → S4, the parent issue's sub-issue order. S1, S2 and S3 are developed at once; S4 starts when S1 and S2 have merged, because it calls S1's constant atoms and S2's `evaluateFault`.

**Shared files, section by section.** S1, S2 and S3 each edit their own section of `docs/LANGUAGE.md`; S2 and S3 each edit their own section of `tests/run.js`; S1 and S2 each may add `tests/nish-cmp.js` `DECLARED` entries and edit their own sentences of `docs/guide/language/errors.md`. The stage that merges later takes in `main` and keeps both sides; that is the only edit outside its own sections it makes.

**Regenerated, never edited by hand,** by any stage whose change moves them: `tests/self/goldens/checked/**` (`node tests/self/goldens.js --update`), `docs/reference/**` and its `scalar.config.json` routes (`node scripts/gen-reference.mjs`), `docs/IR_COOKBOOK.md` (`NISH=build/nish bash docs/cookbook/regen.sh`), `tests/differential/**` goldens, `tests/wordings/*.err`, `tests/link/*/expected.caps.json`, `docs/reference/diagnostics/**`, and the counts in `tests/std-panics.json` (`node tests/run.js std-panics --update-std-panics`) when a newly proven or refused call moves one.

**Sensitive paths.** No stage owns a `CODEOWNERS` path or a hook script, so every stage can merge on its gate.

**Model.** Every stage designs a checker rule, so none carries `Model: sonnet`.

## Acceptance criteria

Derived from the parent issue's goal and the stages' goals, for the run's acceptance pass:

1. A caller-contract test of a parameter against a decimal literal, `toI32` of one, or a folded integer module `const` (`<`, `>`, `>=`, `<=`, `==`, `!=`) is read as a contract: a call proven by literals, a module const or a leaving guard builds under `--deny-panics`, and an unguarded variable argument is refused with NL2457 (`tests/link/caller_contract_const_*`).
2. A module const passed to an existing `p < 0` contract is proven (`caller_contract_const_module`).
3. A fault guard call whose argument is a literal argument (an inline literal, a `const` bound to one, a primitive module const, or a module const object whose type's fields are all `readonly`) is proven when the guard's `F` answers `""` at compile time, and stays unproven for a mutable object const or an `F` past the step budget (`tests/link/fault_contract_literal_*`).
4. An `F` may read a string's `.length` and `.charCodeAt(i)`, and a free function may forward a fault guard; an `F` counting `:` segments proves `"/users/:id"` (`fault_contract_route_arity`).
5. The compile-time evaluator's answer equals the natively compiled `F`'s printed answer on every case of the new `tests/run.js` differential check.
6. `--emit-panics` marks the leading-check `panic` of a window guard, fault guard or caller contract `"obligation": true`, `tests/std-panics.json` lists those sites in an `obligations` map checked like `residual`, and only guard panics moved out of `kept`.
7. A call whose constant arguments make a contract, window or fault guard fire is refused at compile time with one of two new codes, inside and outside the no-panic scope and under `--allow-panics`, and the message quotes the comparison or the guard's own fault text (`tests/link/contract_violation_*`).
8. Unknown is never a proof and never an error: a call the new paths cannot decide is judged as it was before, and no existing `tests/link` case changes its verdict except as a `tests/nish-cmp.js` `DECLARED` entry records.
9. `docs/LANGUAGE.md`, `docs/guide/language/errors.md` and `docs/reference/` describe each new rule, and `scripts/bootstrap.sh` builds `src/` with the new compiler.

## Out of scope

- Changing any std function to use these rules: typed routes, flag handles, config checks, constant-bound contracts. That is WP80 and WP81–WP87, once these stages land.
- Removing `misuse` from `nish:panic`, or `--deny-misuse`.
- A general compile-time evaluator (`const` functions, folding calls in module constants).
- Floats in the evaluator.

## Tests

Mirror the existing families: `tests/link/caller_contract_*` for S1 and S4's contract form, `tests/link/fault_contract_*` for S2 and S4's fault form, and the std-panics section of `tests/run.js` for S3. Every new code is provoked by a `tests/link` negative (CLAUDE.md, "A new diagnostic code lands with a `tests/link` negative").

## Verification

Each stage, before pushing:

```bash
npm run check
```

```bash
npm run lint
```

```bash
npm run lint:dead
```

```bash
node docs/check-links.mjs
```

```bash
node tests/run.js caller_contract
```

```bash
node tests/run.js fault_contract
```

```bash
node tests/run.js std-panics
```

```bash
WASI_SYSROOT=/usr node tests/run.js wasi
```

```bash
node tests/run.js performance
```

```bash
node tests/self/goldens.js --update
```

```bash
node scripts/gen-reference.mjs --check
```

```bash
NISH=build/nish bash docs/cookbook/regen.sh --check
```

S4 also runs `node scripts/gen-diagnostic-codes.mjs --check`, `node tests/run.js diagnostics`, nish-cmp and `bash scripts/bootstrap.sh`. The full suite is CI's nine shards.
