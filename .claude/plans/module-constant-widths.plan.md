---
name: Module constants of every fixed-width numeric type
overview: Let a module constant be declared f32, u8, u16, u32 or u64 as well as i32, i64 and f64, fold the shift, bitwise and conversion forms hot loops spell their masks with, and read a 64-bit integer literal past 2^53 exactly, so f32 thresholds and u64 masks stop being re-declared as locals in every function.
priority: 0
stages:
  - id: const-widths
    title: Fold module constants of every fixed-width numeric type, with shifts, bitwise operators and conversions
    goal: "`const NEAR2: f32 = 2500`, `const MASK: u64 = 0x1111111111111111`, `const M2: u64 = (toU64(hi) << 32) | toU64(lo)` and i64 minimum and maximum constants compile, fold to the value the run-time expression computes, and print back exactly natively, on wasm32 and under --emit-ts; every fold the run-time instruction would panic on is refused; no prover or emitter reads a u64 constant at or above 2^63 as a negative number"
    verification: node tests/run.js const && node tests/run.js reject_const && node tests/run.js bit_shift && node tests/run.js u_ && node tests/run.js differential && node tests/run.js link && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && node tests/self/goldens.js && node tests/nish-cmp.js && node tests/nish-cmp.js --no-sidecars && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check
    status: pending
    todos:
      - id: cw-types
        content: Accept f32, u8, u16, u32 and u64 in the module-constant type gate (src/checker.ts collectConstants) and give each a literal fold, a fit check and a ConstValue representation (f32 held rounded to f32) — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-literals
        content: Read an integer literal of a 64-bit integer constant exactly from its digits (parseIntegerLiteral), refusing only one past the type's range or one written with an exponent past 2^53; keep the exceeds-2^53 refusal wherever such a literal would reach an integer through a double — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-arith
        content: Fold + - * / % and the comparisons per width as the run-time instruction computes them — signed widths refuse overflow, unsigned widths wrap, u64 divides and compares unsigned, f32 rounds after every operation — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-bitwise
        content: Fold << >> >>> & | ^ ~ on integer constants with the language's shift-count mask and signedness, and the toI32/toI64/toU8/toU16/toU32/toU64/toF32/toF64 conversions over constants with exactly the run-time conversion's answer (refusing where it would panic) — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-consumers
        content: Audit every reader of ConstInfo.intValue (bounds.ts, attributes.ts, panics.ts, contract-violation.ts, fault-contract.ts, inline-arrays.ts, module-storage.ts, portability-numbers.ts, emit-arrays.ts, emit-ops.ts, caseValue) so a u64 constant at or above 2^63 is never read as a negative i64 and an unsigned or f32 constant is never mistaken for another type, with a case that fails without the fix — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-backends
        content: Make --emit-ts (src/emit-ts-numbers.ts typedConstant, foldedText) and wasm32 emit the new constants exactly — f32 through Math.fround, u64 and i64 as bigint, u32 above 2^31 unsigned — and register the new positive cases with the differential goldens — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-tests
        content: Add the positive cases (f32 threshold in a loop compare, u64 mask 0x1111111111111111 printed back, i64 min and max, shift/bitwise/conversion fold, u32/u8/u16 wrap) and the reject cases (overflowing signed fold, literal past u64 or i64 range, exponent literal past 2^53 in a 64-bit constant, mixed widths, shift of f32) with their .ll goldens and the exact IR — see Fold module constants of every fixed-width numeric type
        status: pending
      - id: cw-docs
        content: Rewrite docs/LANGUAGE.md "Module constants" (types, folded operators, the reversed shift/bitwise refusal), docs/AI.md's section and the guide page, grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** comments for the old rule, regenerate docs/reference, the cookbook and the self goldens, and add nish-cmp DECLARED entries for any corpus program whose IR or exit moves — see Fold module constants of every fixed-width numeric type
        status: pending
---

# Module constants of every fixed-width numeric type

## Context

A module constant is a compile-time value folded into every use
(`docs/LANGUAGE.md` → "Module constants", `src/constants.ts`). Today:

