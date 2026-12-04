// Module constants for stage1 (stage0's `src/checker/constants.ts`,
// docs/wp14-selfhost.md milestone S3).
//
// A module constant is a name for a value the compiler already knows, not a
// global variable: `const KIND_IF: i32 = 3` emits no symbol and no
// initialiser, and every use lowers to the literal. That keeps the rule that
// a module has no top-level code, and it is what lets `src/nodes.ts` name
// fifty-six node kinds without a load on the checker's hot path.
//
// Folding is lazy and memoised, because an initialiser may name a constant
// imported from a module that has not been checked yet; `folding` is the
// in-progress mark, which is how a cycle is caught. Errors are reported
// against the *declaring* module's source even when an importer triggered the
// fold, so a bad constant is named where it was written.
//
// Integer folding follows the language's own arithmetic (`narrowConstant`
// below): an overflowing constant is refused, because the instruction it
// replaces panics on overflow. The arithmetic
// that computes the fold is done in `u64`, whose wrapping *is* defined, so
// this module never overflows a signed value of its own to describe one.

import { outsideAsyncMessage } from "./async-check"
import { CheckContext } from "./context"
import { withoutSeparators } from "./lexer"
import { FLAG_DEFINITE, Node, NodeKind } from "./nodes"
import { unwrapParens } from "./emit-util"
import { acceptStorageLength, checkStorage } from "./module-storage"
import { ConstInfo } from "./program"
import { StringBuilder } from "./strings"
import { wrappingAdd, wrappingMul, wrappingSub } from "nish:unsafe"
import { T_BOOL, T_ERROR, T_F64, T_I32, T_I64, T_STRING, T_U16, T_U32, T_U8 } from "./types"

/**
 * A folded value. One class with a type discriminant rather than the
 * four-way union stage0's `src/` writes, per §2.1: the field the type selects is the
 * live one, and `bool` lives in `intValue` as 0 or 1.
 */
class ConstValue {
  type: i32
  intValue: i64
  floatValue: f64
  textValue: string

  constructor(type: i32) {
    this.type = type
    this.intValue = toI64(0)
    this.floatValue = 0.0
    this.textValue = ""
  }
}

const intValue = (type: i32, value: i64): ConstValue => {
  const out = new ConstValue(type)
  out.intValue = type === T_I32 ? toI64(toI32(value)) : value
  return out
}

const floatValue = (value: f64): ConstValue => {
  const out = new ConstValue(T_F64)
  out.floatValue = value
  return out
}

const boolValue = (value: boolean): ConstValue => {
  const out = new ConstValue(T_BOOL)
  out.intValue = value ? toI64(1) : toI64(0)
  return out
}

const stringValue = (value: string): ConstValue => {
  const out = new ConstValue(T_STRING)
  out.textValue = value
  return out
}

/** 2^53: above it not every integer has a double, so a bigger literal is already rounded. */
export const TWO_53: f64 = 9007199254740992.0

/**
 * The radix a numeric literal is written in: 16, 2 or 8 after a `0x`, `0b` or
 * `0o` prefix in either case, and 10 otherwise.
 */
const literalRadix = (text: string): i32 => {
  if (text.length > 2 && text.charCodeAt(0) === 48) {
    const marker = text.charCodeAt(1)
    if (marker === 120 || marker === 88) {
      return 16
    }
    if (marker === 98 || marker === 66) {
      return 2
    }
    if (marker === 111 || marker === 79) {
      return 8
    }
  }
  return 10
}

/**
 * The value a numeric literal spells, as TypeScript reads it: the double
 * nearest to it, with `_` separators dropped. This is the one reader every
 * phase asks, whatever the spelling (#267). The runtime's `Number` reads
 * decimal, exponents and `0x` but calls `0b` and `0o` `NaN`, so those two are
 * respelled in hexadecimal first, which keeps a literal past 2^53 rounded once
 * and exactly as TypeScript rounds it.
 */
