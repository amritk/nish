// Constants, operators and assignment for stage1 (stage0's `src/codegen/emit/
// arithmetic.ts`, `bitwise.ts` and the operator half of `emit/expressions.ts`;
// docs/wp14-selfhost.md milestone S4).
//
// Two rules from stage0's `src/` that this file is the whole of:
//
//   - **Signedness lives in the opcode.** LLVM has no unsigned types, so
//     `u8`..`u64` are `i8`..`i64` and `signedOpcode` swaps `sdiv`/`srem`/
//     `icmp s*`/`ashr` for their unsigned forms. `add`, `sub` and `mul` are
//     the same instruction for both, which is why an unsigned type costs
//     nothing to represent.
//   - **Division follows Rust, not C.** `a / b` and `a % b` check the divisor
//     first and panic instead of executing a division LLVM defines as poison.
//     The signed check tests a zero divisor *and* `MIN / -1`; unsigned
//     division has no overflow case, so one compare decides.
//
// Shift counts are masked to the operand width, because LLVM makes an
// over-wide shift poison and JavaScript wraps the count. A literal count is
// masked here at compile time, so the common `x << 3` stays one instruction.

import { wrappingSub } from "nish:unsafe"
import { internalErrorFor } from "../support/ice"
import { numericLiteralValue, parseIntegerLiteral } from "../checker/constants"
import { Emitter } from "./emit"
import { emitRangedStore } from "./builtins"
import { emitCompoundAssignment, emitIncDec, emitLogical } from "./control"
import { emitElementAssignment } from "./arrays"
import { emitFieldAssignment } from "./classes"
import { emitCoalesce, emitUndefinedTest, isUndefinedTest } from "../features/collections/emit"
import { emitConcat, emitStrictEquality } from "./strings"
import { unwrapParens } from "./util"
import { Node, NodeKind } from "../syntax/nodes"
import { ConstInfo } from "../checker/program"
import { f32Hex, f64Hex } from "../support/strings"
import { Local } from "../checker/symbols"
import {
  intBits,
  isFloat,
  isInteger,
  isUnsigned,
  T_BOOL,
  T_F32,
  T_F64,
  T_I32,
  T_STRING,
} from "../checker/types"

// ---- Constants --------------------------------------------------------------------

/**
 * The LLVM constant for a float literal at either width. LLVM only accepts
 * decimal float literals that round-trip exactly, so the IEEE-754 bit pattern
 * is emitted instead; an `f32` is written with the hex of the *double* it
 * equals, rounded through `toF32` so that double is exactly a float.
 */
export const floatText = (value: f64, type: i32): string => (type === T_F32 ? f32Hex(value) : f64Hex(value))

/**
 * A numeric literal as LLVM writes it. `i32` truncates to 32 bits, which is
 * what makes `-2147483648` spell `INT_MIN`; the wider integers are exact as
 * written, because the checker proved the literal fits.
 */
export const numericConstant = (text: string, type: i32): string => {
  if (isInteger(type)) {
    const value = parseIntegerLiteral(text)
    return type === T_I32 ? `${toI32(value)}` : `${value}`
  }
  return floatText(numericLiteralValue(text), type)
}

/** The LLVM constant for a folded module constant, by the type it was declared with. */
export const constantText = (emitter: Emitter, info: ConstInfo): string => {
  if (info.type === T_BOOL) {
    return info.intValue === toI64(0) ? "false" : "true"
  }
  if (info.type === T_STRING) {
    return emitter.stringConstant(info.textValue)
  }
  if (isFloat(info.type)) {
    return floatText(info.floatValue, info.type)
  }
  return `${info.intValue}`
}

// ---- Integer arithmetic -----------------------------------------------------------

/** The `nish_panic_overflow` argument for each checked operator, in runtime/runtime.c's order. */
export const OVERFLOW_ADD: i32 = 0
const OVERFLOW_SUB: i32 = 1
const OVERFLOW_MUL: i32 = 2
const OVERFLOW_NEG: i32 = 3

