// Builtin lowering for stage1 (stage0's `src/codegen/emit/math.ts`, `io.ts`, `arena.ts`
// and the dotted-call table of `emit/strings.ts`; docs/wp14-selfhost.md
// milestone S4).
//
// Two families, told apart the same way the checker tells them apart. **Dotted
// callees** (`console.log`, `Math.sqrt`, `process.exit`, `Arena.mark`,
// `String.fromCharCode`) are member calls whose receiver is not a value;
// **plain callees** (`toI32`, `parseInt`, `readFileSync`, `panic`) are
// consulted only when no user function of that name is in scope.
//
// stage0's `src/` pairs each lowering with a `callees` function inside one
// `BuiltinCall` object, so that what a builtin *emits* and what the attribute
// analysis is *told* it emits cannot drift apart. The language has no function
// values, so the pair is kept by locality instead: `emitBuiltinCall` and
// `builtinCalleesNamed` are the same `if` chain in the same order, and so are
// `emitIdentifierBuiltinCall` and `identifierBuiltinCallees`. An omission in
// either half is a wrong attribute on the caller, which is what the IR oracle
// is there to catch.

import { conversionTarget, isBuiltinFunction, isFdBuiltin, isPathBuiltin } from "../checker/builtins"
import { Emitter } from "./emit"
import {
  emitConsoleError,
  emitCStringCopy,
  emitConsoleLog,
  emitFromBytes,
  emitFromCharCode,
  emitSliceCheck,
  stringifyCallee,
} from "./strings"
import { ARRAY_HEADER_BYTES } from "../analysis/attributes"
import {
  emitIndex,
  emitUncheckedElement,
  loadData,
  loadLength,
  newArrayLengthChecked,
  storeHeaderField,
} from "./arrays"
import { emitStructCopy, structInfoOf } from "./classes"
import { emitWrapping } from "./ops"
import { emitCountResult, emitStatusResult, privateAbi } from "./result"
import { internalErrorFor } from "../support/ice"
import { IRBlock, paramValue } from "./ir"
import { isBuilderType } from "../features/builder/check"
import { emitSimdCall, isSimdAccess } from "../features/simd/simd"
import {
  bufferSignature,
  isNetExport,
  isSimdExport,
  NET_INT,
  NET_RANGE,
  NET_WIDE,
  NET_STRING,
  netOption,
  isNetRangeBuffer,
  netAnswersResult,
  netRangeBuffer,
  netSymbol,
} from "../checker/nish-modules"
import { Node, NodeKind } from "../syntax/nodes"
import { Options } from "../driver/options"
import { CheckedProgram, FunctionSig } from "../checker/program"
import { resolveTarget } from "./target"
import { buildsWasmModule, isWasmBuild } from "../checker/visibility"
import { builtinNameOf, rangedStoreOf, unwrapParens } from "./util"
import { ARGV_GLOBAL, ARRAY_TYPE } from "./runtime"
import { f64Hex } from "../support/strings"
import {
  intBits,
  isFloat,
  isInteger,
  isUnsigned,
  ARRAY_STRUCT,
  T_BOOL,
  T_F32,
  T_F64,
  T_I32,
  T_STRING,
  TypeTable,
} from "../checker/types"

const PARSE_RUNTIME: string = "nish_parse_number"
/** 2^32, which turns a range width past `INT_MAX` into the `i32` constant with the same bits. */
const TWO_32: i64 = 4294967296
/** The largest count a `readCBytes` accepts, `new Array`'s limit for one-byte elements. */
const I32_MAX: i32 = 2147483647
const SAT_I32: string = "llvm.fptosi.sat.i32.f64"

const callIntrinsic = (emitter: Emitter, name: string, ret: string, args: string): string =>
  emitter.fn.emitValue(`call ${ret} ${emitter.useRuntime(name)}(${args})`)

/**
 * The intrinsic a `Math` bit count calls, or "" for any other builtin.
 *
 * @param name The builtin's dotted name, `Math.clz32` and the like.
 * @returns The `llvm.*` intrinsic's name, or "".
 */
const bitCountIntrinsic = (name: string): string => {
  if (name === "Math.clz32") {
    return "llvm.ctlz.i32"
  }
  if (name === "Math.ctz32") {
    return "llvm.cttz.i32"
  }
  if (name === "Math.popcount32") {
    return "llvm.ctpop.i32"
  }
  if (name === "Math.clz64") {
    return "llvm.ctlz.i64"
  }
  if (name === "Math.ctz64") {
    return "llvm.cttz.i64"
  }
  if (name === "Math.popcount64") {
    return "llvm.ctpop.i64"
  }
  return ""
}

/** The first argument of a call, which is what most builtins take. */
const firstArgument = (expr: Node): Node => expr.children[1].children[0]

// ---- Conversions --------------------------------------------------------------------

/**
 * The intrinsic a `from -> to` conversion calls, if any (only float -> integer
 * needs one). The saturating family is chosen by the *target's* signedness:
 * `fptoui.sat` clamps a negative double to 0 rather than to the type's
 * minimum, which is the only sensible answer for an unsigned type.
 */
const conversionIntrinsic = (table: TypeTable, from: i32, to: i32): string => {
  if (!isFloat(from) || !isInteger(to)) {
    return ""
  }
  const family = isUnsigned(to) ? "fptoui" : "fptosi"
  return `llvm.${family}.sat.${table.llvmType(to)}.${from === T_F32 ? "f32" : "f64"}`
}

/**
 * Lower a numeric `value` of type `from` to type `to`.
 *
 * Same type, or two integers of the same width that differ only in signedness:
 * no instruction at all, because signedness is not in the LLVM type and the
 * bits do not move. Otherwise: widen with `sext`/`zext` by the *source's*
 * signedness, narrow with `trunc`, and cross to or from a float with the
 * signed or unsigned form.
 */
export const emitConversion = (emitter: Emitter, value: string, from: i32, to: i32): string => {
  if (from === to) {
    return value
  }
  const fromTy = emitter.llvm(from)
  const toTy = emitter.llvm(to)
  const intrinsic = conversionIntrinsic(emitter.table, from, to)
  if (intrinsic.length > 0) {
    return callIntrinsic(emitter, intrinsic, toTy, `${fromTy} ${value}`)
  }
  if (isFloat(to)) {
    // float -> float is a plain widen or narrow; integer -> float picks the
    // family by the source's signedness, so a u32 above INT_MAX converts to
    // four billion rather than to a negative double.
    if (isFloat(from)) {
      const widen = from === T_F32 // the only float pair today is f32 <-> f64
      return emitter.fn.emitValue(`${widen ? "fpext" : "fptrunc"} ${fromTy} ${value} to ${toTy}`)
    }
    return emitter.fn.emitValue(`${isUnsigned(from) ? "uitofp" : "sitofp"} ${fromTy} ${value} to ${toTy}`)
  }
  if (fromTy === toTy) {
    return value // i32 <-> u32, i64 <-> u64: the same bits, read differently
  }
  let op = "trunc"
  if (intBits(from) < intBits(to)) {
    op = isUnsigned(from) ? "zext" : "sext"
  }
  return emitter.fn.emitValue(`${op} ${fromTy} ${value} to ${toTy}`)
}

// ---- Math ---------------------------------------------------------------------------

/**
 * The `llvm.<f>.f64` behind a one-argument `Math.*`, or the empty string.
 * `Math.tan` is not here: it is a call into `std/math.ts` (`importMath`). On a
 * page module `sin`, `cos`, `exp` and `log` are too, since a freestanding link
 * has no libm for the intrinsic to become; their calls never reach here.
 */
const f64UnaryIntrinsic = (name: string): string => {
  if (
    name === "sqrt" ||
    name === "floor" ||
    name === "ceil" ||
    name === "trunc" ||
    name === "sin" ||
    name === "cos" ||
    name === "exp" ||
    name === "log"
  ) {
    return `llvm.${name}.f64`
  }
  return ""
}

/**
 * Whether `Math.floor`, `ceil`, `trunc` and `round` call the runtime's
 * `nish_floor` and kin (#943), which run SSE4.1's `roundsd` on a CPU that has
 * it: x86-64 IR, where an empty `--target` is the host's. On the SSE2
 * baseline LLVM lowers `llvm.floor.f64` to a call of libm's `floor` through
 * the GOT; `runtime/runtime-simd.c` asks the CPU once, in the constructor this
 * registers, and calls libm when the answer is no. A wasm module keeps the
 * intrinsic, which is one `f64.floor`, and so does aarch64, which has
 * `frintm`. `--cpu` is the link's (`scripts/build.sh`), so the IR is the same
 * whatever it says: under `--cpu x86-64-v3` the runtime's body is the
 * instruction alone.
 */
const dispatchesRounding = (opts: Options): boolean => {
  if (buildsWasmModule(opts)) {
    return false
  }
  const target = resolveTarget(opts.target.length === 0 ? "host" : opts.target)
  return target !== null && target.triple.startsWith("x86_64")
}

/** The callee behind `Math.<name>` for a rounding `name`, after `dispatchesRounding`; the intrinsic for the rest. */
const roundingCallee = (opts: Options, intrinsic: string): string => {
  if (!dispatchesRounding(opts)) {
    return intrinsic
  }
  if (intrinsic === "llvm.floor.f64") {
    return "nish_floor"
  }
  if (intrinsic === "llvm.ceil.f64") {
    return "nish_ceil"
  }
  if (intrinsic === "llvm.trunc.f64") {
    return "nish_trunc"
  }
  return intrinsic
}

/**
 * Call `callee`, a rounding one `roundingCallee` chose, on `x`. A runtime one
 * also registers `@nish.round.init`, the constructor that hands the runtime
 * libm's routines for a CPU without SSE4.1: the module names libm, as the
 * intrinsic's lowering did, so the runtime never has to.
 */
const emitRounding = (emitter: Emitter, callee: string, x: string): string => {
  if (callee.startsWith("nish_")) {
    const init = emitter.useRuntime("nish_round_init")
    emitter.declare("declare double @floor(double)")
    emitter.declare("declare double @ceil(double)")
    emitter.declare("declare double @trunc(double)")
    emitter.addConstructor("@nish.round.init")
    emitter.module.addRawDefinition(`define internal void @nish.round.init() nounwind {
entry:
  call void ${init}(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}`)
  }
  return callIntrinsic(emitter, callee, "double", `double ${x}`)
}

/**
 * `Math.abs` on an unsigned value is the identity, so it lowers to no
 * instruction; the empty string says "there is no intrinsic to call".
 */
const absIntrinsic = (table: TypeTable, type: i32): string => {
  if (isUnsigned(type)) {
    return ""
  }
  return isInteger(type) ? `llvm.abs.${table.llvmType(type)}` : `llvm.fabs.${type === T_F32 ? "f32" : "f64"}`
}

/** `llvm.copysign` at a float's width. */
const copysignIntrinsic = (type: i32): string => `llvm.copysign.${type === T_F32 ? "f32" : "f64"}`