export const numericLiteralValue = (text: string): f64 => {
  const plain = withoutSeparators(text)
  const radix = literalRadix(plain)
  if (radix === 2 || radix === 8) {
    return Number(asHexLiteral(plain, radix === 2 ? 1 : 3))
  }
  return Number(plain)
}

/** A `0b` or `0o` literal without separators, as the `0x` literal of the same value. */
const asHexLiteral = (text: string, bitsPerDigit: i32): string => {
  const hex = new StringBuilder()
  hex.add("0x")
  // The digits are read as one stream of bits, padded on the left to a whole
  // number of nibbles, so each hex digit takes the four bits that line up.
  const total = (text.length - 2) * bitsPerDigit
  let pending = (4 - (total % 4)) % 4
  let nibble = 0
  let i = 2
  while (i < text.length) {
    const digit = text.charCodeAt(i) - 48
    let bit = bitsPerDigit - 1
    while (bit >= 0) {
      nibble = nibble * 2 + ((digit >> bit) & 1)
      pending = pending + 1
      if (pending === 4) {
        hex.addChar(nibble < 10 ? 48 + nibble : 87 + nibble)
        nibble = 0
        pending = 0
      }
      bit = bit - 1
    }
    i = i + 1
  }
  return hex.toText()
}

/**
 * The integer a literal spells: decimal, `0x`, `0b`, `0o`, with `_`
 * separators, or a decimal exponent (`1e5` is 100000). Callers have refused a
 * fractional literal first (`isFractional`).
 */
export const parseIntegerLiteral = (text: string): i64 => {
  const radix = toI64(literalRadix(text))
  if (radix === toI64(10) && (text.indexOf("e") >= 0 || text.indexOf("E") >= 0)) {
    // An exponent is read as the double TypeScript reads, and `toI64`
    // saturates, so a literal past `i64` is out of every range the callers
    // check rather than a wrapped value that might pass one.
    return toI64(numericLiteralValue(text))
  }
  let value = toI64(0)
  let i = 0
  if (radix !== toI64(10)) {
    i = 2 // past the prefix
  }
  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (c !== 95) {
      let digit = -1
      if (c >= 48 && c <= 57) {
        digit = c - 48
      } else if (c >= 97 && c <= 102) {
        digit = c - 87
      } else if (c >= 65 && c <= 70) {
        digit = c - 55
      }
      if (digit >= 0) {
        // A literal too large for `i64` keeps its low 64 bits rather than
        // overflowing: the fold wraps by design, and the range check that
        // follows it is what refuses the literal.
        value = wrappingAdd(wrappingMul(value, radix), toI64(digit))
      }
    }
    i = i + 1
  }
  return value
}

/**
 * Whether a literal is not an integer. A point spells a float whatever
 * follows it, so `1.0` is one; an exponent is one only when it leaves a
 * fraction, so `1e-1` is and `1e3` is the integer 1000. A radix literal never is.
 */
export const isFractional = (text: string): boolean => {
  if (literalRadix(text) !== 10) {
    return false
  }
  if (text.indexOf(".") >= 0) {
    return true
  }
  if (text.indexOf("e") < 0 && text.indexOf("E") < 0) {
    return false
  }
  const value = numericLiteralValue(text)
  return value !== Math.floor(value)
}

/** The name a diagnostic gives a folded value's type. */
const valueTypeName = (ctx: CheckContext, value: ConstValue): string => ctx.table.typeName(value.type)

/** Report against the module that *declared* the constant, not the one folding it. */
/**
 * The refusal of an `e!` the checker cannot prove (`checkProvedNonNull` in
 * `src/expressions.ts`). A constant's initialiser is folded, never checked,
 * so `fold` refuses every `!` with it: no constant reads a class's field.
 */
export const UNPROVED_BANG: string =
  "a non-null assertion `!` is accepted only on a read of a class's optional field with a default, `options.unit!`, which is never `undefined`; anywhere else it asserts what the checker cannot prove"

const reject = (ctx: CheckContext, info: ConstInfo, node: Node, message: string): ConstValue => {
  ctx.sink.report(info.origin, node.start, node.end, message)
  return new ConstValue(T_ERROR)
}