/** `add` / `sub` / `mul`: the three instructions signed overflow is checked on. */
const isOverflowOpcode = (opcode: string): boolean => opcode === "add" || opcode === "sub" || opcode === "mul"

/**
 * `add` / `sub` / `mul` on a signed type, where the result may not fit (the
 * Rust rule: an overflow is a panic, never a wrap and never undefined).
 *
 * - **Proven** — `nodeProvenNoOverflow`, written by `src/analysis/bounds.ts` — is the
 *   plain instruction with `nsw`. The flag is the proof restated for LLVM, and
 *   it is what lets the loop passes treat a counter as an induction variable.
 * - **Unproven** is `llvm.s<op>.with.overflow` and a branch on its flag to
 *   the function's `ovf.fail` block (one per `-g` location), which calls the cold, noreturn
 *   `nish_panic_overflow` (`IRFunction.branchOnOverflow`). `panicCode` names
 *   the operator the message reports, which for `-x` (a `sub` from zero) is
 *   negate.
 *
 * An unsigned type never gets here: `u8`..`u64` are defined as wrapping,
 * which is what hashing and bit-packing are written against.
 */
const emitSignedArith = (
  emitter: Emitter,
  opcode: string,
  ty: string,
  lhs: string,
  rhs: string,
  node: Node,
  panicCode: i32
): string => {
  const fn = emitter.fn
  if (emitter.program.nodeProvenNoOverflow[node.id]) {
    return fn.emitValue(`${opcode} nsw ${ty} ${lhs}, ${rhs}`)
  }
  const guard = addGuardOf(emitter, node)
  if (guard === "") {
    return emitCheckedArith(emitter, opcode, ty, lhs, rhs, panicCode)
  }
  // The loop's test said whether any of its `x + i` may overflow: when none
  // can, the addition is `nsw`; when one may, it is checked as before.
  const fast = fn.newBlock("add.nsw")
  const checked = fn.newBlock("add.checked")
  const join = fn.newBlock("add.join")
  fn.emit(`br i1 ${guard}, label %${checked.label}, label %${fast.label}`)
  fn.placeBlock(fast)
  const sum = fn.emitValue(`${opcode} nsw ${ty} ${lhs}, ${rhs}`)
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(checked)
  const value = emitCheckedArith(emitter, opcode, ty, lhs, rhs, panicCode)
  const from = fn.currentBlock().label
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(join)
  return fn.emitValue(`phi ${ty} [ ${sum}, %${fast.label} ], [ ${value}, %${from} ]`)
}

/**
 * The `i1` a counted loop set when its additions may overflow
 * (`emitAddGuards` in `src/codegen/arrays.ts`), when `node` is one of them and
 * the loop is in the function being emitted; otherwise the empty string.
 */
const addGuardOf = (emitter: Emitter, node: Node): string => {
  let k = emitter.addGuardNodes.length - 1
  while (k >= 0) {
    if (emitter.addGuardNodes[k] === node.id && emitter.addGuardFns[k] === emitter.fn) {
      return emitter.addGuardFlags[k]
    }
    k = k - 1
  }
  return ""
}

/**
 * `lhs <opcode> rhs` over the signed `ty` through its overflow intrinsic,
 * panicking with `panicCode` when it overflows, whatever is proven about it.
 *
 * @param emitter the emitter whose current function gets the code
 * @param opcode `add`, `sub` or `mul`
 * @param ty the LLVM integer type
 * @param lhs the left operand
 * @param rhs the right operand
 * @param panicCode the `OVERFLOW_*` code the panic reports
 * @returns the result's value
 */
