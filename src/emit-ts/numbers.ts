// The numbers row of `--emit-ts` (wp33 §3): the rewrites a number needs under
// Node, where every number is a double and the width types do not exist.
//
// The composer (`src/emit-ts/edits.ts`) calls this hook once per node,
// children first, in the fixed order numbers, strings, records, control; a
// later row sees a node only when every earlier one answered `null`. The
// contract:
//
// - Answer `null` for a node this row has nothing to say about. Then the node
//   is written as its source span with its changed children spliced in.
// - Answer the node's whole text otherwise. `operands.at(i)` is child `i` as
//   it will be written, so a rewrite composes with the rows below it.
// - A rewrite that calls a `nish/runtime` export asks for it with
//   `walk.helperName(name)` and writes the name it answers, which is
//   `__nish_<name>` where the module spells `name` itself; the driver writes
//   the import line.
// - Read types through `walk.program`: inside a generic body the composer has
//   installed one instance's tables, and it holds every instance to the same
//   answer.
//
// What the row writes, by the type the checker gave the operation:
//
// - i32 `+ - *` and unary minus: `(a + b) | 0` and `Math.imul(a, b)` where the
//   compiler proved no overflow, else the checked
//   `checkedAdd`, `checkedSub`, `checkedMul` and `checkedNeg`, which panic as
//   native does.
//   `>>>` is `(a >>> n) | 0`, the signed reading of the logical shift.
// - u8, u16 and u32 wrap: `& 0xff`, `& 0xffff` and `>>> 0` after the
//   operation; a u8 or u16 shift masks its count to the width first.
// - i8 and i16 are checked as i32 is, by the same helpers over operands
//   shifted to the top of an i32, where the helper's overflow is the width's:
//   `(checkedAdd(a << 24, b << 24) >> 24)`. A proven operation is written
//   as JavaScript's, and a shift masks its count to the width.
// - i64 and u64 are a `bigint`: a literal gains `n`, and an operation goes
//   through `BigInt.asIntN(64, …)` / `asUintN`, the same checked helpers,
//   or the core's shifts.
// - Integer `/` and `%` at every width are `idiv(a, b)` and `irem(a, b)`.
// - f32 `+ - * / %` and a float literal at f32 are rounded with `Math.fround`.
// - `x op= e`, `++` and `--` are the same operation assigned back. That
//   reads the target twice, so a target whose index holds a call, a step or
//   an element read is refused (NL4012).
// - An i64 or u64 string index, array index proven in range, or offset of
//   an array's `fill`, goes through `Number`.
// - The conversions whose source or target is unsigned or f32 go through
//   `convert(x, from, to)`; `Math.min`, `Math.max` and `Math.sign` on an
//   i64 or u64, and `Math.abs` on an i64, through the core, where Math
//   refuses a BigInt. On an i32, `abs` is inlined `| 0` and the rest are
//   Math's own.
//   On a float, `min`, `max` and `round` are Math's own, which native code
//   matches, NaN and `-0` included.
// - `enumOrdinal(k)` is `Number(k)` over a dense enum and a search of the
//   enum's values over any other, and `enumCount(k)` its constant.
//
// Every rewrite is one parenthesised expression or one call, so it can be
// spliced into any parent without asking how tightly that parent binds. The
// exceptions keep the precedence of what they replace: `x op= e` is written
// `x = …`, still an assignment, and a step standing as a statement is too,
// which reads better. A statement whose text then opens with `(` or `[` is
// kept apart from the line before it by the composer (`separate`).

import { conversionTarget } from "../checker/builtins"
import { ConstInfo } from "../checker/program"
import { Operands, Walk } from "./edits"
import { atomic, elementArguments, idxArguments } from "./records"
import { bigLiteral, hasFraction, isAssignmentOperator } from "../codegen/util"
import { jsonQuote } from "../support/strings"
import { FLAG_POSTFIX, Node, NodeKind } from "../syntax/nodes"
import {
  T_BOOL,
  T_F32,
  T_F64,
  T_I16,
  T_I32,
  T_I64,
  T_I8,
  T_STRING,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  isInteger,
  isNarrowSigned,
  isUnsigned,
} from "../checker/types"

/** The numbers row's rewrite of `node`, or `null` to leave it to the next row. */
export const numbersRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const kind = node.kind
  if (kind === NodeKind.Number) {
    return wideLiteral(walk, node)
  }
  if (kind === NodeKind.Binary) {
    return binaryRow(walk, node, operands)
  }
  if (kind === NodeKind.Unary) {
    return unaryRow(walk, node, operands)
  }
  if (kind === NodeKind.Call) {
    return callRow(walk, node, operands)
  }
  if (kind === NodeKind.ExprStmt) {
    return statementRow(walk, node)
  }
  if (kind === NodeKind.VarDecl) {
    return typedConstant(walk, node, operands)
  }
  if (kind === NodeKind.New) {
    arrayLength(walk, node, operands)
    return null
  }
  if (kind === NodeKind.Index) {
    provenIndex(walk, node, operands)
    return null
  }
  return null
}

/** The width's name as the core's `convert` spells it, or "" for a type this row leaves alone. */
const kindName = (type: i32): string => {
  if (type === T_I32) {
    return "i32"
  }
  if (type === T_I64) {
    return "i64"
  }
  if (type === T_I8) {
    return "i8"
  }
  if (type === T_I16) {
    return "i16"
  }
  if (type === T_U8) {
    return "u8"
  }
  if (type === T_U16) {
    return "u16"
  }
  if (type === T_U32) {
    return "u32"
  }
  if (type === T_U64) {
    return "u64"
  }
  if (type === T_F32) {
    return "f32"
  }
  return type === T_F64 ? "f64" : ""
}

const isBig = (type: i32): boolean => type === T_I64 || type === T_U64

/** `node`'s type in the checked program, or -1, a miss in an untyped body (`Walk.typeAt`). */
const typeOf = (walk: Walk, node: Node): i32 => walk.typeAt(node)