/**
 * Fold `info`'s initialiser, once. The result is checked against the
 * annotation, so `expected` below is a hint that gives a bare literal its
 * width — `const N: i64 = 3` is an `i64` three — and never a coercion.
 */
export const foldConstant = (ctx: CheckContext, info: ConstInfo): void => {
  if (info.folded) {
    return
  }
  if (info.folding) {
    ctx.sink.report(
      info.origin,
      info.decl.start,
      info.decl.end,
      `Module constant \`${info.name}\` is defined in terms of itself`
    )
    ctx.errored = true
    return
  }
  if (info.storage) {
    foldStorage(ctx, info)
    return
  }
  if (info.table) {
    foldTable(ctx, info)
    return
  }
  info.folding = true
  const initializer = info.decl.children[2]
  const value = fold(ctx, info, initializer, info.type)
  info.folding = false
  if (ctx.errored) {
    // Nothing is marked folded: stage0's `catch` resets the marker and
    // rethrows so that "a second reference reports the same error rather than
    // a stale `folding`" (`constValue` in stage0's `src/checker/constants.ts`). Each
    // constant of a cycle is then reported against itself, which is what
    // `tests/cases/reject_const_cycle` pins.
    return
  }
  info.folded = true
  if (value.type === T_ERROR || info.type === T_ERROR) {
    return
  }
  if (value.type !== info.type) {
    reject(
      ctx,
      info,
      initializer,
      `Module constant \`${info.name}\` is declared ${ctx.table.typeName(info.type)} but its value is ${valueTypeName(ctx, value)}`
    )
    return
  }
  if (info.type === T_I32 && value.intValue !== toI64(toI32(value.intValue))) {
    reject(
      ctx,
      info,
      initializer,
      `Constant \`${info.name}\` does not fit in ${ctx.table.typeName(info.type)}`
    )
    return
  }
  info.intValue = value.intValue
  info.floatValue = value.floatValue
  info.textValue = value.textValue
}

/**
 * WP50 S3: module storage folds its length, never a value (`src/module-storage.ts`).
 * It is marked folded either way, so an error is reported once.
 */
const foldStorage = (ctx: CheckContext, info: ConstInfo): void => {
  info.folded = true
  const length = checkStorage(ctx, info)
  if (length === null) {
    return
  }
  const value = fold(ctx, info, length, T_I32)
  if (value.type === T_ERROR) {
    return
  }
  acceptStorageLength(ctx, info, length, value.type === T_I32 || value.type === T_I64, value.intValue)
}

/** Whether a constant table may hold `elem`: a fixed-width number whose bytes are its value. */
export const isTableElement = (elem: i32): boolean =>
  elem === T_U8 || elem === T_U16 || elem === T_U32 || elem === T_I32 || elem === T_I64 || elem === T_F64

/** The largest value of a table's unsigned element, or -1 for a signed one. */
const unsignedMax = (elem: i32): i64 => {
  if (elem === T_U8) {
    return toI64(255)
  }
  if (elem === T_U16) {
    return toI64(65535)
  }
  if (elem === T_U32) {
    return (toI64(1) << toI64(32)) - toI64(1)
  }
  return toI64(-1)
}

/**
 * A constant table's elements, each folded as a constant of the element type
 * would be: a bare literal takes the element's width (`u32` folds in 64
 * bits, so 4294967295 is written as it reads), and a value outside the
 * element's range is an error, never a wrap. It is marked folded either way,
 * so an error is reported once; `folding` catches a table that names itself.
 */
