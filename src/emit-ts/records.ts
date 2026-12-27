// The records row of `--emit-ts` (wp33 §3): the rewrites a record, a class or a
// collection needs under Node.
//
// The composer (`src/emit-ts/edits.ts`) calls this hook once per node,
// children first, in the fixed order numbers, strings, records, control; a
// later row sees a node only when every earlier one answered `null`. The
// contract, for the stage that fills it:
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
// What this row writes is the array row of §3.3:
//
// - An index the checker did not prove in range is `idx(a, i)`, which panics
//   as the native program does; a proven one stays `a[i]`. A store and a
//   compound store through such an index become `setIdx` and `updIdx`, and
//   an unproven `pop()` becomes `pop(a)`.
// - A record held inline in an array is a value: `push(p)` and `[p, q]` put a
//   spread copy `{ ...p }` in the slot, and a store into a slot writes field
//   by field into the element already there (`Object.assign`), so a
//   reference taken to the slot sees it.
// - `new Array<T>(n)` is `newArray(n, zero)` and `dst.set(src, at)` is
//   `arraySetAt(dst, src, at)`, each checked as the native one is.
// - `xs.slice(a, b)` is `sliceArray(xs, a, b)`, checked as the native one is,
//   and a `slice`, `map` or `filter` whose answer holds records inline is
//   wrapped in `copyRecords`, which copies each as the native `push` does.
//   Inside a `?.` chain a helper around the receiver would be called on a
//   missing link and end the chain before the links after it, so there the two
//   are written as links: `h?.xs.slice(a, b).length` is
//   `sliceOf(h?.xs)?.(a, b).length`, and the copy is `.map(copyIn)`.
//
// The hook sees no type table, so "a record held inline" is read off the
// program's struct list: an interface no class implements. A generic body is
// written once for all its instances, so there the runtime's `copyIn` and
// `storeIdx` decide by looking at the value: any plain object is a record. A
// generic whose instances would need different TypeScript (an element inline
// in one and by reference in another, or two zeros) is refused with NL4013 by
// the composer, which compares what each instance wrote.

import { isSortInstance } from "../checker/arrays"
import { bigLiteral, isOptionalChain, omittedDefaults } from "../codegen/util"
import { Operands, splice, Walk } from "./edits"
import { failureCallRow, failureClassRow, failureTypeRow } from "./failure"
import {
  FLAG_GATHERED,
  FLAG_OPTIONAL,
  Node,
  NodeKind,
  isPatternName,
  patternNamesEnd,
  patternNamesStart,
  patternOf,
} from "../syntax/nodes"
import { CheckedProgram, FieldInfo, StructKind } from "../checker/program"
import { K_ARRAY, T_BOOL, T_CPTR, T_F32, T_I64, T_U64 } from "../checker/types"
import { STORAGE_NAMESPACE } from "./storage"
import { jsonQuote } from "../support/strings"
import { arrayMethodOfLocal } from "../checker/std-modules"

/** Whether `type` is a record an array holds inline: an interface no class implements. */
const inlineRecord = (program: CheckedProgram, type: i32): boolean => {
  if (type <= T_CPTR) {
    return false
  }
  for (const info of program.structList) {
    if (info.type === type) {
      return info.kind === StructKind.Interface && !info.implemented
    }
  }
  return false
}

/** Whether the program declares any record an array would hold inline. */
const hasInlineRecords = (program: CheckedProgram): boolean => {
  for (const info of program.structList) {
    if (info.kind === StructKind.Interface && !info.implemented) {
      return true
    }
  }
  return false
}

// How a value put into a slot is copied in: not at all, as a spread copy, or
// through `copyIn`, which looks at the value when it runs. Only a slot that
// holds a record inline copies; a `(P | null)[]` slot holds a reference. A
// generic body is written once for every instance and one instance's element
// can be a record where another's is a number, so in an instance the choice
// is made at run time for a slot that holds a record inline or none at all.
// An instance whose slot holds a reference to a record writes no copy, and
// the composer reports a generic whose instances disagree on that.
enum CopyKind {
  None = 0,
  Spread = 1,
  AtRun = 2,
}

