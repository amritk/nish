// String lowering for stage1 (stage0's `src/codegen/emit/strings.ts`,
// docs/wp14-selfhost.md milestone S4).
//
// Layout (ABI, shared with `runtime/runtime.c`): a `string` is an `i8*` to
// `{ i64 len, i8 data[len], i8 0 }`, 8-byte aligned, immutable. The lowerings
// are those of stage0's `src/codegen/emit/strings.ts`, unchanged: a literal is an interned
// `@.str.N`, `a + b` is `nish_str_concat`, `a === b` is `nish_str_eq`,
// `.length` is a header load with no call, and the byte methods lower inline
// so `runtime.c` stays inside its budget.
//
// `stringifyCallee` and `stringConstructCallees` are the halves
// `src/analysis/attributes.ts` reads: what a construct calls has to match what it
// emits exactly, so both live beside the lowering they describe.

import {
  foreignBufferCount,
  foreignCountConversion,
  foreignBufferCountProven,
  hostFunction,
  hostWindowProven,
  lentBuffer,
} from "../analysis/attributes"
import { isForeignTextShape, unwrapBoundsParens } from "../analysis/bounds"
import { checkedStringSlot } from "./checked-strings"
import { Emitter, LoopTarget } from "./emit"
import { emitIndex, emitNumberFromI64, emitOffset, emitRangeCheck, loadData, loadLength } from "./arrays"
import { emitConversion, emitFfiNullTest, emitPanicTail, panicTailCallees } from "./builtins"
import { loadField, structInfoOf } from "./classes"
import { referenceTag } from "../features/fnrefs/emit"
import { emitDynEquality } from "../features/dyn/emit"
import { templateParts } from "./util"
import { IRBlock, IRModule } from "./ir"
import { INDEX_OF_ANY_KERNEL, REGEX_SCAN_KERNEL } from "../features/simd/kernels"
import { Node, NodeKind } from "../syntax/nodes"
import { CheckedProgram, FunctionSig } from "../checker/program"
import { Local } from "../checker/symbols"
import { irEscape } from "../support/strings"
import { isWasmBuild } from "../checker/visibility"
import { foreignCountWidth } from "../checker/structs"
import {
  isFloat,
  isForeignBuffer,
  isNarrowSigned,
  isUnsigned,
  T_BOOL,
  T_F32,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_U64,
  T_U8,
  TypeTable,
} from "../checker/types"

// ---- Constants --------------------------------------------------------------------

const MEMCPY: string = "llvm.memcpy.p0i8.p0i8.i64"

/**
 * Add `@.str.<index>` for `text` to the module and answer the `i8*` constant
 * expression that points at its header (what every `nish_str_*` expects).
 */
export const addStringConstant = (module: IRModule, index: i32, text: string): string => {
  // A string is bytes, so `length` is already the byte length the
  // header needs; stage0's `src/` gets the same number from `Buffer.byteLength`.
  const array = `[${text.length + 1} x i8]`
  const type = `{ i64, ${array} }`
  module.addGlobal(
    `@.str.${index} = private unnamed_addr constant ${type} { i64 ${text.length}, ${array} c"${irEscape(text)}\\00" }, align 8`
  )
  return `bitcast (${type}* @.str.${index} to i8*)`
}

// ---- Conversion to string -----------------------------------------------------------

/**
 * `String(r)` on a string enum, as the checker bound it: the global `String`,
 * no function of the program's, and one argument whose type is a string enum.
 */
export const isEnumStringCall = (program: CheckedProgram, table: TypeTable, call: Node): boolean => {
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Ident || callee.text !== "String" || program.nodeCallees[call.id] !== null) {
    return false
  }
  const args = call.children[1].children
  return args.length === 1 && table.enumStrings(program.nodeTypes[args[0].id]) !== null
}

/**
 * `String(r)`: a load from the enum's private table of its member strings,
 * indexed by the ordinal `r` is. The table is added to the module the first
 * time one of its strings is asked for:
 *
 * ```llvm
 * @.enumstr.Role = private unnamed_addr constant [2 x i8*] [i8* <"admin">, i8* <"guest">], align 8
 * %0 = sext i32 %r to i64
 * %1 = getelementptr inbounds [2 x i8*], [2 x i8*]* @.enumstr.Role, i64 0, i64 %0
 * %2 = load i8*, i8** %1, align 8
 * ```
 *
 * The ordinal is in range by construction: an enum value is only ever one of
 * its members, so the load needs no check.
 */
export const emitEnumString = (emitter: Emitter, call: Node): string => {
  const arg = call.children[1].children[0]
  const type = emitter.program.nodeTypes[arg.id]
  return emitEnumStringOf(emitter, type, emitter.emitExpression(arg))
}

/** The string of the member of the string enum `type` whose ordinal is `ordinal`: the load `String(r)` is, which typed JSON's encoder shares. */
export const emitEnumStringOf = (emitter: Emitter, enumType: i32, ordinal: string): string => {
  const type = emitter.table.enumBase(enumType)
  const found = emitter.table.enumStrings(type)
  const texts: string[] = found ?? []
  const symbol = emitter.table.nameOf(type)
  const array = `[${texts.length} x i8*]`
  const global = `@.enumstr.${symbol}`
  if (!emitter.enumTables.has(symbol)) {
    emitter.enumTables.add(symbol)
    const entries: string[] = []
    for (const text of texts) {
      entries.push(`i8* ${emitter.stringConstant(text)}`)
    }
    emitter.declareGlobal(
      `${global} = private unnamed_addr constant ${array} [${entries.join(", ")}], align 8`
    )
  }
  const wide = emitter.fn.emitValue(`sext i32 ${ordinal} to i64`)
  const slot = emitter.fn.emitValue(
    `getelementptr inbounds ${array}, ${array}* ${global}, i64 0, i64 ${wide}`
  )
  return emitter.fn.emitValue(`load i8*, i8** ${slot}, align 8`)
}

/**
 * The runtime symbol that converts `type` to a string, or the empty string
 * when no call is needed. Every unsigned width shares `nish_str_from_u64`: the
 * value is `zext`ed to i64 first, which is one instruction the optimiser
 * usually folds away and much cheaper than four formatters in a runtime with
 * a size budget.
 */
export const stringifyCallee = (type: i32): string => {
  if (isUnsigned(type)) {
    return "nish_str_from_u64"
  }
  if (isNarrowSigned(type) || type === T_I32) {
    return "nish_str_from_i32"
  }
  if (type === T_I64) {
    return "nish_str_from_i64"
  }
  if (isFloat(type)) {
    return "nish_str_from_f64"
  }
  return "" // string: identity; bool: a select between two literals
}

/** The text of the boolean `value`: a select between two literals. */
export const boolText = (emitter: Emitter, value: string): string => {
  const yes = emitter.stringConstant("true")
  const no = emitter.stringConstant("false")
  return emitter.fn.emitValue(`select i1 ${value}, i8* ${yes}, i8* ${no}`)
}