const foldTable = (ctx: CheckContext, info: ConstInfo): void => {
  info.folding = true
  const elem = info.storageElem
  const max = unsignedMax(elem)
  // The type a bare literal folds at: u32 needs 64 bits to hold 4294967295.
  let expected = T_I32
  if (elem === T_U32 || elem === T_I64) {
    expected = T_I64
  } else if (elem === T_F64) {
    expected = T_F64
  }
  const elements = unwrapParens(info.decl.children[2]).children
  const spelled = ctx.table.typeName(elem)
  let ok = true
  // The first element whose value is not of the table's type, and that type.
  let mistyped = -1
  let mistypedAs = T_ERROR
  let i = 0
  while (i < elements.length) {
    const element = elements[i]
    const value = fold(ctx, info, element, expected)
    if (ctx.errored) {
      info.folding = false
      return
    }
    if (value.type === T_ERROR) {
      ok = false
    } else if (
      elem === T_F64 ? value.type !== T_F64 : value.type !== T_I32 && (value.type !== T_I64 || elem === T_I32)
    ) {
      // Reported after the loop, which keeps the type's name out of each pass.
      mistyped = i
      mistypedAs = value.type
      break
    } else if (elem === T_F64) {
      info.tableFloats.push(value.floatValue)
    } else {
      const v = value.intValue
      const fits = max >= toI64(0) ? v >= toI64(0) && v <= max : elem === T_I64 || v === toI64(toI32(v))
      if (!fits) {
        reject(
          ctx,
          info,
          element,
          `Element ${i} of constant table \`${info.name}\` does not fit in ${spelled}: its value is ${v}`
        )
        ok = false
      }
      info.tableInts.push(v)
    }
    i = i + 1
  }
  if (mistyped >= 0) {
    reject(
      ctx,
      info,
      elements[mistyped],
      `Element ${mistyped} of constant table \`${info.name}\` is declared ${spelled} but its value is ${ctx.table.typeName(mistypedAs)}`
    )
    ok = false
  }
  info.folding = false
  info.folded = true
  if (ok) {
    info.intValue = toI64(elements.length)
  }
}

const fold = (ctx: CheckContext, info: ConstInfo, expr: Node, expected: i32): ConstValue => {
  switch (expr.kind) {
    case NodeKind.Paren:
      if ((expr.flags & FLAG_DEFINITE) !== 0) {
        return reject(ctx, info, expr, UNPROVED_BANG)
      }
      return fold(ctx, info, expr.children[0], expected)
    case NodeKind.String:
      return stringValue(expr.text)
    case NodeKind.Template:
      if (expr.children.length === 1) {
        return stringValue(expr.children[0].text)
      }
      return reject(
        ctx,
        info,
        expr,
        "A module constant's initialiser must be a literal, another constant, or arithmetic over them"
      )
    case NodeKind.True:
      return boolValue(true)
    case NodeKind.False:
      return boolValue(false)
    case NodeKind.Number:
      return foldNumber(ctx, info, expr, expected)
    case NodeKind.Ident:
      return foldIdentifier(ctx, info, expr)
    case NodeKind.Unary:
      return foldUnary(ctx, info, expr, expected)
    case NodeKind.Binary:
      return foldBinary(ctx, info, expr, expected)
    case NodeKind.Call:
      return foldWrapping(ctx, info, expr, expected)
    default:
      return reject(
        ctx,
        info,
        expr,
        "A module constant's initialiser must be a literal, another constant, or arithmetic over them"
      )
  }
}

/**
 * `wrappingAdd(a, b)`, `wrappingSub(a, b)` and `wrappingMul(a, b)` over
 * constants, under a `nish:unsafe` import of the module that declares the
 * constant: the one call a constant's initialiser may make, because its
 * answer is defined for every pair of operands. It folds wrapping, as the
 * instruction it replaces wraps, and never reports an overflow. Any other call
 * is refused as it always was.
 */