export const emitCheckedArith = (
  emitter: Emitter,
  opcode: string,
  ty: string,
  lhs: string,
  rhs: string,
  panicCode: i32
): string => {
  const fn = emitter.fn
  const pair = fn.emitValue(
    `call { ${ty}, i1 } ${emitter.useRuntime(`llvm.s${opcode}.with.overflow.${ty}`)}(${ty} ${lhs}, ${ty} ${rhs})`
  )
  const value = fn.emitValue(`extractvalue { ${ty}, i1 } ${pair}, 0`)
  const overflow = fn.emitValue(`extractvalue { ${ty}, i1 } ${pair}, 1`)
  fn.branchOnOverflow(overflow, panicCode, emitter.useRuntime("nish_panic_overflow"))
  return value
}

/** Which message an overflowing `add` / `sub` / `mul` panics with. */
const overflowCode = (opcode: string): i32 => {
  if (opcode === "add") {
    return OVERFLOW_ADD
  }
  return opcode === "sub" ? OVERFLOW_SUB : OVERFLOW_MUL
}

/**
 * `wrappingAdd(a, b)`, `wrappingSub(a, b)` and `wrappingMul(a, b)` from
 * `nish:unsafe`: the instruction with no flag, so the answer is the two's-complement wrap at the operands' width. The checker
 * made both operands one type, `i32` or `i64`.
 */
export const emitWrapping = (emitter: Emitter, expr: Node, opcode: string): string => {
  const args = expr.children[1].children
  const ty = emitter.llvm(emitter.typeOf(expr))
  const a = emitter.emitExpression(args[0])
  const b = emitter.emitExpression(args[1])
  return emitter.fn.emitValue(`${opcode} ${ty} ${a}, ${b}`)
}

/**
 * The unsigned instruction that means on an unsigned type what the signed one
 * means on a signed type. Anything absent (`add`, `sub`, `mul`, `icmp eq`,
 * `icmp ne`, the bitwise ops) is bit-identical for both signednesses.
 */
const signedOpcode = (opcode: string, type: i32): string => {
  if (!isUnsigned(type)) {
    return opcode
  }
  if (opcode === "sdiv") {
    return "udiv"
  }
  if (opcode === "srem") {
    return "urem"
  }
  if (opcode === "ashr") {
    return "lshr"
  }
  if (opcode === "icmp slt") {
    return "icmp ult"
  }
  if (opcode === "icmp sle") {
    return "icmp ule"
  }
  if (opcode === "icmp sgt") {
    return "icmp ugt"
  }
  if (opcode === "icmp sge") {
    return "icmp uge"
  }
  return opcode
}

const isDivision = (opcode: string): boolean =>
  opcode === "sdiv" || opcode === "srem" || opcode === "udiv" || opcode === "urem"

/** `INT_MIN` at the width `ty` names, for the signed division overflow check. */
const intMin = (ty: string): string => {
  if (ty === "i8") {
    return "-128"
  }
  if (ty === "i16") {
    return "-32768"
  }
  return ty === "i32" ? "-2147483648" : "-9223372036854775808"
}

/**
 * `<opcode> <ty> lhs, rhs` for an integer type, with the checked division
 * described above and the checked signed arithmetic of `emitSignedArith`.
 * `opcode` is the *signed* spelling; the unsigned form is selected from
 * `type`, so every caller names one opcode per operator. `site` is the
 * operator's own node — the binary expression, the compound assignment or the
 * increment. Its `nodeProvenNoOverflow` verdict decides a signed `+ - *`'s
 * check, and a division whose divisor the bounds walk proved neither zero
 * nor, signed, `-1` against a dividend that may be the minimum
 * (`judgeDivision` in `src/analysis/bounds.ts`) is written with no check.
 */