/**
 * `llvm.umin`/`umax` for the unsigned widths, `smin`/`smax` for the signed
 * ones, and `llvm.minimum`/`maximum` for a float: a NaN operand answers NaN
 * and `-0` orders below `+0`, which is JavaScript's rule, where `minnum`
 * would drop the NaN. A native float takes `emitFloatMinMax`'s branches
 * instead; the callee list names the intrinsic all the same, which is
 * `readnone` and so moves no attribute.
 */
const minMaxIntrinsic = (table: TypeTable, which: string, type: i32): string => {
  if (!isInteger(type)) {
    return `llvm.${which}imum.${type === T_F32 ? "f32" : "f64"}`
  }
  return `llvm.${isUnsigned(type) ? "u" : "s"}${which}.${table.llvmType(type)}`
}

/**
 * `Math.pow(x, y)`: `llvm.pow.f64` plus the two ECMAScript special cases C99
 * `pow` gets wrong — `pow(x, NaN)` is NaN and `pow(±1, ±Infinity)` is NaN.
 */
const emitMathPow = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1]
  const x = emitter.emitExpression(args.children[0])
  const y = emitter.emitExpression(args.children[1])
  const p = callIntrinsic(emitter, "llvm.pow.f64", "double", `double ${x}, double ${y}`)
  const yNaN = emitter.fn.emitValue(`fcmp uno double ${y}, ${y}`)
  const absX = callIntrinsic(emitter, "llvm.fabs.f64", "double", `double ${x}`)
  const absY = callIntrinsic(emitter, "llvm.fabs.f64", "double", `double ${y}`)
  const xOne = emitter.fn.emitValue(`fcmp oeq double ${absX}, 1.0`)
  const yInf = emitter.fn.emitValue(`fcmp oeq double ${absY}, 0x7FF0000000000000`)
  const special = emitter.fn.emitValue(`and i1 ${xOne}, ${yInf}`)
  const nan = emitter.fn.emitValue(`or i1 ${yNaN}, ${special}`)
  return emitter.fn.emitValue(`select i1 ${nan}, double 0x7FF8000000000000, double ${p}`)
}

/**
 * `Math.round(x)`: JavaScript rounds half toward +infinity, which is neither
 * `llvm.round` nor `llvm.roundeven`, and `floor(x + 0.5)` is wrong for
 * 0.49999999999999994. `f = floor(x)`, plus one when `x - f >= 0.5`, then
 * `x`'s sign put back: a value in `[-0.5, 0)` rounds to `-0`, and a NaN stays
 * NaN, as they do in JavaScript.
 */
const emitMathRound = (emitter: Emitter, expr: Node): string => {
  const x = emitter.emitExpression(firstArgument(expr))
  const floor = emitRounding(emitter, roundingCallee(emitter.opts, "llvm.floor.f64"), x)
  const frac = emitter.fn.emitValue(`fsub double ${x}, ${floor}`)
  const up = emitter.fn.emitValue(`fcmp oge double ${frac}, ${f64Hex(0.5)}`)
  const next = emitter.fn.emitValue(`fadd double ${floor}, ${f64Hex(1.0)}`)
  const r = emitter.fn.emitValue(`select i1 ${up}, double ${next}, double ${floor}`)
  return callIntrinsic(emitter, "llvm.copysign.f64", "double", `double ${r}, double ${x}`)
}

/**
 * `Math.sign(x)`: `(x > 0) - (x < 0)` for a signed integer and `x != 0` for an
 * unsigned one. A float answers `copysign(1, x)`, or `x` itself when it is
 * `±0` or NaN (`fcmp ueq x, 0`), which is how `-0` and NaN come back as
 * JavaScript gives them. One compare and one select, where two of each timed
 * about 15% slower in `bench/math`.
 */
const emitMathSign = (emitter: Emitter, expr: Node): string => {
  const arg = firstArgument(expr)
  const type = emitter.table.baseOf(emitter.typeOf(arg))
  const x = emitter.emitExpression(arg)
  const ty = emitter.llvm(type)
  if (!isInteger(type)) {
    const unit = callIntrinsic(emitter, copysignIntrinsic(type), ty, `${ty} 1.0, ${ty} ${x}`)
    const zeroOrNaN = emitter.fn.emitValue(`fcmp ueq ${ty} ${x}, 0.0`)
    return emitter.fn.emitValue(`select i1 ${zeroOrNaN}, ${ty} ${x}, ${ty} ${unit}`)
  }
  if (isUnsigned(type)) {
    const nonzero = emitter.fn.emitValue(`icmp ne ${ty} ${x}, 0`)
    return emitter.fn.emitValue(`zext i1 ${nonzero} to ${ty}`)
  }
  const above = emitter.fn.emitValue(`icmp sgt ${ty} ${x}, 0`)
  const below = emitter.fn.emitValue(`icmp slt ${ty} ${x}, 0`)
  const plus = emitter.fn.emitValue(`zext i1 ${above} to ${ty}`)
  const minus = emitter.fn.emitValue(`zext i1 ${below} to ${ty}`)
  return emitter.fn.emitValue(`sub ${ty} ${plus}, ${minus}`)
}

const emitMathAbs = (emitter: Emitter, expr: Node): string => {
  const arg = firstArgument(expr)
  const type = emitter.typeOf(arg)
  const x = emitter.emitExpression(arg)
  const intrinsic = absIntrinsic(emitter.table, type)
  if (intrinsic.length === 0) {
    return x
  }
  const ty = emitter.llvm(type)
  return callIntrinsic(emitter, intrinsic, ty, isInteger(type) ? `${ty} ${x}, i1 false` : `${ty} ${x}`)
}

const emitMathMinMax = (emitter: Emitter, expr: Node, which: string): string => {
  const args = expr.children[1]
  const type = emitter.typeOf(args.children[0])
  const a = emitter.emitExpression(args.children[0])
  const b = emitter.emitExpression(args.children[1])
  const ty = emitter.llvm(type)
  if (!isInteger(type) && !isWasmBuild(emitter.opts)) {
    return emitFloatMinMax(emitter, which, ty, a, b)
  }
  return callIntrinsic(emitter, minMaxIntrinsic(emitter.table, which, type), ty, `${ty} ${a}, ${ty} ${b}`)
}

/**
 * A native float `Math.min`/`max`: `llvm.minimum`'s answer as the branches
 * clang writes for the same C. A NaN operand jumps to NaN; equal operands,
 * which differ only as `+0` and `-0`, pick by `a`'s sign bit; anything else
 * is one compare and select. x86-64 has no instruction for `llvm.minimum`,
 * whose expansion timed 25–55% slower than this in `bench/math`; wasm32 has
 * one, and keeps the intrinsic.
 */
const emitFloatMinMax = (emitter: Emitter, which: string, ty: string, a: string, b: string): string => {
  const fn = emitter.fn
  const num = fn.newBlock(`${which}.num`)
  const same = fn.newBlock(`${which}.same`)
  const done = fn.newBlock(`${which}.end`)
  const entry = fn.currentBlock().label
  const nan = fn.emitValue(`fcmp uno ${ty} ${a}, ${b}`)
  fn.emit(`br i1 ${nan}, label %${done.label}, label %${num.label}`)
  fn.placeBlock(num)
  const wins = fn.emitValue(`fcmp ${which === "min" ? "olt" : "ogt"} ${ty} ${a}, ${b}`)
  const picked = fn.emitValue(`select i1 ${wins}, ${ty} ${a}, ${ty} ${b}`)
  const equal = fn.emitValue(`fcmp oeq ${ty} ${a}, ${b}`)
  fn.emit(`br i1 ${equal}, label %${same.label}, label %${done.label}`)
  fn.placeBlock(same)
  const int = ty === "float" ? "i32" : "i64"
  const bits = fn.emitValue(`bitcast ${ty} ${a} to ${int}`)
  const negative = fn.emitValue(`icmp slt ${int} ${bits}, 0`)
  const zeros = which === "min" ? `${ty} ${a}, ${ty} ${b}` : `${ty} ${b}, ${ty} ${a}`
  const zero = fn.emitValue(`select i1 ${negative}, ${zeros}`)
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(
    `phi ${ty} [ 0x7FF8000000000000, %${entry} ], [ ${picked}, %${num.label} ], [ ${zero}, %${same.label} ]`
  )
}

// ---- Constant time (WP34 N6) -----------------------------------------------------------

/**
 * The optimisation barrier: an empty inline assembly statement that hands its
 * operand back in the same register. LLVM cannot look inside an `asm`, so the
 * value that comes out is one it knows nothing about — in particular not that
 * it is all-ones or zero — and it has no `select` to rebuild and so no branch
 * to lower one to. It is the barrier BoringSSL's `value_barrier_w` and the
 * `subtle` crate put on a mask, and it costs no instruction: the string is
 * empty, the register is the same one.
 *
 * `readnone nounwind` is what clang writes on the same statement, and it is
 * true of an empty string: it reads and writes no memory and cannot unwind.
 * Leaving it off would make the call look like an unknown store to every pass,
 * and the fixpoint already calls the enclosing function pure because the
 * builtin reaches no runtime symbol. There is no `sideeffect`, because the
 * barrier only has to hide a value, not to keep an unused one alive.
 */
const emitValueBarrier = (emitter: Emitter, ty: string, value: string): string =>
  emitter.fn.emitValue(`call ${ty} asm "", "=r,0"(${ty} ${value}) readnone nounwind`)

/**
 * `ctSelect(mask, a, b)`: `(a & mask) | (b & ~mask)`, with the mask behind the
 * barrier. The operands are evaluated left to right like any call's, and only
 * then is the mask hidden, so nothing about how it was computed survives into
 * the blend.
 */
const emitCtSelect = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1].children
  const ty = emitter.llvm(emitter.typeOf(expr))
  const mask = emitter.emitExpression(args[0])
  const a = emitter.emitExpression(args[1])
  const b = emitter.emitExpression(args[2])
  const hidden = emitValueBarrier(emitter, ty, mask)
  const fromA = emitter.fn.emitValue(`and ${ty} ${a}, ${hidden}`)
  const inverse = emitter.fn.emitValue(`xor ${ty} ${hidden}, -1`)
  const fromB = emitter.fn.emitValue(`and ${ty} ${b}, ${inverse}`)
  return emitter.fn.emitValue(`or ${ty} ${fromA}, ${fromB}`)
}

/**
 * `ctEq(a, b)`: all-ones when the two are equal and zero otherwise, from the
 * difference alone. `d | -d` has its top bit set exactly when `d` is not zero,
 * so shifting that bit down and subtracting one gives the mask. LLVM may
 * recognise the idiom as a compare and lower it to `sete` / `csetm`, which is a
 * flag write and not a branch; the barrier on the answer is what stops it from
 * then treating the mask as a boolean in the caller's code.
 */