/** Whether a slot of `type` holds a reference to a record an array would otherwise hold inline. */
const recordReference = (walk: Walk, type: i32): boolean =>
  type >= 0 && walk.table.isNullable(type) && inlineRecord(walk.program, walk.table.refOf(type))

/**
 * The type of `node`, whose slot a value is copied into, or -1. An untyped
 * body's -1 is no miss here (`Walk.typeAt`): `slotCopy` answers it, as a copy
 * choice where a record of the module is held inline and as no copy where none is.
 */
const slotTypeRaw = (walk: Walk, node: Node): i32 => {
  const types = walk.program.nodeTypes
  return node.id >= 0 && node.id < types.length ? types[node.id] : -1
}

/** How a value put into a slot of type `slot` is copied in. */
const slotCopy = (walk: Walk, slot: i32): CopyKind => {
  if (walk.inInstance) {
    return hasInlineRecords(walk.program) && !recordReference(walk, slot) ? CopyKind.AtRun : CopyKind.None
  }
  // No instance says what the slot holds; one that held a record inline would copy it.
  if (walk.untyped && hasInlineRecords(walk.program)) {
    walk.instanceChoice = true
    return CopyKind.None
  }
  return inlineRecord(walk.program, slot) ? CopyKind.Spread : CopyKind.None
}

/**
 * Whether `value` is a literal that is no record (a number, a string, a
 * boolean, `null`), stored as it is whatever the slot holds, so a body no
 * instance reaches makes no choice there.
 */
const plainLiteral = (value: Node): boolean =>
  value.kind === NodeKind.Number ||
  value.kind === NodeKind.Bigint ||
  value.kind === NodeKind.String ||
  value.kind === NodeKind.Template ||
  value.kind === NodeKind.True ||
  value.kind === NodeKind.False ||
  value.kind === NodeKind.Null

/**
 * How `value`, put into an array slot of type `slot`, is copied in. A fresh
 * object or spread is copied by being built, and a `plainLiteral` is no copy.
 */
const copyKind = (walk: Walk, slot: i32, value: Node): CopyKind => {
  if (value.kind === NodeKind.Object || value.kind === NodeKind.Spread || plainLiteral(value)) {
    return CopyKind.None
  }
  return slotCopy(walk, slot)
}

/** The element type of the array type `type`, or -1. */
const elementOf = (walk: Walk, type: i32): i32 =>
  type >= 0 && walk.table.isArray(type) ? walk.table.refOf(type) : -1

/** `written`, the text of `value`, as the copy a slot of type `slot` takes in, or `written` itself. */
const copied = (walk: Walk, slot: i32, value: Node, written: string): string => {
  const kind = copyKind(walk, slot, value)
  if (kind === CopyKind.Spread) {
    return `{ ...${written} }`
  }
  if (kind === CopyKind.AtRun) {
    return `${walk.helperName("copyIn")}(${written})`
  }
  return written
}

/**
 * Whether the index at `node` (a NodeKind.Index, or the call of a `pop`) is written
 * checked. A generic body is written once for all its instances, and one
 * instance can prove an index another cannot, so there it is always checked.
 */
const checkedAt = (walk: Walk, node: Node): boolean =>
  walk.inInstance || !walk.program.nodeProvenIndex[node.id]

/**
 * The `a, i` of a written `idx(a, i)`, or of `__nish_idx(a, i)` where the
 * module binds `idx`, or the empty string when `text` is no such call.
 */
export const idxArguments = (text: string): string => {
  if (!text.endsWith(")")) {
    return ""
  }
  if (text.startsWith("idx(")) {
    return text.substring(4, text.length - 1)
  }
  if (text.startsWith("__nish_idx(")) {
    return text.substring(11, text.length - 1)
  }
  return ""
}

/**
 * The `a, i` of a written element `a[i]`, or the empty string when `text` ends
 * in no index. The scan pairs brackets outside quoted strings; a template
 * literal, whose `${}` it does not follow, gives the empty string.
 */