/** Whether the operation at `site` may skip its overflow check: it is proven not to overflow. */
const unchecked = (walk: Walk, site: Node): boolean => {
  const proven = walk.program.nodeProvenNoOverflow
  return site.id >= 0 && site.id < proven.length && proven[site.id]
}

/** How far an i8 or i16 is shifted to reach the top of an i32, as text. */
const toTop = (type: i32): string => (type === T_I8 ? "24" : "16")

/** `expr` wrapped into the integer width `type`. */
const wrapTo = (type: i32, expr: string): string => {
  if (isNarrowSigned(type)) {
    return `((${expr}) << ${toTop(type)} >> ${toTop(type)})`
  }
  if (type === T_I32) {
    return `((${expr}) | 0)`
  }
  if (type === T_U32) {
    return `((${expr}) >>> 0)`
  }
  if (type === T_U8) {
    return `((${expr}) & 0xff)`
  }
  if (type === T_U16) {
    return `((${expr}) & 0xffff)`
  }
  if (type === T_I64) {
    return `BigInt.asIntN(64, ${expr})`
  }
  return `BigInt.asUintN(64, ${expr})`
}

/** A helper call, importing the helper. */
const helper = (walk: Walk, name: string, args: string): string => `${walk.helperName(name)}(${args})`

/** An integer literal at i64 or u64 is a `bigint`. */
const wideLiteral = (walk: Walk, node: Node): string | null => {
  const type = typeOf(walk, node)
  if (isBig(type)) {
    return bigLiteral(node.text)
  }
  if (type !== T_F32) {
    return null
  }
  // A float literal at f32 is the nearest float; a short integer is one already.
  const exact = node.text.length <= 7 && !hasFraction(node.text)
  return exact ? null : `Math.fround(${node.text})`
}

/**
 * A module constant with a fixed-width annotation: the checker folds its
 * initializer and records no type in it, so the annotation is the type of
 * every literal and operation inside, which are written as in a function.
 * A literal of an i64 or u64 constant is a `bigint`, and so is each element
 * of an i64 or u64 constant table. A scalar initializer that is more than
 * signed arithmetic over literals and names (a shift, a bitwise operator, a
 * conversion, unsigned or `f32` arithmetic) is written as the value the
 * checker folded, which is the run-time answer by construction, and so is
 * such an element of a table.
 */
const typedConstant = (walk: Walk, node: Node, operands: Operands): string | null => {
  // A destructuring name spells none of its children (`writtenChildren`).
  if (node.children.length !== 3 || operands.changed.length !== 3 || operands.changed[2]) {
    return null
  }
  const annotation = node.children[1]
  const init = node.children[2]
  const element = tableElement(annotation, init)
  const spelled = element ?? annotation
  const type = spelled.kind === NodeKind.TypeRef ? spelledType(spelled.text) : -1
  if (typeOf(walk, init) >= 0 || (type < 0 && element !== null)) {
    return null
  }
  let value: string | null = null
  if (type < 0) {
    value = foldedBitsText(walk, node, init)
  } else {
    value = element === null ? scalarText(walk, node, init, type) : tableText(walk, node, init, type)
  }
  if (value === null || value === between(walk, init.start, init.end)) {
    return null
  }
  return `${operands.at(0)}${between(walk, node.children[0].end, init.start)}${value}${between(walk, init.end, node.end)}`
}

/**
 * The element type of a constant table, `readonly T[]` written out as an
 * array literal (docs/LANGUAGE.md, "Constant tables"); null for anything else.
 */
const tableElement = (annotation: Node, init: Node): Node | null => {
  if (init.kind !== NodeKind.Array) {
    return null
  }
  // `ReadonlyArray<T>` is `readonly T[]` (annotations.ts), so both spellings
  // name the table's element.
  if (annotation.kind === NodeKind.TypeRef && annotation.text === "ReadonlyArray") {
    return soleTypeArgument(annotation)
  }
  if (annotation.kind !== NodeKind.TypeReadonly) {
    return null
  }
  const array = annotation.children[0]
  return array.kind === NodeKind.TypeArray ? array.children[0] : null
}

/** The one type argument of `Name<T>`, or null for any other count. */
const soleTypeArgument = (ref: Node): Node | null => {
  if (ref.children.length === 0) {
    return null
  }
  const args = ref.children[0]
  return args.kind === NodeKind.List && args.children.length === 1 ? args.children[0] : null
}

/**
 * A constant table's array literal with every element written at `type`:
 * signed arithmetic as written, and any other element, or one that reads a
 * 64-bit constant in a narrower table, as the value the checker folded for it.
 */
const tableText = (walk: Walk, decl: Node, init: Node, type: i32): string | null => {
  const constant = walk.program.constant(decl.children[0].text)
  let folded: ConstInfo | null = null
  if (constant !== null && constant.decl === decl && constant.folded) {
    folded = constant
  }
  const parts: string[] = []
  let at = init.start
  let i = 0
  for (const element of init.children) {
    let value: string | null = null
    if (signedArithmetic(element) && !readsWider(walk, element, type)) {
      value = foldedText(walk, element, type)
    } else if (folded !== null && i < folded.tableInts.length) {
      value = intText(type, folded.tableInts[i])
    }
    if (value === null) {
      return null
    }
    i = i + 1
    parts.push(between(walk, at, element.start))
    parts.push(value)
    at = element.end
  }
  parts.push(between(walk, at, init.end))
  return parts.join("")
}

/**
 * Whether `node` reads an i64 or u64 constant where `type` is narrower: that
 * constant is a `bigint` in TypeScript, which a `number` element cannot
 * hold and its arithmetic refuses to mix with, so the element is written as
 * the value the checker folded in the table's element type (#1827).
 */
const readsWider = (walk: Walk, node: Node, type: i32): boolean => {
  if (isBig(type)) {
    return false
  }
  if (node.kind === NodeKind.Ident) {
    const constant = walk.program.constant(node.text)
    return constant !== null && isBig(constant.type)
  }
  for (const child of node.children) {
    if (readsWider(walk, child, type)) {
      return true
    }
  }
  return false
}