export const emitIntBinary = (
  emitter: Emitter,
  opcode: string,
  type: i32,
  lhs: string,
  rhs: string,
  site: Node
): string => {
  const ty = emitter.llvm(type)
  const op = signedOpcode(opcode, type)
  const fn = emitter.fn
  if (isOverflowOpcode(op) && !isUnsigned(type)) {
    return emitSignedArith(emitter, op, ty, lhs, rhs, site, overflowCode(op))
  }
  if (!isDivision(op) || emitter.program.nodeProvenIndex[site.id]) {
    return fn.emitValue(`${op} ${ty} ${lhs}, ${rhs}`)
  }
  const byZero = fn.emitValue(`icmp eq ${ty} ${rhs}, 0`)
  // Unsigned division cannot overflow: there is no value whose negation is out
  // of range, so `MIN / -1` has no unsigned counterpart and one compare decides.
  let bad = byZero
  if (!isUnsigned(type)) {
    const minLhs = fn.emitValue(`icmp eq ${ty} ${lhs}, ${intMin(ty)}`)
    const negOne = fn.emitValue(`icmp eq ${ty} ${rhs}, -1`)
    const overflow = fn.emitValue(`and i1 ${minLhs}, ${negOne}`)
    bad = fn.emitValue(`or i1 ${byZero}, ${overflow}`)
  }
  const failBlock = fn.newBlock("div.fail")
  const okBlock = fn.newBlock("div.ok")
  fn.emit(`br i1 ${bad}, label %${failBlock.label}, label %${okBlock.label}`)
  fn.placeBlock(failBlock)
  fn.emit(`call void ${emitter.useRuntime("nish_panic_div")}(i1 zeroext ${byZero})`)
  fn.emit("unreachable")
  fn.placeBlock(okBlock)
  return fn.emitValue(`${op} ${ty} ${lhs}, ${rhs}`)
}

// ---- Operator tables --------------------------------------------------------------

/** The integer opcode for an arithmetic or comparison operator, in its signed spelling. */
const integerOpcode = (op: string, json: boolean): string => {
  if (op === "+") {
    return "add"
  }
  if (op === "-") {
    return "sub"
  }
  if (op === "*") {
    return "mul"
  }
  if (op === "/") {
    return "sdiv"
  }
  if (op === "%") {
    return "srem"
  }
  if (op === "<") {
    return "icmp slt"
  }
  if (op === "<=") {
    return "icmp sle"
  }
  if (op === ">") {
    return "icmp sgt"
  }
  if (op === ">=") {
    return "icmp sge"
  }
  if (op === "===") {
    return "icmp eq"
  }
  if (op === "!==") {
    return "icmp ne"
  }
  process.exit(internalErrorFor(`emitter: unexpected binary operator \`${op}\``, json))
}

/** The floating-point opcode for the same operator. */
const floatOpcode = (op: string, json: boolean): string => {
  if (op === "+") {
    return "fadd"
  }
  if (op === "-") {
    return "fsub"
  }
  if (op === "*") {
    return "fmul"
  }
  if (op === "/") {
    return "fdiv"
  }
  if (op === "%") {
    return "frem"
  }
  if (op === "<") {
    return "fcmp olt"
  }
  if (op === "<=") {
    return "fcmp ole"
  }
  if (op === ">") {
    return "fcmp ogt"
  }
  if (op === ">=") {
    return "fcmp oge"
  }
  if (op === "===") {
    return "fcmp oeq"
  }
  if (op === "!==") {
    return "fcmp une"
  }
  process.exit(internalErrorFor(`emitter: unexpected binary operator \`${op}\``, json))
}

/** The bitwise opcode for `& | ^ << >> >>>` and their compound forms. */
const bitwiseOpcode = (op: string): string => {
  if (op === "&" || op === "&=") {
    return "and"
  }
  if (op === "|" || op === "|=") {
    return "or"
  }
  if (op === "^" || op === "^=") {
    return "xor"
  }
  if (op === "<<" || op === "<<=") {
    return "shl"
  }
  if (op === ">>" || op === ">>=") {
    return "ashr"
  }
  if (op === ">>>" || op === ">>>=") {
    return "lshr"
  }
  return ""
}

/**
 * `>>` is the one operator whose opcode depends on the operand's signedness:
 * sign-filling on `i32`/`i64`, zero-filling on the unsigned widths, which
 * makes `>>` and `>>>` the same instruction there.
 */
const shiftOpcodeFor = (opcode: string, type: i32): string =>
  opcode === "ashr" && isUnsigned(type) ? "lshr" : opcode

