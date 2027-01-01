// `Result<T, E>` lowering for stage1 (stage0's `src/codegen/emit/result.ts`, WP16),
// checked by `src/checker/result.ts`.
//
// Layout: `%struct.nish_result.<T>.<E> = type { i1, <T>, <E> }`, one
// monomorphisation per pair of payload types, laid out and allocated exactly
// as a class is. `Result<void, E>` has no `value` field at all.
//
//   Ok(v)            `call i8* @nish_alloc_struct(i64 <size>)`, a bitcast, then
//                    the discriminant store and the payload store. When the
//                    escape analysis proved the site does not outlive the
//                    function it is an entry-block `alloca` and there is no
//                    call at all.
//   Err(e)           the same with `i1 false` and the error payload.
//   r.ok / r.isOk()  gep + `load i1`; `r.isErr()` is that with an `xor`.
//   r.value          gep + `load <T>`; the checker only allows it where `ok`.
//   r.error          gep + `load <E>`; likewise where `!ok`.
//   r.orReturn()     `br i1` on the discriminant: the error arm builds this
//                    function's own `Err(...)`, releases the arena scope and
//                    `ret`s it; the ok arm loads the payload and carries on.
//   r.unwrapOr(d)    `br i1`, the two arms meet in a `phi`; `d` is evaluated
//                    only on the error arm.
//   r.expect(m)      `br i1`; the error arm writes `m` to stderr and exits 1,
//                    the same ending `panic(m)` has, then `unreachable`.
//
// The unused arm of a fresh `Result` is left uninitialised: the checker proves
// no path can read it, and zeroing it would cost a store on every construction
// to make a value nobody may observe.
//
// WP17 adds one thing and changes nothing else: a `Result` whose two payloads
// are each a scalar of at most four bytes is *returned in a register*, packed
// into an `i64` (`TypeTable.resultByValue`; the reasoning and the measured
// assembly are in `docs/wp17-result-abi.md`). The packed word exists only at
// the return boundary —
//
//   callee   `packArm` / `packObject` where it would have allocated, `ret i64`
//   caller   `%w = call i64 @f(...)`, then `unpackResult` into the entry-block
//            object every construct above already reads
//
// — so the layout, the narrowing, the payload accessors and the escape
// analysis are WP16's, unchanged.

import { Emitter } from "./emit"
import { emitPanicTail } from "./builtins"
import { errorTagConstant, FAILURE_TAG, structInfoOf } from "./classes"
import { emitEnumStringOf } from "./strings"
import { internalErrorFor } from "../support/ice"
import { ResultLayout, resultLayout } from "../checker/result"
import { Node, NodeKind } from "../syntax/nodes"
import { Options } from "../driver/options"
import { callsLocal, CheckedProgram } from "../checker/program"
import { FAILURE_SPECIFIER, stdModuleName } from "../checker/std-modules"
import {
  K_ARRAY,
  K_NULLABLE,
  K_RESULT,
  RESULT_POINTER_SLOT,
  RESULT_PAYLOAD_SHIFT,
  T_BOOL,
  T_F32,
  T_F64,
  T_STRING,
  T_VOID,
  TypeTable,
} from "../checker/types"

// ---- Types and addresses --------------------------------------------------

const resultTypeName = (layout: ResultLayout): string => `%struct.${layout.name}`

/** `%struct.nish_result.i32.str = type { i1, i32, i8* }`. */
export const resultTypeDecl = (table: TypeTable, type: i32): string => {
  // Only the arms' types: the offsets are LLVM's own, from the target's data layout.
  const ok = table.okOf(type)
  const parts: string[] = ["i1"]
  if (ok !== T_VOID) {
    parts.push(table.llvmType(ok))
  }
  parts.push(table.llvmType(table.errOf(type)))
  return `%struct.${table.resultStructName(type)} = type { ${parts.join(", ")} }`
}

/**
 * Make sure every `Result` struct mentioned by `type` is declared in this
 * module. Called from every site that can introduce one — a construction, a
 * member access, a signature — because a `Result` layout is derived from the
 * type rather than declared, so nothing else would put it in the header.
 * Innermost first, exactly as stage0 collects them.
 */
export const declareResultTypes = (emitter: Emitter, type: i32): void => {
  const kind = emitter.table.kindOf(type)
  if (kind === K_ARRAY || kind === K_NULLABLE) {
    declareResultTypes(emitter, emitter.table.refOf(type))
    return
  }
  if (kind !== K_RESULT) {
    return
  }
  declareResultTypes(emitter, emitter.table.okOf(type))
  declareResultTypes(emitter, emitter.table.errOf(type))
  emitter.declareType(resultTypeDecl(emitter.table, type))
}