const foldWrapping = (ctx: CheckContext, info: ConstInfo, expr: Node, expected: i32): ConstValue => {
  const scope = info.scope
  const callee = expr.children[0]
  const args = expr.children[1].children
  let name = ""
  if (scope !== null && callee.kind === NodeKind.Ident) {
    const imported = scope.builtinImport(callee.text)
    name = imported === null ? "" : imported.canonical
  }
  if (scope === null || (name !== "wrappingAdd" && name !== "wrappingSub" && name !== "wrappingMul")) {
    return reject(
      ctx,
      info,
      expr,
      "A module constant's initialiser must be a literal, another constant, or arithmetic over them"
    )
  }
  scope.noteUnsafeCall(expr, name)
  if (args.length !== 2) {
    return reject(ctx, info, expr, `\`${name}\` expects exactly 2 arguments, got ${args.length}`)
  }
  const a = fold(ctx, info, args[0], expected)
  const b = fold(ctx, info, args[1], expected)
  if (a.type === T_ERROR || b.type === T_ERROR) {
    return new ConstValue(T_ERROR)
  }
  if (a.type !== T_I32 && a.type !== T_I64) {
    return reject(
      ctx,
      info,
      args[0],
      `\`${name}\` takes i32 or i64 operands (convert with toI32 or toI64), got ${valueTypeName(ctx, a)}`
    )
  }
  if (b.type !== a.type) {
    return reject(
      ctx,
      info,
      expr,
      `\`${name}\` needs every operand of one type, got ${valueTypeName(ctx, a)} and ${valueTypeName(ctx, b)}`
    )
  }
  let wide = wrapMul(a.intValue, b.intValue)
  if (name === "wrappingAdd") {
    wide = wrapAdd(a.intValue, b.intValue)
  } else if (name === "wrappingSub") {
    wide = wrapSub(a.intValue, b.intValue)
  }
  return intValue(a.type, wide)
}

const foldNumber = (ctx: CheckContext, info: ConstInfo, expr: Node, expected: i32): ConstValue => {
  if (expected === T_F64) {
    return floatValue(numericLiteralValue(expr.text))
  }
  if (isFractional(expr.text)) {
    return reject(
      ctx,
      info,
      expr,
      `Non-integer literal \`${expr.text}\` in a constant of integer type (annotate it \`f64\`)`
    )
  }
  const type = expected === T_I64 ? T_I64 : T_I32
  // An `i32` past its range is refused by the fit check after the fold; an
  // `i64` has none, and a literal past 2^53 is already a rounded double.
  if (type === T_I64 && numericLiteralValue(expr.text) > TWO_53) {
    return reject(
      ctx,
      info,
      expr,
      `Literal \`${expr.text}\` exceeds 2^53 and cannot be written exactly (the parser already rounded it); compute the i64 value instead`
    )
  }
  const out = new ConstValue(type)
  out.intValue = parseIntegerLiteral(expr.text)
  return out
}

const foldIdentifier = (ctx: CheckContext, info: ConstInfo, expr: Node): ConstValue => {
  const scope = info.scope
  const target: ConstInfo | null = scope === null ? null : scope.constant(expr.text)
  if (target === null) {
    return reject(
      ctx,
      info,
      expr,
      `\`${expr.text}\` is not a module constant, and a module constant's value must be known at compile time`
    )
  }
  foldConstant(ctx, target)
  const value = new ConstValue(target.type)
  value.intValue = target.intValue
  value.floatValue = target.floatValue
  value.textValue = target.textValue
  return value
}

const foldUnary = (ctx: CheckContext, info: ConstInfo, expr: Node, expected: i32): ConstValue => {
  if (expr.text === "await") {
    return reject(ctx, info, expr, outsideAsyncMessage("await")) // a constant is no async function (NL2641)
  }
  const operand = fold(ctx, info, expr.children[0], expected)
  if (operand.type === T_ERROR) {
    return operand
  }
  if (expr.text === "-") {
    if (operand.type === T_I32 || operand.type === T_I64) {
      // Negation is `0 - x`, which is the only unary form that can overflow:
      // `-MIN` is the value the width has no room for.
      return narrowConstant(
        ctx,
        info,
        expr,
        operand.type,
        subOverflows(toI64(0), operand.intValue),
        wrapSub(toI64(0), operand.intValue)
      )
    }
    if (operand.type === T_F64) {
      return floatValue(-operand.floatValue)
    }
  }
  if (expr.text === "!" && operand.type === T_BOOL) {
    return boolValue(operand.intValue === toI64(0))
  }
  return reject(
    ctx,
    info,
    expr,
    `Unsupported unary operator \`${expr.text}\` on ${valueTypeName(ctx, operand)} in a constant`
  )
}