export const elementArguments = (text: string): string => {
  if (!text.endsWith("]") || text.indexOf("`") >= 0) {
    return ""
  }
  let depth = 0
  let open = -1
  // The quote a quoted string opened, whose brackets are text, or 0.
  let quote = 0
  let escaped = false
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (quote !== 0) {
      if (escaped) {
        escaped = false
      } else if (c === 92) {
        escaped = true
      } else if (c === quote) {
        quote = 0
      }
    } else if (c === 34 || c === 39) {
      quote = c
    } else if (c === 40 || c === 91 || c === 123) {
      if (depth === 0 && c === 91) {
        open = i
      }
      depth = depth + 1
    } else if (c === 41 || c === 93 || c === 125) {
      depth = depth - 1
    }
  }
  if (depth !== 0 || open <= 0) {
    return ""
  }
  return `${text.substring(0, open)}, ${text.substring(open + 1, text.length - 1)}`
}

/** `text` with the `.name` of the member access it ends in taken off. */
const writtenReceiver = (text: string, name: string): string =>
  text.substring(0, text.length - name.length - 1)

/** Whether `node` reads as one operand where an operator's right side goes. */
export const atomic = (node: Node): boolean =>
  node.kind === NodeKind.Ident ||
  node.kind === NodeKind.Number ||
  node.kind === NodeKind.Bigint ||
  node.kind === NodeKind.Call ||
  node.kind === NodeKind.Index ||
  node.kind === NodeKind.Member ||
  node.kind === NodeKind.Paren

/** A parameter name for an update callback that `text` does not already spell. */
const updateParam = (text: string): string => {
  if (text.indexOf("old") < 0) {
    return "old"
  }
  let n = 1
  let taken = true
  while (taken) {
    {
      // Each candidate name is a temporary the pass drops.
      using _a = arena()
      taken = text.indexOf(`old${n}`) >= 0
    }
    if (taken) {
      n = n + 1
    }
  }
  return `old${n}`
}

/** `updIdx(a, i, (old) => old OP value)`, the compound store `a[i] OP= value` through a checked index. */
const compoundStore = (walk: Walk, node: Node, operands: Operands, args: string): string => {
  const op = node.text.substring(0, node.text.length - 1)
  const written = operands.at(1)
  const value = atomic(node.children[1]) ? written : `(${written})`
  const old = updateParam(written)
  return `${walk.helperName("updIdx")}(${args}, (${old}) => ${old} ${op} ${value})`
}

/** The rewrite of an assignment `a[i] = v` or `a[i] OP= v`, or `null`. */
const storeRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const target = node.children[0]
  if (target.kind !== NodeKind.Index) {
    return null
  }
  const left = operands.at(0)
  let args = idxArguments(left)
  if (node.text === "=") {
    // A literal that is no record is stored by `setIdx` whatever the slot holds.
    const record =
      !plainLiteral(node.children[1]) && slotCopy(walk, slotTypeRaw(walk, target)) !== CopyKind.None
    // An instance under unchecked indexing writes a plain `a[i]`, but its
    // slot can hold a record inline, which `storeIdx` writes field by field.
    if (record && args === "" && walk.inInstance) {
      args = elementArguments(left)
    }
    if (record && args !== "") {
      return `${walk.helperName("storeIdx")}(${args}, ${operands.at(1)})`
    }
    if (record && !walk.inInstance) {
      return `Object.assign(${left}, ${operands.at(1)})`
    }
    if (args === "") {
      return null
    }
    return `${walk.helperName("setIdx")}(${args}, ${operands.at(1)})`
  }
  if (!node.text.endsWith("=") || node.text === "==" || node.text === "===") {
    return null
  }
  if (node.text === "!=" || node.text === "!==" || node.text === "<=" || node.text === ">=") {
    return null
  }
  // A proven index still stores through `updIdx`, which checks it again after
  // the right side ran: the right side can shrink the array.
  if (args === "") {
    args = elementArguments(left)
  }
  return args === "" ? null : compoundStore(walk, node, operands, args)
}