/** The layout `emitter` writes `type` in, at the target's pointer width. */
const resultLayoutOf = (emitter: Emitter, type: i32): ResultLayout =>
  resultLayout(emitter.table, type, emitter.pointerBytes())

const slotPointer = (emitter: Emitter, layout: ResultLayout, receiver: string, index: i32): string => {
  const ty = resultTypeName(layout)
  return emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${index}`)
}

/** Field `index`, of type `type`, of the `Result` object `receiver` points to. */
export const loadSlot = (
  emitter: Emitter,
  layout: ResultLayout,
  receiver: string,
  index: i32,
  type: i32
): string => {
  const ty = emitter.llvm(type)
  const ptr = slotPointer(emitter, layout, receiver, index)
  return emitter.fn.emitValue(`load ${ty}, ${ty}* ${ptr}${emitter.alignSuffix(type)}`)
}

const storeSlot = (
  emitter: Emitter,
  layout: ResultLayout,
  receiver: string,
  index: i32,
  type: i32,
  value: string
): void => {
  const ty = emitter.llvm(type)
  const ptr = slotPointer(emitter, layout, receiver, index)
  emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${ptr}${emitter.alignSuffix(type)}`)
}

/** The discriminant: a `boolean` field, so one byte at offset 0. */
const loadOk = (emitter: Emitter, layout: ResultLayout, receiver: string): string =>
  loadSlot(emitter, layout, receiver, layout.okIndex, T_BOOL)

/**
 * Storage for one `Result`: an entry-block alloca when the escape analysis
 * proved this site does not outlive the function, else an arena bump. A site
 * of -1 is the `Result` that `orReturn` builds, which is returned by
 * construction and therefore always arena memory.
 */