/** A scalar constant's initializer at `type`: as written where that is exact, else its folded value. */
const scalarText = (walk: Walk, decl: Node, init: Node, type: i32): string | null => {
  const constant = foldedConstant(walk, decl, type)
  // An `f32` literal is rounded to the nearest float, which a TypeScript one is not.
  const literal = type !== T_F32 && isBareNumber(init)
  if (constant === null || literal || (isSigned(type) && signedArithmetic(init))) {
    return foldedText(walk, init, type)
  }
  return valueText(constant)
}

/**
 * A `boolean` or `f64` constant whose initializer folds a shift, a bitwise
 * operator or a conversion, as the value the checker folded: its operands
 * are fixed-width, which TypeScript's operators on a double are not, and a
 * conversion is a builtin the output does not import. Null for any other.
 */
const foldedBitsText = (walk: Walk, decl: Node, init: Node): string | null => {
  const constant = walk.program.constant(decl.children[0].text)
  if (constant === null || constant.decl !== decl || !constant.folded || !foldsBits(init)) {
    return null
  }
  if (constant.type === T_BOOL) {
    return constant.intValue === toI64(0) ? "false" : "true"
  }
  return constant.type === T_F64 ? numberText(constant.floatValue) : null
}

/** Whether `node` holds a shift, a bitwise operator or a call anywhere inside it. */
const foldsBits = (node: Node): boolean => {
  if (node.kind === NodeKind.Call) {
    return true
  }
  const op = node.text
  if (node.kind === NodeKind.Unary && op === "~") {
    return true
  }
  if (node.kind === NodeKind.Binary) {
    const bits = op === "<<" || op === ">>" || op === ">>>" || op === "&" || op === "|" || op === "^"
    if (bits) {
      return true
    }
  }
  for (const child of node.children) {
    if (foldsBits(child)) {
      return true
    }
  }
  return false
}

/** The module constant `decl` declares, folded at `type`, or null for any other declaration. */
const foldedConstant = (walk: Walk, decl: Node, type: i32): ConstInfo | null => {
  const constant = walk.program.constant(decl.children[0].text)
  return constant !== null && constant.decl === decl && constant.folded && constant.type === type
    ? constant
    : null
}

/** Whether `node` is a number literal, parenthesised or not. */
const isBareNumber = (node: Node): boolean =>
  node.kind === NodeKind.Number ||
  (node.kind === NodeKind.Paren && node.children.length === 1 && isBareNumber(node.children[0]))

/**
 * Whether `node` is only literals, names, parentheses, unary minus and
 * `+ - * / %`: the signed arithmetic `foldedText` writes as a function
 * would, which panics where the fold refused and so never differs from it.
 */
const signedArithmetic = (node: Node): boolean => {
  if (node.kind === NodeKind.Number || node.kind === NodeKind.Ident) {
    return true
  }
  if (node.kind === NodeKind.Paren || (node.kind === NodeKind.Unary && node.text === "-")) {
    return node.children.length === 1 && signedArithmetic(node.children[0])
  }
  if (node.kind !== NodeKind.Binary || node.children.length !== 2) {
    return false
  }
  const op = node.text
  const arithmetic = op === "+" || op === "-" || op === "*" || op === "/" || op === "%"
  return arithmetic && signedArithmetic(node.children[0]) && signedArithmetic(node.children[1])
}

/**
 * A folded constant's value as a TypeScript literal of its type: a `bigint`
 * for i64 and u64, a u64 past 2^63 as the unsigned number it is, and an
 * `f32` as the double that holds it exactly, so it needs no `Math.fround`.
 */
const valueText = (constant: ConstInfo): string =>
  constant.type === T_F32 ? numberText(constant.floatValue) : intText(constant.type, constant.intValue)

/** An integer of `type` as a TypeScript literal: a `bigint` for i64 and u64. */
const intText = (type: i32, value: i64): string => {
  if (type === T_U64) {
    return `${toU64(value)}n`
  }
  if (type === T_I64) {
    return `${value}n`
  }
  return `${value}`
}

/** A float as a TypeScript literal, `NaN` and `-0` included. */
const numberText = (x: f64): string => {
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
  if (x !== x) {
    return "NaN"
  }
  if (x === 0.0 && 1.0 / x < 0.0) {
    return "-0"
  }
  return `${x}`
}

/** The fixed-width type a type name spells, or -1. */
const spelledType = (name: string): i32 => {
  const types = [T_I32, T_I64, T_I8, T_I16, T_U8, T_U16, T_U32, T_U64, T_F32]
  for (const type of types) {
    if (kindName(type) === name) {
      return type
    }
  }
  return -1
}

/** `node`, a folded initializer, written at `type`; null for a node this does not write. */
const foldedText = (walk: Walk, node: Node, type: i32): string | null => {
  if (node.kind === NodeKind.Number) {
    return isBig(type) ? bigLiteral(node.text) : node.text
  }
  if (node.kind === NodeKind.Ident) {
    // A narrower constant read at a 64-bit type is a number in TypeScript,
    // and arithmetic on a BigInt refuses to mix with one.
    const constant = walk.program.constant(node.text)
    return isBig(type) && constant !== null && !isBig(constant.type) ? `BigInt(${node.text})` : node.text
  }
  if (node.kind === NodeKind.Paren && node.children.length === 1) {
    const inner = foldedText(walk, node.children[0], type)
    return inner === null
      ? null
      : `${between(walk, node.start, node.children[0].start)}${inner}${between(walk, node.children[0].end, node.end)}`
  }
  if (
    node.kind === NodeKind.Unary &&
    node.children.length === 1 &&
    (node.text === "-" || node.text === "~")
  ) {
    const x = foldedText(walk, node.children[0], type)
    if (x === null) {
      return null
    }
    const negated = negation(walk, node, type, x)
    return negated ?? `${node.text}${x}`
  }
  if (node.kind === NodeKind.Binary && node.children.length === 2 && !isCompound(node.text)) {
    const left = node.children[0]
    const right = node.children[1]
    const a = foldedText(walk, left, type)
    const b = foldedText(walk, right, type)
    if (a === null || b === null) {
      return null
    }
    const written = operation(walk, node, node.text, type, a, b)
    return written ?? `${a}${between(walk, left.end, right.start)}${b}`
  }
  return null
}