/**
 * The rewrite of `xs.map(f)`, `xs.filter(f)` or `xs.slice(a, b)` once the
 * checker routed it to its `nish/array` template, or `null`; the other
 * methods are JavaScript's own as written. A `slice` is the runtime's checked
 * `sliceArray`, and an answer whose elements are records held inline is
 * copied, as the template's `push` copies each. In a `?.` chain both are links
 * of it, so a missing one skips them, their arguments and what follows.
 */
const arrayMethodRow = (walk: Walk, node: Node, method: string): string | null => {
  const list = node.children[1]
  const last = walk.lastOperands
  const texts: string[] = []
  for (let i = 0; i < list.children.length; i++) {
    texts.push(last !== null && last.node === list ? last.at(i) : walk.spanOf(list.children[i]))
  }
  if (method !== "slice" && method !== "map" && method !== "filter") {
    return null
  }
  const plain = slotCopy(walk, elementOf(walk, slotTypeRaw(walk, node))) === CopyKind.None
  if (method !== "slice" && plain) {
    return null
  }
  const rest: string[] = []
  for (let i = 1; i < texts.length; i++) {
    rest.push(texts[i])
  }
  const args = rest.join(", ")
  const receiver = atomic(list.children[0]) ? texts[0] : `(${texts[0]})`
  if (isOptionalChain(node)) {
    const link =
      method === "slice"
        ? `${walk.helperName("sliceOf")}(${texts[0]})?.(${args})`
        : `${receiver}.${method}(${args})`
    return plain ? link : `${link}.map(${walk.helperName("copyIn")})`
  }
  if (method === "slice") {
    const call = `${walk.helperName("sliceArray")}(${texts.join(", ")})`
    return plain ? call : `${walk.helperName("copyRecords")}(${call})`
  }
  return `${walk.helperName("copyRecords")}(${receiver}.${method}(${args}))`
}

/** The rewrite of a builtin array method call — `pop`, `push` of a record, `set` — or `null`. */
const recordCallRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const failure = failureCallRow(walk, node)
  if (failure !== null) {
    return failure
  }
  const callee = node.children[0]
  const arrayMethod = callee.kind === NodeKind.Ident ? arrayMethodOfLocal(callee.text) : ""
  if (arrayMethod !== "") {
    return arrayMethodRow(walk, node, arrayMethod)
  }
  if (callee.kind !== NodeKind.Member || walk.program.nodeCallees[node.id] !== null) {
    return null
  }
  const args = node.children[1].children
  const method = callee.text
  const written = operands.at(0)
  if (!written.endsWith(`.${method}`)) {
    return null
  }
  // An untyped body binds no call, so a method of the program's own named
  // `pop` would read as the array's: whether it is needs a type. A `push`
  // still goes on to `copied`, which records the choice of a copy.
  if (walk.untyped) {
    walk.missType()
    if (method !== "push" || args.length !== 1) {
      return null
    }
  }
  const receiver = writtenReceiver(written, method)
  // The web's own takes only a typed array, so `tsc` refuses the `u8[]` it is
  // given, and answers its argument; the runtime's takes either, and answers a
  // `u8[]` the `Result` the native builtin does (`runtime/core/host.d.ts`).
  if (method === "getRandomValues" && args.length === 1 && written === "crypto.getRandomValues") {
    return `${walk.helperName("getRandomValues")}(${operands.at(1)})`
  }
  if (method === "pop" && args.length === 0) {
    // Unchecked, the walk proved the array non-empty, which `tsc` cannot
    // see: its `T | undefined` is the element.
    return checkedAt(walk, node) ? `${walk.helperName("pop")}(${receiver})` : `${written}()!`
  }
  if (method === "push" && args.length === 1) {
    const arg = operands.at(1)
    const copy = copied(walk, elementOf(walk, slotTypeRaw(walk, callee.children[0])), args[0], arg)
    return copy === arg ? null : `${written}(${copy})`
  }
  if (
    method === "set" &&
    args.length > 0 &&
    args.length <= 2 &&
    walk.typeAt(args[0]) > T_CPTR &&
    walk.typeAt(args[0]) === walk.typeAt(callee.children[0])
  ) {
    return `${walk.helperName("arraySetAt")}(${receiver}, ${operands.at(1)})`
  }
  return null
}