- `src/checker.ts` (`collectConstants`, ~line 1257) accepts only `i32`, `i64`,
  `f64`, `boolean` and `string`, so `const NEAR2: f32 = 2500` and
  `const MASK: u64 = ...` are refused with
  ``Module constant `X` must be a number, boolean, string, or a `readonly` array of numbers ... not f32``.
- `src/constants.ts` `foldNumber` folds a literal only as `f64`, `i64` or
  `i32`, and refuses every `i64` literal past 2^53 with
  ``Literal `...` exceeds 2^53 and cannot be written exactly (the parser already rounded it)``,
  even though `parseIntegerLiteral` already reads the digits exactly into 64
  bits (it wraps past 2^64, so the range check must count the digits, not the
  wrapped value).
- `foldInt` folds only `+ - * / %`; LANGUAGE.md states that `<< >> >>> & | ^ ~`
  are refused in a constant, so `(toU64(hi) << 32) | toU64(lo)` cannot be
  folded. `foldWrapping` is the only call a constant may make.
- `narrowConstant` knows only `i32` and `i64`, and refuses overflow — right
  for signed widths, wrong for unsigned ones, whose arithmetic wraps
  (`runtime/nish.d.ts`: "Its arithmetic wraps").
- `ConstInfo.intValue` is an `i64`. A `u64` constant at or above 2^63 is
  stored as its bits, a negative `i64`. Every reader that turns a constant
  into a range or a length (`src/bounds.ts` builds `DeclaredRange(v, v)`
  from it, at least five sites) would then prove things about the wrong
  number. This is the soundness risk of the stage.

The `--emit-ts` backend already writes an `i64`/`u64` constant's literals as
`bigint` (`src/emit-ts-numbers.ts` `typedConstant`), and the emitter's
`constantText` already writes `f32` through `floatText`.

## Fold module constants of every fixed-width numeric type

Owns: `src/**`, `tests/**`, `docs/**`, `llms.txt`, `scalar.config.json`, `runtime/nish.d.ts` (one stage, so the lane is the whole compiler and its pins; the files the work centres on are `src/constants.ts`, `src/checker.ts`, `src/emit-ops.ts`, `src/emit-ts-numbers.ts` and every `ConstInfo.intValue` reader)

Model: lead (the u64-as-i64 audit is a soundness question).

What to build:

1. **Types.** The gate accepts every fixed-width numeric type the language has:
   `i32`, `i64`, `u8`, `u16`, `u32`, `u64`, `f32`, `f64` (and `number`,
   `boolean`, `string` as now). The refusal stays for everything else, with
   its wording updated only if the new list makes it untrue; grep a changed
   message across the repo before pushing.
2. **Literals.** A bare literal takes the width of the constant it
   initialises, as it does for `i64` today. For `i64` and `u64` an integer
   literal (decimal, `0x`, `0b`, `0o`, `_` separators) is read exactly from
   its digits; one past the type's range is
   ``Constant `X` does not fit in u64`` (or the existing literal-fit wording).
   `i64`'s minimum is written `-9223372036854775808` and must fold, as
   `-2147483648` does for `i32`. A literal written with an exponent past
   2^53, or one that reaches a 64-bit integer through a double (a literal
   folded as `f64` and then converted), keeps the existing "exceeds 2^53 ...
   rounded" refusal: no fold may silently round. An `f32` literal is the
   nearest `f32`, as `toF32(literal)` is.
3. **Arithmetic** matches the run-time instruction of each width: signed
   overflow refused (as now), unsigned wrapping, `u64` `/`, `%` and
   comparisons unsigned, `f32` rounded after every operation, division by
   zero refused for every integer width.
4. **Shifts, bitwise operators and conversions** on integer constants,
   folded with the language's semantics: the count masked to the width
   (LANGUAGE.md → "Shifts"), `>>` arithmetic on signed and logical on
   unsigned, `>>>` always logical, `~` on every integer width. The
   conversion builtins (`toI32`, `toI64`, `toU8`, `toU16`, `toU32`, `toU64`,
   `toF32`, `toF64`) fold over a constant argument with exactly the answer the
   run-time conversion gives; where that conversion panics or is refused, so
   is the fold. The argument of a conversion is folded at the conversion's
   source type as the checker would type it in a function body.