/**
 * Whether an operator answers a boolean whatever its operands are. The
 * checker has the same predicate over a wider set (`==` and `!=` reach it and
 * are refused); the folder never sees those, because the parser turns them
 * down before a constant is folded.
 */
const foldsToBool = (op: string): boolean =>
  op === "<" || op === "<=" || op === ">" || op === ">=" || op === "===" || op === "!=="

const foldBinary = (ctx: CheckContext, info: ConstInfo, expr: Node, expected: i32): ConstValue => {
  const op = expr.text
  const left = expr.children[0]
  const right = expr.children[1]
  // A comparison says nothing about its operands' width, so a bare literal on
  // one side takes it from the other: `KIND === 3` folds with `KIND: i64`.
  const hint = foldsToBool(op) ? -1 : expected
  let a = new ConstValue(T_ERROR)
  let b = new ConstValue(T_ERROR)
  if (left.kind === NodeKind.Number && right.kind !== NodeKind.Number) {
    b = fold(ctx, info, right, hint < 0 ? T_I32 : hint)
    a = fold(ctx, info, left, hint < 0 ? b.type : hint)
  } else {
    a = fold(ctx, info, left, hint < 0 ? T_I32 : hint)
    b = fold(ctx, info, right, hint < 0 ? a.type : hint)
  }
  if (a.type === T_ERROR || b.type === T_ERROR) {
    return new ConstValue(T_ERROR)
  }

  if (op === "&&" || op === "||") {
    if (a.type !== T_BOOL || b.type !== T_BOOL) {
      return reject(ctx, info, expr, `Operator \`${op}\` in a constant requires boolean operands`)
    }
    const both = a.intValue !== toI64(0) && b.intValue !== toI64(0)
    const either = a.intValue !== toI64(0) || b.intValue !== toI64(0)
    return boolValue(op === "&&" ? both : either)
  }
  if (a.type !== b.type) {
    return reject(
      ctx,
      info,
      expr,
      `Operator \`${op}\` in a constant requires two operands of the same type, got ${valueTypeName(ctx, a)} and ${valueTypeName(ctx, b)}`
    )
  }
  if (op === "===" || op === "!==") {
    let equal = a.intValue === b.intValue
    if (a.type === T_STRING) {
      equal = a.textValue === b.textValue
    } else if (a.type === T_F64) {
      equal = a.floatValue === b.floatValue
    }
    return boolValue(op === "===" ? equal : !equal)
  }
  if (op === "+" && a.type === T_STRING) {
    return stringValue(a.textValue + b.textValue)
  }
  if (a.type === T_BOOL || a.type === T_STRING) {
    return reject(
      ctx,
      info,
      expr,
      `Operator \`${op}\` is not available on ${valueTypeName(ctx, a)} in a constant`
    )
  }
  if (foldsToBool(op)) {
    return foldComparison(op, a, b)
  }
  if (a.type === T_F64) {
    return foldFloat(ctx, info, op, expr, a.floatValue, b.floatValue)
  }
  return foldInt(ctx, info, op, expr, a, b)
}

const foldComparison = (op: string, a: ConstValue, b: ConstValue): ConstValue => {
  if (a.type === T_F64) {
    if (op === "<") {
      return boolValue(a.floatValue < b.floatValue)
    }
    if (op === "<=") {
      return boolValue(a.floatValue <= b.floatValue)
    }
    if (op === ">") {
      return boolValue(a.floatValue > b.floatValue)
    }
    return boolValue(a.floatValue >= b.floatValue)
  }
  if (op === "<") {
    return boolValue(a.intValue < b.intValue)
  }
  if (op === "<=") {
    return boolValue(a.intValue <= b.intValue)
  }
  if (op === ">") {
    return boolValue(a.intValue > b.intValue)
  }
  return boolValue(a.intValue >= b.intValue)
}