/** An array literal rebuilt with a copy for each element that could be a record, or `null`. */
const literalRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const slot = elementOf(walk, slotTypeRaw(walk, node))
  const parts: string[] = []
  let copies = false
  let i = 0
  while (i < node.children.length) {
    const written = operands.at(i)
    const part = copied(walk, slot, node.children[i], written)
    if (part !== written) {
      copies = true
    }
    parts.push(part)
    i = i + 1
  }
  if (!copies) {
    return null
  }
  // A rest's gathered arguments are still written one by one at the call.
  return (node.flags & FLAG_GATHERED) !== 0 ? parts.join(", ") : `[${parts.join(", ")}]`
}

/** The zero of a primitive or nullable type id, or the empty string for any other type. */
const primitiveZero = (walk: Walk, type: i32): string => {
  if (type >= 0 && walk.table.isNullable(type)) {
    return "null"
  }
  if (type === T_I64 || type === T_U64) {
    return "0n"
  }
  if (type === T_BOOL) {
    return "false"
  }
  return type >= 1 && type < T_BOOL ? "0" : ""
}

/**
 * The zero `new Array<T>(n)` fills each slot with, read off the written `T`, or the empty string.
 * In a generic body `T` is the instance's binding; instances whose zeros
 * differ are written differently, which the composer reports.
 */
const fillZero = (walk: Walk, type: Node): string => {
  if (type.kind === NodeKind.TypeParen) {
    return fillZero(walk, type.children[0])
  }
  if (type.kind === NodeKind.TypeUnion) {
    for (const member of type.children) {
      if (member.kind === NodeKind.TypeNull) {
        return "null"
      }
    }
    return ""
  }
  if (type.kind !== NodeKind.TypeRef) {
    return ""
  }
  const name = type.text
  if (name === "i64" || name === "u64") {
    return "0n"
  }
  if (name === "boolean") {
    return "false"
  }
  if (
    name === "number" ||
    name === "integer" ||
    name === "i32" ||
    name === "i8" ||
    name === "i16" ||
    name === "u8" ||
    name === "u16" ||
    name === "u32" ||
    name === "f32" ||
    name === "f64"
  ) {
    return "0"
  }
  const program = walk.program
  if (program.enums.get(name, -1) >= 0) {
    return "0"
  }
  const dot = name.indexOf(".")
  if (dot > 0 && program.enums.get(name.substring(0, dot), -1) >= 0) {
    return "0"
  }
  const alias = program.alias(name)
  if (alias !== null) {
    return fillZero(walk, alias.decl.children[1])
  }
  // Any other name may be a parameter no instance binds, whose zero is unknown.
  if (walk.untyped) {
    walk.instanceChoice = true
    return ""
  }
  const instance = program.activeInstance
  if (instance !== null) {
    return primitiveZero(walk, instance.bindings.get(name, -1))
  }
  return ""
}

/** The typed arrays `new` builds zero-filled, each with its zero. */
const typedArrayZero = (name: string): string => {
  if (name === "Float64Array" || name === "Float32Array" || name === "Int32Array") {
    return "0"
  }
  return name === "BigInt64Array" ? "0n" : ""
}

/** The width a typed array holds, which its `newArray` is typed by, or "" for a name that is no typed array. */
const typedArrayWidth = (name: string): string => {
  if (name === "Float64Array") {
    return "f64"
  }
  if (name === "Float32Array") {
    return "f32"
  }
  if (name === "Int32Array") {
    return "i32"
  }
  return name === "BigInt64Array" ? "i64" : ""
}

/**
 * The zero vector `new Array<T>(n)` fills each slot with when `T` is a
 * `nish:simd` vector, its splat of zero, or the empty string.
 */
const vectorZero = (walk: Walk, node: Node): string => {
  const made = walk.typeAt(node)
  if (made < 0 || walk.table.kindOf(made) !== K_ARRAY) {
    return ""
  }
  const vector = walk.table.refOf(made)
  if (!walk.table.isVector(vector)) {
    return ""
  }
  const lane = walk.table.scalarName(walk.table.refOf(vector))
  const head = lane.substring(0, 1)
  let kind = "F"
  if (head === "u") {
    kind = "U"
  }
  if (head === "i") {
    kind = "I"
  }
  const splat = `splat${kind}${lane.substring(1)}x${walk.table.laneCount(vector)}`
  return `${walk.helperName(splat)}(0)`
}