const emitCtEq = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1].children
  const type = emitter.typeOf(expr)
  const ty = emitter.llvm(type)
  const a = emitter.emitExpression(args[0])
  const b = emitter.emitExpression(args[1])
  const diff = emitter.fn.emitValue(`xor ${ty} ${a}, ${b}`)
  const negated = emitter.fn.emitValue(`sub ${ty} 0, ${diff}`)
  const either = emitter.fn.emitValue(`or ${ty} ${diff}, ${negated}`)
  const top = emitter.fn.emitValue(`lshr ${ty} ${either}, ${intBits(type) - 1}`)
  const mask = emitter.fn.emitValue(`sub ${ty} ${top}, 1`)
  return emitValueBarrier(emitter, ty, mask)
}

/**
 * `mulHigh(a, b)` (WP41): the high 64 bits of the 128-bit product.
 *
 * On a 64-bit target both operands are widened to `i128`, multiplied, and the
 * top half is shifted down; LLVM selects one `mul` (x86-64), `mulx` (with
 * BMI2) or `umulh` (AArch64) for it, and calls nothing.
 *
 * wasm32 has no wide multiply, and an `i128` there becomes a call to
 * compiler-rt's `__multi3`, which a wasm link does not carry. So the product
 * is built from four 32×32→64 products. Of the two cross products only `p10`
 * is split into halves; `p01` goes into the middle column whole:
 *
 *   mid  = (p00 >> 32) + (p10 & mask) + p01
 *   high = p11 + (p10 >> 32) + (mid >> 32)
 *
 * `mid` cannot wrap. Each of its first two terms is at most 2^32 - 1, and
 * `p01` at most (2^32 - 1)^2 = 2^64 - 2^33 + 1, which sum to 2^64 - 1. A second
 * unmasked product would not fit. Every step is a mask, shift, multiply or
 * add, with no branch on either operand.
 */
const emitMulHigh = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1].children
  const a = emitter.emitExpression(args[0])
  const b = emitter.emitExpression(args[1])
  const fn = emitter.fn
  if (!isWasmBuild(emitter.opts)) {
    const wideA = fn.emitValue(`zext i64 ${a} to i128`)
    const wideB = fn.emitValue(`zext i64 ${b} to i128`)
    const product = fn.emitValue(`mul i128 ${wideA}, ${wideB}`)
    const high = fn.emitValue(`lshr i128 ${product}, 64`)
    return fn.emitValue(`trunc i128 ${high} to i64`)
  }
  const a0 = fn.emitValue(`and i64 ${a}, 4294967295`)
  const a1 = fn.emitValue(`lshr i64 ${a}, 32`)
  const b0 = fn.emitValue(`and i64 ${b}, 4294967295`)
  const b1 = fn.emitValue(`lshr i64 ${b}, 32`)
  const p00 = fn.emitValue(`mul i64 ${a0}, ${b0}`)
  const p01 = fn.emitValue(`mul i64 ${a0}, ${b1}`)
  const p10 = fn.emitValue(`mul i64 ${a1}, ${b0}`)
  const p11 = fn.emitValue(`mul i64 ${a1}, ${b1}`)
  const carry00 = fn.emitValue(`lshr i64 ${p00}, 32`)
  const low10 = fn.emitValue(`and i64 ${p10}, 4294967295`)
  const midPart = fn.emitValue(`add i64 ${carry00}, ${low10}`)
  const mid = fn.emitValue(`add i64 ${midPart}, ${p01}`)
  const high10 = fn.emitValue(`lshr i64 ${p10}, 32`)
  const midCarry = fn.emitValue(`lshr i64 ${mid}, 32`)
  const upper = fn.emitValue(`add i64 ${p11}, ${high10}`)
  return fn.emitValue(`add i64 ${upper}, ${midCarry}`)
}

/**
 * `enumOrdinal(k)`. An enum whose values are 0, 1, ... in order is its own
 * ordinal, so nothing is emitted: every string enum, and most numeric ones.
 * Any other is a `switch` from value to index. A member written in the call
 * folds to its index.
 *
 * In a wasm module the first kind is compared with the count, and a value that
 * is no member answers 0. A page returns an enum from a host function and
 * writes enums into the exported memory, and neither is checked on the way in,
 * while the bounds check the ordinal's range removes is what would stop it.
 *
 * The default edge answers 0 and is not `unreachable`: `new Array<K>(n)` is
 * zero-filled, so an element of an enum with no member 0 can hold a value that
 * is no member, and the ordinal's range must hold for that one too. The first
 * value takes that edge as well, so an enum of one value is the constant 0.
 */
const emitEnumOrdinal = (emitter: Emitter, expr: Node): string => {
  const arg = firstArgument(expr)
  const value = emitter.emitExpression(arg)
  const base = emitter.table.enumBase(emitter.typeOf(arg))
  const info = emitter.program.enumNamed(emitter.table.nameOf(base))
  if (info === null) {
    process.exit(
      internalErrorFor(
        `emitter: \`${emitter.table.typeName(base)}\` is no enum of the program`,
        emitter.opts.json
      )
    )
  }
  const values = info.distinctValues()
  let i = 0
  for (const v of values) {
    if (value === `${v}`) {
      return `${i}`
    }
    i = i + 1
  }
  if (values.length === 1) {
    return "0"
  }
  const fn = emitter.fn
  if (info.isDense()) {
    if (!buildsWasmModule(emitter.opts)) {
      return value
    }
    const member = fn.emitValue(`icmp ult i32 ${value}, ${values.length}`)
    return fn.emitValue(`select i1 ${member}, i32 ${value}, i32 0`)
  }
  const done = fn.newBlock("enum.ordinal")
  const incoming: string[] = [`[ 0, %${fn.current.label} ]`]
  const arms: IRBlock[] = []
  const table: string[] = []
  for (const v of values) {
    // The first value's ordinal is the default edge's answer already.
    if (v !== values[0]) {
      const arm = fn.newBlock("enum.member")
      table.push(`    i32 ${v}, label %${arm.label}`)
      arms.push(arm)
      incoming.push(`[ ${arms.length}, %${arm.label} ]`)
    }
  }
  fn.emit(`switch i32 ${value}, label %${done.label} [\n${table.join("\n")}\n  ]`)
  for (const arm of arms) {
    fn.placeBlock(arm)
    fn.emit(`br label %${done.label}`)
  }
  fn.placeBlock(done)
  return fn.emitValue(`phi i32 ${incoming.join(", ")}`)
}

// ---- Process, files and the arena ------------------------------------------------------

/** Every argument as an `i8*`, which is what the file and stream builtins take. */
const stringArgs = (emitter: Emitter, expr: Node): string => {
  const parts: string[] = []
  for (const arg of expr.children[1].children) {
    parts.push(`i8* ${emitter.emitExpression(arg)}`)
  }
  return parts.join(", ")
}

/** The path and the text of a file write, each an `i8*`: a string as it is, a builder's header cast. */
const fileTextArgs = (emitter: Emitter, args: Node): string => {
  const path = emitter.emitExpression(args.children[0])
  const text = args.children[1]
  const type = emitter.typeOf(text)
  const value = emitter.emitExpression(text)
  const pointer = isBuilderType(emitter.program, emitter.table, type)
    ? emitter.fn.emitValue(`bitcast ${emitter.llvm(type)} ${value} to i8*`)
    : value
  return `i8* ${path}, i8* ${pointer}`
}

/** `write` / `writeError`: the bytes as they are, on fd 1 or 2. */
const emitStreamWrite = (emitter: Emitter, expr: Node, fd: i32): string => {
  const text = emitter.emitExpression(firstArgument(expr))
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_write")}(i8* ${text}, i32 ${fd}, i1 false)`)
  return "void"
}

/**
 * `panic(message)`: the message and a newline on stderr, then exit 1 — the
 * same observable ending as the index panic, so a program has one failure mode
 * rather than two. `nish_panic` is `noreturn`, which is what makes the
 * `unreachable` legal and lets a non-void function end with a panic.
 */
const emitPanic = (emitter: Emitter, expr: Node): string => {
  emitPanicTail(emitter, emitter.emitExpression(firstArgument(expr)))
  return "void"
}

/**
 * The ending `panic`, `r.expect(message)` and a failed range entry share: the
 * message and a newline on stderr, then exit 1. It is spelled once so the
 * three cannot drift apart, and `panicTailCallees` is what `src/analysis/attributes.ts`
 * is told it calls. One runtime call, `nish_panic`, rather than a write and an
 * exit, because the runtime has to own both: when two threads panic at once
 * only the first may print, and only its exit may run.
 */
export const emitPanicTail = (emitter: Emitter, message: string): void => {
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_panic")}(i8* ${message})`)
  emitter.fn.emit("unreachable")
}

/**
 * The `ffi-null` test a pointer C handed over is given before anything reads
 * through it: `NULL` branches to a block that panics with `message`, and the
 * rest of the emission continues in the block where `ptr` is not null. A
 * `CPtr` a C function answered may be `NULL` whatever its declaration says,
 * and address 0 is readable on wasm32, so without it a read would fault or
 * answer garbage. `readStruct`, `readCString` and a `declare function`'s
 * `string` result share it, so their tests cannot drift apart.
 */
export const emitFfiNullTest = (emitter: Emitter, ptr: string, message: string): void => {
  const fn = emitter.fn
  const isNull = fn.emitValue(`icmp eq i8* ${ptr}, null`)
  const nullBlock = fn.newBlock("ffi.null")
  const copyBlock = fn.newBlock("ffi.copy")
  fn.emit(`br i1 ${isNull}, label %${nullBlock.label}, label %${copyBlock.label}`)
  fn.placeBlock(nullBlock)
  emitPanicTail(emitter, emitter.stringConstant(message))
  fn.placeBlock(copyBlock)
}

/**
 * Whether the count of `call`, a `readCBytes(p, n)`, needs the check a
 * `new Array`'s length does: not where it is a literal, a constant or of a type
 * that is never negative. The attribute pass asks it too, so the panic table
 * lists a site exactly where the emitter may write one.
 */
export const readCBytesChecked = (
  program: CheckedProgram,
  table: TypeTable,
  opts: Options,
  call: Node
): boolean => {
  const count = call.children[1].children[1]
  const constant = program.nodeConstants[unwrapParens(count).id]
  return newArrayLengthChecked(count, program.nodeTypes[count.id], constant, opts.numberMode, table)
}

/**
 * `readCBytes(p, n)` (WP99 S3): a new `u8[]` of `n` elements, filled from C.
 * The count is checked as `new Array`'s is, less the check where
 * `src/analysis/bounds.ts` proved it, and nothing is zero-filled because the
 * copy writes every byte. The buffer is fresh, so the source cannot overlap it
 * and the copy is a `memcpy`.
 */