/** Whether `op` is a compound assignment (`+=`, `>>>=`, ...), not a comparison or `=`. */
const isCompound = (op: string): boolean => op !== "=" && isAssignmentOperator(op)

/** Whether `type` is i32 or i64, the widths whose overflow panics. */
const isSigned = (type: i32): boolean => isInteger(type) && !isUnsigned(type)

/**
 * Whether a target can be read and then assigned again by repeating its text:
 * a name, a property chain over a name or `this`, or an element of one at a
 * `pure` index.
 */
const repeatable = (node: Node): boolean => {
  if (node.kind === NodeKind.Ident) {
    return true
  }
  if (node.kind === NodeKind.Member && node.children.length === 1) {
    const receiver = node.children[0]
    return receiver.kind === NodeKind.This || repeatable(receiver)
  }
  if (node.kind === NodeKind.Index && node.children.length === 2) {
    const index = node.children[1]
    return repeatable(node.children[0]) && pure(index)
  }
  return false
}

/**
 * Whether an index reads the same twice: names, their fields, literals and
 * the arithmetic of them. Its only effect is a panic, and the first copy panics before the
 * second runs.
 */
const pure = (node: Node): boolean => {
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.Number || node.kind === NodeKind.Bigint) {
    return true
  }
  if (node.kind === NodeKind.Paren) {
    return pure(node.children[0])
  }
  if (node.kind === NodeKind.Member && node.children.length === 1) {
    // A field, never a getter, of a name: `seen.length`.
    const receiver = node.children[0]
    return receiver.kind === NodeKind.This || receiver.kind === NodeKind.Ident
  }
  if (node.kind === NodeKind.Unary) {
    return node.text !== "++" && node.text !== "--" && pure(node.children[0])
  }
  if (node.kind === NodeKind.Binary) {
    return !isAssignmentOperator(node.text) && pure(node.children[0]) && pure(node.children[1])
  }
  return false
}

/**
 * Whether `text`, a row's rewrite of the repeatable `target`, is still that
 * target: an element whose index changed, or a property of such an element.
 * Only an index is rewritten below a target, so the property name ends it.
 */
const rewrittenTarget = (target: Node, text: string): boolean => {
  if (target.kind === NodeKind.Index) {
    return true
  }
  return target.kind === NodeKind.Member && text.endsWith(`.${target.text}`)
}

/** The message the refusal of a compound assignment over an impure target carries; `src/diagnostics/codes.ts` keys its code on it. */
const COMPOUND_REFUSAL: string =
  "--emit-ts cannot write this compound assignment, whose target it would read twice and which holds a call, a step or an element read: hoist the index into a const"

const binaryRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const op = node.text
  if (isCompound(op)) {
    const target = node.children[0]
    const name = operands.at(0)
    const own = typeOf(walk, node)
    const value = operation(
      walk,
      node,
      op.substring(0, op.length - 1),
      own >= 0 ? own : typeOf(walk, target),
      name,
      operands.at(1)
    )
    if (value === null) {
      return null
    }
    // Written `x = x op e`, the target is read twice: refused where the second
    // read could differ, or a row's rewrite of it may no longer be a target.
    if (!repeatable(target) || (operands.changed[0] && !rewrittenTarget(target, name))) {
      walk.refuse(node, COMPOUND_REFUSAL)
      return null
    }
    // An element target stores through `setIdx`, which checks the index again
    // after the right side ran, as the right side can shrink the array. The
    // records row writes one whose index is unproven as `idx(a, i)`, which is
    // no target; a proven one keeps its plain read.
    if (target.kind === NodeKind.Index) {
      const args =
        operands.changed[0] && idxArguments(name) !== "" ? idxArguments(name) : elementArguments(name)
      if (args !== "") {
        return `${walk.helperName("setIdx")}(${args}, ${value})`
      }
    }
    return `${name} = ${value}`
  }
  return operation(walk, node, op, typeOf(walk, node), operands.at(0), operands.at(1))
}

/**
 * `b`, the right operand of `site`, where it is joined to an operator. An
 * ordinary operation's source already has the parentheses it needs, but the
 * right side of `x op= e` takes any expression bare, such as `x -= c ? 1 : 2`.
 */
const joined = (site: Node, b: string): string =>
  site.kind !== NodeKind.Binary ||
  !isCompound(site.text) ||
  site.children[1].kind === NodeKind.Unary ||
  atomic(site.children[1])
    ? b
    : `(${b})`

/**
 * `a op b` at `type`, or `null` when JavaScript's operator already answers
 * what the native one does. `site` is the node the compiler keyed its overflow
 * proof to: the operation, the compound assignment or the `++`.
 */
const operation = (walk: Walk, site: Node, op: string, type: i32, a: string, b: string): string | null => {
  if (type === T_F32) {
    return op === "+" || op === "-" || op === "*" || op === "/" || op === "%"
      ? `Math.fround(${a} ${op} ${joined(site, b)})`
      : null
  }
  if (!isInteger(type)) {
    return null
  }
  if (isNarrowSigned(type) && (op === "/" || op === "%")) {
    return narrowDivision(walk, op, type, a, b)
  }
  if (op === "/") {
    return helper(walk, "idiv", `${a}, ${b}`)
  }
  if (op === "%") {
    return helper(walk, "irem", `${a}, ${b}`)
  }
  if (op === "+" || op === "-" || op === "*") {
    return arithmetic(walk, site, op, type, a, b)
  }
  if (op === "<<" || op === ">>" || op === ">>>") {
    return shift(walk, site, op, type, a, b)
  }
  if ((op === "&" || op === "|" || op === "^") && type === T_U32) {
    return wrapTo(type, `${a} ${op} ${joined(site, b)}`)
  }
  return null
}