/** Lower `expr` (string, number or boolean) and answer an `i8*` string value. */
const emitToString = (emitter: Emitter, expr: Node): string => {
  const type = emitter.typeOf(expr)
  let value = emitter.emitExpression(expr)
  if (type === T_BOOL) {
    return boolText(emitter, value)
  }
  const callee = stringifyCallee(type)
  if (callee.length === 0) {
    return value
  }
  let ty = emitter.llvm(type)
  // `zext`, never `sext`: printing a u32 of 0xFFFFFFFF must give 4294967295.
  if (isUnsigned(type) && ty !== "i64") {
    value = emitter.fn.emitValue(`zext ${ty} ${value} to i64`)
    ty = "i64"
  }
  // `i8` and `i16` keep their sign on the way to the i32 formatter.
  if (isNarrowSigned(type)) {
    value = emitter.fn.emitValue(`sext ${ty} ${value} to i32`)
    ty = "i32"
  }
  // `fpext` is exact, so an `f32`'s digits are JavaScript's for the float's
  // *value*, and the runtime needs no second formatter.
  if (type === T_F32) {
    value = emitConversion(emitter, value, T_F32, T_F64)
    ty = "double"
  }
  return emitter.fn.emitValue(`call i8* ${emitter.useRuntime(callee)}(${ty} ${value})`)
}

export const emitConcat = (emitter: Emitter, lhs: string, rhs: string): string =>
  emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_str_concat")}(i8* ${lhs}, i8* ${rhs})`)

// ---- Template literals ----------------------------------------------------------------

/**
 * Constant parts are literals, holes are converted, and the parts are joined
 * left to right with `nish_str_concat`. A template with no parts at all
 * (`` `` ``) is the empty string.
 */
export const emitTemplate = (emitter: Emitter, expr: Node): string => {
  const parts = templateParts(expr)
  let acc = ""
  let first = true
  for (const part of parts) {
    const value =
      part.kind === NodeKind.TemplateText ? emitter.stringConstant(part.text) : emitToString(emitter, part)
    acc = first ? value : emitConcat(emitter, acc, value)
    first = false
  }
  return first ? emitter.stringConstant("") : acc
}

// ---- `.length` --------------------------------------------------------------------------

/** `s.length`: the header load, then the width the checker recorded for the expression. */
export const emitStringLength = (emitter: Emitter, expr: Node): string => {
  const str = emitter.emitUncopied(expr.children[0])
  const len = loadStringLength(emitter, str)
  if (emitter.typeOf(expr) === T_F64) {
    return emitter.fn.emitValue(`sitofp i64 ${len} to double`)
  }
  return emitter.fn.emitValue(`trunc i64 ${len} to i32`)
}

/** Byte length, from the header the string pointer points at. */
export const loadStringLength = (emitter: Emitter, str: string): string => {
  const header = emitter.fn.emitValue(`bitcast i8* ${str} to i64*`)
  return emitter.fn.emitValue(`load i64, i64* ${header}${emitter.align8()}`)
}

/** The bytes themselves: past the 8-byte length header. */
export const stringData = (emitter: Emitter, str: string): string =>
  emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${str}, i64 8`)

/** `llvm.smax(0, llvm.smin(value, len))`: JavaScript's `substring` clamp. */
const clampToLength = (emitter: Emitter, value: string, len: string): string => {
  const low = emitter.fn.emitValue(
    `call i64 ${emitter.useRuntime("llvm.smin.i64")}(i64 ${value}, i64 ${len})`
  )
  return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smax.i64")}(i64 ${low}, i64 0)`)
}

/** A fresh arena string holding `n` bytes copied from `bytes`. */
const newString = (emitter: Emitter, bytes: string, n: string): string =>
  emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_str_new")}(i8* ${bytes}, i64 ${n})`)

/**
 * WP28 C1: `for (const c of s)` under the compatibility dialect's
 * `for-of-string`, a pass per code point, as JavaScript's string iterator
 * takes one. A UTF-8 lead byte says how many bytes its code point has — 1
 * below `0xC0` (a stray continuation byte stands alone), 2 below `0xE0`, 3
 * below `0xF0`, else 4 — clamped to the bytes left, so a truncated sequence
 * never reads past the end. The pass then takes only the continuation bytes
 * (`10xxxxxx`) that follow the lead, so a lead byte with none stands alone and
 * the byte after it gets its own pass, as `String.fromCharCode(200) + "abc"`
 * takes four in Node. `c` is a fresh string of those bytes. The next
 * offset is kept in `%forof.next` before the body runs, so `continue` steps
 * by the width as falling out of the body does.
 */