const isShiftOpcode = (opcode: string): boolean => opcode === "shl" || opcode === "ashr" || opcode === "lshr"

/**
 * The value of a shift count the compiler can already see: an integer
 * literal, possibly parenthesised or negated. `found` is false for anything
 * else, which is what makes the emitter fall back to an `and` instruction.
 */
class ConstantCount {
  found: boolean
  value: i64

  constructor(found: boolean, value: i64) {
    this.found = found
    this.value = value
  }
}

const constantCount = (expr: Node): ConstantCount => {
  let inner = expr
  let negative = false
  for (;;) {
    if (inner.kind === NodeKind.Paren) {
      inner = inner.children[0]
    } else if (inner.kind === NodeKind.Unary && inner.text === "-") {
      negative = !negative
      inner = inner.children[0]
    } else {
      break
    }
  }
  if (inner.kind !== NodeKind.Number) {
    return new ConstantCount(false, toI64(0))
  }
  // A literal at or past 2^63 reads below zero: its negation can overflow, so
  // the count is masked at run time instead.
  const value = parseIntegerLiteral(inner.text)
  if (value < 0) {
    return new ConstantCount(false, toI64(0))
  }
  return new ConstantCount(true, negative ? -value : value)
}

/**
 * The masked count as an LLVM value. A literal is masked here (`x << 33`
 * becomes `shl i32 %x, 1`, as in JavaScript); anything else costs one `and`.
 * The count is a value of the shifted type, because LLVM requires both
 * operands of a shift to agree.
 */
const emitShiftCount = (emitter: Emitter, type: i32, count: Node): string => {
  const ty = emitter.llvm(type)
  const mask = toI64(intBits(type) - 1)
  const literal = constantCount(count)
  if (literal.found) {
    return `${literal.value & mask}`
  }
  return emitter.fn.emitValue(`and ${ty} ${emitter.emitExpression(count)}, ${mask}`)
}

/** The right operand: a masked count for a shift, the plain value for `& | ^`. */
const emitRightOperand = (emitter: Emitter, opcode: string, type: i32, right: Node): string =>
  isShiftOpcode(opcode) ? emitShiftCount(emitter, type, right) : emitter.emitExpression(right)

// ---- Binary expressions ------------------------------------------------------------

/** Every operator that reads both operands and writes neither. */
export const emitBinary = (emitter: Emitter, expr: Node): string => {
  const op = expr.text
  if (op === "&&" || op === "||") {
    return emitLogical(emitter, expr)
  }
  if (op === "===" || op === "!==") {
    // WP32: `a !== undefined` is a maybe's found bit.
    return isUndefinedTest(emitter, expr)
      ? emitUndefinedTest(emitter, expr)
      : emitStrictEquality(emitter, expr)
  }
  if (op === "??") {
    return emitCoalesce(emitter, expr) // WP32
  }
  const type = emitter.typeOf(expr.children[0])
  if (op === "+" && type === T_STRING) {
    const lhs = emitter.emitExpression(expr.children[0])
    const rhs = emitter.emitExpression(expr.children[1])
    return emitConcat(emitter, lhs, rhs)
  }
  if (bitwiseOpcode(op).length > 0) {
    return emitBitwise(emitter, expr, type)
  }
  // Arithmetic and comparison: evaluate left then right (JS order), one instruction.
  const lhs = emitter.emitExpression(expr.children[0])
  const rhs = emitter.emitExpression(expr.children[1])
  if (isInteger(type)) {
    return emitIntBinary(emitter, integerOpcode(op, emitter.opts.json), type, lhs, rhs, expr)
  }
  return emitFloatArithmetic(emitter, op, type, lhs, rhs, expr)
}

/**
 * `lhs op rhs` on floats, for `site`, the binary or compound assignment that
 * asked: one instruction, except a page module's `%`, which calls
 * `floatRemainderOf(site)` (`std/math.ts`'s `fmodF64`) because a freestanding
 * link has no `fmod` for `frem` to become. An `f32` remainder widens both
 * operands and narrows the result, which is exact: the remainder of two
 * floats is a float.
 */