const emitReadCBytes = (emitter: Emitter, expr: Node): string => {
  const fn = emitter.fn
  const from = emitter.emitExpression(firstArgument(expr))
  const count = emitIndex(emitter, expr.children[1].children[1])
  if (
    readCBytesChecked(emitter.program, emitter.table, emitter.opts, expr) &&
    !emitter.program.nodeProvenIndex[expr.id]
  ) {
    // Unsigned, so a negative count is past the limit too.
    const ok = fn.emitValue(`icmp ule i64 ${count}, ${I32_MAX}`)
    const failBlock = fn.newBlock("len.fail")
    const okBlock = fn.newBlock("len.ok")
    fn.emit(`br i1 ${ok}, label %${okBlock.label}, label %${failBlock.label}`)
    fn.placeBlock(failBlock)
    emitPanicTail(emitter, emitter.stringConstant("array length out of range"))
    fn.placeBlock(okBlock)
  }
  emitter.declareType(ARRAY_TYPE)
  const header = fn.emitValue(
    `call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${ARRAY_HEADER_BYTES})`
  )
  const array = fn.emitValue(`bitcast i8* ${header} to ${ARRAY_STRUCT}*`)
  const data = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${count})`)
  storeHeaderField(emitter, array, 0, count, "i64")
  storeHeaderField(emitter, array, 1, count, "i64")
  storeHeaderField(emitter, array, 2, data, "i8*")
  emitter.declare(
    "declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)"
  )
  fn.emit(`call void @llvm.memcpy.p0i8.p0i8.i64(i8* ${data}, i8* ${from}, i64 ${count}, i1 false)`)
  return array
}

/**
 * `writeCBytes(p, src)` (WP99 S3): `src`'s bytes, stored at `p`. A `memmove`,
 * because `p` may be an address inside `src` itself that C was lent and handed
 * back. It carries no alias metadata, since nothing is known of what `p`
 * points at.
 */
const emitWriteCBytes = (emitter: Emitter, expr: Node): string => {
  const to = emitter.emitExpression(firstArgument(expr))
  const src = emitter.emitExpression(expr.children[1].children[1])
  const length = loadLength(emitter, src)
  const data = loadData(emitter, src)
  emitter.declare(
    "declare void @llvm.memmove.p0i8.p0i8.i64(i8* nocapture writeonly, i8* nocapture readonly, i64, i1 immarg)"
  )
  emitter.fn.emit(`call void @llvm.memmove.p0i8.p0i8.i64(i8* ${to}, i8* ${data}, i64 ${length}, i1 false)`)
  return "void"
}

/**
 * The check a compound assignment or an increment makes before it stores into
 * a ranged place (WP31 §7): the sum is an `i32`, and it enters the range again.
 */
export const emitRangedStore = (emitter: Emitter, expr: Node, value: string): void => {
  const to = rangedStoreOf(emitter.program, emitter.table, expr)
  if (to >= 0) {
    emitRangeEntry(emitter, value, T_I32, to)
  }
}

/** The runtime symbols `emitPanicTail` calls, for the attribute pass. */
export const panicTailCallees = (out: string[]): void => {
  out.push("nish_panic")
}

/** The runtime symbols an `expect`'s `Err` arm may call (`emitExpectPanic`), for the attribute pass. */
export const expectTailCallees = (out: string[]): void => {
  panicTailCallees(out)
  out.push("nish_panic_chain")
}

/**
 * `value`, of type `from`, entering the range `to` (WP31 §6): one unsigned
 * compare, `sub` then `icmp ult` against the width of the range — the shape of
 * the index check — and a cold block that panics. Nothing is emitted when the
 * source is a range inside this one, or when the range is all of `i32`.
 */
export const emitRangeEntry = (emitter: Emitter, value: string, from: i32, to: i32): void => {
  const table = emitter.table
  if (table.entryIsFree(from, to)) {
    return
  }
  const lo = table.rangeLo(to)
  const hi = table.rangeHi(to)
  const width = toI64(hi) - toI64(lo) + toI64(1)
  const fn = emitter.fn
  const offset = lo === 0 ? value : fn.emitValue(`sub i32 ${value}, ${lo}`)
  // The width as an `i32` constant: past `INT_MAX` it is the same bits read signed.
  const bound = width > toI64(2147483647) ? width - TWO_32 : width
  const inRange = fn.emitValue(`icmp ult i32 ${offset}, ${bound}`)
  const failBlock = fn.newBlock("rng.fail")
  const okBlock = fn.newBlock("rng.ok")
  fn.emit(`br i1 ${inRange}, label %${okBlock.label}, label %${failBlock.label}`)
  fn.placeBlock(failBlock)
  emitPanicTail(emitter, emitter.stringConstant(`value out of range: expected ${table.typeName(to)}`))
  fn.placeBlock(okBlock)
}

/**
 * Whether `sig` checks its ranged parameters itself, on entry (WP31 §9). A
 * function outside the linkage condition (`privateAbi`) can be called by a C,
 * N-API or wasm host with any `int32_t`, and nothing on that side knows the
 * range, so the callee is the one place every call passes through. Its callers
 * in this program then leave the check to it rather than making it twice; a
 * function inside the condition has every caller in view, and each of them
 * checks where the facts that can prove the entry are.
 */
export const checksRangesInPrologue = (table: TypeTable, opts: Options, sig: FunctionSig): boolean =>
  !privateAbi(opts, sig.visibleOutside()) && takesRange(table, sig)

/** Whether some parameter of `sig` is a ranged integer. */
export const takesRange = (table: TypeTable, sig: FunctionSig): boolean => {
  for (const type of sig.paramTypes) {
    if (table.isRanged(type)) {
      return true
    }
  }
  return false
}

/**
 * Whether a call to `callee` checks argument `index` at the call site: always,
 * unless `callee` checks that parameter in its own prologue. Every call site
 * asks this, so a caller never skips a check the callee does not make.
 */
export const checksArgumentRange = (emitter: Emitter, callee: FunctionSig, index: i32): boolean =>
  !emitter.table.isRanged(callee.paramTypes[index]) ||
  !checksRangesInPrologue(emitter.table, emitter.opts, callee)

/**
 * The prologue `checksRangesInPrologue` asks for: each ranged parameter
 * entering its range from an `i32`, in parameter order, before anything else
 * the function does. It is the entry check of any other position, so the
 * failure is the same panic a caller's check would have given.
 */
export const emitParamRangeChecks = (emitter: Emitter, sig: FunctionSig): void => {
  if (privateAbi(emitter.opts, sig.visibleOutside())) {
    return
  }
  let i = 0
  while (i < sig.paramNames.length) {
    const type = sig.paramTypes[i]
    if (emitter.table.isRanged(type)) {
      emitRangeEntry(emitter, paramValue(sig.paramNames[i]), T_I32, type)
    }
    i = i + 1
  }
}

/** `call double @nish_parse_number(i8* s, i32 mode)`: 0 parseFloat, 1 Number, 2 parseInt. */
const emitParseCall = (emitter: Emitter, s: string, mode: i32): string =>
  emitter.fn.emitValue(`call double ${emitter.useRuntime(PARSE_RUNTIME)}(i8* ${s}, i32 ${mode})`)

// ---- Dotted builtins -------------------------------------------------------------------

/** `console.log(x)`, `Math.sqrt(x)`, `process.exit(n)`, `Arena.mark()`, ... */
export const emitBuiltinCall = (emitter: Emitter, expr: Node, name: string): string => {
  if (name === "console.log") {
    return emitConsoleLog(emitter, expr)
  }
  if (name === "console.error") {
    return emitConsoleError(emitter, expr)
  }
  if (name === "String.fromCharCode") {
    return emitFromCharCode(emitter, expr)
  }
  if (name === "String.fromBytes") {
    return emitFromBytes(emitter, expr)
  }
  if (name === "Math.pow") {
    return emitMathPow(emitter, expr)
  }
  if (name === "Math.round") {
    return emitMathRound(emitter, expr)
  }
  if (name === "Math.abs") {
    return emitMathAbs(emitter, expr)
  }
  if (name === "Math.sign") {
    return emitMathSign(emitter, expr)
  }
  if (name === "Math.min") {
    return emitMathMinMax(emitter, expr, "min")
  }
  if (name === "Math.max") {
    return emitMathMinMax(emitter, expr, "max")
  }
  // The bit counts, with `i1 false` on `ctlz` and `cttz` so that a zero
  // answers the width (as JavaScript's `clz32` does) rather than poison. A
  // 64-bit count is at most 64, so its `i64` answer truncates to the `i32` an
  // `integer<0, 64>` reads as.
  const count = bitCountIntrinsic(name)
  if (count.length > 0) {
    const x = emitter.emitExpression(firstArgument(expr))
    const wide = count.endsWith(".i64")
    const type = wide ? "i64" : "i32"
    const zero = count.startsWith("llvm.ctpop.") ? "" : ", i1 false"
    const answer = callIntrinsic(emitter, count, type, `${type} ${x}${zero}`)
    return wide ? emitter.fn.emitValue(`trunc i64 ${answer} to i32`) : answer
  }
  // The low 32 bits of the product, which a wrapping `mul` is: no overflow check.
  if (name === "Math.imul") {
    const args = expr.children[1]
    const a = emitter.emitExpression(args.children[0])
    const b = emitter.emitExpression(args.children[1])
    return emitter.fn.emitValue(`mul i32 ${a}, ${b}`)
  }
  if (name === "Math.random") {
    return emitter.fn.emitValue(`call double ${emitter.useRuntime("nish_random")}()`)
  }
  if (name.startsWith("Math.")) {
    const intrinsic = roundingCallee(emitter.opts, f64UnaryIntrinsic(name.substring(5, name.length)))
    if (intrinsic.length > 0) {
      return emitRounding(emitter, intrinsic, emitter.emitExpression(firstArgument(expr)))
    }
  }
  if (name === "process.exit") {
    const code = emitter.emitExpression(firstArgument(expr))
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_exit")}(i32 ${code})`)
    emitter.fn.emit("unreachable")
    return "void"
  }
  if (name === "Arena.mark") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_arena_mark")}()`)
  }
  if (name === "Arena.used") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_arena_used")}()`)
  }
  // WP34 N3: one call each into runtime-host.c. The array goes to the runtime
  // as its header, which the runtime reads `len` and `data` from.
  if (name === "Date.now") {
    return emitter.fn.emitValue(`call double ${emitter.useRuntime("nish_date_now")}()`)
  }
  // The runtime answers 0 or a positive errno, and the `Result`'s `Ok` is the
  // argument itself: the same pointer, filled in place, as the Web API answers
  // its argument.
  if (name === "crypto.getRandomValues") {
    emitter.declareType(ARRAY_TYPE)
    const bytes = emitter.emitExpression(firstArgument(expr))
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_random_fill")}(${ARRAY_STRUCT}* ${bytes})`
    )
    return emitStatusResult(emitter, emitter.typeOf(expr), bytes, status, expr)
  }
  process.exit(internalErrorFor(`emitter: unexpected builtin \`${name}\``, emitter.opts.json))
}