export const emitStringWalk = (emitter: Emitter, stmt: Node, local: Local): void => {
  const fn = emitter.fn
  const condBlock = fn.newBlock("forof.cond")
  const bodyBlock = fn.newBlock("forof.body")
  const incBlock = fn.newBlock("forof.inc")
  const endBlock = fn.newBlock("forof.end")
  const slot = fn.emitAlloca(`${local.name}.addr`, "i8*", emitter.align(T_STRING))
  emitter.setSlot(local, slot)
  const debug = emitter.debug
  if (debug !== null) {
    debug.declareLocal(fn, local, slot, stmt.children[0].children[0].children[0]) // `-g`
  }
  const align = emitter.opts.optimizeAttributes ? 8 : 0
  const idxSlot = fn.emitAlloca("forof.idx", "i64", align)
  const nextSlot = fn.emitAlloca("forof.next", "i64", align)

  const str = emitter.emitExpression(stmt.children[1])
  const len = loadStringLength(emitter, str)
  const data = stringData(emitter, str)
  fn.emit(`store i64 0, i64* ${idxSlot}${emitter.align8()}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(condBlock)
  const idx = fn.emitValue(`load i64, i64* ${idxSlot}${emitter.align8()}`)
  const more = fn.emitValue(`icmp ult i64 ${idx}, ${len}`)
  fn.emit(`br i1 ${more}, label %${bodyBlock.label}, label %${endBlock.label}`)

  fn.placeBlock(bodyBlock)
  const at = fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${idx}`)
  const lead = fn.emitValue(`load i8, i8* ${at}`)
  let width = "1"
  // 0xC0, 0xE0 and 0xF0, as an `i8` spells them.
  for (const bound of ["-64", "-32", "-16"]) {
    const over = fn.emitValue(`icmp uge i8 ${lead}, ${bound}`)
    const step = fn.emitValue(`zext i1 ${over} to i64`)
    width = fn.emitValue(`add i64 ${width}, ${step}`)
  }
  const left = fn.emitValue(`sub i64 ${len}, ${idx}`)
  const most = fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smin.i64")}(i64 ${width}, i64 ${left})`)
  // Count the continuation bytes after the lead, at most `most - 1` of them.
  const entry = fn.currentBlock()
  const runBlock = fn.newBlock("forof.run")
  const testBlock = fn.newBlock("forof.run.test")
  const takeBlock = fn.newBlock("forof.take")
  fn.emit(`br label %${runBlock.label}`)
  fn.placeBlock(runBlock)
  // Named, not numbered: `grown` is defined after temporaries numbered later.
  const n = `%${runBlock.label}.n`
  const grown = `%${runBlock.label}.grown`
  fn.emit(`${n} = phi i64 [ 1, %${entry.label} ], [ ${grown}, %${testBlock.label} ]`)
  const room = fn.emitValue(`icmp ult i64 ${n}, ${most}`)
  fn.emit(`br i1 ${room}, label %${testBlock.label}, label %${takeBlock.label}`)
  fn.placeBlock(testBlock)
  const tail = fn.emitValue(`getelementptr inbounds i8, i8* ${at}, i64 ${n}`)
  const byte = fn.emitValue(`load i8, i8* ${tail}`)
  const top = fn.emitValue(`and i8 ${byte}, -64`)
  const follows = fn.emitValue(`icmp eq i8 ${top}, -128`)
  fn.emit(`${grown} = add i64 ${n}, 1`)
  fn.emit(`br i1 ${follows}, label %${runBlock.label}, label %${takeBlock.label}`)
  fn.placeBlock(takeBlock)
  const next = fn.emitValue(`add i64 ${idx}, ${n}`)
  fn.emit(`store i64 ${next}, i64* ${nextSlot}${emitter.align8()}`)
  const code = newString(emitter, at, n)
  fn.emit(`store i8* ${code}, i8** ${slot}${emitter.alignSuffix(T_STRING)}`)
  emitter.loops.push(new LoopTarget(endBlock, incBlock))
  emitter.emitStatement(stmt.children[2])
  emitter.loops.pop()
  if (!fn.currentBlock().terminated()) {
    fn.emit(`br label %${incBlock.label}`)
  }

  fn.placeBlock(incBlock)
  const stepped = fn.emitValue(`load i64, i64* ${nextSlot}${emitter.align8()}`)
  fn.emit(`store i64 ${stepped}, i64* ${idxSlot}${emitter.align8()}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(endBlock)
}

/**
 * A copy of `str` in the current arena: what a read of a string through a
 * `Mutex`'s guard answers (WP29 §4.3, R4), since the block the guard's slot
 * points at is freed by the next store through it.
 */
export const copyString = (emitter: Emitter, str: string): string =>
  newString(emitter, stringData(emitter, str), loadStringLength(emitter, str))

/**
 * What a store of `value` through a guard puts in the slot that held `old`: a
 * copy in a block the `Mutex` owns, made by `nish_guard_keep`, which frees
 * `old` when it is a copy it made (WP29 §4.3, R4). The task that stores may
 * have made `value` in its arena, which is freed when it is joined. `old` is
 * null when the slot is a `string | null` that held none, and `value` is null
 * for a `null` stored into one: the copy is freed and the slot keeps nothing.
 */
export const guardKeep = (emitter: Emitter, old: string, value: string): string =>
  emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_guard_keep")}(i8* ${old}, i8* ${value})`)

/**
 * The range check of `s.slice(from, to)`: `0 <= from <= to <= len`, or a cold
 * block that panics and never returns.
 *
 * Two unsigned compares are the whole test. A negative offset arrives here as
 * the `sext` of a negative `i32`, which read as unsigned is at least 2^63 and
 * so greater than any byte length, which is why `icmp ule i64 to, len` rejects
 * a negative `to` and `icmp ule i64 from, to` rejects a negative `from` once
 * `to` is known non-negative. Without an explicit end, `to` *is* `len` and the
 * second compare is a tautology, so only the first is emitted.
 *
 * `u8[]`'s `dst.set(src, at)` asks the same question of the range it writes,
 * `[at, at + src.length)` of `dst.length`, so it shares this check and this
 * panic; `label` names the two blocks after whichever of them asked.
 */
export const emitSliceCheck = (
  emitter: Emitter,
  from: string,
  to: string,
  len: string,
  hasEnd: boolean,
  label: string
): void => {
  const fn = emitter.fn
  let inRange = fn.emitValue(`icmp ule i64 ${from}, ${to}`)
  if (hasEnd) {
    const within = fn.emitValue(`icmp ule i64 ${to}, ${len}`)
    inRange = fn.emitValue(`and i1 ${inRange}, ${within}`)
  }
  const failBlock = fn.newBlock(`${label}.fail`)
  const okBlock = fn.newBlock(`${label}.ok`)
  fn.emit(`br i1 ${inRange}, label %${okBlock.label}, label %${failBlock.label}`)
  fn.placeBlock(failBlock)
  fn.emit(`call void ${emitter.useRuntime("nish_panic_slice")}(i64 ${from}, i64 ${to}, i64 ${len})`)
  fn.emit("unreachable")
  fn.placeBlock(okBlock)
}

/**
 * `s.slice(a, b)`: the bytes of `[a, b)` with no clamp, `b` defaulting to
 * `s.length` (WP15 section 4). This is `substring` minus the six `llvm.smin` /
 * `llvm.smax` calls that put JavaScript's arguments in range.
 */
const emitSlice = (emitter: Emitter, expr: Node, str: string): string => {
  const args = expr.children[1]
  const len = loadStringLength(emitter, str)
  const from = emitIndex(emitter, args.children[0])
  const hasEnd = args.children.length > 1
  let to = len
  if (hasEnd) {
    to = emitIndex(emitter, args.children[1])
  }
  // `src/analysis/bounds.ts` proved the range on the call (`judgeRangeCheck`).
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    emitSliceCheck(emitter, from, to, len, hasEnd, "slice")
  }
  const n = emitter.fn.emitValue(`sub i64 ${to}, ${from}`)
  const at = emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${stringData(emitter, str)}, i64 ${from}`)
  return newString(emitter, at, n)
}

/** `nish_str_at(s, at, sub)`: whether `sub`'s bytes sit at offset `at`. */
const emitOccursAt = (emitter: Emitter, str: string, at: string, sub: string): string =>
  emitter.fn.emitValue(
    `call zeroext i1 ${emitter.useRuntime("nish_str_at")}(i8* ${str}, i64 ${at}, i8* ${sub})`
  )

/**
 * `s.charCodeAt(i)`: the byte at `i`, bounds-checked exactly as `a[i]` is —
 * including the WP15 §2 proof, which is why the check is looked up on the call
 * node here and on the element access there. A string's length cannot change
 * once the variable holding it is bound, so this is the shape the analysis
 * proves most often: a scanner's cursor stays proven across the calls in its
 * own loop body.
 */
const emitCharCodeAt = (emitter: Emitter, expr: Node, str: string): string => {
  const args = expr.children[1]
  const index = emitIndex(emitter, args.children[0])
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    emitRangeCheck(emitter, index, loadStringLength(emitter, str))
  }
  const at = emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${stringData(emitter, str)}, i64 ${index}`)
  const byte = emitter.fn.emitValue(`load i8, i8* ${at}, align 1`)
  if (emitter.typeOf(expr) === T_F64) {
    return emitter.fn.emitValue(`uitofp i8 ${byte} to double`)
  }
  return emitter.fn.emitValue(`zext i8 ${byte} to i32`)
}

/**
 * One end of a `substring`: the clamp, or the value itself where the WP15 §2
 * analysis proved `0 <= bound <= len` (`src/analysis/bounds.ts`, `nodeProvenClamp`).
 *
 * The clamp cannot move a bound that is already inside the range, so dropping
 * it changes no answer — the checker recorded the verdict and the emitter reads
 * it, exactly as it does for a bounds check it may omit. LLVM does this itself
 * only where it can hoist the receiver's length: with a string literal in a
 * local it folds all six calls unaided, but where the receiver is a parameter
 * the guard compares `i32`s, the clamp runs on their `sext`, and the length is
 * re-read across an allocating call, so the clamp on the guarded bound
 * survives whether the guard is there or not. "All six" is exact only when
 * both bounds are guarded locals; `s.substring(0, i)` goes six to two, and the
 * two that live are `i`'s own pair (WP15 §9).
 *
 * `first` is emitted and clamped before `second` is evaluated at all, which is
 * the order `src/analysis/bounds.ts` takes its verdicts in: a fact argument 1
 * establishes may not reach argument 0.
 */
const clampBound = (emitter: Emitter, bound: Node, len: string): string => {
  const value = emitIndex(emitter, bound)
  if (emitter.program.nodeProvenClamp[bound.id]) {
    return value
  }
  return clampToLength(emitter, value, len)
}