export const emitFloatArithmetic = (
  emitter: Emitter,
  op: string,
  type: i32,
  lhs: string,
  rhs: string,
  site: Node
): string => {
  const rem = emitter.program.floatRemainderOf(site)
  if (rem === null) {
    return emitter.fn.emitValue(`${floatOpcode(op, emitter.opts.json)} ${emitter.llvm(type)} ${lhs}, ${rhs}`)
  }
  if (type === T_F64) {
    return emitter.fn.emitValue(`call double @${rem.name}(double ${lhs}, double ${rhs})`)
  }
  const wideL = emitter.fn.emitValue(`fpext float ${lhs} to double`)
  const wideR = emitter.fn.emitValue(`fpext float ${rhs} to double`)
  const wide = emitter.fn.emitValue(`call double @${rem.name}(double ${wideL}, double ${wideR})`)
  return emitter.fn.emitValue(`fptrunc double ${wide} to float`)
}

/** `a & b` and friends: evaluate left then right (JS order), then one instruction. */
const emitBitwise = (emitter: Emitter, expr: Node, type: i32): string => {
  const opcode = shiftOpcodeFor(bitwiseOpcode(expr.text), type)
  const lhs = emitter.emitExpression(expr.children[0])
  const rhs = emitRightOperand(emitter, opcode, type, expr.children[1])
  return emitter.fn.emitValue(`${opcode} ${emitter.llvm(type)} ${lhs}, ${rhs}`)
}

// ---- Unary expressions -------------------------------------------------------------

/**
 * `-<literal>` at an integer type, as the constant it is rather than a
 * checked `sub <ty> 0, <literal>`: for `-2147483648` in `i32`, whose literal
 * already truncates to `INT_MIN`, that negation would overflow and panic.
 * The negation wraps in 64 bits, as two's complement defines it, and is
 * sign-extended back from the type's width, so every minimum spells itself
 * and an unsigned `-(1)` is all ones.
 */
const negatedLiteral = (text: string, type: i32): string => {
  const negated = wrappingSub(toI64(0), parseIntegerLiteral(text))
  const spare = toI64(64 - intBits(type))
  return `${(negated << spare) >> spare}`
}

export const emitUnary = (emitter: Emitter, expr: Node): string => {
  const op = expr.text
  if (op === "++" || op === "--") {
    return emitIncDec(emitter, expr)
  }
  const operand = expr.children[0]
  // WP49: the awaited call itself polls (`emitAsyncCall`), so `await` adds nothing.
  if (op === "await") {
    return emitter.emitExpression(operand)
  }
  if (op === "-") {
    const type = emitter.typeOf(operand)
    const literal = unwrapParens(operand)
    if (isInteger(type) && literal.kind === NodeKind.Number) {
      return negatedLiteral(literal.text, type)
    }
    const value = emitter.emitExpression(operand)
    const ty = emitter.llvm(type)
    if (isInteger(type) && isUnsigned(type)) {
      return emitter.fn.emitValue(`sub ${ty} 0, ${value}`)
    }
    if (isInteger(type)) {
      // `-x` overflows for `INT_MIN` alone, and says so as a negation.
      return emitSignedArith(emitter, "sub", ty, "0", value, expr, OVERFLOW_NEG)
    }
    return emitter.fn.emitValue(`fneg ${ty} ${value}`)
  }
  if (op === "!") {
    return emitter.fn.emitValue(`xor i1 ${emitter.emitExpression(operand)}, true`)
  }
  if (op === "~") {
    // The all-ones constant is spelled `-1` at every width.
    const ty = emitter.llvm(emitter.typeOf(operand))
    return emitter.fn.emitValue(`xor ${ty} ${emitter.emitExpression(operand)}, -1`)
  }
  process.exit(internalErrorFor(`emitter: unexpected unary operator \`${op}\``, emitter.opts.json))
}

