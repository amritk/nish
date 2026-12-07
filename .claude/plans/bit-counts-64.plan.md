---
name: 64-bit bit counts — Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
overview: Only Math.clz32 exists, so iterating the set bits of a u64 bitset is written as a six-step binary search. Add Math.ctz64, Math.clz64 and Math.popcount64 over i64 | u64, and Math.ctz32 and Math.popcount32 over i32 | u32, lowered to llvm.cttz / llvm.ctlz (is_zero_poison false) and llvm.ctpop, with effect none and ranged answers like Math.clz32, so `63 - Math.clz64(w)` needs no overflow check. Node shims, tests at 0 and the top bit, and docs beside Math.clz32.
priority: 0
labels: [ready]
stages:
  - id: bit-count-builtins
    title: Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
    goal: The five builtins type-check with ranged answers (integer<0, 64> for the 64-bit three, integer<0, 32> for the 32-bit two), lower to llvm.cttz/llvm.ctlz with i1 false and llvm.ctpop (a trunc to i32 for the i64 forms), carry capability none, run under --emit-ts through BigInt and Number shims, refuse a wrong operand type with a registered code provoked by a tests/link negative, and are documented beside Math.clz32
    verification: node tests/run.js math_ && node tests/run.js clz && node tests/run.js ctz && node tests/run.js popcount && node tests/run.js shim && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js performance && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && node tests/self/goldens.js && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js && node bench/run.mjs --instructions --check
    todos:
      - id: bc-checker
        content: Type the five members in src/builtins.ts beside clz32 (arity 1, operand base i64|u64 or i32|u32, answer ctx.table.rangedOf(0, top)), add them to the builtin list string, and extend builtinAnswerTop in src/members.ts so src/bounds.ts gives each call its [0, top] range — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
      - id: bc-emit
        content: Lower each member in src/emit-builtins.ts to its intrinsic (llvm.cttz.i64 / llvm.ctlz.i64 with i1 false then trunc to i32, llvm.ctpop.i64 then trunc, llvm.cttz.i32 with i1 false, llvm.ctpop.i32), declare the intrinsics in src/runtime.ts and the intrinsic list, and list the members as capability none in src/capabilities.ts — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
      - id: bc-codes
        content: Register the wrong-operand diagnostics in src/codes.ts (next free NL24xx numbers), add tests/cases/reject_math_* negatives, tests/wordings cases and one tests/link negative with expected.err per new code — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
      - id: bc-emit-ts
        content: Add BigInt shims (ctz64, clz64, popcount64 returning a Number) and Number shims (ctz32, popcount32) to runtime/core/numbers.mjs with their numbers.d.ts declarations and tests/runtime/shim-exports.txt names, and route the members to them in src/emit-ts-numbers.ts callRow — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
      - id: bc-tests
        content: Add tests/cases/math_bitcount64 and math_bitcount32 (.ts, golden .ll, .out) covering 0, 1, the top bit, all-ones, a negative i64, and a set-bit loop using `63 - Math.clz64(w)` and Math.ctz64 with no overflow check in the .ll; register them with node tests/differential/goldens.js --update and regenerate tests/self/goldens — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
      - id: bc-docs
        content: Document the five members beside Math.clz32 in docs/LANGUAGE.md (table rows and rule), runtime/nish.d.ts (doc comment, @param, @returns), docs/AI.md, a docs/cookbook/builtin-math-* entry, the guide page that lists Math builtins; regenerate docs/reference and docs/IR_COOKBOOK.md — see Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32
        status: pending
---

## Context

`Math.clz32` is the only bit-count builtin. Its path through the compiler is the template for every layer this plan touches:

| Layer | `Math.clz32` today |
| --- | --- |
| Checker | `src/builtins.ts` (the `member === "clz32"` block, about line 806; the builtin list string, about line 559) answers `ctx.table.rangedOf(0, CLZ32_TOP)` and refuses a non-`i32`/`u32` operand |
| Range | `src/members.ts` `CLZ32_TOP` and `builtinAnswerTop`, read by `src/bounds.ts` (about line 6636) |
| IR | `src/emit-builtins.ts` (about line 716) calls `llvm.ctlz.i32` with `i1 false`; the intrinsic list (about line 835); `src/runtime.ts` `addIntrinsic` (about line 1731) |
| Effect | `src/capabilities.ts` (about line 281) lists it as capability none |
| Diagnostic | `src/codes.ts` maps ``"`Math.clz32` expects an i32 or a u32, got "`` to NL2460 |
| Node | JS has `Math.clz32`; i64/u64 are `BigInt` under `--emit-ts`, and `src/emit-ts-numbers.ts` `callRow` already rewrites `Math.min/max/sign/abs` at i64 to helpers in `runtime/core/numbers.mjs` |
| Tests | `tests/cases/math_clz32.{ts,ll,out}`, `tests/cases/reject_math_clz32_type.{ts,err}`, `tests/wordings/nl2460_math_clz32_arg.{ts,err}` |
| Docs | `docs/LANGUAGE.md` (the builtin table row and the rule), `runtime/nish.d.ts`, `docs/AI.md`, `docs/cookbook/builtin-math-clz32.ts`, generated `docs/reference/builtins.md` and `docs/reference/diagnostics/nl2xxx.md` |

## Approach