/**
 * `s.substring(a, b)`: both ends clamped into `[0, len]` and then swapped into
 * order, as JavaScript specifies, so the length is never negative and the copy
 * never leaves the string. A bound the checker proved in range is written
 * through instead (`clampBound`); the swap stays either way, because nothing
 * here proves `a <= b`.
 */
const emitSubstring = (emitter: Emitter, expr: Node, str: string): string => {
  const args = expr.children[1]
  const len = loadStringLength(emitter, str)
  const first = clampBound(emitter, args.children[0], len)
  const second = args.children.length > 1 ? clampBound(emitter, args.children[1], len) : len
  const from = emitter.fn.emitValue(
    `call i64 ${emitter.useRuntime("llvm.smin.i64")}(i64 ${first}, i64 ${second})`
  )
  const to = emitter.fn.emitValue(
    `call i64 ${emitter.useRuntime("llvm.smax.i64")}(i64 ${first}, i64 ${second})`
  )
  const n = emitter.fn.emitValue(`sub i64 ${to}, ${from}`)
  const at = emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${stringData(emitter, str)}, i64 ${from}`)
  return newString(emitter, at, n)
}

/**
 * The start of `s.indexOf(sub, from)` clamped into `[0, len]`. A literal `0`
 * is in range for every string and is not clamped at all, as `substring`'s is
 * not.
 */
const clampStart = (emitter: Emitter, value: string, type: i32, str: string): string => {
  if (value === "0") {
    return value
  }
  const len = loadStringLength(emitter, str)
  if (isUnsigned(type)) {
    return emitter.fn.emitValue(`call i64 ${emitter.useRuntime("llvm.umin.i64")}(i64 ${value}, i64 ${len})`)
  }
  return clampToLength(emitter, value, len)
}

/**
 * `s.indexOf(sub)`: the first byte offset where `sub` occurs, or -1.
 *
 * This was an inline loop over `nish_str_at`, one probe per offset, to keep
 * `runtime.c` inside its size budget. That made the idiomatic search a
 * byte-at-a-time scan, and the budget yields to a measured win, so it moved
 * into the runtime where the libc's vectorised routines can do it
 * (stage0's `src/codegen/emit/strings.ts` has the measurement).
 *
 * `s.indexOf(sub, from)` is the same search from `from`, which is converted
 * as JavaScript's `ToIntegerOrInfinity` converts it (`emitOffset`: NaN is 0, a
 * fraction truncates) and clamped into `[0, len]` here rather than in the
 * runtime, where LLVM can fold the clamp of a literal or a proven offset away
 * and `runtime.c` keeps its size budget. An unsigned `from` needs only the
 * upper clamp, and must not have the signed one: a `u64` of 2^63 or more is
 * past every end, not before the start.
 */
const emitStringIndexOf = (emitter: Emitter, expr: Node, str: string): string => {
  const args = expr.children[1]
  const sub = emitter.emitExpression(args.children[0])
  let callee = "nish_str_index_of"
  let start = ""
  if (args.children.length > 1) {
    const from = args.children[1]
    callee = "nish_str_index_of_from"
    start = `, i64 ${clampStart(emitter, emitOffset(emitter, from), emitter.typeOf(from), str)}`
  }
  const found = emitter.fn.emitValue(`call i64 ${emitter.useRuntime(callee)}(i8* ${str}, i8* ${sub}${start})`)
  return emitNumberFromI64(emitter, found, expr)
}

/**
 * `indexOfAny`'s walk in `nish/text`, lowered to the runtime kernel
 * (`src/features/simd/kernels.ts`): `values` are the lowered text, set and `from`, an `i32`
 * the caller has already clamped to `[0, length]`, and the answer comes back
 * as the walker's `i32`. A match is below the text's length and a miss is -1,
 * so the truncation loses nothing.
 */
export const emitIndexOfAnyKernel = (emitter: Emitter, values: string[]): string => {
  const from = emitter.fn.emitValue(`sext i32 ${values[2]} to i64`)
  const found = emitter.fn.emitValue(
    `call i64 ${emitter.useRuntime(INDEX_OF_ANY_KERNEL)}(i8* ${values[0]}, i8* ${values[1]}, i64 ${from})`
  )
  return emitter.fn.emitValue(`trunc i64 ${found} to i32`)
}

/**
 * `nish/regex`'s scan, lowered to the runtime kernel (`src/features/simd/kernels.ts`):
 * `values` are the lowered text, mask array, depth, window offset, window
 * width and `from`, the last four `i32`s its callers have already bounded,
 * and the answer comes back as the walker's `i32`, as
 * `emitIndexOfAnyKernel`'s does.
 */
export const emitRegexScanKernel = (emitter: Emitter, values: string[]): string => {
  const depth = emitter.fn.emitValue(`sext i32 ${values[2]} to i64`)
  const off = emitter.fn.emitValue(`sext i32 ${values[3]} to i64`)
  const width = emitter.fn.emitValue(`sext i32 ${values[4]} to i64`)
  const from = emitter.fn.emitValue(`sext i32 ${values[5]} to i64`)
  const found = emitter.fn.emitValue(
    `call i64 ${emitter.useRuntime(REGEX_SCAN_KERNEL)}(i8* ${values[0]}, %struct.nish_array* ${values[1]}, i64 ${depth}, i64 ${off}, i64 ${width}, i64 ${from})`
  )
  return emitter.fn.emitValue(`trunc i64 ${found} to i32`)
}

/** The byte methods on a string receiver. */
export const emitStringMethodCall = (emitter: Emitter, expr: Node): string => {
  const access = expr.children[0]
  const str = emitter.emitExpression(access.children[0])
  const name = access.text
  if (name === "charCodeAt") {
    return emitCharCodeAt(emitter, expr, str)
  }
  if (name === "substring") {
    return emitSubstring(emitter, expr, str)
  }
  if (name === "slice") {
    return emitSlice(emitter, expr, str)
  }
  if (name === "indexOf") {
    return emitStringIndexOf(emitter, expr, str)
  }
  if (name === "includes") {
    const sub = emitter.emitExpression(expr.children[1].children[0])
    const found = emitter.fn.emitValue(
      `call i64 ${emitter.useRuntime("nish_str_index_of")}(i8* ${str}, i8* ${sub})`
    )
    return emitter.fn.emitValue(`icmp sge i64 ${found}, 0`)
  }
  if (name === "startsWith") {
    return emitOccursAt(emitter, str, "0", emitter.emitExpression(expr.children[1].children[0]))
  }
  // `endsWith`: the suffix sits at `len - sub.len`, which is negative when the
  // suffix is the longer string, and `nish_str_at` then answers false.
  const sub = emitter.emitExpression(expr.children[1].children[0])
  const at = emitter.fn.emitValue(
    `sub i64 ${loadStringLength(emitter, str)}, ${loadStringLength(emitter, sub)}`
  )
  return emitOccursAt(emitter, str, at, sub)
}

/** `String.fromCharCode(c)`: one byte on the stack, copied into an arena string. */
export const emitFromCharCode = (emitter: Emitter, expr: Node): string => {
  const code = emitIndex(emitter, expr.children[1].children[0])
  const byte = emitter.fn.emitValue(`trunc i64 ${code} to i8`)
  const slot = emitter.fn.emitAlloca("chr", "i8", 1)
  emitter.fn.emit(`store i8 ${byte}, i8* ${slot}, align 1`)
  return newString(emitter, slot, "1")
}

/**
 * `String.fromBytes(bytes, start, end)`: the bytes of `[start, end)` copied
 * into one arena string by one `nish_str_new`, where a loop of
 * `String.fromCharCode` and a `join` allocates once per byte.
 *
 * The arguments run left to right and the length is read after all three, as
 * `u8[]`'s `set` reads it, and both header fields are read in the header
 * alias domain. The range is `s.slice`'s question asked of an
 * array, `0 <= start <= end <= bytes.length`, so it shares that check and that
 * panic. Nothing
 * validates the bytes as UTF-8, as nothing validates `fromCharCode`'s.
 */
export const emitFromBytes = (emitter: Emitter, expr: Node): string => {
  const args = expr.children[1].children
  const bytes = emitter.emitExpression(args[0])
  const from = emitIndex(emitter, args[1])
  const to = emitIndex(emitter, args[2])
  // `src/analysis/bounds.ts` proved the range on the call (`judgeRangeCheck`).
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    emitSliceCheck(emitter, from, to, loadLength(emitter, bytes), true, "bytes")
  }
  const data = loadData(emitter, bytes)
  const at = emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${from}`)
  const n = emitter.fn.emitValue(`sub i64 ${to}, ${from}`)
  return newString(emitter, at, n)
}