/**
 * Module storage's `new` (WP50 §5.4): the view `nish-storage.ts` exports for
 * it, which that file types `any`, cast to the array the module wrote, so
 * `tsc` reads every access to it as it reads an access to the array.
 */
const storageRow = (walk: Walk, node: Node, text: string): string => {
  const callee = node.children[0]
  const typeArgs = node.children[1].children
  if (typeArgs.length === 1) {
    return `(${text} as ${walk.spanOf(typeArgs[0])}[])`
  }
  const element = callee.kind === NodeKind.Ident ? typedArrayWidth(callee.text) : ""
  if (element === "") {
    return text
  }
  walk.widths.add(element)
  return `(${text} as ${element}[])`
}

/** Whether `length`, the argument of `new Array<T>(length)`, is the literal `0`. */
const emptyLength = (length: Node): boolean => length.kind === NodeKind.Number && length.text === "0"

/** `new Array<T>(n)` or `new Float64Array(n)` as a checked, zero-filled `newArray`, or `null`. */
const newRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const stored = walk.storageIds.indexOf(node.id)
  if (stored >= 0) {
    walk.usesStorage = true
    return storageRow(walk, node, `${STORAGE_NAMESPACE}.s${walk.storageSlots[stored]}`)
  }
  const callee = node.children[0]
  if (callee.kind !== NodeKind.Ident || node.children[2].children.length !== 1) {
    return null
  }
  const typeArgs = node.children[1].children
  let zero = ""
  let element = ""
  if (callee.text === "Array" && typeArgs.length === 1) {
    // `new Array<T>(0)` has no slot to fill, so in a body no instance
    // reaches it chooses no zero, whatever `T` an instance would bind.
    if (walk.untyped && emptyLength(node.children[2].children[0])) {
      return null
    }
    element = walk.spanOf(typeArgs[0])
    const vector = vectorZero(walk, node)
    if (vector !== "") {
      // A vector is a typed array: each slot gets one of its own.
      return `${walk.helperName("newArray")}<${element}>(${operands.at(2)}, ${vector}).map(() => ${vector})`
    }
    // `sortWith`'s scratch has every slot written before one is read, so one
    // zero serves each instance's `T`.
    zero = isSortInstance(walk.program.activeInstance) ? "undefined" : fillZero(walk, typeArgs[0])
  } else if (typeArgs.length === 0) {
    zero = typedArrayZero(callee.text)
    element = typedArrayWidth(callee.text)
  }
  if (zero === "") {
    return null
  }
  if (typeArgs.length === 0) {
    walk.widths.add(element)
  }
  // The element is written out: a zero is one value of it, which `tsc` would
  // otherwise infer the array's type from.
  return `${walk.helperName("newArray")}<${element}>(${operands.at(2)}, ${zero})`
}

/**
 * `process.argv` as the runtime's `argv()`: the program then its arguments, a
 * fresh copy on each read, which Node's own global is not (it holds `node`
 * first). A local or constant named `process` is the program's and stays.
 */
const processArgv = (walk: Walk, node: Node): string | null => {
  if (node.text !== "argv" || node.children.length !== 1) {
    return null
  }
  const receiver = node.children[0]
  if (
    receiver.kind !== NodeKind.Ident ||
    receiver.text !== "process" ||
    walk.program.nodeLocals[receiver.id] !== null ||
    walk.program.nodeConstants[receiver.id] !== null
  ) {
    return null
  }
  // An untyped body binds no local, so a `process` of its own looks global.
  if (walk.untyped) {
    walk.missType()
    return null
  }
  return `${walk.helperName("argv")}()`
}