/** The helper suffix of `+ - *`: `Add`, `Sub` or `Mul`. */
const opName = (op: string): string => {
  if (op === "+") {
    return "Add"
  }
  return op === "-" ? "Sub" : "Mul"
}

/**
 * i8 or i16 division, whose `MIN / -1` the core's helpers know only at i32:
 * the dividend goes to the top of an i32, so its minimum is theirs. Dividing
 * the quotient back is exact, as truncating twice is truncating once; a
 * remainder has no such step, so the helper only checks and `%` answers.
 */
const narrowDivision = (walk: Walk, op: string, type: i32, a: string, b: string): string => {
  const top = toTop(type)
  if (op === "/") {
    return `(${helper(walk, "idiv", `(${a}) << ${top}, ${b}`)} / ${type === T_I8 ? "0x1000000" : "0x10000"} | 0)`
  }
  return `((x, y) => (${helper(walk, "irem", `x << ${top}, y`)}, x % y | 0))(${a}, ${b})`
}

const arithmetic = (walk: Walk, site: Node, op: string, type: i32, a: string, b: string): string => {
  const signed = isSigned(type)
  if (isNarrowSigned(type) && !unchecked(walk, site)) {
    // A product is scaled by one operand only.
    const top = toTop(type)
    const right = op === "*" ? b : `(${b}) << ${top}`
    return `(${helper(walk, `checked${opName(op)}`, `(${a}) << ${top}, ${right}`)} >> ${top})`
  }
  if (signed && !unchecked(walk, site)) {
    return helper(walk, `checked${opName(op)}`, `${a}, ${b}`)
  }
  if (op === "*" && (type === T_I32 || type === T_U32)) {
    return type === T_I32 ? `Math.imul(${a}, ${b})` : `(Math.imul(${a}, ${b}) >>> 0)`
  }
  return wrapTo(type, `${a} ${op} ${joined(site, b)}`)
}

const shift = (walk: Walk, site: Node, op: string, type: i32, a: string, b: string): string | null => {
  if (type === T_I32) {
    return op === ">>>" ? `((${a} >>> ${joined(site, b)}) | 0)` : null
  }
  if (type === T_U32) {
    return op === "<<" ? `((${a} << ${joined(site, b)}) >>> 0)` : `(${a} >>> ${joined(site, b)})`
  }
  if (type === T_U8 || type === T_U16) {
    const count = `(${joined(site, b)} & ${type === T_U8 ? "7" : "15"})`
    return op === "<<" ? wrapTo(type, `${a} << ${count}`) : `(${a} >>> ${count})`
  }
  if (isNarrowSigned(type)) {
    const count = `(${b} & ${type === T_I8 ? "7" : "15"})`
    if (op === ">>") {
      return `(${a} >> ${count})`
    }
    // `>>>` shifts the width's own bits, then reads the answer signed.
    const bits = `(${a} & ${type === T_I8 ? "0xff" : "0xffff"})`
    return wrapTo(type, op === "<<" ? `${a} << ${count}` : `${bits} >>> ${count}`)
  }
  const name = op === "<<" ? "shl" : "lshr"
  if (type === T_I64 && op === ">>") {
    return helper(walk, "ashrI64", `${a}, ${b}`)
  }
  return helper(walk, `${name}${type === T_I64 ? "I64" : "U64"}`, `${a}, ${b}`)
}

const unaryRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const op = node.text
  if (op === "++" || op === "--") {
    return stepped(walk, node, operands.at(0), (node.flags & FLAG_POSTFIX) !== 0, false)
  }
  return negation(walk, node, typeOf(walk, node), operands.at(0))
}

/** Unary `~` or `-` of `x` at the integer `type`, or null where JavaScript's answer is native's. */
/** Whether a numeric literal spells zero, in any base: `0`, `0x0`, `0b00`, `0n`. */
const zeroLiteral = (text: string): boolean => {
  const prefixed = text.length > 2 && text.startsWith("0") && "xXbBoO".indexOf(text.substring(1, 2)) >= 0
  const digits = prefixed ? text.substring(2, text.length) : text
  let zero = true
  for (let i = 0; i < digits.length; i++) {
    const c = digits.charCodeAt(i)
    // `0`, `_` and the `n` of a bigint.
    zero = zero && (c === 48 || c === 95 || c === 110)
  }
  return zero
}

const negation = (walk: Walk, node: Node, type: i32, x: string): string | null => {
  const op = node.text
  if (!isInteger(type)) {
    return null
  }
  if (op === "~") {
    if (isUnsigned(type)) {
      return wrapTo(type, `~${x}`)
    }
    return null
  }
  if (op !== "-") {
    return null
  }
  const zero = isBig(type) ? "0n" : "0"
  const signed = isSigned(type)
  // A negative literal is the constant itself, never a negation that can overflow.
  const literal = node.children[0].kind === NodeKind.Number || node.children[0].kind === NodeKind.Bigint
  if (signed && literal) {
    // `-0` is a negative zero in JavaScript and the integer zero natively.
    return zeroLiteral(node.children[0].text) ? zero : null
  }
  if (isNarrowSigned(type) && !unchecked(walk, node)) {
    return `(${helper(walk, "checkedNeg", `(${x}) << ${toTop(type)}`)} >> ${toTop(type)})`
  }
  if (signed && !unchecked(walk, node)) {
    return helper(walk, "checkedNeg", x)
  }
  return wrapTo(type, `${zero} - ${x}`)
}

/**
 * `++x`, `x++`, `--x` and `x--` on an integer or f32 local: the step assigned
 * back. A postfix one's value is the old one: the new one stepped back at
 * an integer width, read before the store at f32. `null` where JavaScript's operator is already exact: a
 * proven i32 or i64 step, and every f64 one.
 */