/**
 * The runtime symbols a string byte method calls, for the attribute fixpoint.
 *
 * `slice` can also reach `nish_panic_slice`, and an unproven `charCodeAt`
 * reaches `nish_panic_index` through `emitRangeCheck`. Both are `noreturn`, so
 * a caller keeps `willreturn` only when the check is not emitted at all — the
 * same rule `a[i]` follows. `proven` is the call's `nodeProvenIndex` verdict,
 * read here because `emitCharCodeAt` reads it: an omitted callee is a
 * `willreturn` LLVM may use to delete the panic (#183).
 */
export const stringConstructCallees = (name: string, proven: boolean): string[] => {
  const out: string[] = []
  if (name === "charCodeAt") {
    if (!proven) {
      out.push("nish_panic_index")
    }
  } else if (name === "substring") {
    out.push("nish_str_new")
  } else if (name === "slice") {
    out.push("nish_str_new")
    // `emitSlice` leaves out a range `src/analysis/bounds.ts` proved.
    if (!proven) {
      out.push("nish_panic_slice")
    }
  } else if (name === "indexOf") {
    out.push("nish_str_index_of")
    out.push("nish_str_index_of_from")
  } else if (name === "includes") {
    out.push("nish_str_index_of")
  } else {
    out.push("nish_str_at")
  }
  return out
}

// ---- A `string` handed to C ------------------------------------------------------

/**
 * Whether the argument a `declare function` takes as a `string` needs no NUL
 * check (WP27 S3.1, `docs/wp27-ffi.md` §8c): a literal with no NUL byte in it,
 * which the checker reads at compile time, a `null` literal, which passes
 * `NULL`, or an argument the prover found NUL-free at the call
 * (`judgeForeignStrings` in `src/analysis/bounds.ts`, #2298): a local a
 * `s.indexOf("\u0000") < 0` guard or a NUL-free initialiser proved, or a `+`
 * or template of NUL-free parts. Everything
 * else may hold a NUL that C would read as the end. The attribute pass asks
 * this to record the `ffi-nul` site that the emitter makes.
 *
 * `nodeProvenIndex` is shared: the prover also marks an in-range element
 * access, a non-empty `pop()` and the like, and that proof says nothing about
 * the string they answer. It is read only on the shapes `judgeForeignStrings`
 * marks (`isForeignTextShape`), none of which another judge marks.
 */
export const foreignStringIsNulFree = (program: CheckedProgram, arg: Node): boolean => {
  const inner = unwrapBoundsParens(arg)
  return (
    inner.kind === NodeKind.Null ||
    (inner.kind === NodeKind.String && inner.text.indexOf(String.fromCharCode(0)) < 0) ||
    (isForeignTextShape(inner) && program.nodeProvenIndex[inner.id])
  )
}

/**
 * The runtime symbols a checked string argument to C calls, for the attribute
 * pass. The native test's `strchr` is left out: it is libc's, reads only the
 * bytes up to the NUL and returns, so it adds no effect to the caller's.
 */
export const foreignStringCallees = (out: string[]): void => {
  out.push("nish_str_index_of")
  panicTailCallees(out)
}

/**
 * Declares libc's `strchr` for a call this module makes on its own (a string
 * argument's NUL test, a result's copy). It is `strchr` and not `memchr` or
 * `strlen` because its C type, `char *(const char *, int)`, is one IR type on
 * every target: the IR is target-neutral and `scripts/build.sh` links the same
 * `.ll` natively and under `--profile wasi`, where `size_t` is 32 bits, and a
 * `declare` naming `i64` for it links to an `unreachable` stub there. LLVM
 * rewrites `strchr(p, 0)` to `p + strlen(p)` with the target's own `size_t`
 * once clang knows the triple. A module holds one `declare` per name, and the
 * program may declare `strchr` with a signature of its own: then its
 * `declare` stands, and the call names its own type in full, which LLVM's
 * opaque pointers accept against any `declare` of the symbol.
 */
const declareStrchr = (emitter: Emitter): void => {
  for (const sig of emitter.program.functions) {
    if (sig.foreign() && sig.name === "strchr") {
      emitter.module.addDeclaration(emitter.foreignDeclarationFor(sig))
      return
    }
  }
  emitter.module.addDeclaration("declare i8* @strchr(i8*, i32)")
}

/**
 * The module's one native NUL test, `@nish.ffi.nul`: whether the `n` bytes at
 * `p`, which the layout ends with a NUL at `p + n`, hold one before it. From
 * 16 to 32 bytes it compares two 16-byte vectors against zero, the first
 * starting at `p` and the last ending at `p + n`, overlapping where `n` is not
 * 32, so no byte past `n` is read; from 8 to 15 it does the same with two
 * words, where a word holds a zero byte exactly when
 * `(w - 0x01..01) & ~w & 0x80..80` is not zero. Under 8 bytes it reads them one
 * at a time; from 33 on it is one `strchr` for the terminator, which LLVM makes
 * `strlen`. glibc's baseline `strlen` costs more than the vectors do on a short
 * string and less on a long one (`bench/ffi-crossing`, WP66 S9).
 */