/**
 * The runtime symbols and intrinsics the dotted lowerings above may call, by
 * the builtin's dotted name: the call site's own spelling (`dottedName`), or
 * the one a `nish:` import renamed (`exit` for `process.exit`), because the
 * analysis has to be told what the call emits whichever way the program
 * spelled it -- an omission here is a wrong attribute, not a cosmetic
 * difference. The order of the tests is the lowerings', so a reader can diff
 * the two halves.
 */
export const builtinCalleesNamed = (
  program: CheckedProgram,
  table: TypeTable,
  opts: Options,
  call: Node,
  name: string
): string[] => {
  const out: string[] = []
  const args = call.children[1]
  const firstType = args.children.length > 0 ? program.nodeTypes[args.children[0].id] : -1
  if (name === "console.log" || name === "console.error") {
    out.push(name === "console.log" ? "nish_print" : "nish_write")
    const callee = firstType >= 0 ? stringifyCallee(firstType) : ""
    if (callee.length > 0) {
      out.push(callee)
    }
    return out
  }
  if (name === "String.fromCharCode") {
    out.push("nish_str_new")
    return out
  }
  if (name === "String.fromBytes") {
    out.push("nish_str_new")
    out.push("nish_panic_slice")
    return out
  }
  if (name === "Math.pow") {
    out.push("llvm.pow.f64")
    out.push("llvm.fabs.f64")
    return out
  }
  if (name === "Math.round") {
    out.push(roundingCallee(opts, "llvm.floor.f64"))
    out.push("llvm.copysign.f64")
    return out
  }
  if (name === "Math.abs") {
    const intrinsic = absIntrinsic(table, firstType)
    if (intrinsic.length > 0) {
      out.push(intrinsic)
    }
    return out
  }
  if (name === "Math.sign") {
    const base = table.baseOf(firstType)
    if (isFloat(base)) {
      out.push(copysignIntrinsic(base))
    }
    return out
  }
  if (name === "Math.min") {
    out.push(minMaxIntrinsic(table, "min", firstType))
    return out
  }
  if (name === "Math.max") {
    out.push(minMaxIntrinsic(table, "max", firstType))
    return out
  }
  const count = bitCountIntrinsic(name)
  if (count.length > 0) {
    out.push(count)
    return out
  }
  if (name === "Math.random") {
    out.push("nish_random")
    return out
  }
  if (name.startsWith("Math.")) {
    const intrinsic = roundingCallee(opts, f64UnaryIntrinsic(name.substring(5, name.length)))
    if (intrinsic.length > 0) {
      out.push(intrinsic)
    }
    return out
  }
  if (name === "process.exit") {
    out.push("nish_exit")
    return out
  }
  if (name === "Arena.mark") {
    out.push("nish_arena_mark")
    return out
  }
  if (name === "Arena.used") {
    out.push("nish_arena_used")
    return out
  }
  if (name === "Date.now") {
    out.push("nish_date_now")
    return out
  }
  if (name === "crypto.getRandomValues") {
    out.push("nish_random_fill")
    return out
  }
  return out
}

// ---- Identifier builtins ----------------------------------------------------------------

/** A call of a builtin by plain name, when no user function of that name is in scope. */
export const isIdentifierBuiltinCall = (program: CheckedProgram, call: Node): boolean => {
  if (call.children[0].kind !== NodeKind.Ident || program.nodeCallees[call.id] !== null) {
    return false
  }
  return isBuiltinFunction(call.children[0].text)
}