const stepped = (walk: Walk, node: Node, name: string, postfix: boolean, bare: boolean): string | null => {
  const type = typeOf(walk, node.children[0])
  if (!isInteger(type) && type !== T_F32) {
    return null
  }
  const signed = isSigned(type)
  if (signed && unchecked(walk, node)) {
    return null
  }
  const one = isBig(type) ? "1n" : "1"
  const up = node.text === "++"
  const value = operation(walk, node, up ? "+" : "-", type, name, one)
  if (value === null) {
    return null
  }
  if (bare) {
    return `${name} = ${value}`
  }
  const assigned = `(${name} = ${value})`
  if (!postfix) {
    return assigned
  }
  if (type === T_F32) {
    // Stepping back would round again, so the old value is read before the store.
    return `[${name}, ${name} = ${value}][0]`
  }
  return wrapTo(type, `${assigned} ${up ? "-" : "+"} ${one}`)
}

/**
 * An expression statement that is only a step: its value is unused, so it is
 * the bare assignment, which reads better than taking a postfix step's old
 * value back.
 */
const statementRow = (walk: Walk, node: Node): string | null => {
  const expr = node.children[0]
  if (expr.kind !== NodeKind.Unary || (expr.text !== "++" && expr.text !== "--")) {
    return null
  }
  // A step's target is a plain local, so no row has rewritten it.
  const target = expr.children[0]
  const step = stepped(walk, expr, between(walk, target.start, target.end), false, true)
  if (step === null) {
    return null
  }
  return `${between(walk, node.start, expr.start)}${step}${between(walk, expr.end, node.end)}`
}

/** The source between two offsets. */
const between = (walk: Walk, from: i32, to: i32): string => walk.source.text.substring(from, to)

/**
 * A call this row rewrites: a conversion builtin whose source or target the
 * core's `toI32`/`toI64`/`toF64` would get wrong, or a `Math` method whose
 * answer differs from the native one at the call's type.
 */
const callRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  if (node.children.length !== 2) {
    return null
  }
  const callee = node.children[0]
  const args = node.children[1]
  if (callee.kind === NodeKind.Ident && walk.program.nodeCallees[node.id] === null) {
    const name =
      walk.program.nodeBuiltins[node.id].length > 0 ? walk.program.nodeBuiltins[node.id] : callee.text
    if (name === "enumOrdinal" || name === "enumCount") {
      return enumCall(walk, node, name, args, operands)
    }
    return conversion(walk, name, args, operands)
  }
  if (
    callee.kind === NodeKind.Member &&
    callee.children.length === 1 &&
    typeOf(walk, callee.children[0]) === T_STRING
  ) {
    indexArguments(walk, node, operands, 0)
    return null
  }
  if (callee.kind === NodeKind.Member && callee.children.length === 1 && arrayOffsets(walk, node)) {
    indexArguments(walk, node, operands, 1)
    return null
  }
  if (
    callee.kind !== NodeKind.Member ||
    callee.children.length !== 1 ||
    callee.children[0].kind !== NodeKind.Ident
  ) {
    return null
  }
  if (callee.children[0].text === "console") {
    return printed(walk, node, operands)
  }
  if (callee.children[0].text !== "Math") {
    return null
  }
  const type = typeOf(walk, node)
  const method = callee.text
  let replacement = ""
  if (method === "min" || method === "max") {
    if (type === T_I64) {
      replacement = method === "min" ? "minI64" : "maxI64"
    } else if (type === T_U64) {
      replacement = method === "min" ? "minU64" : "maxU64"
    }
  } else if (
    method === "ctz32" ||
    method === "popcount32" ||
    method === "clz64" ||
    method === "ctz64" ||
    method === "popcount64"
  ) {
    // Node's `Math` has only `clz32`; the others, and every 64-bit count of a
    // BigInt, are the core's (`runtime/core/numbers.mjs`).
    replacement = method
  } else if (method === "sign" && isBig(type)) {
    replacement = "signI64"
  } else if (method === "abs") {
    if (type === T_I64) {
      replacement = "absI64"
    } else if (isNarrowSigned(type)) {
      return wrapTo(
        type,
        `${operands.at(0)}${between(walk, callee.end, args.start)}${operands.at(1)}${between(walk, args.end, node.end)}`
      )
    } else if (type === T_I32) {
      // `llvm.abs` with poison off: the minimum is its own absolute value.
      return `(${operands.at(0)}${between(walk, callee.end, args.start)}${operands.at(1)}${between(walk, args.end, node.end)} | 0)`
    }
  }
  if (replacement.length === 0) {
    return null
  }
  return `${walk.helperName(replacement)}${between(walk, callee.end, args.start)}${operands.at(1)}${between(walk, args.end, node.end)}`
}

/**
 * Whether `node` is an array's `fill(v, from, to)`, whose offsets may be an
 * i64 or u64; a function of the program named so has a callee. An array's
 * `set` takes one too, but Node's arrays have no `set` to call.
 */
const arrayOffsets = (walk: Walk, node: Node): boolean =>
  node.children[0].text === "fill" && walk.program.nodeCallees[node.id] === null

/**
 * A string method given an i64 or u64 index, or an array's `fill` given one as
 * an offset, which JavaScript refuses as a `bigint`: each such argument from
 * the `first` on goes through `Number`, whose rounding past 2^53 lands where
 * the method's clamp does anyway. The argument list is rewritten in
 * `operands` and the call itself left to the later rows, so the strings row
 * builds its byte-offset helper from the converted arguments. When another
 * row rewrote an argument, the list's text no longer splits into arguments,
 * so the runtime's `offsets` converts them instead.
 */
const indexArguments = (walk: Walk, node: Node, operands: Operands, first: i32): void => {
  const args = node.children[1]
  let wrapped = false
  for (let i = first; i < args.children.length; i++) {
    wrapped = wrapped || isBig(typeOf(walk, args.children[i]))
  }
  if (!wrapped) {
    return
  }
  if (operands.changed[1]) {
    operands.texts[1] = `...${walk.helperName("offsets")}(${first}, [${operands.at(1)}])`
  } else {
    operands.texts[1] = wrappedFrom(walk, args, first, args.start, args.end)
  }
  operands.changed[1] = true
  operands.any = true
}