const foreignNulTest = (): string =>
  [
    "define private i1 @nish.ffi.nul(i8* %p, i64 %n) {",
    "entry:",
    "  %k = sub i64 %n, 16",
    "  %mid = icmp ult i64 %k, 17",
    "  br i1 %mid, label %vec, label %rest",
    "",
    "vec:",
    "  %ap = bitcast i8* %p to <16 x i8>*",
    "  %a = load <16 x i8>, <16 x i8>* %ap, align 1",
    "  %zp = getelementptr inbounds i8, i8* %p, i64 %k",
    "  %zq = bitcast i8* %zp to <16 x i8>*",
    "  %z = load <16 x i8>, <16 x i8>* %zq, align 1",
    "  %am = icmp eq <16 x i8> %a, zeroinitializer",
    "  %zm = icmp eq <16 x i8> %z, zeroinitializer",
    "  %m = or <16 x i1> %am, %zm",
    "  %x = sext <16 x i1> %m to <16 x i8>",
    "  %q = bitcast <16 x i8> %x to i128",
    "  %hit = icmp ne i128 %q, 0",
    "  ret i1 %hit",
    "",
    "rest:",
    "  %tiny = icmp ult i64 %n, 16",
    "  br i1 %tiny, label %small, label %libc",
    "",
    "libc:",
    "  %nul = call i8* @strchr(i8* %p, i32 0)",
    "  %end = getelementptr inbounds i8, i8* %p, i64 %n",
    "  %early = icmp ne i8* %nul, %end",
    "  ret i1 %early",
    "",
    "small:",
    "  %e = icmp ult i64 %n, 8",
    "  br i1 %e, label %byte, label %two",
    "",
    "two:",
    "  %last = sub i64 %n, 8",
    "  %aq = bitcast i8* %p to i64*",
    "  %wa = load i64, i64* %aq, align 1",
    "  %aless = sub i64 %wa, 72340172838076673",
    "  %aflip = xor i64 %wa, -1",
    "  %aboth = and i64 %aless, %aflip",
    "  %wzp = getelementptr inbounds i8, i8* %p, i64 %last",
    "  %wzq = bitcast i8* %wzp to i64*",
    "  %wz = load i64, i64* %wzq, align 1",
    "  %zless = sub i64 %wz, 72340172838076673",
    "  %zflip = xor i64 %wz, -1",
    "  %zboth = and i64 %zless, %zflip",
    "  %o = or i64 %aboth, %zboth",
    "  %az = and i64 %o, -9187201950435737472",
    "  %twohit = icmp ne i64 %az, 0",
    "  ret i1 %twohit",
    "",
    "byte:",
    "  %j = phi i64 [ 0, %small ], [ %jnext, %bytenext ]",
    "  %bmore = icmp ult i64 %j, %n",
    "  br i1 %bmore, label %byteload, label %clean",
    "",
    "byteload:",
    "  %byp = getelementptr inbounds i8, i8* %p, i64 %j",
    "  %byv = load i8, i8* %byp, align 1",
    "  %jnext = add i64 %j, 1",
    "  %bzero = icmp eq i8 %byv, 0",
    "  br i1 %bzero, label %found, label %bytenext",
    "",
    "bytenext:",
    "  br label %byte",
    "",
    "found:",
    "  ret i1 true",
    "",
    "clean:",
    "  ret i1 false",
    "}",
  ].join("\n")

/**
 * Argument `index` of a call to the `declare function` `callee`, whose
 * parameter is a `string` or `string | null`, lowered from `value` (the
 * `nish_str` header) to C's `const char *` (§8a): the bytes 8 into the header,
 * which the layout already ends with a NUL, so nothing is copied. `null` is
 * `NULL`.
 *
 * A string that may hold a NUL is searched for one first, and a hit panics
 * rather than hand C a shorter string than the program holds (§8c). Natively
 * the search is a call of the module's one `@nish.ffi.nul` (WP66 S9), which
 * reads a short string in place and calls libc's `strchr` for the terminator
 * of a long one, which holds no NUL before it exactly when it is `len` bytes
 * in. A string local that a loop hands over on every pass is searched on the
 * first pass that reaches the call, and its slot skips the search after that
 * (`src/codegen/checked-strings.ts`). A wasm build (`isWasmBuild`: a wasm triple or the `wasi`
 * profile) keeps `nish_str_index_of`, the runtime's own, because a freestanding
 * wasm module links no libc to call.
 */
export const emitForeignString = (
  emitter: Emitter,
  arg: Node,
  value: string,
  callee: FunctionSig,
  index: i32
): string => {
  const fn = emitter.fn
  if (unwrapBoundsParens(arg).kind === NodeKind.Null) {
    return "null"
  }
  if (foreignStringIsNulFree(emitter.program, arg)) {
    return fn.emitValue(`getelementptr inbounds i8, i8* ${value}, i64 8`)
  }
  let nullBlock: IRBlock | null = null
  let joinBlock: IRBlock | null = null
  if (emitter.table.isNullable(emitter.typeOf(arg))) {
    const join = fn.newBlock("ffi.join")
    const someBlock = fn.newBlock("ffi.some")
    nullBlock = fn.currentBlock()
    joinBlock = join
    const isNull = fn.emitValue(`icmp eq i8* ${value}, null`)
    fn.emit(`br i1 ${isNull}, label %${join.label}, label %${someBlock.label}`)
    fn.placeBlock(someBlock)
  }
  const okBlock = fn.newBlock("ffi.ok")
  const slot = checkedStringSlot(emitter, arg)
  if (slot.length > 0) {
    const testBlock = fn.newBlock("ffi.test")
    const passed = fn.emitValue(`load i1, i1* ${slot}, align 1`)
    fn.emit(`br i1 ${passed}, label %${okBlock.label}, label %${testBlock.label}`)
    fn.placeBlock(testBlock)
  }
  let holds = ""
  if (isWasmBuild(emitter.opts)) {
    const nul = emitter.stringConstant(String.fromCharCode(0))
    const at = fn.emitValue(`call i64 ${emitter.useRuntime("nish_str_index_of")}(i8* ${value}, i8* ${nul})`)
    holds = fn.emitValue(`icmp sge i64 ${at}, 0`)
  } else {
    declareStrchr(emitter)
    emitter.module.addRawDefinition(foreignNulTest())
    const bytes = stringData(emitter, value)
    const len = loadStringLength(emitter, value)
    holds = fn.emitValue(`call i1 @nish.ffi.nul(i8* ${bytes}, i64 ${len})`)
  }
  const failBlock = fn.newBlock("ffi.nul")
  const passBlock = slot.length > 0 ? fn.newBlock("ffi.passed") : okBlock
  fn.emit(`br i1 ${holds}, label %${failBlock.label}, label %${passBlock.label}`)
  fn.placeBlock(failBlock)
  // An argument of C's `...` has no parameter to name (WP99 S7).
  const named = index < callee.paramNames.length ? ` (${callee.paramNames[index]})` : ""
  const message =
    `\`${callee.sourceName}\`: argument ${index + 1}${named} holds a NUL byte, ` +
    "which C would read as the end of the string"
  emitPanicTail(emitter, emitter.stringConstant(message))
  if (slot.length > 0) {
    fn.placeBlock(passBlock)
    fn.emit(`store i1 true, i1* ${slot}, align 1`)
    fn.emit(`br label %${okBlock.label}`)
  }
  fn.placeBlock(okBlock)
  const data = fn.emitValue(`getelementptr inbounds i8, i8* ${value}, i64 8`)
  if (nullBlock === null || joinBlock === null) {
    return data
  }
  fn.emit(`br label %${joinBlock.label}`)
  fn.placeBlock(joinBlock)
  return fn.emitValue(`phi i8* [ null, %${nullBlock.label} ], [ ${data}, %${okBlock.label} ]`)
}

/**
 * WP53 B1.2: the buffer arguments (`isForeignBuffer`: a `u8[]`, or since WP89
 * S2 a `u16[]`, `u32[]`, `i32[]` or `f32[]`, readonly or not) of the call
 * `call` to the `declare function` `callee`, whose evaluated operands are `operands` and
 * `values`, lowered to the `i8*` C takes: the array's `data`, rewritten into
 * `operands` in place. Each is read here, after every argument is evaluated and
 * with nothing of the program's between the read and the call, because an
 * argument may push to the buffer and move its bytes (`docs/wp53-ffi-buffers-
 * handles.md` §3a).
 *
 * A buffer whose count is not proven (`foreignBufferCountProven`) is held
 * against its `len` first, never its `cap`, and a larger count panics as
 * `ffi-length`.
 */