const foldInt = (
  ctx: CheckContext,
  info: ConstInfo,
  op: string,
  expr: Node,
  a: ConstValue,
  b: ConstValue
): ConstValue => {
  if (op === "/" || op === "%") {
    // The two failures the emitted divisor check catches at run time
    // (docs/LANGUAGE.md, "Checked integer division"), refused at compile time.
    if (b.intValue === toI64(0)) {
      return reject(ctx, info, expr, "attempt to divide by zero in a constant")
    }
    // i64's minimum as bits: the language has no literal for it, and shifting
    // one into the sign bit is exact where a decimal literal would round.
    const min = a.type === T_I64 ? toI64(1) << toI64(63) : toI64(-2147483648)
    if (a.intValue === min && b.intValue === toI64(-1)) {
      return reject(ctx, info, expr, "attempt to divide with overflow in a constant")
    }
    return intValue(a.type, op === "/" ? a.intValue / b.intValue : a.intValue % b.intValue)
  }
  if (op === "+") {
    return narrowConstant(
      ctx,
      info,
      expr,
      a.type,
      addOverflows(a.intValue, b.intValue),
      wrapAdd(a.intValue, b.intValue)
    )
  }
  if (op === "-") {
    return narrowConstant(
      ctx,
      info,
      expr,
      a.type,
      subOverflows(a.intValue, b.intValue),
      wrapSub(a.intValue, b.intValue)
    )
  }
  if (op === "*") {
    return narrowConstant(
      ctx,
      info,
      expr,
      a.type,
      mulOverflows(a.intValue, b.intValue),
      wrapMul(a.intValue, b.intValue)
    )
  }
  return reject(ctx, info, expr, `Unsupported operator \`${op}\` in a constant`)
}

/**
 * Bring a 64-bit result back into `type`, the way the instruction it replaces
 * would.
 *
 * That instruction panics on signed overflow — and a compiler
 * that quietly folded `2147483647 + 1` to `-2147483648` would be handing back
 * the one answer the optimiser is entitled to assume cannot happen. It is
 * refused instead, which is the treatment the two divisor failures already
 * get: what traps at run time is a compile error once the operands are known.
 *
 * `wide` is the 64-bit two's-complement result and `over` whether it overflowed
 * 64 bits; an `i32` constant overflows when either is true of the narrower
 * width, which is why the `toI32` round trip is tested here rather than in
 * `intValue`.
 */
const narrowConstant = (
  ctx: CheckContext,
  info: ConstInfo,
  expr: Node,
  type: i32,
  over: boolean,
  wide: i64
): ConstValue => {
  const value = type === T_I64 ? wide : toI64(toI32(wide))
  const overflowed = over || value !== wide
  if (overflowed) {
    const spelled = ctx.table.typeName(type)
    return reject(
      ctx,
      info,
      expr,
      `attempt to compute with overflow in a constant: the result does not fit in ${spelled} (call \`wrappingAdd\`, \`wrappingSub\` or \`wrappingMul\` from \`nish:unsafe\` for two's-complement arithmetic)`
    )
  }
  return intValue(type, value)
}

// Two's-complement 64-bit arithmetic: the folder's model of the `wrapping*`
// builtins and of an overflow it then refuses, so each one wraps by the
// builtin's own definition.

const wrapAdd = (a: i64, b: i64): i64 => wrappingAdd(a, b)

const wrapSub = (a: i64, b: i64): i64 => wrappingSub(a, b)

const wrapMul = (a: i64, b: i64): i64 => wrappingMul(a, b)

/** `a + b` leaves the 64-bit range only when both operands share a sign and the sum does not. */
const addOverflows = (a: i64, b: i64): boolean => {
  const zero = toI64(0)
  const sum = wrapAdd(a, b)
  if (a > zero && b > zero) {
    return sum < zero
  }
  if (a < zero && b < zero) {
    return sum >= zero
  }
  return false
}

/** `a - b`, by the same sign argument: only a mixed pair can leave the range. */
const subOverflows = (a: i64, b: i64): boolean => {
  const zero = toI64(0)
  const difference = wrapSub(a, b)
  if (a >= zero && b < zero) {
    return difference < zero
  }
  if (a < zero && b > zero) {
    return difference >= zero
  }
  return false
}

