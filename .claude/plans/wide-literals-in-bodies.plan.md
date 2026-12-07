---
name: Read i64 and u64 integer literals above 2^53 exactly inside function bodies
overview: Since #2911 a module constant's 64-bit integer literal is read exactly past 2^53, but the same literal inside a function body is still refused by the checker's literal path. Read it exactly wherever the type it is checked against is i64 or u64, check its range on the exact digits, and keep the 2^53 refusal only for an exponent literal.
issue: 2915
follow-up: 2915
stages:
  - id: body-literals
    title: Read i64 and u64 literals past 2^53 exactly in function bodies
    goal: An integer literal checked against i64 or u64 anywhere in a function body (a local, an argument, a return, a field, an array element, a case label) is read from its digits exactly, in hex, binary, octal and decimal with separators; it is refused only when it lies outside the type's range (i64's minimum only under a minus) or is an exponent literal past 2^53; native, wasm32 and --emit-ts print the same value
    verification: npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js wide_literal && node tests/run.js literal_precision && node tests/run.js nl205 && node tests/run.js const_ && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: bl-checker
        content: In src/expressions.ts's integer literal check (lines 1056-1076 on 5869a18c), replace the two f64 `> TWO_53` refusals and the f64 u64 limit with an exact read through src/constants.ts's literalBits (export it, or a small exported helper beside it) - u64 refused when the bits pass 2^64 - 1, i64 refused past 2^63 - 1 and, only when negated, past 2^63; an exponent literal keeps the NL2054/NL2055 refusal when its double passes 2^53 - see Read i64 and u64 literals past 2^53 exactly in function bodies
        status: pending
      - id: bl-backends
        content: Confirm and pin that the backends already spell the exact value - emit-ops.ts numericConstant and negatedLiteral (parseIntegerLiteral, so a u64 at or above 2^63 is its bits as a negative i64, which LLVM accepts), emit-ts-numbers.ts wideLiteral/bigLiteral (the digits as a bigint); fix any that round - see Read i64 and u64 literals past 2^53 exactly in function bodies
        status: pending
      - id: bl-bounds
        content: Audit src/bounds.ts's literal readers (anyLiteral, literalValue, the overflow ranges) for a u64 literal at or above 2^63, which parseIntegerLiteral returns as a negative i64; such a literal must read as the type's full range or its exact unsigned value, never as a negative bound, with a check that fails without the guard - see Read i64 and u64 literals past 2^53 exactly in function bodies
        status: pending
      - id: bl-tests
        content: Add positive tests/cases (golden .ll, .out, differential registration) - a u64 local 0x1111111111111111 printed back, u64 0xFFFF_FFFF_FFFF_FFFF, i64 min and max as locals and as call arguments, a decimal 9007199254740993 at i64 - and move the negatives - reject_i64/u64_literal_precision now refuse with "does not fit in i64/u64", add a 2^64 u64 and a non-negated 2^63 i64 refusal, and rewrite tests/wordings nl2054/nl2055 and any tests/link NL2054/NL2055 negative to an exponent literal so both codes stay provoked - see Read i64 and u64 literals past 2^53 exactly in function bodies
        status: pending
      - id: bl-docs
        content: Update docs/LANGUAGE.md (the literal and module-constant rules), docs/guide/language/types.md, docs/AI.md where it advises the shift-or workaround, the NL2054/NL2055 entries' wording about when they fire, and regenerate docs/reference, tests/self/goldens/checked and the cookbook; grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old "inside a function" refusal wording; add nish-cmp DECLARED exit entries for any corpus program the change flips - see Read i64 and u64 literals past 2^53 exactly in function bodies
        status: pending
---

# Read i64 and u64 integer literals above 2^53 exactly inside function bodies

Follow-up #2915 of #2911 (squash 5869a18c), tracking issue #2901.

## Read i64 and u64 literals past 2^53 exactly in function bodies

Owns: `src/expressions.ts`, `src/constants.ts`, `src/emit-ops.ts`,
`src/emit-ts-numbers.ts`, `src/bounds.ts`, `tests/cases/wide_literal_*`,
`tests/cases/reject_*_literal_precision.*`, `tests/wordings/nl2054_*`,
`tests/wordings/nl2055_*`, `tests/link/**` (NL2054/NL2055 negatives only),
`tests/differential/**`, `tests/nish-cmp.js`, `tests/self/goldens/checked/**`,
`docs/LANGUAGE.md`, `docs/guide/language/types.md`, `docs/AI.md`,
`docs/reference/**`, `docs/IR_COOKBOOK.md`, `scalar.config.json`.

What the code says on 5869a18c:

- The only refusal is the checker's: `checkIntegerLiteral` in
  `src/expressions.ts` refuses any i64 or u64 literal whose f64 value passes
  2^53 (NL2054 for unsigned, NL2055 for i64), and checks u64's range against
  the rounded f64 `18446744073709551615.0` (which is 2^64, so the exact check
  must replace it, not sit beside it).
- `src/constants.ts` already has the exact reader #2911 added for module
  constants: `literalBits` (bits plus an `over` flag past 2^64 - 1) and
  `hasExponent`. The body path reuses it rather than growing a second reader.
- The LLVM backend (native and wasm32) spells a literal through
  `numericConstant` → `parseIntegerLiteral`, which reads digits exactly into
  64 bits; `--emit-ts` spells an i64/u64 literal as a bigint from its text.
  Both look correct already; the stage pins them with tests rather than
  assuming it.
- An f64 or `number` literal is never refused today (it is a double); that
  does not change. The 2^53 refusal stays only where the digits are lost: an
  exponent literal (`1e17`) at i64 or u64.

The `src/` change uses no new construct, so the rolling freeze is not
touched. A change to `src/` runs the `wasi` and `performance` sections.

Model: (lead's)

## Acceptance criteria

1. `const m: u64 = 0x1111111111111111` inside a function compiles and prints
   `1229782938247303441` natively, on wasm32 and under `--emit-ts`.
2. `0xFFFF_FFFF_FFFF_FFFF` at u64 and `9007199254740993` at i64 print their
   exact values (not the rounded 9007199254740992).
3. `-9223372036854775808` and `9223372036854775807` compile as i64 locals and
   as i64 call arguments and print exactly on all three targets.
4. `18446744073709551616` at u64, `9223372036854775808` at i64 without a
   minus, and `123456789012345678901` at either are refused with "does not fit
   in u64/i64".
5. `1e17` at i64 or u64 is still refused with the 2^53 wording (NL2055/NL2054),
   and both codes still have a provoking negative.
6. A literal at f64 or `number` behaves as before.
7. A u64 literal at or above 2^63 never gives the bounds prover a negative
   bound (a check fails if the guard is removed).
8. `docs/LANGUAGE.md` and the guide state the rule for function bodies, and no
   doc still says such a literal is refused inside a function.