export const emitForeignBuffers = (
  emitter: Emitter,
  call: Node,
  callee: FunctionSig,
  operands: string[],
  values: string[]
): void => {
  const fn = emitter.fn
  let i = 0
  while (i < callee.paramTypes.length && i < values.length) {
    if (hostFunction(callee) && callee.paramTypes[i] === T_STRING) {
      emitHostString(emitter, i, operands, values)
    } else if (hostFunction(callee) && lentBuffer(emitter.table, callee, i)) {
      emitHostWindow(emitter, call, callee, i, operands, values)
    } else if (isForeignBuffer(emitter.table, callee.paramTypes[i])) {
      const buffer = values[i]
      const count = foreignBufferCount(emitter.table, callee, i)
      // The checker gave every buffer a count parameter, named or after it,
      // so `count` always names an argument.
      if (count >= 0 && count < values.length) {
        const conversion = foreignCountConversion(callee, count)
        if (
          !foreignBufferCountProven(emitter.program, emitter.table, call, i, count, emitter.facts, conversion)
        ) {
          const counted = foreignCountValue(emitter, callee.paramTypes[count], values[count])
          const len = loadLength(emitter, buffer)
          const fits = fn.emitValue(`icmp ule i64 ${counted}, ${len}`)
          const okBlock = fn.newBlock("ffi.ok")
          const failBlock = fn.newBlock("ffi.length")
          fn.emit(`br i1 ${fits}, label %${okBlock.label}, label %${failBlock.label}`)
          fn.placeBlock(failBlock)
          // WP89 S2: the count is in elements, which for a `u8[]` are bytes.
          const unit = emitter.table.refOf(callee.paramTypes[i]) === T_U8 ? "bytes" : "elements"
          const message =
            `\`${callee.sourceName}\`: argument ${count + 1} (${callee.paramNames[count]}) counts more ${unit} than ` +
            `argument ${i + 1} (${callee.paramNames[i]}) holds`
          emitPanicTail(emitter, emitter.stringConstant(message))
          fn.placeBlock(okBlock)
        }
      }
      const data = loadData(emitter, buffer)
      if (i < operands.length) {
        operands[i] = `i8* ${data}`
      }
    }
    i = i + 1
  }
}

/**
 * A buffer's count as the `i64` its `len` is compared with (WP66 S5): a `u64`
 * as it is, a narrower count widened with `zext` (every count is unsigned),
 * and an out class's one field loaded through the pointer C is lent, after
 * every argument ran, so the value checked is the value C reads.
 */
const foreignCountValue = (emitter: Emitter, type: i32, value: string): string => {
  const width = foreignCountWidth(emitter.program, emitter.table, type)
  let counted = value
  if (width !== type) {
    const info = structInfoOf(emitter, type)
    counted = loadField(emitter, info, value, info.fields[0])
  }
  return width === T_U64 ? counted : emitter.fn.emitValue(`zext ${emitter.llvm(width)} ${counted} to i64`)
}

/**
 * String argument `i` of a host call (WP50 S4, `docs/wp50-wasm-host.md` §7):
 * two wasm values, the address of its bytes and their count, which the
 * loader decodes as UTF-8 before the page's function runs. A string's length
 * fits a wasm32 address, so the count is the header's `i64` truncated.
 */
const emitHostString = (emitter: Emitter, i: i32, operands: string[], values: string[]): void => {
  if (i >= operands.length) {
    return
  }
  const str = values[i]
  const n = emitter.fn.emitValue(`trunc i64 ${loadStringLength(emitter, str)} to i32`)
  operands[i] = `i8* ${stringData(emitter, str)}, i32 ${n}`
}

/**
 * Window argument `i` of a host call (WP50 S3, `docs/wp50-wasm-host.md` §5.3):
 * `at + n`, both `u32` and added in `i64` so the sum cannot wrap, held against
 * the array's `len` unless `hostWindowProven`, and a larger one panics as
 * `ffi-length`; then the operand is the array's data pointer, which the
 * loader turns into an index into its view of the element.
 */
const emitHostWindow = (
  emitter: Emitter,
  call: Node,
  callee: FunctionSig,
  i: i32,
  operands: string[],
  values: string[]
): void => {
  const fn = emitter.fn
  const buffer = values[i]
  if (i + 2 < values.length && !hostWindowProven(emitter.program, emitter.table, call, i, emitter.facts)) {
    const at = fn.emitValue(`zext i32 ${values[i + 1]} to i64`)
    const n = fn.emitValue(`zext i32 ${values[i + 2]} to i64`)
    const end = fn.emitValue(`add i64 ${at}, ${n}`)
    const len = loadLength(emitter, buffer)
    const fits = fn.emitValue(`icmp ule i64 ${end}, ${len}`)
    const okBlock = fn.newBlock("ffi.ok")
    const failBlock = fn.newBlock("ffi.length")
    fn.emit(`br i1 ${fits}, label %${okBlock.label}, label %${failBlock.label}`)
    fn.placeBlock(failBlock)
    const message =
      `\`${callee.sourceName}\`: argument ${i + 2} (${callee.paramNames[i + 1]}) plus argument ${i + 3} ` +
      `(${callee.paramNames[i + 2]}) reaches past the end of argument ${i + 1} (${callee.paramNames[i]})`
    emitPanicTail(emitter, emitter.stringConstant(message))
    fn.placeBlock(okBlock)
  }
  const data = loadData(emitter, buffer)
  if (i < operands.length) {
    operands[i] = `i8* ${data}`
  }
}

/**
 * The runtime symbols a `string` from a `declare function` calls (WP27 S3.2),
 * for the attribute pass: the copy, and the panic tail when `NULL` cannot be
 * answered as `null`.
 */
export const foreignResultCallees = (out: string[], nullable: boolean, wasm: boolean): void => {
  out.push(wasm ? "nish_str_new" : "nish_alloc_struct")
  if (!nullable) {
    panicTailCallees(out)
  }
}

/**
 * The module's one copy of a C string into the arena, `@nish.ffi.str`, in a
 * wasm build: the bytes up to the NUL, counted one per step because a
 * freestanding module links no libc, then `nish_str_new`'s one `memcpy`. It is
 * not `runtime.c`'s, which has no bytes of its `.text` budget left
 * (`tests/runtime-budgets.js`).
 */
const foreignCopyWasm = (newStr: string): string =>
  [
    "define private i8* @nish.ffi.str(i8* %p) {",
    "entry:",
    "  br label %scan",
    "",
    "scan:",
    "  %n = phi i64 [ 0, %entry ], [ %next, %scan ]",
    "  %at = getelementptr inbounds i8, i8* %p, i64 %n",
    "  %byte = load i8, i8* %at, align 1",
    "  %next = add i64 %n, 1",
    "  %end = icmp eq i8 %byte, 0",
    "  br i1 %end, label %copy, label %scan",
    "",
    "copy:",
    `  %s = call i8* ${newStr}(i8* %p, i64 %n)`,
    "  ret i8* %s",
    "}",
  ].join("\n")

/**
 * `@nish.ffi.str` in a native build. The count is libc's `strchr` for the
 * terminator (WP66 S9), which LLVM makes `strlen`. The string is laid out here
 * rather than by `nish_str_new`, which would be a call to reach a `memcpy`
 * call: its header is stored, and its bytes with their NUL, which C's string
 * already ends with, are copied as two overlapping words or vectors when there
 * are 8 to 32 of them, so nothing past the NUL is read or written. A shorter or
 * a longer one is a `memcpy`.
 */