- **One stage, one PR.** Checker, range, emit, effect, codes, Node shims, tests and docs form one chain; splitting it buys no parallelism and every part regenerates the same goldens.
- **The answer is `i32`-based, like `clz32`.** `integer<0, 64>` and `integer<0, 32>` read as `i32`, so the 64-bit intrinsics' i64 result is truncated to i32. The range is what lets `63 - Math.clz64(w)` and `w >> Math.ctz64(w)`-style code compile without an overflow check.
- **Zero is defined.** `is_zero_poison = false` on cttz and ctlz: `ctz64(0) === 64`, `clz64(0) === 64`, `ctz32(0) === 32`.
- **Signedness does not matter to the count.** An `i64` operand counts its two's-complement bits, so `Math.popcount64(-1 as i64) === 64` and `Math.clz64(negative) === 0`.
- **No `std/` migration.** The six-step searches in `std/` stay; moving them is a follow-up, and the rolling freeze keeps `src/` off the new builtins until the next release ships them.

## Add Math.ctz64, Math.clz64, Math.popcount64, Math.ctz32 and Math.popcount32

Owns: `src/builtins.ts`, `src/members.ts`, `src/bounds.ts`, `src/emit-builtins.ts`, `src/runtime.ts`, `src/capabilities.ts`, `src/codes.ts`, `src/emit-ts-numbers.ts`, `src/emit-ts-*.ts` (only where the shim route needs it), `runtime/core/numbers.mjs`, `runtime/core/numbers.d.ts`, `runtime/nish.d.ts`, `tests/runtime/shim-exports.txt`, `tests/cases/math_*`, `tests/cases/reject_math_*`, `tests/wordings/**`, `tests/link/**` (new negatives only), `tests/run.js`, `tests/differential/**`, `tests/self/goldens/checked/**`, `tests/nish-cmp.js`, `docs/LANGUAGE.md`, `docs/AI.md`, `docs/cookbook/**`, `docs/IR_COOKBOOK.md`, `docs/guide/**`, `docs/reference/**`, `scalar.config.json`, `bench/instructions.json`

- Checker: copy the `clz32` block per member. `ctz64`, `clz64`, `popcount64` take `i64` or `u64` and answer `integer<0, 64>`; `ctz32` and `popcount32` take `i32` or `u32` and answer `integer<0, 32>`. Export one top constant per width from `src/members.ts` and teach `builtinAnswerTop` all six names.
- Emit: `llvm.cttz.i64(x, i1 false)`, `llvm.ctlz.i64(x, i1 false)` and `llvm.ctpop.i64(x)` each followed by `trunc i64 ... to i32`; `llvm.cttz.i32(x, i1 false)` and `llvm.ctpop.i32(x)` directly. Declare each intrinsic only when used, as `llvm.ctlz.i32` is.
- Diagnostics: the registry keys a code by message prefix. Use one message per member in clz32's wording (`` `Math.ctz64` expects an i64 or a u64, got … (convert with toI64 or toU64) ``), each registered under the next free NL24xx code, each with a `tests/link` negative (`expected.err`), a `tests/wordings` case and its `docs/reference/diagnostics` page from `node scripts/gen-reference.mjs`.
- Node: `ctz64`, `clz64` and `popcount64` take a BigInt, mask it with `BigInt.asUintN(64, x)`, and return a Number; `ctz32` and `popcount32` take a Number and use `x >>> 0`. Route them in `callRow` the way `absI64` is routed.
- Tests: native round trip and `--emit-ts` agree on 0, 1, `1 << 63` (the top bit), all-ones, a negative `i64`, `0x80000000` for the 32-bit pair, and a set-bit loop over a `u64` bitset. The golden `.ll` shows the intrinsic calls, the `i1 false`, and no `llvm.ssub.with.overflow` around `63 - Math.clz64(w)`.
- Docs: the builtin table rows and one rule paragraph beside `Math.clz32` in `docs/LANGUAGE.md`, with its Tests line; `runtime/nish.d.ts` declarations with a doc comment, `@param` and `@returns`; `docs/AI.md`; a cookbook entry; the guide page that lists the Math builtins.
- Pinned facts: a new diagnostic code may move `docs/reference/diagnostics/`; no `std/` line moves. If nish-cmp reports a corpus program's IR moved, add narrow `DECLARED` entries.

## Acceptance criteria

1. `Math.ctz64`, `Math.clz64` and `Math.popcount64` accept an `i64` or a `u64`, and `Math.ctz32` and `Math.popcount32` accept an `i32` or a `u32`; each compiles and prints the right count for 0, 1, the top bit and all-ones, natively and under `--emit-ts` on Node.
2. Zero is defined: `ctz64(0)` and `clz64(0)` are 64, `ctz32(0)` is 32, and `popcount64(0)` and `popcount32(0)` are 0.
3. The emitted IR calls `llvm.cttz.i64` and `llvm.ctlz.i64` with `i1 false`, `llvm.ctpop.i64`, `llvm.cttz.i32` with `i1 false` and `llvm.ctpop.i32`.
4. The answer types are `integer<0, 64>` and `integer<0, 32>`: `63 - Math.clz64(w)` and `63 - Math.ctz64(w)` compile with no overflow check in the golden `.ll`.
5. The five members are capability none.
6. A wrong operand type (an `f64`, or an `i32` to a 64-bit member) is refused with a registered diagnostic code, provoked by a `tests/link` negative.
7. The five members are documented beside `Math.clz32` in `docs/LANGUAGE.md`, `runtime/nish.d.ts`, `docs/AI.md`, the cookbook, the generated reference and the user guide.