/** The records row's rewrite of `node`, or `null` to leave it to the next row. */
export const recordsRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  switch (node.kind) {
    case NodeKind.Index:
      if (
        (node.flags & FLAG_OPTIONAL) !== 0 ||
        (walk.optionalChaining && isOptionalChain(node.children[0])) ||
        !checkedAt(walk, node)
      ) {
        return null
      }
      return `${walk.helperName("idx")}(${operands.at(0)}, ${operands.at(1)})`
    case NodeKind.Binary:
      return storeRow(walk, node, operands)
    case NodeKind.Call:
      return recordCallRow(walk, node, operands)
    case NodeKind.Array:
      return literalRow(walk, node, operands)
    case NodeKind.New:
      return newRow(walk, node, operands)
    case NodeKind.Member:
      return processArgv(walk, node)
    case NodeKind.VarDecl:
      return checkedPattern(walk, node, operands)
    case NodeKind.ForOf:
      return checkedPatternHead(walk, node, operands)
    case NodeKind.Object:
      return defaultsRow(walk, node, operands)
    case NodeKind.TypeRef:
      return failureTypeRow(walk, node)
    case NodeKind.Class:
      return failureClassRow(walk, node, operands)
    default:
      return null
  }
}

/**
 * An object literal of a class that leaves optional fields out
 * (`omittedDefaults`), with each default written straight after the last entry,
 * before any comma or comment that follows it: under
 * Node a plain object has no class initializer to fill them, and after every
 * spread a default cannot be overwritten by a field the spread's value has and
 * the class lacks, which the native copy never reads either.
 */
const defaultsRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  const type = walk.typeAt(node)
  if (type <= T_CPTR) {
    return null
  }
  const info = walk.program.structByType(type)
  if (info === null) {
    return null
  }
  const omitted: FieldInfo[] = omittedDefaults(walk.program, info, node)
  if (omitted.length === 0) {
    return null
  }
  const parts: string[] = []
  for (const field of omitted) {
    const init = field.initializer
    if (init !== null) {
      parts.push(`${field.name}: ${defaultText(init, field.type)}`)
    }
  }
  const text = operands.any ? splice(walk, node, operands) : walk.spanOf(node)
  const entries = node.children.length
  if (entries === 0) {
    // `{}`: before the closing `}`, which follows any comment on its own line.
    const at = text.length - 1
    return `${text.substring(0, at)} ${parts.join(", ")} ${text.substring(at)}`
  }
  // Straight after the last entry, before any comma or comment that follows
  // it: `splice` keeps the source text after the last child as it was, so the
  // entry ends that many bytes before the literal does.
  const at = text.length - (node.end - node.children[entries - 1].end)
  return `${text.substring(0, at)}, ${parts.join(", ")}${text.substring(at)}`
}

/**
 * An optional field's default as TypeScript: `collectField` keeps it to a
 * literal, so it is written again from the tree, not cut from a module the
 * literal may not be in, and at a 64-bit integer type as a `bigint`.
 */
const defaultText = (init: Node, type: i32): string => {
  switch (init.kind) {
    case NodeKind.Number:
      return numberDefault(init.text, type)
    case NodeKind.Unary:
      return `-${numberDefault(init.children[0].text, type)}`
    case NodeKind.String:
      return jsonQuote(init.text)
    case NodeKind.Template:
      return jsonQuote(init.children[0].text)
    case NodeKind.True:
      return "true"
    case NodeKind.False:
      return "false"
    default:
      return "null"
  }
}

/** A number default at `type`: a `bigint` at a 64-bit integer, the nearest float at f32. */
const numberDefault = (text: string, type: i32): string => {
  if (type === T_I64 || type === T_U64) {
    return bigLiteral(text)
  }
  return type === T_F32 ? `Math.fround(${text})` : text
}

/**
 * The indices of an array pattern's reads the bounds walk did not prove, in
 * the pattern's order. The reads are the declarators `list.children[from,
 * end)` that `Parser.lowerPattern` wrote for one pattern
 * (`patternNamesStart`, `patternNamesEnd`). Empty where every read is proven.
 */
const uncheckedReads = (walk: Walk, list: Node, from: i32, end: i32): string[] => {
  const indices: string[] = []
  for (let i = from; i < end; i++) {
    const read = list.children[i].children[2]
    if (read.kind === NodeKind.Index && checkedAt(walk, read)) {
      indices.push(read.children[1].text)
    }
  }
  return indices
}