/**
 * The source from `from` to `end` with each i64 or u64 argument of `args`,
 * from the `i`th on, wrapped in `Number`. It recurses rather than loops, so
 * the text it builds is the result and no loop keeps it per pass.
 */
const wrappedFrom = (walk: Walk, args: Node, i: i32, from: i32, end: i32): string => {
  if (i >= args.children.length) {
    return between(walk, from, end)
  }
  const arg = args.children[i]
  if (!isBig(typeOf(walk, arg))) {
    return wrappedFrom(walk, args, i + 1, from, end)
  }
  return `${between(walk, from, arg.start)}Number(${between(walk, arg.start, arg.end)})${wrappedFrom(walk, args, i + 1, arg.end, end)}`
}

/**
 * `new Array<T>(n)` at an i64 or u64 length, which JavaScript would take as a
 * one-element array holding the `bigint`: the length goes through `Number`.
 * Only the argument is rewritten and the `new` left to the later rows, so the
 * records row builds its zero-filled `newArray` from the converted length.
 */
const arrayLength = (walk: Walk, node: Node, operands: Operands): void => {
  if (
    node.children.length !== 3 ||
    node.children[0].kind !== NodeKind.Ident ||
    node.children[0].text !== "Array"
  ) {
    return
  }
  const args = node.children[2]
  if (args.children.length !== 1 || !isBig(typeOf(walk, args.children[0]))) {
    return
  }
  // One argument: the list's text is that argument's, rewritten or not.
  operands.texts[2] = `Number(${operands.at(2)})`
  operands.changed[2] = true
  operands.any = true
}

/**
 * An i64 or u64 index the checker proved in range, as `Number(i)`: the records
 * row writes it as the plain `a[i]`, and no array takes a `bigint` there. The
 * proof keeps it below the length, so the conversion is exact. An unchecked
 * one stays a `bigint` for `idx`, whose panic names its exact value.
 */
const provenIndex = (walk: Walk, node: Node, operands: Operands): void => {
  const proven = walk.program.nodeProvenIndex
  if (
    node.children.length !== 2 ||
    walk.inInstance ||
    node.id < 0 ||
    node.id >= proven.length ||
    !proven[node.id] ||
    !isBig(typeOf(walk, node.children[1]))
  ) {
    return
  }
  operands.texts[1] = `Number(${operands.at(1)})`
  operands.changed[1] = true
  operands.any = true
}

/**
 * `console.log(x)` and `console.error(x)` of an i64, u64 or float, whose
 * native output is `String(x)`: Node's console would print a `bigint` with
 * its `n` and a negative zero as `-0`.
 */
const printed = (walk: Walk, node: Node, operands: Operands): string | null => {
  const callee = node.children[0]
  const args = node.children[1]
  if ((callee.text !== "log" && callee.text !== "error") || args.children.length !== 1) {
    return null
  }
  const type = typeOf(walk, args.children[0])
  if (!isBig(type) && type !== T_F32 && type !== T_F64) {
    return null
  }
  return `${operands.at(0)}${between(walk, callee.end, args.start)}String(${operands.at(1)})${between(walk, args.end, node.end)}`
}

/** The width a conversion builtin converts to, or "" for another name. */
const conversionWidth = (name: string): string => kindName(conversionTarget(name))

/** Whether the core's own `toI32`, `toI64` and `toF64` read and write `width` exactly. */
const exactWidth = (width: string): boolean => width === "i32" || width === "i64" || width === "f64"

/** Whether a width is a signed integer narrower than i32: i8 or i16. */
const narrowSignedWidth = (width: string): boolean => width === "i8" || width === "i16"

/** Whether a width is an integer held in a JavaScript `number`: 32 bits or fewer. */
const smallInt = (width: string): boolean =>
  narrowSignedWidth(width) || width === "i32" || width === "u8" || width === "u16" || width === "u32"

/** Whether a width is held in a `bigint`: i64 or u64. */
const bigWidth = (width: string): boolean => width === "i64" || width === "u64"

/** The mask that keeps a u8 or u16, as text, or "" for another width. */
const narrowMask = (width: string): string => {
  if (width === "u8") {
    return "255"
  }
  return width === "u16" ? "65535" : ""
}

/** The bits of an integer width, as `BigInt.asIntN` and `asUintN` take them. */
const widthBits = (width: string): string => {
  if (width === "u8" || width === "i8") {
    return "8"
  }
  if (width === "u16" || width === "i16") {
    return "16"
  }
  return bigWidth(width) ? "64" : "32"
}

/**
 * Whether reading `arg` three times costs and does what reading it once does:
 * a name, or `.length` of a name or of `this.field`, left as written. Only
 * these are spelled out inline where the saturating `f64 -> i32` reads its
 * operand more than once.
 */
const rereadable = (arg: Node, changed: boolean): boolean => {
  if (changed) {
    return false
  }
  if (arg.kind === NodeKind.Ident) {
    return true
  }
  if (arg.kind !== NodeKind.Member || arg.children.length !== 1 || arg.text !== "length") {
    return false
  }
  const receiver = arg.children[0]
  if (receiver.kind === NodeKind.Ident) {
    return true
  }
  return (
    receiver.kind === NodeKind.Member &&
    receiver.children.length === 1 &&
    receiver.children[0].kind === NodeKind.This
  )
}

/**
 * A conversion between two integer widths, or from one to `f64`, written out
 * at the call: a `number` width is wrapped with `| 0`, `>>> 0` or a mask, a
 * `bigint` one with `BigInt.asIntN` / `asUintN`, and a width that holds every
 * value of the source is the operand itself. These are what the core's
 * `convert` and `toI32` do, minus the dispatch on the kind names and the
 * `typeof`, which V8 does not always inline into a hot caller
 * (`runtime/core/numbers.mjs`, `convert`). "" for a pair this does not cover.
 */
