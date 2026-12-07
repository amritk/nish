---
name: Float literals adopt their float operand's type
overview: In i32 number mode a numeric literal beside a float operand takes the float type whatever shape the operand has (a method call, a nested operator), and a literal-only arithmetic expression takes a float binding's declared type, so `6.28 * this.rng.f64()`, `500 + 9000 * u` and `const f: f64 = 0.1 + 0.2` compile. Integer contexts keep every refusal they have.
priority: 50
stages:
  - id: float-literal-operand
    title: A literal takes a float sibling's or a float binding's type
    goal: "`const a: f64 = 6.283185307179586 * this.rng.f64()`, `this.x = 500 + 9000 * u` (u: f64) and `const f: f64 = 0.1 + 0.2` compile in i32 mode; `const b: u8 = 1 + 2`, `-1 * (cp >> 6)` in f64 mode and `1.5 + n` (n: i32) stay refused; LANGUAGE.md and the guide state the new rule."
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js literal && node tests/run.js f64_ && node tests/run.js reject_ && node tests/run.js wasi && node tests/run.js performance && node tests/nish-cmp.js
    status: pending
    todos:
      - id: float-sibling
        content: In checkOperator (src/expressions.ts) let a literal operand on either side take the other operand's computed type whenever that type is f64 or f32, whatever the operand's shape; keep the peekable gate for integer types
        status: pending
      - id: method-call-known
        content: Count a call whose callee is a member (`a.b()`, `this.rng.f64()`) as peekable, so its return type is a known type for a literal sibling
        status: pending
      - id: float-binding
        content: Thread a float want (f64 or f32 only) from the binding an expression initialises into an arithmetic operator's literal and arithmetic-subexpression operands, as the fallback before the number mode's default; an integer want is still not threaded (`reject_bin_operand_context` stays refused)
        status: pending
      - id: tests
        content: Positive tests/cases program with golden .ll and .out for left literal × method call, left literal + nested `*`, right literal × method call, `0.1 + 0.2` into an f64 binding, f32 binding; a reject_ case for `1.5 + n` (n: i32) keeping the Non-integer literal wording; register with differential goldens; regenerate self goldens
        status: pending
      - id: docs
        content: Rewrite the literal-context rule in docs/LANGUAGE.md (table row, the "known type" list, the `0.1 + 0.2` sentence) and the docs/guide page that states it; grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old wording; regenerate docs/reference, IR_COOKBOOK if moved; DECLARED nish-cmp entries for any corpus program that flips or moves
        status: pending
---

# Float literals adopt their float operand's type

## Context

In the default i32 number mode these are refused although every operand's type is known to be `f64`:

```ts
const a: f64 = 6.283185307179586 * this.rng.f64()   // Non-integer literal in i32 number mode
this.x = 500 + 9000 * u                            // u: f64 → `+` got i32 and f64
```

while `const b: f64 = 2.5 * u` (u a local `f64`) compiles. The cause is `checkOperator` in `src/expressions.ts`: a literal on the **left** takes the right operand's type only when the right operand is `peekable` — a name, a field, an element, or a call whose callee is a plain name. A method call (`this.rng.f64()`, callee a `Member`) and a nested operator (`9000 * u`) are not, so the literal falls back to the mode's default `i32`. The rule is stated as normative in `docs/LANGUAGE.md` ("Known type" means…; "Only the literal's *immediate* context counts", with `const f: f64 = 0.1 + 0.2` given as refused).

## The rule this builds

A numeric literal operand of a binary operator takes, in order:

1. the other operand's computed type, when that is `f64` or `f32` — whatever the other operand's shape;
2. the other operand's type, when that operand is one of the `peekable` shapes, which now include a method call (a call whose callee is a member);
3. a float type (`f64`/`f32`) declared by the binding the expression initialises (annotated `const`/`let`, a field or element assignment target, `return`, every row of LANGUAGE.md's context table), when the operator is arithmetic (`+ - * / %`) and neither side gave a type;
4. the number mode's default.

An integer want is never threaded into an operator: `const b: u8 = 1 + 2` stays refused (`reject_bin_operand_context`), as does `-1 * (cp >> 6)` in f64 mode (`reject_neg_literal_unpeekable`). The error `Non-integer literal … in i32 number mode` stays exactly when no step above gives a float type.

Out of scope: an all-literal sub-expression on the *left* of a non-literal float (`(1 + 2) * u`) — still refused; a method's argument (`reject_method_arg_literal`) and an object literal's property value — unchanged.

## float-literal-operand — A literal takes a float sibling's or a float binding's type

Owns: `src/**`, `tests/**`, `docs/**`, `bench/**`, `examples/**`, `changelog/**`, `scalar.config.json`

Likely files: `src/expressions.ts` (`checkOperator`, `peekable`, `literalHint`, `checkBinary`'s signature for the want), `docs/LANGUAGE.md` § numeric literals, `docs/guide/language/types.md`, `tests/cases/`, `tests/differential/`, `tests/self/goldens/checked/`, `tests/nish-cmp.js` (DECLARED only if a corpus program flips or moves).

A refusal becomes a compile: grep `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for `0.1 + 0.2`, "immediate context", "Known type" and `peekable`, and add `file: "exit"` DECLARED entries for any corpus program that flips. Run nish-cmp with and without `--no-sidecars`.

## Acceptance criteria

1. In i32 mode, a class method containing `const a: f64 = 6.283185307179586 * this.rng.f64()` compiles and prints the expected value natively and under `--emit-ts`.
2. In i32 mode, `this.x = 500 + 9000 * u` with `u: f64` compiles and stores the `f64` result (`u = 0.25` → `2750`).
3. In i32 mode, `const f: f64 = 0.1 + 0.2` and `const g: f32 = 0.5 * 2` compile as float arithmetic.
4. Integer contexts keep their refusals: `const b: u8 = 1 + 2`, `-1 * (cp >> 6)` in f64 mode, and `1.5 + n` with `n: i32` (the latter with the `Non-integer literal` wording).
5. Every corpus program that compiled before produces the same IR, except those `tests/nish-cmp.js` DECLAREs with this change's release-note words (nish-cmp green on both arches).
6. `docs/LANGUAGE.md` and the guide state the new rule, and no doc still says `const f: f64 = 0.1 + 0.2` is refused.
7. The `bootstrap` job is green: the seed still builds `src/`, and `src/` does not rely on the new rule.