/**
 * The `idx(t, 0), idx(t, 2)` the reads at `indices` need, for `t`, so the
 * first one out of range panics as the native read of it does. Node would
 * bind `undefined` past the end instead.
 */
const patternChecks = (walk: Walk, indices: string[], t: string): string => {
  const parts: string[] = []
  for (const index of indices) {
    parts.push(`${walk.helperName("idx")}(${t}, ${index}), `)
  }
  return parts.join("")
}

/**
 * `const [a, , c] = xs`, its value checked first: `((t) => (idx(t, 0), idx(t,
 * 2), t))(xs)`. A receiver read directly is a field path, `xs` or `o.items`,
 * which the walk does not visit (`writtenChildren`), so it is spliced from the
 * source unless a row rewrites it: of the field paths an array pattern may
 * read, only `process.argv` (`processArgv`) is, to `argv()`, as its
 * hand-written read `process.argv[1]` is.
 */
const checkedPattern = (walk: Walk, node: Node, operands: Operands): string | null => {
  const pattern = patternOf(node)
  const list = walk.list
  if (pattern === null || pattern.text !== "[" || list === null || list.children[walk.listAt] !== node) {
    return null
  }
  // An untyped body proves no read, so which ones need a check is not known.
  if (walk.untyped) {
    walk.missType()
    return null
  }
  const direct = isPatternName(node)
  if (!direct && node.children[2].kind === NodeKind.Empty) {
    return null
  }
  const from = patternNamesStart(list, walk.listAt)
  const end = patternNamesEnd(list, walk.listAt)
  const indices = uncheckedReads(walk, list, from, end)
  // A direct name's read is `base[i]`, its receiver the path the source wrote.
  const base = direct ? node.children[2].children[0] : node
  const receiver: string | null = direct && base.kind === NodeKind.Member ? processArgv(walk, base) : null
  if (indices.length === 0 && receiver === null) {
    return null
  }
  if (direct) {
    const text = walk.source.text
    const read = receiver ?? walk.spanOf(base)
    let value = read
    if (indices.length > 0) {
      const t = walk.temporary()
      value = `((${t}) => (${patternChecks(walk, indices, t)}${t}))(${read})`
    }
    return `${text.substring(node.start, base.start)}${value}${text.substring(base.end, node.end)}`
  }
  const t = walk.temporary()
  const checks = patternChecks(walk, indices, t)
  operands.texts[2] = `((${t}) => (${checks}${t}))(${operands.at(2)})`
  operands.changed[2] = true
  return splice(walk, node, operands)
}

/**
 * `for (const [a, b] of rows)`, each element checked as it is reached:
 * `rows` walked through `(function* (r) { for (const t of r) yield (idx(t,
 * 0), idx(t, 1), t) })(rows)`, which reads `rows` as the loop does.
 */
const checkedPatternHead = (walk: Walk, node: Node, operands: Operands): string | null => {
  const head = node.children[0]
  if (head.kind !== NodeKind.Var || head.children[0].children.length === 0) {
    return null
  }
  const pattern = patternOf(head.children[0].children[0])
  const body = node.children[node.children.length - 1]
  if (
    pattern === null ||
    pattern.text !== "[" ||
    body.kind !== NodeKind.Block ||
    body.children.length === 0
  ) {
    return null
  }
  const names = body.children[0]
  if (names.kind !== NodeKind.Var || !isPatternName(names)) {
    return null
  }
  if (walk.untyped) {
    walk.missType()
    return null
  }
  const indices = uncheckedReads(walk, names.children[0], 0, names.children[0].children.length)
  if (indices.length === 0) {
    return null
  }
  const t = walk.temporary()
  const checks = patternChecks(walk, indices, t)
  const rows = walk.temporary()
  operands.texts[1] = `(function* (${rows}) { for (const ${t} of ${rows}) yield (${checks}${t}) })(${operands.at(1)})`
  operands.changed[1] = true
  return splice(walk, node, operands)
}