// ---- Locals ------------------------------------------------------------------------

/** Read a mutable local from its alloca slot. */
export const loadLocal = (emitter: Emitter, local: Local): string => {
  const ty = emitter.llvm(local.type)
  return emitter.fn.emitValue(`load ${ty}, ${ty}* ${emitter.slotOf(local)}${emitter.alignSuffix(local.type)}`)
}

/** Write a mutable local back to its alloca slot. */
export const storeLocal = (emitter: Emitter, local: Local, value: string): void => {
  const ty = emitter.llvm(local.type)
  emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${emitter.slotOf(local)}${emitter.alignSuffix(local.type)}`)
}

/** The local a simple assignment target names. */
export const targetLocal = (emitter: Emitter, target: Node): Local => {
  const local = emitter.program.nodeLocals[target.id]
  if (local !== null) {
    return local
  }
  process.exit(
    internalErrorFor(`emitter: no binding for the assignment target \`${target.text}\``, emitter.opts.json)
  )
}

// ---- Assignment ---------------------------------------------------------------------

/** `x = e`, `x op= e` and their field and element forms, keyed by the target. */
export const emitAssignment = (emitter: Emitter, expr: Node): string => {
  const target = expr.children[0]
  if (target.kind === NodeKind.Member) {
    return emitFieldAssignment(emitter, expr)
  }
  if (target.kind === NodeKind.Index) {
    return emitElementAssignment(emitter, expr)
  }
  const op = expr.text
  if (op === "=") {
    // `x = e`: store into the local's slot; the expression's value is `e`.
    const local = targetLocal(emitter, target)
    const ty = emitter.llvm(local.type)
    const value = emitter.emitExpression(expr.children[1])
    emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${emitter.slotOf(local)}${emitter.alignSuffix(local.type)}`)
    return value
  }
  if (bitwiseOpcode(op).length > 0) {
    return emitBitwiseAssignment(emitter, expr)
  }
  return emitCompoundAssignment(emitter, expr)
}

/** Whether `op` is one of `&= |= ^= <<= >>= >>>=`, which the field and element emitters ask too. */
export const isBitwiseAssignment = (op: string): boolean =>
  op.length > 1 && op.endsWith("=") && bitwiseOpcode(op).length > 0

/**
 * The right-hand half of `t op= e` once `old` — whatever the target held — is
 * in hand: evaluate `e` (masked when the opcode is a shift) and apply the
 * operator. A local, a field and an element differ only in how they read `old`
 * and where they store the result, so all three come here and the shift-count
 * mask cannot go missing on one of them.
 */
export const emitBitwiseCombine = (
  emitter: Emitter,
  op: string,
  type: i32,
  old: string,
  right: Node
): string => {
  // A ranged target is its base here (WP31 §7): the shift-count mask reads
  // the width, and a range has no width of its own.
  const operand = emitter.table.baseOf(type)
  const opcode = shiftOpcodeFor(bitwiseOpcode(op), operand)
  const rhs = emitRightOperand(emitter, opcode, operand, right)
  return emitter.fn.emitValue(`${opcode} ${emitter.llvm(operand)} ${old}, ${rhs}`)
}

/** `x &= e`: JS reads `x` before evaluating `e`; the expression's value is what was stored. */
const emitBitwiseAssignment = (emitter: Emitter, expr: Node): string => {
  const local = targetLocal(emitter, expr.children[0])
  const old = loadLocal(emitter, local)
  const value = emitBitwiseCombine(emitter, expr.text, local.type, old, expr.children[1])
  emitRangedStore(emitter, expr, value)
  storeLocal(emitter, local, value)
  return value
}

/** The arithmetic behind a compound assignment: `+=` is `+`. */
export const withoutEquals = (op: string): string => op.substring(0, op.length - 1)

/** The integer opcode of a compound arithmetic assignment, in its signed spelling. */
export const compoundIntegerOpcode = (op: string, json: boolean): string =>
  integerOpcode(withoutEquals(op), json)