/**
 * `a * b` overflowed 64 bits exactly when dividing the wrapped product back by
 * one factor does not answer the other: a wrap moves the product by at least
 * 2^64, which is more than any divisor can absorb. `-1` is taken out first
 * because it is the one divisor that would trip the `MIN / -1` check.
 */
const mulOverflows = (a: i64, b: i64): boolean => {
  const zero = toI64(0)
  const minusOne = toI64(-1)
  const min = toI64(1) << toI64(63)
  if (a === zero || b === zero) {
    return false
  }
  if (a === minusOne) {
    return b === min
  }
  if (b === minusOne) {
    return a === min
  }
  return wrapMul(a, b) / a !== b
}

const foldFloat = (
  ctx: CheckContext,
  info: ConstInfo,
  op: string,
  expr: Node,
  x: f64,
  y: f64
): ConstValue => {
  if (op === "+") {
    return floatValue(x + y)
  }
  if (op === "-") {
    return floatValue(x - y)
  }
  if (op === "*") {
    return floatValue(x * y)
  }
  if (op === "/") {
    return floatValue(x / y) // IEEE-754: `1 / 0` is Infinity, never an error
  }
  if (op === "%") {
    return floatValue(x % y)
  }
  return reject(ctx, info, expr, `Unsupported operator \`${op}\` on f64 in a constant`)
}

/** A compile-time integer, and whether there was one. */
export class CaseValue {
  known: boolean
  value: i64

  constructor(known: boolean, value: i64) {
    this.known = known
    this.value = value
  }
}

/**
 * The integer a numeric `enum` member's initialiser denotes, and whether there
 * was one (WP23). Phase 0 has already refused everything but a numeric literal
 * and its negation, so the only thing left to turn down here is a literal that
 * is not an integer — and, for a caller that runs the checker without Phase 0,
 * whatever else it let through.
 */
export const enumMemberValue = (expr: Node): CaseValue => {
  if (expr.kind === NodeKind.Number) {
    return isFractional(expr.text)
      ? new CaseValue(false, toI64(0))
      : new CaseValue(true, parseIntegerLiteral(expr.text))
  }
  if (expr.kind === NodeKind.Unary && expr.text === "-") {
    const operand = enumMemberValue(expr.children[0])
    return new CaseValue(operand.known, -operand.value)
  }
  return new CaseValue(false, toI64(0))
}

/**
 * The value a `case` label selects on. It has to be known at compile time,
 * because LLVM's `switch` table holds constants: an integer literal, its
 * negation, or a module constant — which is where a program's token and node
 * kinds live. Anything else is a runtime value and belongs in an `if`.
 */
export const caseValue = (ctx: CheckContext, expr: Node): CaseValue => {
  if (expr.kind === NodeKind.Paren) {
    return caseValue(ctx, expr.children[0])
  }
  // WP23: `case Kind.If:`. An enum member is a compile-time integer, and a
  // `switch` over a discriminant is the reason the language has enums at all.
  if (expr.kind === NodeKind.Member) {
    return ctx.program.isEnumMember(ctx.table, expr)
      ? new CaseValue(true, toI64(ctx.program.nodeEnumValues[expr.id]))
      : new CaseValue(false, toI64(0))
  }
  if (expr.kind === NodeKind.Number) {
    return isFractional(expr.text)
      ? new CaseValue(false, toI64(0))
      : new CaseValue(true, parseIntegerLiteral(expr.text))
  }
  if (expr.kind === NodeKind.Unary && expr.text === "-") {
    const operand = caseValue(ctx, expr.children[0])
    return new CaseValue(operand.known, -operand.value)
  }
  if (expr.kind === NodeKind.Ident) {
    const constant = ctx.program.nodeConstants[expr.id]
    if (constant === null || (constant.type !== T_I32 && constant.type !== T_I64)) {
      return new CaseValue(false, toI64(0))
    }
    foldConstant(ctx, constant)
    return new CaseValue(true, constant.intValue)
  }
  return new CaseValue(false, toI64(0))
}
