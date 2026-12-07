---
name: A numeric literal passed to a method takes its parameter's type
overview: In i32 number mode a bare numeric literal passed to a method (`p.set(0.25)` with `set(v: f64)`) is refused, because src/members.ts checks a method's arguments with no literal context, while a plain function's and a constructor's arguments take the parameter's declared type. Give a method's arguments the same context, so `p.set(0.25)`, `p.big(5)` and `p.byte(200)` compile, and an integer parameter keeps its refusals with the "where T is expected" wording a function argument gets.
priority: 0
labels: [ready]
issue: 2913
stages:
  - id: method-arg-literal
    title: Give a method's arguments the parameter type as literal context
    goal: checkMethodArguments in src/members.ts checks every argument of a method call, a Map get probe and a walk open against the parameter's declared type as context, as the user-function call path in src/expressions.ts does; a float literal into a float parameter compiles in i32 mode, an integer literal into an i64, u8 or f64 parameter compiles, and a fractional or out-of-range literal into an integer parameter keeps its error
    owns: [src/members.ts, tests/cases/**, tests/link/**, tests/self/goldens/**, tests/differential/**, tests/nish-cmp.js, tests/run.js, docs/LANGUAGE.md, docs/guide/**, docs/AI.md, docs/reference/**, docs/IR_COOKBOOK.md, docs/wp*.md, docs/MASTER_PLAN.md, scalar.config.json]
    model: lead
    verification: node tests/run.js method_arg_literal && node tests/run.js reject_method_arg && node tests/run.js f64_literal && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node tests/self/goldens.js && node tests/differential/goldens.js && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars
    issue: 2913
    todos:
      - id: ma-checker
        content: Drop the literalContext parameter of checkMethodArguments (every caller passes the parameter type as context, as a constructor already does), and remove takesDeclaredContext if nothing else needs it; the field-in-object-literal path keeps its own rule — see Give a method's arguments the parameter type as literal context
        status: pending
      - id: ma-cases
        content: Add tests/cases/method_arg_literal (.ts, .ll, .out) covering p.set(0.25), p.set(-0.5), p.set(1), p.fl(0.5) with f32, p.big(5000000000) with i64, p.byte(200) with u8, and a Map<i64, ...> get with a literal key; add reject cases for p.n(1.5) with i32 ("Non-integer literal `1.5` where i32 is expected") and p.byte(300) ("Literal `300` does not fit in u8"); turn reject_method_arg_literal (f64-mode b.get(-1)) into a positive case or drop it, since it now compiles — see Give a method's arguments the parameter type as literal context
        status: pending
      - id: ma-goldens
        content: Regenerate tests/self/goldens/checked, register the new positive case in tests/differential, run nish-cmp (default and --no-sidecars) and add narrow DECLARED entries (file "exit" for any corpus program that flips from refused to compiling, IR entries for any that move) with this change's release-note words — see Give a method's arguments the parameter type as literal context
        status: pending
      - id: ma-docs
        content: Update docs/LANGUAGE.md "Numeric literals" (the context table names a method argument; remove the paragraph that says a method's argument takes no context), docs/guide/language/types.md, docs/AI.md if it states the rule, and grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old rule and reject_method_arg_literal; regenerate docs/reference — see Give a method's arguments the parameter type as literal context
        status: pending
---

# A numeric literal passed to a method takes its parameter's type

Follow-up to #2900 (merged as #2908). Issue: #2913.

## What is wrong today

`checkMethodArguments` (src/members.ts) passes a parameter's type as context
only for a constructor (`literalContext = true`); for a method, the Map `get`
probe and a walk `open` it passes `-1` for a bare numeric or array literal
(`takesDeclaredContext`), so the literal takes the number mode's type. The
user-function call path in src/expressions.ts passes the parameter type
unconditionally. The restriction was stage0 parity (WP19 §A3); stage0 is
retired.

Probed with the seed (nish 0.58.0), i32 mode:

| call | parameter | method today | plain function today |
| --- | --- | --- | --- |
| `p.set(0.25)` | `f64` | Non-integer literal `0.25` in i32 number mode | compiles |
| `p.set(1)` | `f64` | expected f64, got i32 | compiles |
| `p.big(5000000000)` | `i64` | Literal does not fit in i32 | compiles |
| `p.byte(200)` | `u8` | expected u8, got i32 | compiles |
| `p.byte(300)` | `u8` | expected u8, got i32 | Literal `300` does not fit in u8 |
| `p.n(1.5)` | `i32` | Non-integer literal … in i32 number mode | Non-integer literal `1.5` where i32 is expected |

So the gap is wider than floats: a method argument never takes its
parameter's type. The fix is the function rule, applied to methods.

## Scope

In: method calls on classes and structs, the Map `get` probe and walk `open`
(every non-constructor caller of `checkMethodArguments`); the docs and tests
that state the old rule.

Out: object-literal property values (their own rule, unchanged), `Ok(3)`
payloads, and any `src/` call site rewritten to use the new rule (the
rolling freeze: `src/` must build with the seed).

## Risks

- A ranged parameter given a literal is now checked at compile time, as a
  function's is; any corpus program whose IR moves gets a DECLARED entry.
- `reject_method_arg_literal` flips to compiling (f64 mode `b.get(-1)` into
  an `i32` parameter now takes `i32`), so its negative is replaced.
- The seed still builds `src/` (bootstrap job): the change only accepts more
  programs.

## Acceptance

1. In i32 mode, `p.set(0.25)` with `set(v: f64)` compiles and prints the
   stored value natively and under `--emit-ts`.
2. In i32 mode, `p.set(1)` (f64), `p.big(5000000000)` (i64) and `p.byte(200)`
   (u8) compile and store the literal at the parameter's type (the `.ll`
   shows a `double`, `i64` and `i8` constant).
3. `p.n(1.5)` with `n(v: i32)` is refused with "Non-integer literal `1.5`
   where i32 is expected", and `p.byte(300)` with "Literal `300` does not fit
   in u8" (negative cases pinned).
4. In f64 mode, `b.get(-1)` with `get(fallback: i32)` compiles (the old
   `reject_method_arg_literal` is replaced).
5. A plain function's and a constructor's argument behaviour is unchanged
   (existing cases green), and every corpus program that compiled before
   produces the same IR except those `tests/nish-cmp.js` DECLAREs with this
   change's release-note words (nish-cmp green, default and
   `--no-sidecars`).
6. `docs/LANGUAGE.md` "Numeric literals" and `docs/guide/language/types.md`
   state that a method argument takes its parameter's type; no doc says a
   method's argument takes no context.
7. The `bootstrap` job is green: the seed still builds `src/`, and `src/`
   does not rely on the new rule.