const allocateResultIn = (emitter: Emitter, layout: ResultLayout, stack: boolean): string => {
  const ty = resultTypeName(layout)
  if (stack) {
    return emitter.fn.emitAlloca(`${layout.name}.obj`, ty, 8)
  }
  const raw = emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${layout.size})`)
  return emitter.fn.emitValue(`bitcast i8* ${raw} to ${ty}*`)
}

const allocateResult = (emitter: Emitter, layout: ResultLayout, site: Node | null): string =>
  allocateResultIn(emitter, layout, site !== null && emitter.isStackSite(site))

const construct = (
  emitter: Emitter,
  type: i32,
  isOk: boolean,
  payload: string,
  hasPayload: boolean,
  site: Node | null
): string => {
  declareResultTypes(emitter, type)
  const layout = resultLayoutOf(emitter, type)
  const object = allocateResult(emitter, layout, site)
  const flag = isOk ? "true" : "false"
  storeSlot(emitter, layout, object, layout.okIndex, T_BOOL, flag)
  if (hasPayload) {
    const index = isOk ? layout.valueIndex : layout.errorIndex
    const slotType = isOk ? layout.valueType : layout.errorType
    storeSlot(emitter, layout, object, index, slotType, payload)
  }
  return object
}

/**
 * `return r` where `r` is an Ok of `from` and the function answers `to`, a
 * `Result` with the same Ok type and another error (`handsOkThrough`, #2702).
 * Where the two share a size and a value offset, `r` is the answer, retyped,
 * and nothing is allocated; else its value is read into a new Ok of `to`.
 */
export const retypeOkResult = (emitter: Emitter, from: i32, to: i32, object: string): string => {
  declareResultTypes(emitter, to)
  const source = resultLayoutOf(emitter, from)
  const target = resultLayoutOf(emitter, to)
  // A by-value source is a frame object (`valueOutcome`), so it is copied.
  if (
    !emitter.table.resultByValue(from) &&
    source.size === target.size &&
    source.valueOffset === target.valueOffset
  ) {
    return emitter.fn.emitValue(`bitcast ${resultTypeName(source)}* ${object} to ${resultTypeName(target)}*`)
  }
  const value = source.hasValue ? loadSlot(emitter, source, object, source.valueIndex, source.valueType) : ""
  return construct(emitter, to, true, value, source.hasValue, null)
}

/**
 * The `Result` a builtin answers from a runtime status (`crypto.getRandomValues`,
 * `readFileSync`): `Ok(value)` when `status` is 0, `Err(status)` otherwise.
 * Both payloads are stored and the discriminant is the comparison, so the call
 * is straight-line code with no branch; the arm the discriminant rules out is
 * never read. A `Result<void, E>` (`writeFileSync`) has no value slot, and
 * `value` is unused.
 */
export const emitStatusResult = (
  emitter: Emitter,
  type: i32,
  value: string,
  status: string,
  site: Node
): string => {
  declareResultTypes(emitter, type)
  const layout = resultLayoutOf(emitter, type)
  const object = allocateResult(emitter, layout, site)
  const ok = emitter.fn.emitValue(`icmp eq i32 ${status}, 0`)
  storeSlot(emitter, layout, object, layout.okIndex, T_BOOL, ok)
  if (layout.hasValue) {
    storeSlot(emitter, layout, object, layout.valueIndex, layout.valueType, value)
  }
  storeSlot(emitter, layout, object, layout.errorIndex, layout.errorType, status)
  return object
}

/**
 * The `Result<i32, i32>` a runtime count answers (`udpSendBatch`,
 * `udpRecvBatch`): `Ok(r)` when `r` is 0 or above, `Err(-r)` when it is a
 * negative errno. Straight-line like `emitStatusResult`: both payloads are
 * stored and the discriminant rules one out. `-r` cannot overflow, as the
 * runtime's errno is never `i32`'s minimum.
 */
export const emitCountResult = (emitter: Emitter, type: i32, count: string, site: Node): string => {
  declareResultTypes(emitter, type)
  const layout = resultLayoutOf(emitter, type)
  const object = allocateResult(emitter, layout, site)
  const ok = emitter.fn.emitValue(`icmp sge i32 ${count}, 0`)
  storeSlot(emitter, layout, object, layout.okIndex, T_BOOL, ok)
  storeSlot(emitter, layout, object, layout.valueIndex, layout.valueType, count)
  const errno = emitter.fn.emitValue(`sub i32 0, ${count}`)
  storeSlot(emitter, layout, object, layout.errorIndex, layout.errorType, errno)
  return object
}

// ---- `Ok(...)` and `Err(...)` ---------------------------------------------

/** True for the builtin `Ok(...)` / `Err(...)` rather than a user function or a local of that name. */
export const isResultConstructorCall = (program: CheckedProgram, table: TypeTable, call: Node): boolean => {
  const callee = call.children[0]
  if (program.nodeCallees[call.id] !== null || callsLocal(program, call)) {
    return false
  }
  if (callee.text !== "Ok" && callee.text !== "Err") {
    return false
  }
  return table.isResult(program.nodeTypes[call.id])
}

export const emitResultConstructor = (emitter: Emitter, expr: Node, name: string): string => {
  const type = emitter.typeOf(expr)
  const args = expr.children[1]
  // `Ok()` on a `Result<void, E>` carries nothing; the checker enforced the arity.
  const hasPayload = args.children.length > 0
  const payload = hasPayload ? emitter.emitExpression(args.children[0]) : ""
  return construct(emitter, type, name === "Ok", payload, hasPayload, expr)
}

// ---- The packed by-value word (WP17) --------------------------------------

/**
 * Widen one payload to the high half of the word. `f32` goes through a
 * bitcast rather than a conversion: the word carries the bits the caller
 * stored, not a number the ABI is free to round.
 *
 * The word is assembled with `shl`/`or` rather than coerced through a two-word
 * alloca the way clang lowers an eight-byte struct return. Both were measured
 * on `bench/result` and `llc` produces the same instructions from either, so
 * the shorter IR wins (`docs/wp17-result-abi.md` §4).
 */
const payloadToWord = (emitter: Emitter, type: i32, value: string): string => {
  if (emitter.table.kindOf(type) === T_VOID) {
    return "0"
  }
  const isF32 = emitter.table.kindOf(type) === T_F32
  const bits = isF32 ? emitter.fn.emitValue(`bitcast float ${value} to i32`) : value
  const from = isF32 ? "i32" : emitter.llvm(type)
  if (from === "i64") {
    return bits
  }
  return emitter.fn.emitValue(`zext ${from} ${bits} to i64`)
}

/** The inverse: the low bits of the high half, read back as the payload type. */
const wordToPayload = (emitter: Emitter, type: i32, high: string): string => {
  const isF32 = emitter.table.kindOf(type) === T_F32
  const to = isF32 ? "i32" : emitter.llvm(type)
  const bits = to === "i64" ? high : emitter.fn.emitValue(`trunc i64 ${high} to ${to}`)
  if (isF32) {
    return emitter.fn.emitValue(`bitcast i32 ${bits} to float`)
  }
  return bits
}

/**
 * The word for an arm that is being built here and now — `return Ok(v)` and
 * the `Err(...)` `orReturn()` propagates. No object is constructed at all,
 * which is the whole point: the ok path of a small `Result` costs a shift.
 *
 * The tag is the low half, so `Err(e)` needs no `or` (its tag is zero) and
 * `Ok()` on a `Result<void, E>` is the constant `1`.
 */
const packArm = (
  emitter: Emitter,
  type: i32,
  isOk: boolean,
  payload: string,
  hasPayload: boolean
): string => {
  const payloadType = isOk ? emitter.table.okOf(type) : emitter.table.errOf(type)
  if (!hasPayload || emitter.table.kindOf(payloadType) === T_VOID) {
    return isOk ? "1" : "0"
  }
  const wide = payloadToWord(emitter, payloadType, payload)
  const shifted = emitter.fn.emitValue(`shl i64 ${wide}, ${RESULT_PAYLOAD_SHIFT}`)
  if (!isOk) {
    return shifted
  }
  return emitter.fn.emitValue(`or i64 ${shifted}, 1`)
}

/**
 * The word for a `Result` that already exists in memory — `return r` where
 * `r` is a variable. Both arms are loaded and a `select` keeps the live one:
 * the dead arm is `undef` in an alloca and a stale byte in the arena, and
 * `select` discards it either way, which is cheaper than a branch.
 */
const packObject = (emitter: Emitter, type: i32, object: string): string => {
  const layout = resultLayoutOf(emitter, type)
  const ok = loadOk(emitter, layout, object)
  const error = payloadToWord(
    emitter,
    layout.errorType,
    loadSlot(emitter, layout, object, layout.errorIndex, layout.errorType)
  )
  let payload = error
  if (layout.hasValue) {
    const value = payloadToWord(
      emitter,
      layout.valueType,
      loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
    )
    payload = emitter.fn.emitValue(`select i1 ${ok}, i64 ${value}, i64 ${error}`)
  }
  const shifted = emitter.fn.emitValue(`shl i64 ${payload}, ${RESULT_PAYLOAD_SHIFT}`)
  const tag = emitter.fn.emitValue(`zext i1 ${ok} to i64`)
  return emitter.fn.emitValue(`or i64 ${shifted}, ${tag}`)
}

/**
 * The word to hand across a call boundary — what a `Result`-returning
 * function `ret`s, and what a by-value `Result` argument is passed as. A
 * construction is packed without ever being built (`packArm`); anything else
 * is emitted as WP16's pointer and read back out of it. At a `return` this
 * runs before the arena scope is released, because the object it may be read
 * out of is arena memory the release reclaims.
 */
export const emitPackedResult = (emitter: Emitter, expr: Node, type: i32, abi: i32): string => {
  declareResultTypes(emitter, type)
  if (expr.kind === NodeKind.Call && isResultConstructorCall(emitter.program, emitter.table, expr)) {
    const args = expr.children[1]
    const hasPayload = args.children.length > 0
    const payload = hasPayload ? emitter.emitExpression(args.children[0]) : ""
    const isOk = expr.children[0].text === "Ok"
    if (emitter.table.travelsAsArms(type, abi)) {
      return armsForArm(emitter, type, isOk, payload, hasPayload)
    }
    return packArm(emitter, type, isOk, payload, hasPayload)
  }
  const object = emitter.emitExpression(expr)
  const from = emitter.typeOf(expr)
  // #2702: an Ok handed through under its new error type, read by its own layout.
  if (
    expr.kind === NodeKind.Ident &&
    emitter.table.isResult(from) &&
    emitter.table.errOf(from) !== emitter.table.errOf(type)
  ) {
    declareResultTypes(emitter, from)
    const layout = resultLayoutOf(emitter, from)
    const value = layout.hasValue
      ? loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
      : ""
    return emitter.table.travelsAsArms(type, abi)
      ? armsForArm(emitter, type, true, value, layout.hasValue)
      : packArm(emitter, type, true, value, layout.hasValue)
  }
  return packResultObject(emitter, type, object, abi)
}

/** The word, or the arms, for a by-value `Result` already in memory at `object`. */
export const packResultObject = (emitter: Emitter, type: i32, object: string, abi: i32): string =>
  emitter.table.travelsAsArms(type, abi)
    ? armsForObject(emitter, type, object)
    : packObject(emitter, type, object)

/**
 * The caller's half: materialise the word as the object every other construct
 * reads. `site` is the call, which the escape analysis records as an ordinary
 * allocation site of the *caller* — so this is an entry-block `alloca` unless
 * the `Result` is handed on to something that keeps the pointer, and SROA
 * folds the alloca, the stores and the shifts away once the call is inlined.
 *
 * Both payload slots get the same bits. Only the arm the discriminant selects
 * may be read (the checker proves it), so the copy in the dead slot is never
 * observed, and writing it unconditionally costs less than a branch.
 *
 * The same function serves a `Result` *parameter* (WP17): the word arrives in
 * a register and the callee builds the object once, in its prologue, with
 * `stack` from `stackParams` rather than from a call site.
 */
const unpackResult = (emitter: Emitter, type: i32, word: string, stack: boolean): string => {
  declareResultTypes(emitter, type)
  const layout = resultLayoutOf(emitter, type)
  const object = allocateResultIn(emitter, layout, stack)
  const ok = emitter.fn.emitValue(`trunc i64 ${word} to i1`)
  storeSlot(emitter, layout, object, layout.okIndex, T_BOOL, ok)
  const high = emitter.fn.emitValue(`lshr i64 ${word}, ${RESULT_PAYLOAD_SHIFT}`)
  let value = ""
  if (layout.hasValue) {
    value = wordToPayload(emitter, layout.valueType, high)
    storeSlot(emitter, layout, object, layout.valueIndex, layout.valueType, value)
  }
  // The two arms share the narrowing when they narrow to the same LLVM type,
  // which is the common `Result<i32, i32>` shape.
  const sameShape = layout.hasValue && emitter.llvm(layout.valueType) === emitter.llvm(layout.errorType)
  const error = sameShape ? value : wordToPayload(emitter, layout.errorType, high)
  storeSlot(emitter, layout, object, layout.errorIndex, layout.errorType, error)
  return object
}

/**
 * The linkage condition: whether every caller of a function is one this
 * program contains, so its ABI is the program's own to choose. The condition
 * is exactly the one that decides `internal` linkage in `emit.ts`, and the two
 * must not drift: a private ABI is safe only because no host can name the
 * symbol. An imported function is exported by definition, so a cross-module
 * call always takes the public one.
 *
 * Two things follow from it. A `Result` travels as one slot per arm rather than
 * the packed word (WP15), and a ranged parameter is checked at each call site,
 * where the facts are, rather than in the callee's prologue (WP31 §9,
 * `checksRangesInPrologue`). The interop sidecars ask it too, since a function
 * this answers `true` for is one no host can call.
 */
export const privateAbi = (opts: Options, exported: boolean): boolean => opts.strictExports && !exported

/** The tag with both payload slots still `undef`; the live arm fills one in. */
const armsFor = (table: TypeTable, type: i32, isOk: boolean): string => {
  const flag = isOk ? "true" : "false"
  return `{ i1 ${flag}, ${table.resultArmSlot(type, true)} undef, ${table.resultArmSlot(type, false)} undef }`
}

/**
 * Widen one payload to its own slot of type `slot` (`i32`, `i64` in the wide
 * arms, or `RESULT_POINTER_SLOT`, which a pointer reaches by a bitcast). A float goes through a bitcast rather than a conversion, for the
 * same reason `payloadToWord` does: the slot carries the bits the caller
 * stored, not a number the ABI is free to round.
 */
const payloadToSlot = (emitter: Emitter, type: i32, value: string, slot: string): string => {
  const kind = emitter.table.kindOf(type)
  if (kind === T_VOID) {
    return "undef"
  }
  let from = emitter.llvm(type)
  let bits = value
  if (kind === T_F32 || kind === T_F64) {
    const width = kind === T_F32 ? "i32" : "i64"
    bits = emitter.fn.emitValue(`bitcast ${from} ${value} to ${width}`)
    from = width
  }
  if (from === slot) {
    return bits
  }
  if (slot === RESULT_POINTER_SLOT) {
    return emitter.fn.emitValue(`bitcast ${from} ${bits} to ${slot}`)
  }
  return emitter.fn.emitValue(`zext ${from} ${bits} to ${slot}`)
}

/** The inverse: the low bits of a slot of type `slot`, read back as the payload type. */
const slotToPayload = (emitter: Emitter, type: i32, value: string, slot: string): string => {
  const kind = emitter.table.kindOf(type)
  const isFloat = kind === T_F32 || kind === T_F64
  const llvm = emitter.llvm(type)
  if (slot === RESULT_POINTER_SLOT) {
    return llvm === slot ? value : emitter.fn.emitValue(`bitcast ${slot} ${value} to ${llvm}`)
  }
  let to = llvm
  if (isFloat) {
    to = kind === T_F32 ? "i32" : "i64"
  }
  const bits = to === slot ? value : emitter.fn.emitValue(`trunc ${slot} ${value} to ${to}`)
  if (isFloat) {
    return emitter.fn.emitValue(`bitcast ${to} ${bits} to ${llvm}`)
  }
  return bits
}

/**
 * The private ABI's value for an arm built here and now — the counterpart of
 * `packArm`, and the reason the two spellings are not one. `packArm` has a
 * single payload half to put the payload in; this has two, and leaves the one
 * the arm does not use `undef`. That `undef` is the whole optimisation:
 * `phi(undef, x)` is `x`, so where two arms meet the live slot carries the
 * live arm's expression and nothing else. `RESULT_ARMS` in stage0's `src/types.ts` has
 * the measurement.
 */
const armsForArm = (
  emitter: Emitter,
  type: i32,
  isOk: boolean,
  payload: string,
  hasPayload: boolean
): string => {
  const payloadType = isOk ? emitter.table.okOf(type) : emitter.table.errOf(type)
  if (!hasPayload || emitter.table.kindOf(payloadType) === T_VOID) {
    return armsFor(emitter.table, type, isOk)
  }
  const slotType = emitter.table.resultArmSlot(type, isOk)
  const slot = payloadToSlot(emitter, payloadType, payload, slotType)
  const index = isOk ? 1 : 2
  const arms = emitter.table.resultArmsType(type)
  const empty = armsFor(emitter.table, type, isOk)
  return emitter.fn.emitValue(`insertvalue ${arms} ${empty}, ${slotType} ${slot}, ${index}`)
}

/**
 * The private ABI's value for a `Result` that already exists in memory — the
 * counterpart of `packObject`. Both payloads are loaded and both are carried:
 * where the word needs a `select` to choose which half to keep, two slots keep
 * each where it belongs and the dead one is discarded by whoever ignores it.
 */
const armsForObject = (emitter: Emitter, type: i32, object: string): string => {
  const layout = resultLayoutOf(emitter, type)
  const armsType = emitter.table.resultArmsType(type)
  const okSlot = emitter.table.resultArmSlot(type, true)
  const errSlot = emitter.table.resultArmSlot(type, false)
  const ok = loadOk(emitter, layout, object)
  let arms = emitter.fn.emitValue(`insertvalue ${armsType} undef, i1 ${ok}, 0`)
  const error = payloadToSlot(
    emitter,
    layout.errorType,
    loadSlot(emitter, layout, object, layout.errorIndex, layout.errorType),
    errSlot
  )
  if (layout.hasValue) {
    const value = payloadToSlot(
      emitter,
      layout.valueType,
      loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType),
      okSlot
    )
    arms = emitter.fn.emitValue(`insertvalue ${armsType} ${arms}, ${okSlot} ${value}, 1`)
  }
  return emitter.fn.emitValue(`insertvalue ${armsType} ${arms}, ${errSlot} ${error}, 2`)
}

/**
 * The caller's half under the private ABI: materialise the arms as the object
 * every other construct reads, exactly as `unpackResult` does for the word.
 * Each slot goes to its own field, so unlike the word's unpack there is no
 * dead slot to fill with a copy of the live one.
 */
const unpackArms = (emitter: Emitter, type: i32, arms: string, stack: boolean): string => {
  declareResultTypes(emitter, type)
  const layout = resultLayoutOf(emitter, type)
  const object = allocateResultIn(emitter, layout, stack)
  const armsType = emitter.table.resultArmsType(type)
  const okSlot = emitter.table.resultArmSlot(type, true)
  const errSlot = emitter.table.resultArmSlot(type, false)
  const ok = emitter.fn.emitValue(`extractvalue ${armsType} ${arms}, 0`)
  storeSlot(emitter, layout, object, layout.okIndex, T_BOOL, ok)
  if (layout.hasValue) {
    const slot = emitter.fn.emitValue(`extractvalue ${armsType} ${arms}, 1`)
    const value = slotToPayload(emitter, layout.valueType, slot, okSlot)
    storeSlot(emitter, layout, object, layout.valueIndex, layout.valueType, value)
  }
  const errBits = emitter.fn.emitValue(`extractvalue ${armsType} ${arms}, 2`)
  const error = slotToPayload(emitter, layout.errorType, errBits, errSlot)
  storeSlot(emitter, layout, object, layout.errorIndex, layout.errorType, error)
  return object
}

/** `unpackResult` or `unpackArms`, by which ABI the value arrived in. */
export const unpackReturnedResult = (
  emitter: Emitter,
  type: i32,
  value: string,
  stack: boolean,
  abi: i32
): string => {
  if (emitter.table.travelsAsArms(type, abi)) {
    return unpackArms(emitter, type, value, stack)
  }
  return unpackResult(emitter, type, value, stack)
}

/** `ret` a by-value `Result`, in whichever ABI the enclosing function uses. */
export const emitResultReturn = (emitter: Emitter, value: string): void => {
  // Only a local narrows, so the enclosing signature is bound before it is read.
  const sig = emitter.currentSig
  if (sig === null) {
    process.exit(internalErrorFor("emitter: a `Result` return outside a function", emitter.opts.json))
  }
  const abi = emitter.llvmAbi(sig.returnType, sig.resultAbi(emitter.table))
  emitter.fn.emit(`ret ${abi} ${value}`)
}

/**
 * Wrap a call that answers a by-value `Result`: the call itself, then the
 * unpack. The finished `call` text is handed in, because who builds the
 * operand list differs between a plain call and a method call.
 */
export const emitResultReturningCall = (
  emitter: Emitter,
  call: string,
  type: i32,
  site: Node,
  abi: i32
): string => {
  const returned = emitter.fn.emitValue(call)
  return unpackReturnedResult(emitter, type, returned, emitter.isStackSite(site), abi)
}

// ---- `r.ok` / `r.value` / `r.error` ---------------------------------------

export const emitResultProperty = (emitter: Emitter, expr: Node, receiver: i32): string => {
  declareResultTypes(emitter, receiver)
  const layout = resultLayoutOf(emitter, receiver)
  const object = emitter.emitExpression(expr.children[0])
  if (expr.text === "ok") {
    return loadOk(emitter, layout, object)
  }
  if (expr.text === "value") {
    return loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
  }
  return loadSlot(emitter, layout, object, layout.errorIndex, layout.errorType)
}

// ---- The methods ----------------------------------------------------------

/**
 * `r.orReturn()`: Rust's `?`. The error arm is an early `return Err(r.error)`
 * of *this* function's `Result` type, so the payload is copied into a fresh
 * object rather than the callee's being handed on — the two monomorphisations
 * are different structs even when the error types agree. When this function
 * returns by value (WP17) there is no object at all: the propagated error is
 * packed into the return ABI and `ret`urned, so propagation costs a shift.
 */
const emitOrReturn = (emitter: Emitter, expr: Node, receiver: i32): string => {
  const sig = emitter.currentSig
  if (sig === null) {
    process.exit(internalErrorFor("emitter: `orReturn()` outside a function", emitter.opts.json))
  }
  const returnType = sig.returnType
  declareResultTypes(emitter, receiver)
  declareResultTypes(emitter, returnType)
  const layout = resultLayoutOf(emitter, receiver)
  const access = expr.children[0]
  const object = emitter.emitExpression(access.children[0])
  const okBlock = emitter.fn.newBlock("res.ok")
  const errBlock = emitter.fn.newBlock("res.propagate")
  const flag = loadOk(emitter, layout, object)
  emitter.fn.emit(`br i1 ${flag}, label %${okBlock.label}, label %${errBlock.label}`)

  emitter.fn.placeBlock(errBlock)
  const error = loadSlot(emitter, layout, object, layout.errorIndex, layout.errorType)
  const returnAbi = sig.resultAbi(emitter.table)
  if (emitter.table.passesResultByValue(returnType, returnAbi)) {
    const propagated = emitter.table.travelsAsArms(returnType, returnAbi)
      ? armsForArm(emitter, returnType, false, error, true)
      : packArm(emitter, returnType, false, error, true)
    emitter.emitScopeExit()
    emitResultReturn(emitter, propagated)
  } else {
    const propagated = construct(emitter, returnType, false, error, true, null)
    emitter.emitScopeExit()
    emitter.lendResult(sig, returnType, propagated)
    emitter.fn.emit(`ret ${emitter.llvm(returnType)} ${propagated}`)
  }

  emitter.fn.placeBlock(okBlock)
  if (!layout.hasValue) {
    return "void"
  }
  return loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
}

/** `r.unwrapOr(d)`: the fallback is evaluated only where it is needed. */
const emitUnwrapOr = (emitter: Emitter, expr: Node, receiver: i32): string => {
  declareResultTypes(emitter, receiver)
  const layout = resultLayoutOf(emitter, receiver)
  const access = expr.children[0]
  const object = emitter.emitExpression(access.children[0])
  const endBlock = emitter.fn.newBlock("res.end")
  const okBlock = emitter.fn.newBlock("res.ok")
  const errBlock = emitter.fn.newBlock("res.alt")
  const flag = loadOk(emitter, layout, object)
  emitter.fn.emit(`br i1 ${flag}, label %${okBlock.label}, label %${errBlock.label}`)

  emitter.fn.placeBlock(okBlock)
  const value = loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
  const okEdge = emitter.fn.currentBlock().label
  emitter.fn.emit(`br label %${endBlock.label}`)

  emitter.fn.placeBlock(errBlock)
  const fallback = emitter.emitExpression(expr.children[1].children[0])
  const errEdge = emitter.fn.currentBlock().label
  emitter.fn.emit(`br label %${endBlock.label}`)

  emitter.fn.placeBlock(endBlock)
  const ty = emitter.llvm(layout.valueType)
  return emitter.fn.emitValue(`phi ${ty} [ ${value}, %${okEdge} ], [ ${fallback}, %${errEdge} ]`)
}

/**
 * Whether the error type `type` is `std/failure.ts`'s `Error` or a class
 * that implements it (its `name` is a class tag, `markErrorTag`): an object
 * whose first three words are its name, message and cause.
 */
const isErrorObject = (emitter: Emitter, type: i32): boolean => {
  const table = emitter.table
  if (!table.isStruct(type) || table.isNullable(type)) {
    return false
  }
  const info = structInfoOf(emitter, type)
  const name = info.field("name")
  if (name !== null && name.errorClass !== null) {
    return true
  }
  return (
    info.instance === null &&
    info.name === "Error" &&
    info.origin.dependency === "" &&
    info.origin.path === stdModuleName(FAILURE_SPECIFIER)
  )
}

/**
 * The `Err` arm of `r.expect(message)` (WP67 S4): `message: <error>` and a
 * `caused by:` line per further link, through `nish_panic_chain`, for an
 * error with a text (a `string` or a string enum) or an `Error` object; any
 * other error type (a number) prints `message` alone, as before.
 */
const emitExpectPanic = (emitter: Emitter, layout: ResultLayout, object: string, message: string): void => {
  const type = layout.errorType
  const text = type === T_STRING || emitter.table.enumStrings(type) !== null
  if (!text && !isErrorObject(emitter, type)) {
    emitPanicTail(emitter, message)
    return
  }
  const error = loadSlot(emitter, layout, object, layout.errorIndex, type)
  // A text error has no link to walk, so it takes no `Failure` tag either.
  let words = ""
  if (text) {
    const value = type === T_STRING ? error : emitEnumStringOf(emitter, type, error)
    words = `i8* ${value}, i8* null, i8* null`
  } else {
    const head = emitter.fn.emitValue(`bitcast ${emitter.llvm(type)} ${error} to i8*`)
    const tag = errorTagConstant(emitter, FAILURE_TAG, "Failure")
    words = `i8* null, i8* ${head}, i8* ${tag}`
  }
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_panic_chain")}(i8* ${message}, ${words})`)
  emitter.fn.emit("unreachable")
}