const integerConversion = (x: string, from: string, to: string): string => {
  const value = `(${x})`
  if (from === to) {
    return value
  }
  if (to === "f32") {
    // Every i8 and i16 is a float exactly, and `convert` knows neither name.
    return narrowSignedWidth(from) ? value : ""
  }
  if (smallInt(from)) {
    if (to === "f64") {
      return value
    }
    const signed = from === "i32" || narrowSignedWidth(from)
    if (to === "i64" || (to === "u64" && !signed)) {
      return `BigInt${value}`
    }
    if (to === "u64") {
      return `BigInt.asUintN(64, BigInt${value})`
    }
    if (to === "i32") {
      // A narrower one is already an i32; a u32 past 2^31 wraps to negative.
      return from === "u32" ? `(${value} | 0)` : value
    }
    if (to === "u32") {
      return signed ? `(${value} >>> 0)` : value
    }
    if (narrowSignedWidth(to)) {
      // A u8 or an i8 is already an i16; anything else is cut and sign-extended.
      return from === "i8" || (from === "u8" && to === "i16") ? value : wrapTo(to === "i8" ? T_I8 : T_I16, x)
    }
    // u8 or u16: a narrower source is already in range.
    if (from === "u8" || (from === "u16" && to === "u16")) {
      return value
    }
    return `(${value} & ${narrowMask(to)})`
  }
  if (!bigWidth(from)) {
    return ""
  }
  if (to === "f64") {
    return `Number${value}`
  }
  if (bigWidth(to)) {
    return to === "i64" ? `BigInt.asIntN(64, ${x})` : `BigInt.asUintN(64, ${x})`
  }
  if (!smallInt(to)) {
    return ""
  }
  const method = to === "i32" || narrowSignedWidth(to) ? "asIntN" : "asUintN"
  return `Number(BigInt.${method}(${widthBits(to)}, ${x}))`
}

/**
 * `toI32` of an `f64` or `f32`: `llvm.fptosi.sat.i32`, which clamps and reads
 * NaN as 0. `x | 0` truncates an in-range double and reads NaN as 0, so only
 * the two clamps are spelled out; an operand that cannot be read again is
 * left to the core's `toI32`.
 */
const floatToI32 = (x: string, arg: Node, changed: boolean): string | null => {
  if (!rereadable(arg, changed)) {
    return null
  }
  return `(${x} >= 2147483647 ? 2147483647 : ${x} <= -2147483648 ? -2147483648 : ${x} | 0)`
}

/**
 * `toI8` or `toI16` of an `f64` or `f32`, which `convert` does not know:
 * `llvm.fptosi.sat`, whose clamps are `Math.min` and `Math.max` and whose
 * truncation, with NaN as 0, is `| 0` of what they leave.
 */
const floatToNarrow = (x: string, to: string): string =>
  to === "i8" ? `(Math.max(-128, Math.min(127, ${x})) | 0)` : `(Math.max(-32768, Math.min(32767, ${x})) | 0)`

/** Whether reading `node` runs nothing: a name, or a field of one. */
const isPath = (node: Node): boolean =>
  node.kind === NodeKind.Ident ||
  (node.kind === NodeKind.Member && node.children.length === 1 && isPath(node.children[0]))

/**
 * `enumOrdinal(k)` and `enumCount(k)`, written out, since a value alone does
 * not say which enum it belongs to and the module may not import that enum. A
 * value that is no member, which a zero-filled array can hold, has ordinal 0
 * as it does natively. In a generic body the text is this instance's, so
 * instances over enums that write different ones are refused (NL4013).
 */
const enumCall = (walk: Walk, node: Node, name: string, args: Node, operands: Operands): string | null => {
  const type = typeOf(walk, args.children[0])
  if (type < 0) {
    return null
  }
  if (walk.inInstance) {
    walk.instanceChoice = true
  }
  if (name === "enumCount") {
    const count = walk.program.nodeCaseValues[node.id]
    return isPath(args.children[0]) ? `(${count})` : `(${operands.at(1)}, ${count})`
  }
  const base = walk.table.enumBase(type)
  const info = walk.program.enumNamed(walk.table.nameOf(base))
  if (info === null) {
    walk.fail(`--emit-ts: \`${walk.table.typeName(base)}\` is no enum of the program`)
    return null
  }
  // A string enum's member is its text under Node.
  const texts = info.memberStrings.map((text) => jsonQuote(text))
  if (!info.isString) {
    let dense = true
    for (const value of info.distinctValues()) {
      dense = dense && value === texts.length
      texts.push(`${value}`)
    }
    if (dense) {
      return `Number(${operands.at(1)})`
    }
  }
  return `Math.max(0, Array.of<unknown>(${texts.join(", ")}).indexOf(${operands.at(1)}))`
}

/**
 * `toU8(x)` and the rest. A conversion between integer widths, or from one to
 * `f64`, is written out at the call (`integerConversion`), and so is `toI32`
 * of a float whose operand can be read again (`floatToI32`). The rest go to
 * `convert(x, "from", "to")`, except where the core's own `toI32`, `toI64` or
 * `toF64` is already exact: a signed or float source going to a signed or f64
 * target.
 */
const conversion = (walk: Walk, name: string, args: Node, operands: Operands): string | null => {
  const to = conversionWidth(name)
  if (to.length === 0 || args.children.length !== 1) {
    return null
  }
  const from = kindName(typeOf(walk, args.children[0]))
  if (from.length === 0) {
    return null
  }
  const inline = integerConversion(operands.at(1), from, to)
  if (inline.length > 0) {
    return inline
  }
  if (narrowSignedWidth(to)) {
    return floatToNarrow(operands.at(1), to)
  }
  if (to === "i32" && (from === "f64" || from === "f32")) {
    return floatToI32(operands.at(1), args.children[0], operands.changed[1])
  }
  if (exactWidth(to) && (exactWidth(from) || (from === "f32" && to !== "f64"))) {
    return null
  }
  return helper(walk, "convert", `${operands.at(1)}, "${from}", "${to}"`)
}