export const emitIdentifierBuiltinCall = (emitter: Emitter, expr: Node, name: string): string => {
  if (isSimdExport(name)) {
    return emitSimdCall(emitter, expr, name)
  }
  const target = conversionTarget(name)
  if (target >= 0) {
    const arg = firstArgument(expr)
    return emitConversion(emitter, emitter.emitExpression(arg), emitter.typeOf(arg), target)
  }
  if (name === "f64ToBits") {
    return emitter.fn.emitValue(`bitcast double ${emitter.emitExpression(firstArgument(expr))} to i64`)
  }
  if (name === "f32ToBits") {
    return emitter.fn.emitValue(`bitcast float ${emitter.emitExpression(firstArgument(expr))} to i32`)
  }
  if (name === "bitsToF64") {
    return emitter.fn.emitValue(`bitcast i64 ${emitter.emitExpression(firstArgument(expr))} to double`)
  }
  if (name === "bitsToF32") {
    return emitter.fn.emitValue(`bitcast i32 ${emitter.emitExpression(firstArgument(expr))} to float`)
  }
  if (name === "ctSelect") {
    return emitCtSelect(emitter, expr)
  }
  if (name === "ctEq") {
    return emitCtEq(emitter, expr)
  }
  if (name === "mulHigh") {
    return emitMulHigh(emitter, expr)
  }
  // A constant by target, so a branch on it folds away and the build keeps one
  // algorithm (WP41).
  if (name === "mulHighIsNative") {
    return isWasmBuild(emitter.opts) ? "false" : "true"
  }
  if (name === "enumOrdinal") {
    return emitEnumOrdinal(emitter, expr)
  }
  if (name === "enumCount") {
    // The value is not read, but a call that makes it still runs.
    emitter.emitExpression(firstArgument(expr))
    return `${emitter.program.nodeCaseValues[expr.id]}`
  }
  // `nish:unsafe`: an element access with no bounds check, and `+ - *` with no
  // `nsw`. Neither calls anything.
  if (name === "uncheckedGet" || name === "uncheckedSet") {
    return emitUncheckedElement(emitter, expr, name === "uncheckedSet")
  }
  if (name === "wrappingAdd") {
    return emitWrapping(emitter, expr, "add")
  }
  if (name === "wrappingSub") {
    return emitWrapping(emitter, expr, "sub")
  }
  if (name === "wrappingMul") {
    return emitWrapping(emitter, expr, "mul")
  }
  // WP27 S3.3: the copy a `declare function`'s `string` result makes, after
  // the null test `readStruct` makes: a `CPtr` a C function answered may be
  // `NULL` whatever its declaration says.
  if (name === "readCString") {
    const from = emitter.emitExpression(firstArgument(expr))
    emitFfiNullTest(emitter, from, "`readCString` read a NULL pointer")
    return emitCStringCopy(emitter, from)
  }
  // WP27 S4.2: the struct's bytes, copied into the arena by the layout the
  // checker typed the call with, after a null test: a `CPtr` a C function
  // answered may be `NULL` whatever its declaration says.
  if (name === "readStruct") {
    const from = emitter.emitExpression(firstArgument(expr))
    return emitStructCopy(emitter, structInfoOf(emitter, emitter.typeOf(expr)), from)
  }
  // WP27 S5: the slot every foreign call of the program saved errno into
  // (`Emitter.saveErrno`).
  if (name === "cErrno") {
    return emitter.fn.emitValue(
      `load i32, i32* ${emitter.errnoSlot()}${emitter.opts.optimizeAttributes ? ", align 4" : ""}`
    )
  }
  // WP99 S3: C's bytes, copied out into a new array and in from one.
  if (name === "readCBytes") {
    return emitReadCBytes(emitter, expr)
  }
  if (name === "writeCBytes") {
    return emitWriteCBytes(emitter, expr)
  }
  if (name === "parseInt") {
    const value = emitParseCall(emitter, emitter.emitExpression(firstArgument(expr)), 2)
    return callIntrinsic(emitter, SAT_I32, "i32", `double ${value}`)
  }
  if (name === "parseFloat") {
    return emitParseCall(emitter, emitter.emitExpression(firstArgument(expr)), 0)
  }
  if (name === "Number") {
    const arg = firstArgument(expr)
    const from = emitter.typeOf(arg)
    const value = emitter.emitExpression(arg)
    if (from === T_STRING) {
      return emitParseCall(emitter, value, 1)
    }
    if (from === T_BOOL) {
      return emitter.fn.emitValue(`uitofp i1 ${value} to double`)
    }
    return emitConversion(emitter, value, from, T_F64)
  }
  // The file builtins answer 0 or a positive errno, which `emitStatusResult`
  // makes the `Result`; the read hands its string back through a slot, null
  // with an errno, in the `Ok` arm the discriminant then rules out.
  if (name === "readFileSync") {
    const slot = emitter.fn.emitAlloca("read.out", "i8*", 8)
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_read_file")}(${stringArgs(emitter, expr)}, i8** ${slot})`
    )
    const text = emitter.fn.emitValue(`load i8*, i8** ${slot}, align 8`)
    return emitStatusResult(emitter, emitter.typeOf(expr), text, status, expr)
  }
  if (name === "writeFileSync") {
    return emitWriteFileSync(emitter, expr)
  }
  if (name === "createFileSync") {
    const args = expr.children[1].children
    const path = emitter.emitExpression(args[0])
    const data = emitter.emitExpression(args[1])
    const mode = emitter.emitExpression(args[2])
    const put = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_create_file_exclusive")}(i8* ${path}, i8* ${data}, i32 ${mode})`
    )
    return emitStatusResult(emitter, emitter.typeOf(expr), "", errnoStatus(emitter, put), expr)
  }
  if (isPathBuiltin(name)) {
    return emitPathBuiltin(emitter, name, expr)
  }
  if (isFdBuiltin(name)) {
    return emitFdBuiltin(emitter, name, expr)
  }
  if (name === "readBytesSync") {
    emitter.declareType(ARRAY_TYPE)
    const slot = emitter.fn.emitAlloca("read.out", `${ARRAY_STRUCT}*`, 8)
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_read_bytes")}(${stringArgs(emitter, expr)}, ${ARRAY_STRUCT}** ${slot})`
    )
    const bytes = emitter.fn.emitValue(`load ${ARRAY_STRUCT}*, ${ARRAY_STRUCT}** ${slot}, align 8`)
    return emitStatusResult(emitter, emitter.typeOf(expr), bytes, status, expr)
  }
  if (name === "appendFileSync") {
    const callee = appendFileSyncRuntime(emitter.program, emitter.table, expr.children[1])
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime(callee)}(${fileTextArgs(emitter, expr.children[1])})`
    )
    return emitStatusResult(emitter, emitter.typeOf(expr), "", status, expr)
  }
  // The array header goes straight to the runtime, which builds the C vector
  // from it. The status is an `i32`, so `--number-mode f64` widens it the way
  // `a.length` is widened.
  if (name === "spawnSync") {
    emitter.declareType(ARRAY_TYPE)
    const argv = emitter.emitExpression(firstArgument(expr))
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn")}(${ARRAY_STRUCT}* ${argv})`
    )
    if (emitter.typeOf(expr) === T_F64) {
      return emitter.fn.emitValue(`sitofp i32 ${status} to double`)
    }
    return status
  }
  // The same call with the two paths after the vector. The arguments are
  // emitted left to right, as every call's are, so a path expression that
  // allocates does so before the child starts.
  if (name === "spawnSyncTo") {
    emitter.declareType(ARRAY_TYPE)
    const args = expr.children[1].children
    const argv = emitter.emitExpression(args[0])
    const out = emitter.emitExpression(args[1])
    const err = emitter.emitExpression(args[2])
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn_to")}(${ARRAY_STRUCT}* ${argv}, i8* ${out}, i8* ${err})`
    )
    if (emitter.typeOf(expr) === T_F64) {
      return emitter.fn.emitValue(`sitofp i32 ${status} to double`)
    }
    return status
  }
  // WP34 N12: the vector as `spawnSync` hands it over, and the pid or a
  // negative errno back. The pid, the signal and the flags are `i32` in either
  // number mode, so nothing is widened, and `waitPid`'s pair comes back as a
  // fresh `i32[]` header that is the language's value as it is.
  if (name === "spawn") {
    emitter.declareType(ARRAY_TYPE)
    const argv = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn_child")}(${ARRAY_STRUCT}* ${argv})`
    )
  }
  // The four headers, emitted left to right: the runtime reads the vector and
  // `stdin`, and appends to the two output arrays as a `push` would.
  if (name === "spawnPiped") {
    emitter.declareType(ARRAY_TYPE)
    const args = expr.children[1].children
    const argv = emitter.emitExpression(args[0])
    const input = emitter.emitExpression(args[1])
    const out = emitter.emitExpression(args[2])
    const err = emitter.emitExpression(args[3])
    return emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn_piped")}(${ARRAY_STRUCT}* ${argv}, ${ARRAY_STRUCT}* ${input}, ${ARRAY_STRUCT}* ${out}, ${ARRAY_STRUCT}* ${err})`
    )
  }
  // The same four, then the deadline, an `i32` of milliseconds.
  if (name === "spawnPipedWithin") {
    emitter.declareType(ARRAY_TYPE)
    const args = expr.children[1].children
    const argv = emitter.emitExpression(args[0])
    const input = emitter.emitExpression(args[1])
    const out = emitter.emitExpression(args[2])
    const err = emitter.emitExpression(args[3])
    const timeout = emitter.emitExpression(args[4])
    return emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn_piped_within")}(${ARRAY_STRUCT}* ${argv}, ${ARRAY_STRUCT}* ${input}, ${ARRAY_STRUCT}* ${out}, ${ARRAY_STRUCT}* ${err}, i32 ${timeout})`
    )
  }
  // The vector and the descriptors, left to right; the runtime only reads both.
  if (name === "spawnWithFds") {
    emitter.declareType(ARRAY_TYPE)
    const args = expr.children[1].children
    const argv = emitter.emitExpression(args[0])
    const fds = emitter.emitExpression(args[1])
    return emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_spawn_with_fds")}(${ARRAY_STRUCT}* ${argv}, ${ARRAY_STRUCT}* ${fds})`
    )
  }
  if (name === "kill" || name === "waitPid") {
    const args = expr.children[1].children
    const pid = emitter.emitExpression(args[0])
    const second = emitter.emitExpression(args[1])
    if (name === "kill") {
      return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_kill")}(i32 ${pid}, i32 ${second})`)
    }
    emitter.declareType(ARRAY_TYPE)
    return emitter.fn.emitValue(
      `call ${ARRAY_STRUCT}* ${emitter.useRuntime("nish_wait_pid")}(i32 ${pid}, i32 ${second})`
    )
  }
  // The runtime's `i64` count, which is at least 1 and at most the CPUs a
  // host has, so the narrowing to the language's `i32` loses nothing.
  if (name === "availableParallelism") {
    const count = emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_cpu_online")}()`)
    return emitter.fn.emitValue(`trunc i64 ${count} to i32`)
  }
  if (name === "totalMemory") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_total_memory")}()`)
  }
  if (name === "setNice") {
    const n = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_set_nice")}(i32 ${n})`)
  }
  if (name === "setCpuAffinity") {
    const cpu = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_set_cpu_affinity")}(i32 ${cpu})`)
  }
  if (name === "setIdlePriority") {
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_set_idle_priority")}()`)
  }
  // One call, an `i64`, and no arguments to emit.
  if (name === "monotonicNanos") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_monotonic_nanos")}()`)
  }
  if (name === "wallClockNanos") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_wall_clock_nanos")}()`)
  }
  // The mark a `using a = arena()` block releases to (`openScope`).
  if (name === "arena") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_arena_mark")}()`)
  }
  // WP14 §7a: one `stat`, and the C answer is already the language's `boolean`.
  if (name === "isDirectorySync") {
    return emitter.fn.emitValue(
      `call zeroext i1 ${emitter.useRuntime("nish_is_dir")}(${stringArgs(emitter, expr)})`
    )
  }
  if (name === "getenv") {
    return emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_getenv")}(${stringArgs(emitter, expr)})`)
  }
  // WP34 N3: runtime-host.c. The fd and the signal number are `i32` in either
  // number mode, so nothing is widened.
  if (name === "signalFd") {
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_signal_fd")}()`)
  }
  if (name === "readSignal") {
    const fd = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_read_signal")}(i32 ${fd})`)
  }
  // #386: runtime-host.c's RT-9 primitives, each one call whose answer is the
  // language's as it is: the uid is an `i64` in either number mode, and
  // `access(X_OK)` is a `bool`.
  if (name === "geteuid") {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_euid")}()`)
  }
  if (name === "isExecutableSync") {
    return emitter.fn.emitValue(
      `call zeroext i1 ${emitter.useRuntime("nish_is_executable")}(${stringArgs(emitter, expr)})`
    )
  }
  // #385: the header goes to the runtime as `crypto.getRandomValues`'s does,
  // and `nish_wipe` reads `len` and `data` from it.
  if (name === "secureZero") {
    emitter.declareType(ARRAY_TYPE)
    const bytes = emitter.emitExpression(firstArgument(expr))
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_wipe")}(${ARRAY_STRUCT}* ${bytes})`)
    return "void"
  }
  if (name === "write") {
    return emitStreamWrite(emitter, expr, 1)
  }
  if (name === "writeError") {
    return emitStreamWrite(emitter, expr, 2)
  }
  // `netWrite` to stdout, less the descriptor: the same range check and call shape.
  if (name === "writeBytes") {
    return emitNetCall(emitter, expr, name)
  }
  if (name === "panic" || name === "misuse") {
    return emitPanic(emitter, expr)
  }
  // `nish:term`, runtime-term.c. `readStdin` is `netRead` less the descriptor,
  // so it takes the same range check and the same call shape; the other four
  // are one call each, whose `i1`, `i32` or fresh `[columns, rows]` header is
  // the language's answer as it is.
  if (name === "readStdin") {
    return emitNetCall(emitter, expr, name)
  }
  if (name === "waitStdin") {
    const timeout = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call zeroext i1 ${emitter.useRuntime("nish_wait_stdin")}(i32 ${timeout})`)
  }
  if (name === "isTerminal") {
    const fd = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call zeroext i1 ${emitter.useRuntime("nish_is_terminal")}(i32 ${fd})`)
  }
  if (name === "terminalSize") {
    emitter.declareType(ARRAY_TYPE)
    return emitter.fn.emitValue(`call ${ARRAY_STRUCT}* ${emitter.useRuntime("nish_terminal_size")}()`)
  }
  if (name === "setRawMode") {
    const on = emitter.emitExpression(firstArgument(expr))
    return emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_set_raw_mode")}(i1 zeroext ${on})`)
  }
  if (name === "setTerminalRestore") {
    return emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_set_terminal_restore")}(${stringArgs(emitter, expr)})`
    )
  }
  if (isNetExport(name)) {
    return emitNetCall(emitter, expr, name)
  }
  process.exit(internalErrorFor(`emitter: unexpected builtin \`${name}\``, emitter.opts.json))
}

/** The other half of the pair above, in the same order. */
/**
 * A call of the `spawnSync`, `spawnSyncTo`, `spawn`, `spawnPiped`, `spawnPipedWithin` or `spawnWithFds`
 * builtin (not of a user function that happens to be called any of them, which wins the name as every
 * identifier builtin loses it). `attributes.ts` asks, because the argument escapes into
 * the runtime: the spawn path copies each element's bytes pointer into an arena
 * vector that outlives the call. It answers for all six names, because all
 * six reach that same C.
 */
export const isSpawnCall = (program: CheckedProgram, call: Node): boolean => {
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Ident || program.nodeCallees[call.id] !== null) {
    return false
  }
  const name = builtinNameOf(program, call)
  return (
    name === "spawnSync" ||
    name === "spawnSyncTo" ||
    name === "spawn" ||
    name === "spawnPiped" ||
    name === "spawnPipedWithin" ||
    name === "spawnWithFds"
  )
}

/**
 * A path builtin (#2888): its runtime call, the answer made a `Result`.
 * `rename`, `unlink` and the mode `mkdir` answer a negative errno, which
 * `errnoStatus` turns; the other three answer the positive errno, the listing
 * and the path through a slot as `readBytesSync`'s bytes.
 */
const emitPathBuiltin = (emitter: Emitter, name: string, expr: Node): string => {
  const type = emitter.typeOf(expr)
  const runtime = emitter.useRuntime(pathBuiltinRuntime(name))
  if (name === "readdirSync" || name === "realpathSync") {
    const ptr = name === "readdirSync" ? `${ARRAY_STRUCT}*` : "i8*"
    if (name === "readdirSync") {
      emitter.declareType(ARRAY_TYPE)
    }
    const slot = emitter.fn.emitAlloca("read.out", ptr, 8)
    const status = emitter.fn.emitValue(`call i32 ${runtime}(${stringArgs(emitter, expr)}, ${ptr}* ${slot})`)
    const value = emitter.fn.emitValue(`load ${ptr}, ${ptr}* ${slot}, align 8`)
    return emitStatusResult(emitter, type, value, status, expr)
  }
  if (name === "mkdirSync") {
    const status = emitter.fn.emitValue(`call i32 ${runtime}(${stringArgs(emitter, expr)})`)
    return emitStatusResult(emitter, type, "", status, expr)
  }
  if (name === "mkdirSyncMode") {
    const args = expr.children[1].children
    const path = emitter.emitExpression(args[0])
    const mode = emitter.emitExpression(args[1])
    const put = emitter.fn.emitValue(`call i32 ${runtime}(i8* ${path}, i32 ${mode})`)
    return emitStatusResult(emitter, type, "", errnoStatus(emitter, put), expr)
  }
  const put = emitter.fn.emitValue(`call i32 ${runtime}(${stringArgs(emitter, expr)})`)
  return emitStatusResult(emitter, type, "", errnoStatus(emitter, put), expr)
}

/**
 * A descriptor or stat builtin (#2889): its runtime call, the answer made a
 * `Result`. `fileOpen`, `fileOpenNoLinks` and `fileReadAt` answer a count or a
 * negative errno, as the batch calls do; `fileSize`'s is the same in `i64` and
 * `fileClose`'s is 0 or the negative errno. The two stat calls and `fileMtime`
 * answer the positive errno, their value through a slot as `readBytesSync`'s bytes.
 */