/**
 * `r.expect(message)`: on an `Err`, the message, the error and its causes on
 * stderr and exit 1 (`emitExpectPanic`). The panic is `noreturn`, which is
 * what makes the `unreachable` legal.
 */
const emitExpect = (emitter: Emitter, expr: Node, receiver: i32): string => {
  declareResultTypes(emitter, receiver)
  const layout = resultLayoutOf(emitter, receiver)
  const access = expr.children[0]
  const object = emitter.emitExpression(access.children[0])
  const okBlock = emitter.fn.newBlock("res.ok")
  const errBlock = emitter.fn.newBlock("res.panic")
  const flag = loadOk(emitter, layout, object)
  emitter.fn.emit(`br i1 ${flag}, label %${okBlock.label}, label %${errBlock.label}`)

  emitter.fn.placeBlock(errBlock)
  emitExpectPanic(emitter, layout, object, emitter.emitExpression(expr.children[1].children[0]))

  emitter.fn.placeBlock(okBlock)
  if (!layout.hasValue) {
    return "void"
  }
  return loadSlot(emitter, layout, object, layout.valueIndex, layout.valueType)
}

/** `r.isOk()` / `r.isErr()`: the discriminant, inverted for `isErr`. */
const emitDiscriminantTest = (emitter: Emitter, expr: Node, receiver: i32, positive: boolean): string => {
  declareResultTypes(emitter, receiver)
  const layout = resultLayoutOf(emitter, receiver)
  const access = expr.children[0]
  const flag = loadOk(emitter, layout, emitter.emitExpression(access.children[0]))
  const test = positive ? flag : emitter.fn.emitValue(`xor i1 ${flag}, true`)
  // Ok is the expected outcome. The hint keeps SimplifyCFG from folding the
  // test's diamond into a select: a select on a loop-carried value becomes a
  // cmov chain that bounds the loop by its latency (docs/perf-gaps.md, result).
  // Only isOk()/isErr() carry it; the other loadOk readers stay unhinted.
  emitter.declare("declare i1 @llvm.expect.i1(i1, i1)")
  return emitter.fn.emitValue(`call i1 @llvm.expect.i1(i1 ${test}, i1 ${positive ? "true" : "false"})`)
}

export const emitResultMethod = (emitter: Emitter, expr: Node, receiver: i32): string => {
  const access = expr.children[0]
  const name = access.text
  if (name === "isOk" || name === "isErr") {
    return emitDiscriminantTest(emitter, expr, receiver, name === "isOk")
  }
  if (name === "orReturn") {
    return emitOrReturn(emitter, expr, receiver)
  }
  if (name === "unwrapOr") {
    return emitUnwrapOr(emitter, expr, receiver)
  }
  return emitExpect(emitter, expr, receiver)
}

/** The `Result` method a call invokes, or "" for anything else. */
export const resultMethodName = (program: CheckedProgram, table: TypeTable, call: Node): string => {
  const access = call.children[0]
  if (access.kind !== NodeKind.Member) {
    return ""
  }
  if (!table.isResult(program.nodeTypes[access.children[0].id])) {
    return ""
  }
  const name = access.text
  if (
    name === "isOk" ||
    name === "isErr" ||
    name === "orReturn" ||
    name === "unwrapOr" ||
    name === "expect"
  ) {
    return name
  }
  return ""
}