5. **Readers of a folded constant.** Every site that reads
   `ConstInfo.intValue` for an integer constant reads it as the declared
   type's value. A `u64` at or above 2^63 is either handled as unsigned or
   treated as unknown; it is never a negative bound, length or index. Land
   at least one case that a wrong reading would miscompile or mis-prove
   (for example a `u64` constant `>= 2^63` compared, shifted and used in a
   bounds-checked index expression), and check that it fails with the reader
   unfixed.
6. **Backends.** Native, `wasm32` and `--emit-ts` print the same values. New
   positive cases are registered with
   `node tests/differential/goldens.js --update`; the emit-ts known list is
   regenerated only under the Node `ci.yml` pins.
7. **Docs.** `docs/LANGUAGE.md` → "Module constants" states the new type list
   and operator list and drops the sentence that shifts and bitwise operators
   are refused (and the same in "Constant tables" if the shared fold changes
   what a table element may be). `docs/AI.md` → "Module constants" and the
   guide page that teaches module constants change with it. Grep
   `docs/wp*.md`, `docs/MASTER_PLAN.md` and `tests/**` comments for the old
   rule's wording ("refused in a constant", "Write the value out (`8`, not
   `1 << 3`)").

Tests (each a `tests/cases/` case with `.ll` golden and `.out`, the exact IR
shown in the PR body):

- `const_f32`: `const NEAR2: f32 = 2500` used in a loop's `<` compare against
  an `f32` local; the IR shows the threshold as an `f32` hex constant, not a
  load or an `fpext`.
- `const_u64_mask`: `const MASK: u64 = 0x1111111111111111` printed back
  (`1229782938247303441`), plus a mask at or above 2^63
  (`0xFFFF_FFFF_FFFF_FFFF`, `0x8000000000000000`) printed back unsigned.
- `const_i64_minmax`: `-9223372036854775808` and `9223372036854775807`
  printed back.
- `const_bitwise`: `(toU64(hi) << 32) | toU64(lo)`, `&`, `^`, `~`, `>>`,
  `>>>`, shift-count masking, and `u32`/`u8`/`u16` wrap.
- Rejects that stay or are new: an `i64` literal past `i64`'s range, a `u64`
  literal past 2^64 - 1, an exponent literal past 2^53 in an `i64` constant
  (the rounded message), signed overflow in a fold, `1 / 0` in a `u64`
  constant, mixed widths (`u64 | i64`), a shift on an `f32`, a non-conversion
  call.

Non-goals: a function-body literal past 2^53 (`let m: u64 =
0x1111111111111111`, `src/expressions.ts` ~1059) keeps its refusal in this
stage; constant tables of `u64` or `f32` elements (`isTableElement`) are not
added; `switch` `case` labels of unsigned constants (`caseValue`) stay
`i32`/`i64` unless the shared code makes them free.

## Acceptance criteria

1. `const NEAR2: f32 = 2500` compiles, and a loop comparing an `f32` value
   against it gives the same output natively, on `wasm32` and under
   `--emit-ts`, with the constant written in the IR as an `f32` literal.
2. `const MASK: u64 = 0x1111111111111111` compiles and prints
   `1229782938247303441`; a `u64` constant at or above 2^63
   (`0xFFFFFFFFFFFFFFFF`) prints `18446744073709551615` on every backend.
3. `const M: u64 = (toU64(hi) << 32) | toU64(lo)`, over `u32`/`i32` constants
   or literals, folds to the same value the run-time expression computes.
4. `i64` constants `-9223372036854775808` and `9223372036854775807` compile and
   print back exactly.
5. `u8`, `u16` and `u32` constants compile; an unsigned fold wraps as the
   run-time operation does, and a signed fold that would overflow is still
   refused.
6. A 64-bit integer constant whose literal is past the type's range is
   refused, and a literal past 2^53 that would reach the value through a
   double (an exponent literal) is still refused with the "exceeds 2^53 ...
   rounded" message; no constant is silently rounded.
7. No bound, length or index proof uses a `u64` constant at or above 2^63 as a
   negative number: a test that would miscompile or mis-prove under that
   reading passes.
8. `docs/LANGUAGE.md`, `docs/AI.md` and the guide state the new type and
   operator lists, and no doc still says shifts or bitwise operators are
   refused in a constant.
9. The `bootstrap` job is green (the seed still builds `src/`).