const emitFdBuiltin = (emitter: Emitter, name: string, expr: Node): string => {
  const type = emitter.typeOf(expr)
  if (name === "fileReadAt") {
    return emitNetCall(emitter, expr, name)
  }
  if (name === "fileOpen" || name === "fileOpenNoLinks") {
    const fd = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime(fdBuiltinRuntime(name))}(${stringArgs(emitter, expr)})`
    )
    return emitCountResult(emitter, type, fd, expr)
  }
  if (name === "lstatOwnerModeSync" || name === "statMtimeSync") {
    const value = name === "statMtimeSync" ? "double" : "i64"
    const runtime = emitter.useRuntime(fdBuiltinRuntime(name))
    const slot = emitter.fn.emitAlloca("stat.out", value, 8)
    const status = emitter.fn.emitValue(
      `call i32 ${runtime}(${stringArgs(emitter, expr)}, ${value}* ${slot})`
    )
    const read = emitter.fn.emitValue(`load ${value}, ${value}* ${slot}, align 8`)
    return emitStatusResult(emitter, type, read, status, expr)
  }
  const fd = emitter.emitExpression(firstArgument(expr))
  if (name === "fileSize") {
    const size = emitter.fn.emitValue(`call i64 ${emitter.useRuntime("nish_file_size")}(i32 ${fd})`)
    const failed = emitter.fn.emitValue(`icmp slt i64 ${size}, 0`)
    const negated = emitter.fn.emitValue(`sub i64 0, ${size}`)
    const errno = emitter.fn.emitValue(`trunc i64 ${negated} to i32`)
    const status = emitter.fn.emitValue(`select i1 ${failed}, i32 ${errno}, i32 0`)
    return emitStatusResult(emitter, type, size, status, expr)
  }
  if (name === "fileMtime") {
    const slot = emitter.fn.emitAlloca("stat.out", "double", 8)
    const status = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_file_mtime")}(i32 ${fd}, double* ${slot})`
    )
    const read = emitter.fn.emitValue(`load double, double* ${slot}, align 8`)
    return emitStatusResult(emitter, type, read, status, expr)
  }
  const put = emitter.fn.emitValue(`call i32 ${emitter.useRuntime("nish_file_close")}(i32 ${fd})`)
  return emitStatusResult(emitter, type, "", errnoStatus(emitter, put), expr)
}

/** The runtime entry a descriptor or stat builtin calls. */
const fdBuiltinRuntime = (name: string): string => {
  if (name === "fileOpen") {
    return "nish_file_open"
  }
  if (name === "fileOpenNoLinks") {
    return "nish_file_open_no_links"
  }
  if (name === "fileReadAt") {
    return "nish_file_read_at"
  }
  if (name === "fileSize") {
    return "nish_file_size"
  }
  if (name === "fileMtime") {
    return "nish_file_mtime"
  }
  if (name === "fileClose") {
    return "nish_file_close"
  }
  if (name === "lstatOwnerModeSync") {
    return "nish_lstat_owner_mode_into"
  }
  return "nish_stat_mtime_into"
}

/** The runtime entry a path builtin calls. */
const pathBuiltinRuntime = (name: string): string => {
  if (name === "renameSync") {
    return "nish_rename"
  }
  if (name === "unlinkSync") {
    return "nish_unlink"
  }
  if (name === "mkdirSync") {
    return "nish_mkdir_status"
  }
  if (name === "mkdirSyncMode") {
    return "nish_mkdir_mode"
  }
  if (name === "readdirSync") {
    return "nish_readdir_list"
  }
  return "nish_realpath_into"
}

/**
 * The status `emitStatusResult` takes from a twin's answer: a negative errno
 * becomes the positive one, and a length or zero becomes 0.
 */
const errnoStatus = (emitter: Emitter, answer: string): string => {
  const failed = emitter.fn.emitValue(`icmp slt i32 ${answer}, 0`)
  const errno = emitter.fn.emitValue(`sub i32 0, ${answer}`)
  return emitter.fn.emitValue(`select i1 ${failed}, i32 ${errno}, i32 0`)
}

/**
 * `writeFileSync`'s four forms, by arity and by what the second argument is:
 * a string through `nish_write_file` and a builder through
 * `nish_write_file_builder`, which answer the status as it is; bytes
 * through `nish_write_file_bytes` and a mode through `nish_write_file_mode`,
 * whose negative errno `errnoStatus` turns.
 */
const emitWriteFileSync = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1].children
  const type = emitter.typeOf(expr)
  if (args.length === 3) {
    const path = emitter.emitExpression(args[0])
    const data = emitter.emitExpression(args[1])
    const mode = emitter.emitExpression(args[2])
    const put = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_write_file_mode")}(i8* ${path}, i8* ${data}, i32 ${mode})`
    )
    return emitStatusResult(emitter, type, "", errnoStatus(emitter, put), expr)
  }
  const callee = writeFileSyncRuntime(emitter.program, emitter.table, expr.children[1])
  if (callee === "nish_write_file_bytes") {
    emitter.declareType(ARRAY_TYPE)
    const path = emitter.emitExpression(args[0])
    const bytes = emitter.emitExpression(args[1])
    const put = emitter.fn.emitValue(
      `call i32 ${emitter.useRuntime("nish_write_file_bytes")}(i8* ${path}, ${ARRAY_STRUCT}* ${bytes})`
    )
    return emitStatusResult(emitter, type, "", errnoStatus(emitter, put), expr)
  }
  const status = emitter.fn.emitValue(
    `call i32 ${emitter.useRuntime(callee)}(${fileTextArgs(emitter, expr.children[1])})`
  )
  return emitStatusResult(emitter, type, "", status, expr)
}

/** The runtime entry the `writeFileSync` form with these arguments calls. */
const writeFileSyncRuntime = (program: CheckedProgram, table: TypeTable, args: Node): string => {
  if (args.children.length === 3) {
    return "nish_write_file_mode"
  }
  const second = args.children.length > 1 ? program.nodeTypes[args.children[1].id] : T_STRING
  if (second === T_STRING) {
    return "nish_write_file"
  }
  return isBuilderType(program, table, second) ? "nish_write_file_builder" : "nish_write_file_bytes"
}

/** The runtime entry `appendFileSync` calls: a string's or a builder's. */
const appendFileSyncRuntime = (program: CheckedProgram, table: TypeTable, args: Node): string =>
  args.children.length > 1 && isBuilderType(program, table, program.nodeTypes[args.children[1].id])
    ? "nish_append_file_builder"
    : "nish_append_file"

export const identifierBuiltinCallees = (
  program: CheckedProgram,
  table: TypeTable,
  call: Node,
  wasm: boolean
): string[] => identifierBuiltinCalleesNamed(program, table, call, call.children[0].text, wasm)