const foreignCopy = (alloc: string): string =>
  [
    "define private i8* @nish.ffi.str(i8* %p) {",
    "entry:",
    "  %nul = call i8* @strchr(i8* %p, i32 0)",
    "  %to = ptrtoint i8* %nul to i64",
    "  %from = ptrtoint i8* %p to i64",
    "  %n = sub i64 %to, %from",
    "  %room = add i64 %n, 9",
    `  %s = call i8* ${alloc}(i64 %room)`,
    "  %len = bitcast i8* %s to i64*",
    "  store i64 %n, i64* %len, align 8",
    "  %d = getelementptr inbounds i8, i8* %s, i64 8",
    "  %all = add i64 %n, 1",
    "  %k = sub i64 %all, 8",
    "  %mid = icmp ult i64 %k, 25",
    "  br i1 %mid, label %inline, label %call",
    "",
    "call:",
    `  call void @${MEMCPY}(i8* %d, i8* %p, i64 %all, i1 false)`,
    "  ret i8* %s",
    "",
    "inline:",
    "  %two = icmp ult i64 %all, 17",
    "  br i1 %two, label %words, label %vectors",
    "",
    "words:",
    "  %wp = bitcast i8* %p to i64*",
    "  %w = load i64, i64* %wp, align 1",
    "  %xp = getelementptr inbounds i8, i8* %p, i64 %k",
    "  %xq = bitcast i8* %xp to i64*",
    "  %x = load i64, i64* %xq, align 1",
    "  %wd = bitcast i8* %d to i64*",
    "  store i64 %w, i64* %wd, align 1",
    "  %xd = getelementptr inbounds i8, i8* %d, i64 %k",
    "  %xe = bitcast i8* %xd to i64*",
    "  store i64 %x, i64* %xe, align 1",
    "  ret i8* %s",
    "",
    "vectors:",
    "  %j = sub i64 %all, 16",
    "  %vp = bitcast i8* %p to <2 x i64>*",
    "  %v = load <2 x i64>, <2 x i64>* %vp, align 1",
    "  %yp = getelementptr inbounds i8, i8* %p, i64 %j",
    "  %yq = bitcast i8* %yp to <2 x i64>*",
    "  %y = load <2 x i64>, <2 x i64>* %yq, align 1",
    "  %vd = bitcast i8* %d to <2 x i64>*",
    "  store <2 x i64> %v, <2 x i64>* %vd, align 1",
    "  %yd = getelementptr inbounds i8, i8* %d, i64 %j",
    "  %ye = bitcast i8* %yd to <2 x i64>*",
    "  store <2 x i64> %y, <2 x i64>* %ye, align 1",
    "  ret i8* %s",
    "}",
  ].join("\n")

/**
 * The NUL-terminated bytes at `value`, an `i8*` that is not null, copied into
 * the arena by `@nish.ffi.str` (`foreignCopy`): a `declare function`'s
 * `string` result, and `readCString`'s argument (WP27 S3.3), each once its
 * caller's `NULL` test (`emitFfiNullTest`, or `string | null`'s branch) has
 * passed. The copy makes no test of its own, so neither path tests twice.
 */
export const emitCStringCopy = (emitter: Emitter, value: string): string => {
  if (isWasmBuild(emitter.opts)) {
    emitter.module.addRawDefinition(foreignCopyWasm(emitter.useRuntime("nish_str_new")))
  } else {
    declareStrchr(emitter)
    emitter.declare(
      `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
    )
    emitter.module.addRawDefinition(foreignCopy(emitter.useRuntime("nish_alloc_struct")))
  }
  return emitter.fn.emitValue(`call i8* @nish.ffi.str(i8* ${value})`)
}

/**
 * The `const char *` a call of the `declare function` `callee` answered,
 * `value`, as the `string` or `string | null` it is declared to return (§8d):
 * copied into the arena, so the string is the program's and C keeps its own,
 * which may be a static buffer the next call overwrites (`strerror`) or memory
 * the environment owns (`getenv`). `NULL` is `null` for `string | null`, and
 * for a `string` it is the `ffi-null` panic, because nothing the compiler can
 * see says the C function never answers it.
 */
export const emitForeignStringResult = (emitter: Emitter, callee: FunctionSig, value: string): string => {
  if (!emitter.table.isNullable(callee.returnType)) {
    const message = `\`${callee.sourceName}\` returned NULL for a \`string\` result; declare it \`string | null\``
    emitFfiNullTest(emitter, value, message)
    return emitCStringCopy(emitter, value)
  }
  const fn = emitter.fn
  const isNull = fn.emitValue(`icmp eq i8* ${value}, null`)
  const nullBlock = fn.newBlock("ffi.none")
  const someBlock = fn.newBlock("ffi.copy")
  fn.emit(`br i1 ${isNull}, label %${nullBlock.label}, label %${someBlock.label}`)
  const join = fn.newBlock("ffi.join")
  fn.placeBlock(someBlock)
  const copied = emitCStringCopy(emitter, value)
  const copiedFrom = fn.currentBlock()
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(nullBlock)
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(join)
  return fn.emitValue(`phi i8* [ ${copied}, %${copiedFrom.label} ], [ null, %${nullBlock.label} ]`)
}

// ---- Operators ----------------------------------------------------------------------

/** `a === b` / `a !== b`, string-aware; the numeric lowering is unchanged. */
export const emitStrictEquality = (emitter: Emitter, expr: Node): string => {
  const type = emitter.typeOf(expr.children[0])
  const negate = expr.text === "!=="
  const lhs = emitter.emitExpression(expr.children[0])
  const rhs = emitter.emitExpression(expr.children[1])
  if (type === T_STRING) {
    const eq = emitter.fn.emitValue(
      `call zeroext i1 ${emitter.useRuntime("nish_str_eq")}(i8* ${lhs}, i8* ${rhs})`
    )
    return negate ? emitter.fn.emitValue(`xor i1 ${eq}, true`) : eq
  }
  if (emitter.table.hasDyn && emitter.table.isDyn(type)) {
    return emitDynEquality(emitter, type, lhs, rhs, negate)
  }
  // `T | null` compares against the literal `null` by pointer; the checker
  // allows nothing else.
  let opcode = negate ? "icmp ne" : "icmp eq"
  if (emitter.table.fnRefWidth(type) > 0) {
    // WP93 S4: a closure is null when its tag is 0, and the checker lets a
    // closure meet only `null`, so the tags decide.
    const left = referenceTag(emitter, type, lhs)
    return emitter.fn.emitValue(`${opcode} i32 ${left}, ${referenceTag(emitter, type, rhs)}`)
  }
  if (isFloat(type)) {
    opcode = negate ? "fcmp une" : "fcmp oeq"
  }
  return emitter.fn.emitValue(`${opcode} ${emitter.llvm(type)} ${lhs}, ${rhs}`)
}

// ---- console ------------------------------------------------------------------------

/** `console.log(x)`: convert, then `nish_print`, its own one-argument entry point. */
export const emitConsoleLog = (emitter: Emitter, expr: Node): string => {
  const text = emitToString(emitter, expr.children[1].children[0])
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_print")}(i8* ${text})`)
  return "void"
}

/** `console.error(x)`: the general `nish_write(s, fd, newline)` on fd 2. */
export const emitConsoleError = (emitter: Emitter, expr: Node): string => {
  const text = emitToString(emitter, expr.children[1].children[0])
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_write")}(i8* ${text}, i32 2, i1 true)`)
  return "void"
}