/** The same, under the name a `nish:` import bound — see `builtinCalleesNamed`. */
export const identifierBuiltinCalleesNamed = (
  program: CheckedProgram,
  table: TypeTable,
  call: Node,
  name: string,
  wasm: boolean
): string[] => {
  const out: string[] = []
  // The `nish:simd` names `isBuiltinFunction` lists each get a branch of their
  // own, though `isSimdExport` below answers them too: the allocating-builtin
  // scan in tests/run.js reads this table by `name === "..."` branches, and
  // reads a builtin with none as unchecked.
  if (name === "store") {
    out.push("nish_panic_index")
    return out
  }
  if (name === "extract" || name === "replace") {
    return out
  }
  if (name === "u8x16" || name === "u16x8" || name === "i32x4") {
    return out
  }
  if (name === "u32x4" || name === "f32x4" || name === "f64x2") {
    return out
  }
  if (isSimdExport(name)) {
    // A load's out-of-range panic, and nothing for a splat.
    return isSimdAccess(name) ? ["nish_panic_index"] : out
  }
  if (!isBuiltinFunction(name)) {
    return out
  }
  const args = call.children[1]
  const firstType = args.children.length > 0 ? program.nodeTypes[args.children[0].id] : -1
  const target = conversionTarget(name)
  if (target >= 0) {
    const intrinsic = firstType >= 0 ? conversionIntrinsic(table, firstType, target) : ""
    if (intrinsic.length > 0) {
      out.push(intrinsic)
    }
    return out
  }
  if (name === "parseInt") {
    out.push(PARSE_RUNTIME)
    out.push(SAT_I32)
    return out
  }
  if (name === "parseFloat") {
    out.push(PARSE_RUNTIME)
    return out
  }
  if (name === "Number") {
    if (firstType === T_STRING) {
      out.push(PARSE_RUNTIME)
    }
    return out
  }
  if (name === "readFileSync") {
    out.push("nish_read_file")
    return out
  }
  if (name === "writeFileSync") {
    out.push(writeFileSyncRuntime(program, table, args))
    return out
  }
  if (name === "createFileSync") {
    out.push("nish_create_file_exclusive")
    return out
  }
  if (name === "readBytesSync") {
    out.push("nish_read_bytes")
    return out
  }
  // The file builtins' entries, one branch each so tests/run.js's callee scan
  // reads every name; `fileReadAt` checks its range as `netRead` does.
  if (name === "fileOpen") {
    out.push("nish_file_open")
    return out
  }
  if (name === "fileOpenNoLinks") {
    out.push("nish_file_open_no_links")
    return out
  }
  if (name === "fileReadAt") {
    out.push("nish_file_read_at")
    out.push("nish_panic_slice")
    return out
  }
  if (name === "fileSize") {
    out.push("nish_file_size")
    return out
  }
  if (name === "fileMtime") {
    out.push("nish_file_mtime")
    return out
  }
  if (name === "fileClose") {
    out.push("nish_file_close")
    return out
  }
  if (name === "lstatOwnerModeSync") {
    out.push("nish_lstat_owner_mode_into")
    return out
  }
  if (name === "statMtimeSync") {
    out.push("nish_stat_mtime_into")
    return out
  }
  if (name === "renameSync") {
    out.push("nish_rename")
    return out
  }
  if (name === "unlinkSync") {
    out.push("nish_unlink")
    return out
  }
  if (name === "mkdirSync") {
    out.push("nish_mkdir_status")
    return out
  }
  if (name === "mkdirSyncMode") {
    out.push("nish_mkdir_mode")
    return out
  }
  if (name === "readdirSync") {
    out.push("nish_readdir_list")
    return out
  }
  if (name === "realpathSync") {
    out.push("nish_realpath_into")
    return out
  }
  if (name === "appendFileSync") {
    out.push(appendFileSyncRuntime(program, table, args))
    return out
  }
  // `writeBytes` checks its range as `netWrite` does.
  if (name === "writeBytes") {
    out.push("nish_write_bytes")
    out.push("nish_panic_slice")
    return out
  }
  if (name === "spawnSync") {
    out.push("nish_spawn")
    return out
  }
  if (name === "spawnSyncTo") {
    out.push("nish_spawn_to")
    return out
  }
  if (name === "spawn") {
    out.push("nish_spawn_child")
    return out
  }
  if (name === "spawnPiped") {
    out.push("nish_spawn_piped")
    return out
  }
  if (name === "spawnPipedWithin") {
    out.push("nish_spawn_piped_within")
    return out
  }
  if (name === "spawnWithFds") {
    out.push("nish_spawn_with_fds")
    return out
  }
  if (name === "kill") {
    out.push("nish_kill")
    return out
  }
  if (name === "waitPid") {
    out.push("nish_wait_pid")
    return out
  }
  if (name === "availableParallelism") {
    out.push("nish_cpu_online")
    return out
  }
  if (name === "totalMemory") {
    out.push("nish_total_memory")
    return out
  }
  if (name === "setNice") {
    out.push("nish_set_nice")
    return out
  }
  if (name === "setCpuAffinity") {
    out.push("nish_set_cpu_affinity")
    return out
  }
  if (name === "setIdlePriority") {
    out.push("nish_set_idle_priority")
    return out
  }
  if (name === "monotonicNanos") {
    out.push("nish_monotonic_nanos")
    return out
  }
  if (name === "wallClockNanos") {
    out.push("nish_wall_clock_nanos")
    return out
  }
  // The release every exit of the block makes. The mark the call itself takes
  // is left out: it only reads, the release already writes, and a
  // `nish_arena_mark` among the callees is what `readsArenaState` and
  // `managesArena` read as `Arena.mark`, which a checked block is not
  // (`FunctionFacts.opensArena` is its fact).
  if (name === "arena") {
    out.push("nish_arena_release")
    return out
  }
  if (name === "isDirectorySync") {
    out.push("nish_is_dir")
    return out
  }
  if (name === "getenv") {
    out.push("nish_getenv")
    return out
  }
  if (name === "signalFd") {
    out.push("nish_signal_fd")
    return out
  }
  if (name === "readSignal") {
    out.push("nish_read_signal")
    return out
  }
  if (name === "secureZero") {
    out.push("nish_wipe")
    return out
  }
  if (name === "geteuid") {
    out.push("nish_euid")
    return out
  }
  if (name === "isExecutableSync") {
    out.push("nish_is_executable")
    return out
  }
  if (name === "write" || name === "writeError") {
    out.push("nish_write")
    return out
  }
  if (name === "panic" || name === "misuse") {
    panicTailCallees(out)
    return out
  }
  // `readStdin` checks its range as `netRead` does.
  if (name === "readStdin") {
    out.push("nish_read_stdin")
    out.push("nish_panic_slice")
    return out
  }
  if (name === "waitStdin") {
    out.push("nish_wait_stdin")
    return out
  }
  if (name === "isTerminal") {
    out.push("nish_is_terminal")
    return out
  }
  if (name === "terminalSize") {
    out.push("nish_terminal_size")
    return out
  }
  if (name === "setRawMode") {
    out.push("nish_set_raw_mode")
    return out
  }
  if (name === "setTerminalRestore") {
    out.push("nish_set_terminal_restore")
    return out
  }
  // WP34 N5: one symbol each, and the slice panic behind the range check of
  // `netRead`, `netWrite`, `udpSendTo` and `udpRecvFrom`.
  if (isNetExport(name)) {
    out.push(netSymbol(name))
    if (netRangeBuffer(name) >= 0) {
      out.push("nish_panic_slice")
    }
    return out
  }
  // WP27 S3.3: a null test that panics, then `@nish.ffi.str`, the copy.
  if (name === "readCString") {
    panicTailCallees(out)
    if (wasm) {
      out.push("nish_str_new")
    } else {
      out.push("nish_alloc_struct")
    }
    return out
  }
  // WP27 S4.2 and WP99 S3: a null test or a length check that panics, then
  // fresh arena memory (a struct, or an array's header and its buffer) and an
  // inline memcpy.
  if (name === "readStruct" || name === "readCBytes") {
    panicTailCallees(out)
    out.push("nish_alloc_struct")
    return out
  }
  // Declared here rather than left to fall through, so the table says it:
  // `f64ToBits` / `f32ToBits` / `bitsToF64` / `bitsToF32` are one bitcast, `ctSelect` /
  // `ctEq` are bitwise instructions and an empty asm (WP34 N6), and the other `nish:unsafe`
  // functions are a load, a store or one instruction, with no panic behind
  // any of them. None calls anything.
  if (name === "f64ToBits" || name === "f32ToBits" || name === "bitsToF64" || name === "bitsToF32") {
    return out
  }
  if (name === "ctSelect" || name === "ctEq") {
    return out
  }
  // `mulHigh` is an `i128` multiply natively and four `i64` ones on wasm32;
  // `mulHighIsNative` is a constant. Neither calls anything.
  if (name === "mulHigh" || name === "mulHighIsNative") {
    return out
  }
  // The value itself, a `switch` or a constant.
  if (name === "enumOrdinal" || name === "enumCount") {
    return out
  }
  if (name === "uncheckedGet" || name === "uncheckedSet") {
    return out
  }
  if (name === "wrappingAdd" || name === "wrappingSub" || name === "wrappingMul") {
    return out
  }
  // WP27 S5: a load of `@nish_errno_slot`; the foreign calls fill it.
  if (name === "cErrno") {
    return out
  }
  // WP99 S3: an inline memmove of the array's own length, which cannot panic.
  if (name === "writeCBytes") {
    return out
  }
  return out
}

// ---- WP34 N5: `nish:net` -------------------------------------------------------------------

/**
 * One call into runtime-net.c (runtime-term.c for `readStdin`, runtime-os.c
 * for `writeBytes` and `fileReadAt`), its arguments emitted left to right as
 * every call's are and passed as `bufferSignature` spells them: an `i32` or an
 * `i64` (`l`) as itself, a
 * string as its `i8*`, a `u8[]` (or `meta`'s `i32[]`) as its header, whose
 * `len` and `data` the runtime reads, and an offset or a length (`n`) widened
 * to an `i64` as an index is. The answer is the runtime's `i32` in either
 * number mode, or for the two batch calls the `Result` `emitCountResult`
 * makes of it.
 *
 * `netRead`, `netWrite`, `udpSendTo`, `udpRecvFrom`, `readStdin`, `writeBytes`
 * and `fileReadAt` take the range `[off, off + len)` of the buffer before their
 * first `n`, and `netWrite2` two such ranges, each checked here the way
 * `dst.set(src, at)` checks the range it writes, through the same panic and
 * with the same words: `0 <= off <= off + len <= buf.length`. Both are
 * `i32`s, so their sum cannot wrap an `i64`, and the unsigned compares refuse
 * a negative one. The buffer's length is read after every argument is
 * evaluated, as JavaScript reads it.
 */
const emitNetCall = (emitter: Emitter, expr: Node, name: string): string => {
  const fn = emitter.fn
  const params = bufferSignature(name)
  const args = expr.children[1].children
  const values: string[] = []
  const parts: string[] = []
  let buffers = false
  // Bounded by both lengths, which the checker made equal, so neither index is checked.
  for (let i = 0; i < args.length && i < params.length; i++) {
    const param = params.charCodeAt(i)
    if (param === NET_RANGE) {
      const value = emitIndex(emitter, args[i])
      values.push(value)
      parts.push(`i64 ${value}`)
    } else {
      const value = emitter.emitExpression(args[i])
      values.push(value)
      if (param === NET_INT) {
        parts.push(`i32 ${value}`)
      } else if (param === NET_WIDE) {
        parts.push(`i64 ${value}`)
      } else if (param === NET_STRING) {
        parts.push(`i8* ${value}`)
      } else {
        buffers = true
        parts.push(`${ARRAY_STRUCT}* ${value}`)
      }
    }
  }
  if (buffers) {
    emitter.declareType(ARRAY_TYPE)
  }
  // Every triple, in argument order: `netWrite2` has two. None where
  // `src/analysis/bounds.ts` proved every window of the call (`judgeRangeCheck`).
  // The loop bound `at + 2 < values.length` proves all three reads in range.
  const proven = emitter.program.nodeProvenIndex[expr.id]
  for (let at = 0; !proven && at + 2 < values.length && values.length === params.length; at++) {
    if (isNetRangeBuffer(name, at)) {
      // All three are read before the first emit, which the proof does not cross.
      const buffer = values[at]
      const offset = values[at + 1]
      const length = values[at + 2]
      const end = fn.emitValue(`add i64 ${offset}, ${length}`)
      const field = fn.emitValue(
        `getelementptr inbounds ${ARRAY_STRUCT}, ${ARRAY_STRUCT}* ${buffer}, i64 0, i32 0`
      )
      const size = fn.emitValue(`load i64, i64* ${field}${emitter.align8()}`)
      emitSliceCheck(emitter, offset, end, size, true, "net")
    }
  }
  // A wasm build has no socket to ask, so its answer is the "no MSS" `-1`,
  // once the descriptor has been evaluated for its effects.
  if (name === "netMss" && isWasmBuild(emitter.opts)) {
    return "-1"
  }
  // `fileReadAt` is the runtime's read at a position, its count made a `Result`.
  const symbol = name === "fileReadAt" ? "nish_file_read_at" : netSymbol(name)
  const answer = fn.emitValue(`call i32 ${emitter.useRuntime(symbol)}(${parts.join(", ")})`)
  return netAnswersResult(name) ? emitCountResult(emitter, emitter.typeOf(expr), answer, expr) : answer
}

// ---- Namespace properties -----------------------------------------------------------------

/** `Math.PI`, `Math.E`, `process.argv` and the two machine strings: values rather than calls. */
export const emitNamespaceProperty = (emitter: Emitter, name: string): string => {
  if (name === "Math.PI") {
    return f64Hex(Math.PI)
  }
  if (name === "Math.E") {
    return f64Hex(Math.E)
  }
  if (name === "process.argv") {
    // The array pointer the entry wrapper stored in `@nish_argv`.
    emitter.declareType(ARRAY_TYPE)
    emitter.declareGlobal(ARGV_GLOBAL)
    const align = emitter.opts.optimizeAttributes ? ", align 8" : ""
    return emitter.fn.emitValue(`load ${ARRAY_STRUCT}*, ${ARRAY_STRUCT}** @nish_argv${align}`)
  }
  // WP14 §7a. One call to the runtime, which answers the address of a string
  // in its own constant data: nothing is read and nothing is allocated, so
  // unlike `process.argv` this leaves a function `readnone`.
  if (name === "process.platform") {
    return emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_platform")}()`)
  }
  if (name === "process.arch") {
    return emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_arch")}()`)
  }
  if (netOption(name) > 0) {
    return `${netOption(name)}`
  }
  process.exit(internalErrorFor(`emitter: unexpected builtin property \`${name}\``, emitter.opts.json))
}
