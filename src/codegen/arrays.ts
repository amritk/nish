// Array lowering for stage1 (stage0's `src/codegen/emit/arrays.ts`,
// docs/wp14-selfhost.md milestone S4).
//
// Layout (ABI, shared with `runtime/runtime.c`'s `struct nish_array`): an array
// value is a `%struct.nish_array*` to an arena header
//
//   %struct.nish_array = type { i64 len, i64 cap, i8* data }
//
// `data` points at `cap` elements of `sizeof(T)` bytes, arena-allocated and
// 8-byte aligned.
//
// WP15 section 2a: when `T` is a record (an `interface`), the slot type is
// `%struct.T` rather than `%struct.T*` — the array holds the records
// themselves, `sizeof(T)` apart, exactly as a C array of that struct does.
// `a[i]` is then the `getelementptr` itself, with no load, and a write into a
// slot is an `llvm.memcpy` of the object. `inlineElementStruct` in
// `src/checker/program.ts` carries the rule.
//
// The lowerings are those of stage0's `src/codegen/emit/arrays.ts`: literals
// and `new Array` allocate a header and a block (or two entry-block allocas
// when the escape analysis proved the array does not outlive the function),
// `a[i]` bounds-checks and indexes, and `indexOf`, `includes` and `join` are
// emitted inline rather than added to `runtime.c`, which has a budget.
//
// The bounds check is `icmp ult i64 %idx, %len` and a branch to a cold block
// that calls `nish_panic_index` and never returns. Comparing *unsigned* makes a
// negative index fail too.

import { isSortInstance } from "../checker/arrays"
import { Instantiation } from "../checker/program"
import { ARRAY_HEADER_BYTES, HoistedHeader, isResizeCall } from "../analysis/attributes"
import {
  NO_RECORD,
  countedLoop,
  isAwait,
  isLocal,
  isBuiltinConversion,
  recordReaches,
  recordStoreType,
} from "../analysis/bounds"
import { numericLiteralValue, parseIntegerLiteral } from "../checker/constants"
import { Emitter, LoopTarget } from "./emit"
import { emitPanicTail, emitRangedStore } from "./builtins"
import {
  emitFloatArithmetic,
  withoutEquals,
  compoundIntegerOpcode,
  emitBitwiseCombine,
  emitIntBinary,
  floatText,
  isBitwiseAssignment,
} from "./ops"
import { cArrayField, isAssignmentOperator, isOptionalChain, isUncheckedAccess, unwrapParens } from "./util"
import { accessSuffix, byteFieldPointer } from "./c-fields"
import { placeAlign } from "../checker/c-layout"
import { emitDynEquality, emitDynUnword, emitDynWord } from "../features/dyn/emit"
import { emitWalk } from "../features/collections/emit"
import { declareMirror, elementTouched, storageNamed, touchElement } from "../features/module-storage/mirror"
import { RootTraces, rootTable } from "../features/module-storage/root"
import { emitChannelWalk } from "../features/parallel/emit"
import { isAtomicArrayConstructor, isChannelReader, isGuardedAccess } from "../features/parallel/parallel"
import { emitSliceCheck, emitStringWalk, guardKeep } from "./strings"
import { NUMBER_MODE_I32 } from "../checker/context"
import { internalErrorFor } from "../support/ice"
import { IRBlock, paramValue } from "./ir"
import { fillIsOverwritten } from "../analysis/fill-dead"
import { isArrayModule } from "../checker/std-modules"
import {
  BytesWalk,
  bytesKernelOf,
  JSON_PUT_F64_KERNEL,
  JSON_PUT_STRING_KERNEL,
} from "../features/simd/kernels"
import { Node, NodeKind, bindsHiddenReceiver } from "../syntax/nodes"
import { simdSuffix, simdTypeLane } from "../checker/nish-modules"
import {
  ConstInfo,
  elementLLVMType,
  elementStride,
  FieldInfo,
  inlineElementStruct,
  StructInfo,
} from "../checker/program"
import { Local, STORAGE_PARAM } from "../checker/symbols"
import { ARRAY_TYPE, EFFECT_WRITE } from "./runtime"
import { irEscapeByte, StringBuilder } from "../support/strings"
import { elementTbaa, headerTbaa, sliceTbaa } from "./tbaa"
import {
  accessAlign,
  ARRAY_STRUCT,
  intBits,
  isFloat,
  isInteger,
  isNarrowSigned,
  isNumeric,
  isUnsigned,
  T_BOOL,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_U32,
  T_U8,
  TypeTable,
} from "../checker/types"

const HEADER: string = ARRAY_STRUCT
const HEADER_PTR: string = "%struct.nish_array*"
/**
 * `, !nonnull !N, !dereferenceable !N, !align !N` for a load of an array value
 * out of a class field or an array slot, or `""` under
 * `--no-optimize-attributes` and for any type that is not an array (a nullable
 * array is `K_NULLABLE`, so it never gets here).
 *
 * The proof is the `K_ARRAY` parameter's in `paramAttributes` (src/analysis/attributes.ts): every array value points at a
 * full header, allocated by the arena or built by a literal. A slot holds only
 * such values, because nothing can put null in one: the checker refuses a read
 * of a field before the constructor assigns it, a method call or a use of
 * `this` before then, and a `new Array<T[]>(n)` that would zero-fill slots with
 * null. Two zero-filled `T[][]` stores are written in full before any read:
 * `parallelMap`'s result (`fillsEverySlot`) and `sortWith`'s scratch. The
 * callers leave out the slots whose bytes are not a header pointer of ours
 * alone: a `link` field (a 32-bit offset, decoded separately), an inline or
 * boxed fixed-length array field (no pointer slot, or one whose data is
 * null), a `declare class` layout that C writes and zero-fills, and an
 * interface field, whose record may be inline in element storage. Without
 * `!align` LLVM does not hoist the data
 * pointer's load out of a loop, so all three go together. A field load gets
 * them only for `this.field` written inside a loop, its condition included
 * (`loadField`'s `inLoop`, `Emitter.inLoopSource`): there the hoist keeps the
 * loop off the header. Elsewhere it only moved register pressure: a field read
 * through a local before a loop (`Inflater.huffman`'s `lt.entries`) let LICM
 * hoist the data pointer into a register the loop then spilled, and
 * straight-line `this.field` reads in the `bench/instructions.json` readers
 * rose instead of falling.
 */
export const arrayLoadFacts = (emitter: Emitter, type: i32): string => {
  if (!emitter.opts.optimizeAttributes || !emitter.table.isArray(type)) {
    return ""
  }
  const none = emitter.metadata("!{}")
  const bytes = emitter.metadata(`!{i64 ${ARRAY_HEADER_BYTES}}`)
  const align = emitter.metadata("!{i64 8}")
  return `, !nonnull ${none}, !dereferenceable ${bytes}, !align ${align}`
}

/** A boxed array field's member (`FieldInfo.boxed`): `len`, then `data`. */
export const SLICE_TYPE: string = "{ i64, i8* }"
const MEMSET: string = "llvm.memset.p0i8.i64"
const MEMCPY: string = "llvm.memcpy.p0i8.p0i8.i64"
const MEMMOVE: string = "llvm.memmove.p0i8.p0i8.i64"
/** The longest array `length` can count under `--number-mode i32`. */
const I32_MAX: i32 = 2147483647

/**
 * 2^62 bytes: a block no `malloc` can return, and small enough that the inline
 * allocator's rounding and offset sum cannot wrap on it. `new Array` keeps its
 * byte count under it (`newArrayLimit`), and a `join` too long to make asks for
 * exactly this much, so that the allocator's slow path fails it.
 */
const allocRefusedBytes = (): i64 => toI64(1) << toI64(62)

/**
 * WP15 section 2a: the record stored inline in this array's slots, or `null`
 * when a slot holds a value. `inlineElementStruct` in `src/checker/program.ts`
 * carries the rule and the two exclusions.
 */
const inlineStruct = (emitter: Emitter, elem: i32): StructInfo | null =>
  inlineElementStruct(emitter.program, emitter.table, elem)

/** Bytes from one element to the next: `sizeof` for an inline record, the value's size otherwise. */
const elementSize = (emitter: Emitter, elem: i32): i32 => elementStride(emitter.program, emitter.table, elem)

/**
 * The LLVM type of one slot: `%struct.P` inline, `i8` for a `boolean`, the
 * value type otherwise. A `boolean` is an `i1` everywhere else, but an `i1`
 * slot keeps LLVM's loop-idiom pass from making a clearing loop a `memset`
 * and the vectoriser from widening a loop over the slots, so its byte is
 * stored as the `i8` it already is in memory: `storeSlot` widens the value
 * and `loadSlot` narrows it back, and the bytes are 0 or 1 either way. A
 * `Dyn<I>` is stored as its one tagged word, which the same two make and
 * take apart.
 */
const slotType = (emitter: Emitter, elem: i32): string => {
  if (elem === T_BOOL) {
    return "i8"
  }
  return emitter.table.isDyn(elem)
    ? emitter.table.storedLlvmType(elem)
    : elementLLVMType(emitter.program, emitter.table, elem)
}

/**
 * Load the value in the slot at `ptr`: a `boolean`'s byte is narrowed to its
 * `i1`, and its `!range` says it holds 0 or 1, so the narrowing folds away
 * where the byte is used as a count.
 */
const loadSlot = (emitter: Emitter, ptr: string, elem: i32, attrs: string): string => {
  if (emitter.table.isDyn(elem)) {
    const word = emitter.fn.emitValue(`load i8*, i8** ${ptr}${emitter.alignSuffix(elem)}${attrs}`)
    return emitDynUnword(emitter, word, elem)
  }
  if (elem !== T_BOOL) {
    const ty = emitter.llvm(elem)
    return emitter.fn.emitValue(`load ${ty}, ${ty}* ${ptr}${emitter.alignSuffix(elem)}${attrs}`)
  }
  const range = emitter.metadata("!{i8 0, i8 2}")
  const byte = emitter.fn.emitValue(
    `load i8, i8* ${ptr}${emitter.alignSuffix(elem)}${attrs}, !range ${range}`
  )
  return emitter.fn.emitValue(`trunc i8 ${byte} to i1`)
}

/** Store `value` into the slot at `ptr`, a `boolean` widened to its byte (`slotType`). */
const storeSlot = (emitter: Emitter, ptr: string, elem: i32, value: string, attrs: string): void => {
  let ty = emitter.llvm(elem)
  let stored = value
  if (elem === T_BOOL) {
    ty = "i8"
    stored = emitter.fn.emitValue(`zext i1 ${value} to i8`)
  } else if (emitter.table.isDyn(elem)) {
    ty = "i8*"
    stored = emitDynWord(emitter, value, elem)
  }
  emitter.fn.emit(`store ${ty} ${stored}, ${ty}* ${ptr}${emitter.alignSuffix(elem)}${attrs}`)
}

// ---- Alias domains ------------------------------------------------------------------

/**
 * `, !alias.scope <this side>, !noalias <the other side>` for an access to an
 * array header (`wantHeader`) or to element data.
 *
 * An array's 24-byte header and the element buffer it points at never share a
 * byte, and telling LLVM so is what keeps the header out of the loop: without
 * it, `a[i] = v` might land on some array's `len` or `data`, so the header is
 * reloaded every iteration and neither LICM nor the vectoriser can run.
 * Measured at 1.6x on an element loop; the proof and the four allocation
 * shapes it covers are written out in stage0's `src/codegen/emit/arrays.ts`.
 */
const scopePair = (emitter: Emitter, wantHeader: boolean): string => {
  const domain = emitter.metadata(`!{!"nish array"}`)
  const header = emitter.metadata(`!{!"header", ${domain}}`)
  const element = emitter.metadata(`!{!"elements", ${domain}}`)
  const headerList = emitter.metadata(`!{${header}}`)
  const elementList = emitter.metadata(`!{${element}}`)
  // All five are interned on every call and in this order, so the nodes are
  // numbered alike whichever side asks first. One call answers both halves:
  // every header and element access in the program comes through here, and
  // interning the five twice per access was measurable in the compiler's own
  // peak arena.
  if (wantHeader) {
    return `, !alias.scope ${headerList}, !noalias ${elementList}`
  }
  return `, !alias.scope ${elementList}, !noalias ${headerList}`
}

/**
 * `, !alias.scope ..., !noalias ..., !tbaa ...` for a load or store of array
 * header field `index`. Both scope halves are needed: `alias.scope` alone says
 * only where the access is, and the `noalias` on the other side is what makes
 * it NoAlias with element data. The scopes say nothing about class fields,
 * which is what the `!tbaa` tag is for (`headerTbaa`).
 */
const headerAccess = (emitter: Emitter, index: i32): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  return `${scopePair(emitter, true)}${headerTbaa(emitter, index)}`
}

/** The same, for a load or store of array element data. */
const elementAccess = (emitter: Emitter): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  return scopePair(emitter, false)
}

/**
 * The same, for a load or store of one slot holding a value of `elem`, which
 * also carries the element's `!tbaa` tag so that the store is not read as a
 * clobber of the class field that holds the array (`elementTbaa`). Never for
 * an inline record's slot: that is a `memcpy` and takes `elementAccess` alone.
 */
const valueSlotAccess = (emitter: Emitter, elem: i32): string =>
  `${elementAccess(emitter)}${elementTbaa(emitter, elem)}`

// ---- Loop header hoisting (WP15 section 2c) ------------------------------------------

/**
 * A stable array location: the binding a property path is rooted at, and the
 * chain below it. `root` is `null` when the expression is not a shape a
 * preheader can stand in for -- a call, an element access, a reassignable
 * local -- because re-evaluating one of those could panic, allocate, or simply
 * answer something else, and none of that is a hoist.
 */
class ArrayPath {
  root: Local | null
  path: string
  /**
   * The type the chain *declares*, carried rather than looked up at the use
   * site because the two differ exactly where it matters. The checker records
   * the *narrowed* type for an identifier inside `if (h !== null)`, and a hoist
   * lifts the load to the preheader, which is outside that guard: taking the
   * narrowed answer would dereference a null `h` in a loop whose body never
   * runs.
   */
  type: i32

  constructor(root: Local | null, path: string, type: i32) {
    this.root = root
    this.path = path
    this.type = type
  }
}

/**
 * The array an expression denotes: the header pointer, plus the hoisted fields
 * when an enclosing loop lifted them. Every read of `len` or `data` goes
 * through `baseLength` / `baseData`, so a hoisted loop and an ordinary one
 * differ in one place rather than at every access.
 */
class ArrayBase {
  arr: string
  header: HoistedHeader | null
  /**
   * An inline field's class, object and field, whose slots sit at a constant
   * offset in the object, so element 0's address is known without reading
   * `data` (`inlineFieldBase`). `null` for every other array.
   */
  owner: StructInfo | null
  receiver: string
  field: FieldInfo | null
  /**
   * Whether `arr` is a boxed field's `{ i64, i8* }` inside its object rather
   * than a header (`FieldInfo.boxed`): `len` is member 0 and `data` member 1.
   */
  slice: boolean

  constructor(arr: string, header: HoistedHeader | null) {
    this.arr = arr
    this.header = header
    this.slice = false
    this.owner = null
    this.receiver = ""
    this.field = null
  }
}

/** One array a loop reads, and which header fields the loop asks for. */
class ArrayUse {
  expr: Node
  /** Narrowed here so that nothing downstream compares two nullable roots. */
  root: Local
  path: string
  len: boolean
  data: boolean

  constructor(expr: Node, root: Local, path: string, len: boolean, data: boolean) {
    this.expr = expr
    this.root = root
    this.path = path
    this.len = len
    this.data = data
  }
}

const NO_PATH = (): ArrayPath => new ArrayPath(null, "", -1)

/**
 * The location `expr` reads, or a path with a `null` root when `expr` is not
 * one this can stand in for.
 *
 * What qualifies is an identifier (or `this`) bound to a parameter or a
 * non-mutable local, optionally followed by property accesses: `src`, `h.xs`,
 * `this.state.atMostIndex`. Every link has to be a plain struct, because the
 * preheader load happens whether or not the body runs and a `T | null` narrowed
 * *inside* the loop would be dereferenced before its guard.
 */
const pathOf = (emitter: Emitter, expr: Node): ArrayPath => {
  const inner = unwrapParens(expr)
  if (inner.kind === NodeKind.Ident || inner.kind === NodeKind.This) {
    const local = emitter.program.nodeLocals[inner.id]
    if (local === null || (local.storage !== STORAGE_PARAM && local.mutable)) {
      return NO_PATH()
    }
    // `local.type` is what it was declared as, which is the answer a preheader
    // needs.
    return new ArrayPath(local, "", local.type)
  }
  if (inner.kind !== NodeKind.Member) {
    return NO_PATH()
  }
  const below = pathOf(emitter, inner.children[0])
  // A plain struct, declared: `T | null` is refused here whatever a guard
  // inside the loop narrowed it to. Anything with no struct to look the field
  // up in -- an imported module's name, a class named in a `new`, an enum --
  // falls out of the same test rather than needing a case of its own.
  if (below.root === null || !emitter.table.isStruct(below.type)) {
    return NO_PATH()
  }
  const info = emitter.program.structByType(below.type)
  if (info === null) {
    return NO_PATH()
  }
  const field = info.field(inner.text)
  if (field === null) {
    return NO_PATH()
  }
  return new ArrayPath(below.root, `${below.path}.${inner.text}`, field.type)
}

/** The hoisted header for `expr`, when an enclosing loop's preheader loaded one. */
const hoistedFor = (emitter: Emitter, expr: Node): HoistedHeader | null => {
  const headers = emitter.current.hoistedHeaders
  if (headers.length === 0) {
    return null
  }
  const path = pathOf(emitter, expr)
  const root = path.root
  if (root === null) {
    return null
  }
  let i = headers.length - 1
  while (i >= 0) {
    const found = headers[i]
    if (found.root === root && found.path === path.path) {
      return found
    }
    i = i - 1
  }
  return null
}

/** Lower the receiver of an element access or a `.length`, reusing a hoisted header where there is one. */
const emitArrayBase = (emitter: Emitter, expr: Node): ArrayBase => {
  const header = hoistedFor(emitter, expr)
  if (header !== null) {
    return new ArrayBase(header.arr, header)
  }
  const inline = inlineFieldBase(emitter, expr)
  if (inline !== null) {
    return inline
  }
  return new ArrayBase(emitter.emitExpression(expr), null)
}

/**
 * `emitArrayBase` for a use that does not touch the whole of `storage`, the
 * module storage `expr` names, or `null` for any other array: its `.length`,
 * which is in the header, and an element the caller touches itself.
 */
const emitTouchedBase = (emitter: Emitter, expr: Node, storage: ConstInfo | null): ArrayBase =>
  storage === null ? emitArrayBase(emitter, expr) : new ArrayBase(storageHeader(emitter, storage), null)

// ---- Inline array fields ----------------------------------------------------------

/**
 * The class and field `expr` reads when it is an array field stored inside its
 * object (`FieldInfo.inlineCapacity`, decided by `src/analysis/inline-arrays.ts`), or
 * `null`. The field is only ever indexed, asked its `.length` or assigned a
 * fresh array, so these three lowerings are the whole of what reaches it.
 */
const inlineField = (emitter: Emitter, expr: Node): FieldInfo | null => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Member) {
    return null
  }
  // Read the table rather than `typeOf`: `process.argv` is a member whose
  // receiver is no value and has no type.
  const recorded = emitter.program.nodeTypes[e.children[0].id]
  if (recorded < 0) {
    return null
  }
  const receiver = emitter.table.stripNull(recorded)
  if (!emitter.table.isStruct(receiver)) {
    return null
  }
  const info = emitter.program.structByType(receiver)
  if (info === null) {
    return null
  }
  const field = info.field(e.text)
  return field !== null && (field.inline() || field.boxed) ? field : null
}

/** The `%struct.<symbol>` a struct-typed expression points at. */
const inlineOwnerOf = (emitter: Emitter, expr: Node): StructInfo => {
  const info = emitter.program.structByType(emitter.table.stripNull(emitter.typeOf(expr)))
  if (info === null) {
    process.exit(internalErrorFor("emitter: an inline array field with no class", emitter.opts.json))
  }
  return info
}

/**
 * The header an inline field starts with, inside the object at `receiver`:
 * member 0 of the field's `{ %struct.nish_array, [K x T] }`. It is a
 * `%struct.nish_array*` like any other, and every read and write of it still
 * goes through `loadHeaderField` / `storeHeaderField`, which is what the
 * header's `!tbaa` argument needs.
 */
export const inlineHeaderPointer = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo
): string => {
  emitter.declareType(ARRAY_TYPE)
  const ty = `%struct.${info.symbol}`
  return emitter.fn.emitValue(
    `getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${field.index}, i32 0`
  )
}

/** Element 0 of an inline field, as an `i8*`: member 1 of the field, right after the header. */
const inlineDataPointer = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo
): string => {
  const ty = `%struct.${info.symbol}`
  const slot = emitter.llvm(emitter.table.refOf(field.type))
  const first = emitter.fn.emitValue(
    `getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${field.index}, i32 1, i64 0`
  )
  return emitter.fn.emitValue(`bitcast ${slot}* ${first} to i8*`)
}

/**
 * An inline field as an array base: its header's address, and its slots'
 * address known without a load. `data` points at those slots from the moment
 * the object is made (`initInlineArrays`) and nothing ever moves it — no
 * `push`, `pop` or runtime call is handed the field — so reading it would only
 * put back the dependent load the layout exists to remove.
 */
const inlineFieldBase = (emitter: Emitter, expr: Node): ArrayBase | null => {
  const field = inlineField(emitter, expr)
  if (field === null) {
    return null
  }
  const e = unwrapParens(expr)
  const info = inlineOwnerOf(emitter, e.children[0])
  const receiver = emitter.emitExpression(e.children[0])
  const arr = field.boxed
    ? slicePointer(emitter, info, receiver, field)
    : inlineHeaderPointer(emitter, info, receiver, field)
  const base = new ArrayBase(arr, null)
  base.slice = field.boxed
  base.owner = info
  base.receiver = receiver
  base.field = field
  return base
}

/**
 * Point every inline field of a fresh object at its own slots: `len` 0, `cap`
 * `K`, `data` the slots. Runs before the constructor, which is where the first
 * assignment is, so no header is ever read before it is whole.
 */
export const initInlineArrays = (emitter: Emitter, info: StructInfo, receiver: string): void => {
  for (const field of info.fields) {
    if (field.boxed) {
      const slice = slicePointer(emitter, info, receiver, field)
      storeSliceField(emitter, slice, 0, "0", "i64")
      storeSliceField(emitter, slice, 1, "null", "i8*")
    }
    if (field.inline()) {
      const header = inlineHeaderPointer(emitter, info, receiver, field)
      storeHeaderField(emitter, header, 0, "0", "i64")
      storeHeaderField(emitter, header, 1, `${field.inlineCapacity}`, "i64")
      storeHeaderField(emitter, header, 2, inlineDataPointer(emitter, info, receiver, field), "i8*")
    }
  }
}

/**
 * `x.f = e;` for an inline field: write the fresh array's elements into the
 * slots and its length into the header, which leaves the object exactly as if
 * it held `e` (`src/analysis/inline-arrays.ts` has why nobody can tell the
 * difference). The length is the one the checker proved `e` has.
 *
 *   - a literal stores its elements straight into the slots;
 *   - `new Array<T>(n)` zeroes `n` slots, as it would have zeroed its block;
 *   - a call makes its array as always, and the slots copy it.
 *
 * The receiver is evaluated first and the right-hand side second, as for any
 * field store.
 */
export const emitInlineArrayAssignment = (emitter: Emitter, expr: Node, field: FieldInfo): string => {
  const target = unwrapParens(expr.children[0])
  const info = inlineOwnerOf(emitter, target.children[0])
  const n = emitter.program.inlineAssignLength(expr)
  if (n < 0 || n > field.inlineCapacity) {
    process.exit(internalErrorFor(`emitter: no proven length for \`${field.name}\``, emitter.opts.json))
  }
  const elem = emitter.table.refOf(field.type)
  const size = elementSize(emitter, elem)
  const receiver = emitter.emitExpression(target.children[0])
  const rhs = unwrapParens(expr.children[1])
  const values: string[] = []
  let source = ""
  if (rhs.kind === NodeKind.Array) {
    for (const element of rhs.children) {
      values.push(emitter.emitExpression(element))
    }
  } else if (rhs.kind !== NodeKind.New) {
    source = emitter.emitExpression(rhs)
  }
  const header = inlineHeaderPointer(emitter, info, receiver, field)
  const data = n > 0 ? inlineDataPointer(emitter, info, receiver, field) : ""
  const ty = slotType(emitter, elem)
  if (rhs.kind === NodeKind.Array) {
    if (n > 0) {
      const typed = emitter.fn.emitValue(`bitcast i8* ${data} to ${ty}*`)
      let i = 0
      for (const value of values) {
        const slot = emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${typed}, i64 ${i}`)
        storeElement(emitter, slot, elem, value)
        i = i + 1
      }
    }
  } else if (n > 0) {
    const a = emitter.opts.optimizeAttributes ? "align 8 " : ""
    if (rhs.kind === NodeKind.New) {
      emitter.declare(`declare void @${MEMSET}(i8* nocapture writeonly, i8, i64, i1 immarg)`)
      emitter.fn.emit(
        `call void @${MEMSET}(i8* ${a}${data}, i8 0, i64 ${n * size}, i1 false)${elementAccess(emitter)}`
      )
    } else {
      const from = loadHeaderField(emitter, source, 2, "i8*")
      emitter.declare(
        `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
      )
      emitter.fn.emit(
        `call void @${MEMCPY}(i8* ${a}${data}, i8* ${a}${from}, i64 ${n * size}, i1 false)${elementAccess(emitter)}`
      )
    }
  }
  storeHeaderField(emitter, header, 0, `${n}`, "i64")
  return header
}

// ---- Boxed array fields ---------------------------------------------------------------

/**
 * A boxed field's `{ i64, i8* }` inside the object at `receiver`
 * (`FieldInfo.boxed`): the `len` and `data` a header would hold, without the
 * header, whose `cap` nobody can ask for since nothing ever grows the field.
 */
const slicePointer = (emitter: Emitter, info: StructInfo, receiver: string, field: FieldInfo): string => {
  const ty = `%struct.${info.symbol}`
  return emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${field.index}`)
}

/** `, !alias.scope ..., !noalias ..., !tbaa ...` for slice member `index`: header traffic, not element data. */
const sliceAccess = (emitter: Emitter, index: i32): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  return `${scopePair(emitter, true)}${sliceTbaa(emitter, index)}`
}

const sliceFieldPointer = (emitter: Emitter, slice: string, index: i32): string =>
  emitter.fn.emitValue(`getelementptr inbounds ${SLICE_TYPE}, ${SLICE_TYPE}* ${slice}, i32 0, i32 ${index}`)

const loadSliceField = (emitter: Emitter, slice: string, index: i32, type: string): string => {
  const ptr = sliceFieldPointer(emitter, slice, index)
  return emitter.fn.emitValue(
    `load ${type}, ${type}* ${ptr}${emitter.align8()}${sliceAccess(emitter, index)}`
  )
}

const storeSliceField = (emitter: Emitter, slice: string, index: i32, value: string, type: string): void => {
  const ptr = sliceFieldPointer(emitter, slice, index)
  emitter.fn.emit(`store ${type} ${value}, ${type}* ${ptr}${emitter.align8()}${sliceAccess(emitter, index)}`)
}

/**
 * `x.f = e;` for a boxed field: the fresh array's `len` and `data` go into
 * the object, and no header is made for it.
 *
 *   - a literal allocates its block and stores its elements there;
 *   - `new Array<T>(n)` checks `n` as it always does, then allocates and
 *     zeroes the block;
 *   - a call makes its array as always, and the slice takes that header's
 *     `len` and `data`. The array is fresh, so nobody else holds the header.
 *
 * The receiver is evaluated first and the right-hand side second, as for any
 * field store.
 */
export const emitBoxedArrayAssignment = (emitter: Emitter, expr: Node, field: FieldInfo): string => {
  const target = unwrapParens(expr.children[0])
  const info = inlineOwnerOf(emitter, target.children[0])
  const elem = emitter.table.refOf(field.type)
  const size = elementSize(emitter, elem)
  const ty = slotType(emitter, elem)
  const receiver = emitter.emitExpression(target.children[0])
  const rhs = unwrapParens(expr.children[1])
  let len = ""
  let data = ""
  if (rhs.kind === NodeKind.Array) {
    const values: string[] = []
    for (const element of rhs.children) {
      values.push(emitter.emitExpression(element))
    }
    const n = values.length
    len = `${n}`
    data = n === 0 ? "null" : emitData(emitter, rhs, elem, -1, `${n * size}`)
    if (n > 0) {
      const typed = emitter.fn.emitValue(`bitcast i8* ${data} to ${ty}*`)
      let i = 0
      for (const value of values) {
        const slot = emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${typed}, i64 ${i}`)
        storeElement(emitter, slot, elem, value)
        i = i + 1
      }
    }
  } else if (rhs.kind === NodeKind.New) {
    len = emitNewArrayLength(emitter, rhs, size)
    const bytes = size === 1 ? len : emitter.fn.emitValue(`mul i64 ${len}, ${size}`)
    data = emitData(emitter, rhs, elem, -1, bytes)
    emitter.declare(`declare void @${MEMSET}(i8* nocapture writeonly, i8, i64, i1 immarg)`)
    const dataArg = emitter.opts.optimizeAttributes ? `i8* align 8 ${data}` : `i8* ${data}`
    emitter.fn.emit(`call void @${MEMSET}(${dataArg}, i8 0, i64 ${bytes}, i1 false)${elementAccess(emitter)}`)
  } else {
    const source = emitter.emitExpression(rhs)
    len = loadHeaderField(emitter, source, 0, "i64")
    data = loadHeaderField(emitter, source, 2, "i8*")
  }
  const slice = slicePointer(emitter, info, receiver, field)
  storeSliceField(emitter, slice, 0, len, "i64")
  storeSliceField(emitter, slice, 1, data, "i8*")
  return slice
}

/** The array's `len`: the preheader's value inside a hoisted loop, a fresh load outside one. */
const baseLength = (emitter: Emitter, base: ArrayBase): string => {
  const header = base.header
  if (header !== null) {
    return header.len
  }
  if (base.slice) {
    return loadSliceField(emitter, base.arr, 0, "i64")
  }
  return loadHeaderField(emitter, base.arr, 0, "i64")
}

/** The array's `data`, on the same terms as `baseLength`, and never loaded for an inline field. */
const baseData = (emitter: Emitter, base: ArrayBase): string => {
  const header = base.header
  if (header !== null) {
    return header.data
  }
  if (base.slice) {
    return loadSliceField(emitter, base.arr, 1, "i8*")
  }
  const owner = base.owner
  const field = base.field
  if (owner !== null && field !== null) {
    return inlineDataPointer(emitter, owner, base.receiver, field)
  }
  return loadHeaderField(emitter, base.arr, 2, "i8*")
}

/**
 * Whether evaluating `node` can move an array header, which is the whole of
 * what a hoisted `len` and `data` depend on, and what a compound element store
 * re-checks its slot against once its right side has run (CG-10).
 *
 * Four things can: a `push`, a `pop` or a `spawnPiped` (or
 * `spawnPipedWithin`) written in it
 * (`isResizeCall`), a call to a user function the fixpoint says grows an array
 * (`FunctionFacts.resizesArray`), a `new` of a class whose constructor it
 * says the same of (CG-11), and an `await`, where another task runs. No other builtin can -- those three are the only
 * builtins that reach a user array's header and all are caught in the first
 * place -- and an element store cannot
 * either, which is the reason the fact is not `writesThrough`: a loop that
 * writes `dst[i]` is exactly the loop this is for.
 *
 * A callee with no facts is treated as growing one, so an unanalysed program
 * hoists nothing rather than hoisting wrongly. The attribute pass answers a
 * coarser form of the question before the fixpoint exists (`callsAnything` in
 * `src/analysis/attributes.ts`), and must stay a superset of this.
 */
const mayResize = (emitter: Emitter, node: Node): boolean => {
  if (callMayResize(emitter, node)) {
    return true
  }
  for (const child of node.children) {
    if (mayResize(emitter, child)) {
      return true
    }
  }
  return false
}

/**
 * `node` itself, not its operands, is a `push`, a `pop`, or a call or a `new`
 * the fixpoint says may grow an array.
 */
const callMayResize = (emitter: Emitter, node: Node): boolean => {
  // An `await` lets any other task run, and one holding the same array may
  // push to it or pop it before this one resumes.
  if (isResizeCall(emitter.program, emitter.table, node) || isAwait(node)) {
    return true
  }
  // A `new` holds its class's constructor, and a class with none stores
  // constants only; `new Array` holds nothing.
  if (node.kind === NodeKind.Call || node.kind === NodeKind.New) {
    const callee = emitter.program.nodeCallees[node.id]
    if (callee !== null) {
      const facts = emitter.facts.get(callee.name)
      if (facts === null || facts.resizesArray) {
        return true
      }
    }
  }
  return false
}

/**
 * Collect the field names `loop` stores to into `names` and the records it
 * stores whole into `records`, and answer whether it can store to a field it
 * can neither name nor place -- a `new`, or a call to a user function that
 * writes memory.
 *
 * An element store into an array of inline records rewrites a record in place
 * and every field of it with no name written, but only a record of that type
 * (`recordStoreType` in `src/analysis/bounds.ts`, the rule the bounds proof drops its
 * path facts by), so it is collected rather than folded into the answer: a
 * path read entirely off classes keeps its hoist (`pathHoldsRecord`).
 *
 * A hoisted `h.xs` is a field load lifted into the preheader, so it stands only
 * while nothing in the loop puts a different array in that field. A store to a
 * field of *another* name cannot, whatever it aliases, which is why the names
 * are collected rather than a single flag: a loop that advances `this.pos` may
 * still hoist `this.source`.
 *
 * `effect === EFFECT_WRITE` is a blunt instrument for the calls -- it is also
 * true of a callee that only allocates -- and a narrower "writes a field" fact
 * would let more loops through. It is the fact that exists today, and being too
 * careful here costs a hoist rather than an answer.
 */
const storedFields = (emitter: Emitter, node: Node, names: string[], records: i32[]): boolean => {
  let opaque = false
  if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    const target = unwrapParens(node.children[0])
    if (target.kind === NodeKind.Member && names.indexOf(target.text) < 0) {
      names.push(target.text)
    }
    if (target.kind === NodeKind.Index) {
      // A record rewritten in place, every field of it unnamed (#180).
      const stored = recordStoreType(emitter.program, emitter.table, target)
      if (stored !== NO_RECORD && records.indexOf(stored) < 0) {
        records.push(stored)
      }
    }
  } else if (node.kind === NodeKind.Unary) {
    const target = unwrapParens(node.children[0])
    if (target.kind === NodeKind.Member && names.indexOf(target.text) < 0) {
      names.push(target.text)
    }
  } else if (node.kind === NodeKind.New) {
    opaque = true // the constructor stores fields, and not only its own
  } else if (node.kind === NodeKind.Call) {
    const callee = emitter.program.nodeCallees[node.id]
    if (callee !== null) {
      const facts = emitter.facts.get(callee.name)
      if (facts === null || facts.effect === EFFECT_WRITE) {
        opaque = true
      }
    }
  }
  for (const child of node.children) {
    if (storedFields(emitter, child, names, records)) {
      opaque = true
    }
  }
  return opaque
}

/**
 * Every local `loop` declares: a path rooted at one of them cannot be lifted
 * above its declaration. A pattern's names (`const [a, b] = await
 * awaitAll(...)`) are declared too, but their locals sit on the names, not on
 * the declaration: #1326 lifted an `a[0]` above the `awaitAll` that binds `a`.
 */
const localsDeclaredIn = (emitter: Emitter, node: Node, out: Local[]): void => {
  const local: Local | null = node.kind === NodeKind.VarDecl ? emitter.program.nodeLocals[node.id] : null
  if (local !== null) {
    out.push(local)
  }
  if (node.kind === NodeKind.BindingPattern) {
    for (const name of node.children) {
      const bound = emitter.program.nodeLocals[name.id]
      if (bound !== null) {
        out.push(bound)
      }
    }
  }
  for (const child of node.children) {
    localsDeclaredIn(emitter, child, out)
  }
}

/** Record one array receiver, merging with an earlier use of the same location. */
const noteArrayUse = (emitter: Emitter, expr: Node, len: boolean, data: boolean, out: ArrayUse[]): void => {
  const path = pathOf(emitter, expr)
  const root = path.root
  // Again the declared type: an `i32[] | null` narrowed inside the loop is
  // still nullable where the preheader would read its header.
  if (root === null || !emitter.table.isArray(path.type)) {
    return
  }
  for (const found of out) {
    if (found.root === root && found.path === path.path) {
      found.len = found.len || len
      found.data = found.data || data
      return
    }
  }
  out.push(new ArrayUse(expr, root, path.path, len, data))
}

/**
 * `nish:simd`'s `load…(xs, i)` or `store(v, xs, i)`, the calls that lower
 * through `emitVectorAccess`: the array is the second argument from the end.
 * The test is `isSimdAccess`'s in `src/features/simd/simd.ts`, which imports this file. They
 * are only reachable by import, so the checker's record of the imported name
 * is the whole test: a local `store` closure has none.
 */
const isVectorAccess = (emitter: Emitter, call: Node): boolean => {
  if (call.kind !== NodeKind.Call || call.children[1].children.length < 2) {
    return false
  }
  const name = emitter.program.nodeBuiltins[call.id]
  return name === "store" || simdTypeLane(simdSuffix(name, "load")).length > 0
}

/**
 * Collect the array receivers `loop` reads through, one entry per distinct
 * location, with whether the loop needs that array's `len` (a `.length` read or
 * a bounds check) and its `data` (any element access).
 *
 * Nested loops are walked too: their preheaders sit inside this one, so an
 * array both of them read is better hoisted here, and an array only the inner
 * loop reads is hoisted by the inner loop's own scope.
 */
const arrayUses = (emitter: Emitter, node: Node, out: ArrayUse[]): void => {
  // WP29: an arrow argument's body is a function of its own, whose parameters
  // do not exist in this one, so nothing it reads can be hoisted here.
  if (node.kind === NodeKind.Arrow) {
    return
  }
  if (
    node.kind === NodeKind.Index &&
    cArrayField(emitter.program, emitter.table, node.children[0]) !== null
  ) {
    // A fixed-length array field has no header to hoist: its length is the
    // constant `N` and its elements sit inside the object.
  } else if (node.kind === NodeKind.Index) {
    // A proven index reads no length (`emitBoundsCheck` skips the check), so
    // asking for one here would put a load in the preheader the loop never
    // uses. The proof is read in both places or in neither.
    const needsLen = !emitter.program.nodeProvenIndex[node.id]
    noteArrayUse(emitter, node.children[0], needsLen, true, out)
  } else if (isUncheckedAccess(emitter.program, node)) {
    noteArrayUse(emitter, node.children[1].children[0], false, true, out)
  } else if (isVectorAccess(emitter, node)) {
    // `emitVectorAccess` checks against `len` and reads `data`, so it asks for
    // both. Unasked, an inner loop that also reads `.length` lifted a header
    // with no `data`, and the load took that empty value as its pointer.
    const args = node.children[1].children
    noteArrayUse(emitter, args[args.length - 2], true, true, out)
  } else if (node.kind === NodeKind.Member && node.text === "length") {
    noteArrayUse(emitter, node.children[0], true, false, out)
  }
  for (const child of node.children) {
    arrayUses(emitter, child, out)
  }
}

/**
 * Whether a whole-record store the loop makes can rewrite a link of a path:
 * some field of it is read off a holder declared as a record type the loop
 * stores whole (`recordReaches`, shared with the bounds proof). The root's own
 * type counts, since `const r = rs[0]` is a view into `rs`; a class never does.
 */
const pathHoldsRecord = (emitter: Emitter, expr: Node, records: i32[]): boolean => {
  if (records.length === 0) {
    return false
  }
  let link = unwrapParens(expr)
  while (link.kind === NodeKind.Member) {
    const holder = pathOf(emitter, link.children[0]).type
    for (const stored of records) {
      if (recordReaches(stored, holder)) {
        return true
      }
    }
    link = unwrapParens(link.children[0])
  }
  return false
}

/** Whether any link of a path names a field the loop stores to. */
const pathIsShadowed = (expr: Node, names: string[]): boolean => {
  let link = unwrapParens(expr)
  while (link.kind === NodeKind.Member) {
    if (names.indexOf(link.text) >= 0) {
      return true
    }
    link = unwrapParens(link.children[0])
  }
  return false
}

/**
 * Lift every array header `loop` reads into the block being emitted, which is
 * the loop's preheader, and open a scope so the loop body reads them back.
 *
 * `emit-control.ts` calls this with the branch into the loop head not yet
 * written, so what this emits lands in the block that dominates the whole loop
 * and runs once. `closeHeaderScope` closes it.
 *
 * The point of lifting `len` rather than only the header pointer is the whole
 * of section 2c's criterion: a loop over an array in a class field reads the
 * length *twice*, once for the `while` condition and once for the bounds check,
 * and those are two loads of one address that GVN is not obliged to merge. One
 * `len` here is one value in both places by construction.
 */
export const openHeaderScope = (emitter: Emitter, loop: Node): void => {
  const facts = emitter.current
  facts.hoistedScopeStarts.push(facts.hoistedHeaders.length)
  if (!emitter.opts.optimizeAttributes || mayResize(emitter, loop)) {
    return
  }
  const uses: ArrayUse[] = []
  arrayUses(emitter, loop, uses)
  if (uses.length === 0) {
    return
  }
  const names: string[] = []
  const records: i32[] = []
  const opaque = storedFields(emitter, loop, names, records)
  const declared: Local[] = []
  localsDeclaredIn(emitter, loop, declared)
  for (const use of uses) {
    const root = use.root
    let skip = false
    for (const local of declared) {
      if (local === root) {
        skip = true // declared inside the loop: no value to lift
      }
    }
    if (use.path.length > 0) {
      // A property path, so the field loads move too and have to be stable.
      if (opaque || pathIsShadowed(use.expr, names) || pathHoldsRecord(emitter, use.expr, records)) {
        skip = true
      }
    }
    if (skip) {
      continue
    }
    emitter.declareType(ARRAY_TYPE)
    // An inline field lifts its header's address and its slots' address, and
    // loads only `len`: `data` is where the slots are (`inlineFieldBase`).
    const inline = inlineFieldBase(emitter, use.expr)
    const arr = inline !== null ? inline.arr : emitter.emitExpression(use.expr)
    // An array's header is `dereferenceable(24)` wherever one is reachable, so
    // both loads are safe in a preheader the body may never leave. The unused
    // one is not emitted: a loop that only reads `.length` should not grow a
    // `data` load it never asks for.
    let len = ""
    if (use.len) {
      len = inline !== null ? baseLength(emitter, inline) : loadHeaderField(emitter, arr, 0, "i64")
    }
    let data = ""
    if (use.data) {
      data = inline !== null ? baseData(emitter, inline) : loadHeaderField(emitter, arr, 2, "i8*")
    }
    facts.hoistedHeaders.push(new HoistedHeader(root, use.path, arr, len, data))
  }
  emitIndexGuards(emitter, loop, facts.hoistedScopeStarts[facts.hoistedScopeStarts.length - 1])
}

/** Every `a[v]` in `node` whose index is the local `counter`, passing over what is emitted as a function of its own. */
const collectCounterIndexes = (emitter: Emitter, node: Node, counter: Local, out: Node[]): void => {
  if (node.kind === NodeKind.Arrow || node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Class) {
    return
  }
  if (
    node.kind === NodeKind.Index &&
    !emitter.program.nodeProvenIndex[node.id] &&
    isLocal(emitter.program.nodeLocals[unwrapParens(node.children[1]).id], counter)
  ) {
    out.push(node)
  }
  for (const child of node.children) {
    collectCounterIndexes(emitter, child, counter, out)
  }
}

/** `value`, an `i32` or `i64` typed `type`, as an `i64`. */
const widenIndex = (emitter: Emitter, value: string, type: i32): string =>
  type === T_I64 ? value : emitter.fn.emitValue(`sext i32 ${value} to i64`)

/**
 * The early index test of a counted `for` loop (`countedLoop` in
 * `src/analysis/bounds.ts`), emitted in its preheader after `openHeaderScope` has
 * lifted the lengths: for each lifted array the body indexes by the counter,
 * an `i1` that is set when the counter may leave `0 ..< len` in the body --
 * it starts below zero, its step is below zero, or the limit reaches `len`.
 * Each such `a[v]` registers it like a guarded addition (`emitAddGuards`),
 * and `emitBoundsCheck` passes the access when it is clear or `v < len`
 * holds: the check is still there, and still panics with the same index and
 * length, in a loop the test cannot vouch for.
 *
 * The test is the same on every iteration, so loop unswitching splits the
 * loop on it, and the copy that runs when it is clear has no exit but its
 * condition: the vectoriser sees a countable loop. The entries go when
 * `emitFor` releases its guards, which is why only a `for` gets them.
 */
const emitIndexGuards = (emitter: Emitter, loop: Node, start: i32): void => {
  const headers = emitter.current.hoistedHeaders
  if (loop.kind !== NodeKind.For || start < 0 || headers.length === start) {
    return
  }
  const counted = countedLoop(emitter.program, loop)
  // A unit-step `v < L` loop is left alone: LLVM already counts its plain
  // `v <u len` exit and folds it into the trip count, which the guard's
  // branch would hide from it (arr_sum's loop vectorises only without one).
  if (counted === null || (!counted.inclusive && counted.step === null)) {
    return
  }
  const sites: Node[] = []
  collectCounterIndexes(emitter, loop.children[3], counted.counter, sites)
  if (sites.length === 0) {
    return
  }
  const fn = emitter.fn
  const type = counted.counter.type
  const first = widenIndex(emitter, emitter.emitExpression(counted.counterRead), type)
  let below = fn.emitValue(`icmp slt i64 ${first}, 0`)
  const stepNode = counted.step
  if (stepNode !== null) {
    const step = widenIndex(emitter, emitter.emitExpression(stepNode), type)
    below = fn.emitValue(`or i1 ${below}, ${fn.emitValue(`icmp slt i64 ${step}, 0`)}`)
  }
  const limit = widenIndex(emitter, emitter.emitExpression(counted.limit), type)
  const reach = counted.inclusive ? "sge" : "sgt"
  for (let k = start; k < headers.length; k++) {
    const header = headers[k]
    if (header.len === "") {
      continue
    }
    let may = ""
    for (const site of sites) {
      const path = pathOf(emitter, site.children[0])
      if (!isLocal(path.root, header.root) || path.path !== header.path) {
        continue
      }
      if (may === "") {
        may = fn.emitValue(`or i1 ${below}, ${fn.emitValue(`icmp ${reach} i64 ${limit}, ${header.len}`)}`)
      }
      emitter.addGuardNodes.push(site.id)
      emitter.addGuardFlags.push(may)
      emitter.addGuardFns.push(fn)
    }
  }
}

/** The `i1` `emitIndexGuards` registered for the access `site` in the function being emitted, or the empty string. */
const indexGuardOf = (emitter: Emitter, site: Node): string => {
  let k = emitter.addGuardNodes.length - 1
  while (k >= 0) {
    if (emitter.addGuardNodes[k] === site.id && emitter.addGuardFns[k] === emitter.fn) {
      return emitter.addGuardFlags[k]
    }
    k = k - 1
  }
  return ""
}

/** Close the innermost scope `openHeaderScope` opened. */
export const closeHeaderScope = (emitter: Emitter): void => {
  const facts = emitter.current
  const starts = facts.hoistedScopeStarts
  if (starts.length === 0) {
    return
  }
  const start = starts[starts.length - 1]
  starts.pop()
  while (facts.hoistedHeaders.length > start) {
    facts.hoistedHeaders.pop()
  }
}

// ---- Header access ------------------------------------------------------------------

/** Address of header field `index` (0 len, 1 cap, 2 data). */
const headerFieldPointer = (emitter: Emitter, arr: string, index: i32): string =>
  emitter.fn.emitValue(`getelementptr inbounds ${HEADER}, ${HEADER_PTR} ${arr}, i64 0, i32 ${index}`)

/** Load header field `index`, in the header alias domain. */
const loadHeaderField = (emitter: Emitter, arr: string, index: i32, type: string): string => {
  const ptr = headerFieldPointer(emitter, arr, index)
  return emitter.fn.emitValue(
    `load ${type}, ${type}* ${ptr}${emitter.align8()}${headerAccess(emitter, index)}`
  )
}

/** Store `value` into header field `index`, in the header alias domain. */
export const storeHeaderField = (
  emitter: Emitter,
  arr: string,
  index: i32,
  value: string,
  type: string
): void => {
  const ptr = headerFieldPointer(emitter, arr, index)
  emitter.fn.emit(`store ${type} ${value}, ${type}* ${ptr}${emitter.align8()}${headerAccess(emitter, index)}`)
}

export const loadLength = (emitter: Emitter, arr: string): string => loadHeaderField(emitter, arr, 0, "i64")

/** The array's element buffer, `data`, in the header alias domain as `loadLength` is. */
export const loadData = (emitter: Emitter, arr: string): string => loadHeaderField(emitter, arr, 2, "i8*")

/**
 * Address of element `idx` (an i64 value) of `arr`, as a `<slot type>*`. For
 * an inline record the slot type is the struct itself, so this *is* the
 * element's value: the GEP strides by `sizeof` and lands on the object.
 */
const elementPointer = (emitter: Emitter, base: ArrayBase, elem: i32, idx: string): string => {
  const ty = slotType(emitter, elem)
  const data = baseData(emitter, base)
  const typed = emitter.fn.emitValue(`bitcast i8* ${data} to ${ty}*`)
  return emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${typed}, i64 ${idx}`)
}

/**
 * Read element `idx`: the slot's value, or — for an inline record — the slot's
 * *address*, which is what a struct value is everywhere else in the emitter.
 */
const loadElement = (emitter: Emitter, base: ArrayBase, elem: i32, idx: string): string => {
  const slot = elementPointer(emitter, base, elem, idx)
  if (inlineStruct(emitter, elem) !== null) {
    return slot
  }
  return loadSlot(emitter, slot, elem, `${valueSlotAccess(emitter, elem)}${arrayLoadFacts(emitter, elem)}`)
}

/**
 * Write `value` into the slot at `ptr`. For an inline record that is a copy of
 * the object's bytes: the array owns its storage, so a struct entering it is
 * duplicated into the slot rather than referenced from it. `llvm.memcpy` wants
 * the ranges equal or disjoint, and two whole objects of one class always are.
 */
const storeElement = (emitter: Emitter, ptr: string, elem: i32, value: string): void => {
  const info = inlineStruct(emitter, elem)
  if (info === null) {
    storeSlot(emitter, ptr, elem, value, valueSlotAccess(emitter, elem))
    return
  }
  const ty = `%struct.${info.symbol}`
  emitter.declare(
    `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
  )
  const dst = emitter.fn.emitValue(`bitcast ${ty}* ${ptr} to i8*`)
  const src = emitter.fn.emitValue(`bitcast ${ty}* ${value} to i8*`)
  const a = emitter.opts.optimizeAttributes ? `align ${accessAlign(info.align)} ` : ""
  emitter.fn.emit(
    `call void @${MEMCPY}(i8* ${a}${dst}, i8* ${a}${src}, i64 ${info.size}, i1 false)${elementAccess(emitter)}`
  )
}

/**
 * Lower a numeric expression and widen it to i64: `sext` from a signed
 * integer, `zext` from an unsigned one (which is what keeps a `u32` index
 * above `INT_MAX` from becoming a negative i64 and failing the unsigned bounds
 * compare), `fptosi` from double (truncates).
 */
export const emitIndex = (emitter: Emitter, expr: Node): string => {
  const type = emitter.typeOf(expr)
  const literal = unwrapParens(expr)
  // Fold the widening of a constant index. The `i32` truncation is the one the
  // checker already allows for; an i64 or unsigned literal is exact as written.
  if (literal.kind === NodeKind.Number && !isFloat(type)) {
    const value = parseIntegerLiteral(literal.text)
    return type === T_I32 ? `${toI32(value)}` : `${value}`
  }
  const value = emitter.emitExpression(expr)
  const ty = emitter.llvm(type)
  if (ty === "i64") {
    return value
  }
  if (isFloat(type)) {
    return emitter.fn.emitValue(`fptosi ${ty} ${value} to i64`)
  }
  return emitter.fn.emitValue(`${isUnsigned(type) ? "zext" : "sext"} ${ty} ${value} to i64`)
}

/** Convert an i64 length back to the `number` type the checker recorded for `expr`. */
export const emitNumberFromI64 = (emitter: Emitter, value: string, expr: Node): string => {
  if (emitter.typeOf(expr) === T_F64) {
    return emitter.fn.emitValue(`sitofp i64 ${value} to double`)
  }
  return emitter.fn.emitValue(`trunc i64 ${value} to i32`)
}

/**
 * `idx < len` (unsigned) or a branch to a cold block that panics and never
 * returns. `len` is a value rather than an array, so `s.charCodeAt(i)` shares
 * this one check, this one panic and this one message.
 */
export const emitRangeCheck = (emitter: Emitter, idx: string, len: string): void => {
  emitGuardedRangeCheck(emitter, idx, len, "")
}

/**
 * `emitRangeCheck` behind a branch on `may` (an `i1`, or the empty string for
 * none): the early index test of `emitIndexGuards`. A clear flag goes straight
 * to the ok block and a set one runs the full check, so no check is dropped;
 * a branch, unlike an `or` of the two tests, lets LLVM unswitch the loop on
 * the flag and count the clear copy.
 */
const emitGuardedRangeCheck = (emitter: Emitter, idx: string, len: string, may: string): void => {
  const fn = emitter.fn
  const failBlock = fn.newBlock("bounds.fail")
  const okBlock = fn.newBlock("bounds.ok")
  if (may !== "") {
    const testBlock = fn.newBlock("bounds.test")
    fn.emit(`br i1 ${may}, label %${testBlock.label}, label %${okBlock.label}`)
    fn.placeBlock(testBlock)
  }
  const inRange = fn.emitValue(`icmp ult i64 ${idx}, ${len}`)
  fn.emit(`br i1 ${inRange}, label %${okBlock.label}, label %${failBlock.label}`)
  fn.placeBlock(failBlock)
  fn.emit(`call void ${emitter.useRuntime("nish_panic_index")}(i64 ${idx}, i64 ${len})`)
  fn.emit("unreachable")
  fn.placeBlock(okBlock)
}

/**
 * The bounds check of `a[i]`: the array's length, then the shared range check.
 * `site` is the access node, which is how the checker's proof is looked up —
 * a proven access loads no length at all, so the header read goes with the
 * compare rather than being left behind for LICM to hoist. A proof removes
 * one check and the safety is unchanged (WP15 §2.1/§2.2, `src/analysis/bounds.ts`).
 */
const emitBoundsCheck = (emitter: Emitter, base: ArrayBase, idx: string, site: Node): void => {
  if (emitter.program.nodeProvenIndex[site.id]) {
    return
  }
  const may = base.header !== null ? indexGuardOf(emitter, site) : ""
  emitGuardedRangeCheck(emitter, idx, baseLength(emitter, base), may)
}

/**
 * Address of element `idx` (an i64 value) of the array field `field` of the
 * object at `receiver`, whose class is `info`, once `idx` is checked against
 * the array's length as `a[i]`'s is: an atomic array's method reaches its
 * element through this (`emitAtomicBody`). A plain field's header is `arr`,
 * which the caller loaded; a boxed or inline one is read in place, as
 * `inlineFieldBase` reads it.
 */
export const checkedFieldElement = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  arr: string,
  idx: string
): string => {
  emitter.declareType(ARRAY_TYPE)
  let base = new ArrayBase(arr, null)
  if (field.boxed || field.inline()) {
    base = new ArrayBase(
      field.boxed
        ? slicePointer(emitter, info, receiver, field)
        : inlineHeaderPointer(emitter, info, receiver, field),
      null
    )
    base.slice = field.boxed
    base.owner = info
    base.receiver = receiver
    base.field = field
  }
  emitRangeCheck(emitter, idx, baseLength(emitter, base))
  return elementPointer(emitter, base, emitter.table.refOf(field.type), idx)
}

/** A header's 24 bytes from the arena, its fields not yet stored. */
const arenaHeader = (emitter: Emitter): string => {
  const raw = emitter.fn.emitValue(
    `call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${ARRAY_HEADER_BYTES})`
  )
  return emitter.fn.emitValue(`bitcast i8* ${raw} to ${HEADER_PTR}`)
}

/**
 * Allocate a header with `len = cap = n`; `data` is stored by `storeData`.
 * Answers the `%struct.nish_array*`: an alloca when `site` is on the stack.
 */
const emitHeader = (emitter: Emitter, n: string, site: Node): string => {
  emitter.declareType(ARRAY_TYPE)
  let arr = ""
  if (emitter.isStackSite(site)) {
    arr = emitter.fn.emitAlloca("arr.hdr", HEADER, 8)
  } else {
    arr = arenaHeader(emitter)
  }
  storeHeaderField(emitter, arr, 0, n, "i64")
  storeHeaderField(emitter, arr, 1, n, "i64")
  return arr
}

/**
 * The non-negative integer a literal length denotes, or -1 for anything else.
 * It lives here rather than in `escape.ts`, which is the phase that *asks* it
 * whether a `new Array` site can be a stack slot, so that the module graph
 * reads the way stage0's does (stage0's `src/codegen/emit/arrays.ts`, where the reverse
 * import would close an ESM cycle). Both callers have to agree: the analysis
 * decides the site is stackable from the literal and the emitter types the
 * slot `[n x T]` from it.
 */
export const literalLength = (expr: Node): i32 => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Number) {
    return -1
  }
  const n: f64 = numericLiteralValue(e.text)
  if (n !== Math.floor(n) || n < 0.0) {
    return -1
  }
  return toI32(n)
}

/**
 * Element storage as an `i8*`: `[count x T]` on the stack when `site` is a
 * stack allocation (the count is then a literal), else `bytes` from the arena.
 * A `count` of -1 means the length is not a literal.
 */
const emitData = (emitter: Emitter, site: Node, elem: i32, count: i32, bytes: string): string => {
  if (count >= 0 && emitter.isStackSite(site)) {
    const ty = `[${count} x ${slotType(emitter, elem)}]`
    const slot = emitter.fn.emitAlloca("arr.data", ty, 8)
    return emitter.fn.emitValue(`bitcast ${ty}* ${slot} to i8*`)
  }
  return emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${bytes})`)
}

/**
 * An atomic array's elements (docs/IR_COOKBOOK.md, "an atomic array"): `bytes`
 * from the arena, starting on a 64-byte boundary with at least one whole line
 * of slack before and after them. Every task writes the elements and reads the
 * header and the object beside them on each update; on one line, each write
 * would evict the line every other thread is reading. The slack is never
 * named, and the arena takes it back with the rest.
 */
const emitLineData = (emitter: Emitter, bytes: string): string => {
  const fn = emitter.fn
  const room = fn.emitValue(`add i64 ${bytes}, 192`)
  const raw = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${room})`)
  const at = fn.emitValue(`ptrtoint i8* ${raw} to i64`)
  const back = fn.emitValue(`sub i64 0, ${at}`)
  const gap = fn.emitValue(`and i64 ${back}, 63`)
  const offset = fn.emitValue(`add i64 ${gap}, 64`)
  return fn.emitValue(`getelementptr inbounds i8, i8* ${raw}, i64 ${offset}`)
}

const storeData = (emitter: Emitter, arr: string, data: string): void => {
  storeHeaderField(emitter, arr, 2, data, "i8*")
}

// ---- Construction -------------------------------------------------------------------

/**
 * Whether `instance` is `std/array.ts`'s `withCapacity`, whose one `[]` is
 * given room for its second argument's count of elements or its first
 * argument's length, the larger. Capacity is not a thing a program can read,
 * so the source says `[]` and the copy loop after it, and only the number of
 * times a later `push` moves the storage changes.
 */
const isWithCapacityInstance = (instance: Instantiation | null): boolean =>
  isArrayInstance(instance, "withCapacity")

/**
 * Whether `instance` is an instance of `std/array.ts`'s top-level function
 * `name`: the function itself, matched by its module and its own name, so a
 * program's function of the same name is never taken for it.
 */
const isArrayInstance = (instance: Instantiation | null, name: string): boolean => {
  if (instance === null) {
    return false
  }
  const template = instance.template
  return (
    template !== null &&
    template.owner === null &&
    template.sourceName === name &&
    isArrayModule(template.home.program.packageName, template.home.program.source.path)
  )
}

/**
 * `grow`'s `new Array<T>(k)`, where `k` is `n - xs.length` and above 0: the
 * `k` zeroed slots go straight onto the end of `xs` and the array the source
 * names is empty, so its copy loop runs no times. A `xs` too short for
 * `len + k` moves once to a block of exactly that many slots, its `len`
 * elements copied once, where the copy loop's pushes would double the block
 * and copy them at every step. Only the new slots are filled. `k` is above 0
 * and `len + k` is `n`, an `i32`, so neither the sum nor the byte counts
 * overflow.
 */
const emitGrowInPlace = (emitter: Emitter, expr: Node, elem: i32, size: i32, k: string): string => {
  const fn = emitter.fn
  const xs = paramAt(emitter, 0)
  const len = loadLength(emitter, xs)
  const need = fn.emitValue(`add nsw i64 ${len}, ${k}`)
  const cap = loadHeaderField(emitter, xs, 1, "i64")
  const short = fn.emitValue(`icmp ult i64 ${cap}, ${need}`)
  const move = fn.newBlock("grow.move")
  const fill = fn.newBlock("grow.fill")
  fn.emit(`br i1 ${short}, label %${move.label}, label %${fill.label}`)

  fn.placeBlock(move)
  const total = size === 1 ? need : fn.emitValue(`mul nuw nsw i64 ${need}, ${size}`)
  const moved = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${total})`)
  const kept = size === 1 ? len : fn.emitValue(`mul nuw nsw i64 ${len}, ${size}`)
  const old = loadHeaderField(emitter, xs, 2, "i8*")
  emitter.declare(
    `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
  )
  fn.emit(`call void @${MEMCPY}(i8* ${moved}, i8* ${old}, i64 ${kept}, i1 false)${elementAccess(emitter)}`)
  storeHeaderField(emitter, xs, 2, moved, "i8*")
  storeHeaderField(emitter, xs, 1, need, "i64")
  fn.emit(`br label %${fill.label}`)

  fn.placeBlock(fill)
  const tail = elementBytes(emitter, xs, elem, len)
  const bytes = size === 1 ? k : fn.emitValue(`mul nuw nsw i64 ${k}, ${size}`)
  emitter.declare(`declare void @${MEMSET}(i8* nocapture writeonly, i8, i64, i1 immarg)`)
  fn.emit(`call void @${MEMSET}(i8* ${tail}, i8 0, i64 ${bytes}, i1 false)${elementAccess(emitter)}`)
  storeHeaderField(emitter, xs, 0, need, "i64")
  const arr = emitHeader(emitter, "0", expr)
  storeData(emitter, arr, "null")
  return arr
}

/**
 * The IR value of the current function's parameter at `index`, by position,
 * so `grow` and `withCapacity` may rename theirs: both take the array first
 * and the count second.
 */
const paramAt = (emitter: Emitter, index: i32): string => {
  const sig = emitter.currentSig
  if (sig === null || index < 0 || index >= toI32(sig.paramNames.length)) {
    process.exit(
      internalErrorFor(`emitter: no parameter ${index} in a std/array.ts function`, emitter.opts.json)
    )
  }
  return paramValue(sig.paramNames[index])
}

/**
 * `withCapacity`'s storage: room for its count or its array's length,
 * whichever is larger, elements, its
 * `cap`, and nothing filled, since no slot at or past the length can be
 * read before a `push` writes it. A room of 0 stays `null`, as `[]` is.
 * The header's `len` is already 0.
 */
const emitReservedData = (emitter: Emitter, arr: string, elem: i32): string => {
  const fn = emitter.fn
  const asked = fn.emitValue(`sext i32 ${paramAt(emitter, 1)} to i64`)
  const held = loadLength(emitter, paramAt(emitter, 0))
  const more = fn.emitValue(`icmp sgt i64 ${asked}, ${held}`)
  const room = fn.emitValue(`select i1 ${more}, i64 ${asked}, i64 ${held}`)
  const none = fn.emitValue(`icmp eq i64 ${room}, 0`)
  const size = elementSize(emitter, elem)
  const bytes = size === 1 ? room : fn.emitValue(`mul nuw nsw i64 ${room}, ${size}`)
  const alloc = fn.newBlock("reserve.alloc")
  const done = fn.newBlock("reserve.done")
  const from = fn.currentBlock().label
  fn.emit(`br i1 ${none}, label %${done.label}, label %${alloc.label}`)
  fn.placeBlock(alloc)
  const raw = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${bytes})`)
  storeHeaderField(emitter, arr, 1, room, "i64")
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return fn.emitValue(`phi i8* [ null, %${from} ], [ ${raw}, %${alloc.label} ]`)
}

/** `[a, b, c]`: elements are evaluated first (left to right), then stored into fresh storage. */
export const emitArrayLiteral = (emitter: Emitter, expr: Node): string => {
  const elem = emitter.table.refOf(emitter.typeOf(expr))
  const ty = slotType(emitter, elem)
  const values: string[] = []
  for (const element of expr.children) {
    values.push(emitter.emitExpression(element))
  }
  const n = values.length
  const arr = emitHeader(emitter, `${n}`, expr)
  if (n === 0 && !emitter.isStackSite(expr) && isWithCapacityInstance(emitter.program.activeInstance)) {
    storeData(emitter, arr, emitReservedData(emitter, arr, elem))
    return arr
  }
  const data = n === 0 ? "null" : emitData(emitter, expr, elem, n, `${n * elementSize(emitter, elem)}`)
  storeData(emitter, arr, data)
  if (n > 0) {
    const typed = emitter.fn.emitValue(`bitcast i8* ${data} to ${ty}*`)
    let i = 0
    while (i < n) {
      const slot = emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${typed}, i64 ${i}`)
      storeElement(emitter, slot, elem, values[i])
      i = i + 1
    }
  }
  return arr
}

/**
 * Whether `new Array<T>(n)` checks `n` before it allocates. The header takes
 * `n` as it stands and the block is `n * sizeof(T)` bytes, so an `n` whose type
 * reaches past what that product and the `length` read can hold must be
 * refused first (docs/security/codegen.md, CG-1 and K1-6):
 *
 *   - an `i64` or `u64`, in either mode: `n * sizeof(T)` wraps, and 2^61
 *     `f64`s became a header claiming 2^61 elements over a zero-byte block,
 *     which every bounds check then passed;
 *   - a float: `fptosi` of a NaN or of anything past 2^63 is poison;
 *   - a `u32` under `--number-mode i32`: above 2^31 - 1 it makes an array
 *     whose `length`, an `i32` there, reads back negative;
 *   - an `i32`, or a ranged integer whose range reaches below zero: a negative
 *     `n` sign-extends to a byte count past 2^63, the inline allocator's
 *     rounding wraps on it, and the zero fill wrote until it faulted (CG-2).
 *     The compare is the same unsigned one, so a negative `n` fails it.
 *
 * A narrower unsigned cannot reach any of those, and a literal is in range
 * when it is at most 2^31 - 1. So is a named integer constant, `constant` (the
 * `nodeConstants` entry of `n`), whose folded value is in `[0, 2^31 - 1]`: it
 * is one value for the whole program, as a literal is. A ranged local is read
 * as an `i32` (WP31), so it is checked as one whatever its range.
 * `collectArrayFacts` in `src/analysis/attributes.ts` asks the same question, because
 * the check is a call to a `noreturn` panic.
 */
export const newArrayLengthChecked = (
  length: Node,
  type: i32,
  constant: ConstInfo | null,
  numberMode: i32,
  table: TypeTable
): boolean => {
  const literal = unwrapParens(length)
  if (literal.kind === NodeKind.Number && numericLiteralValue(literal.text) <= toF64(I32_MAX)) {
    return false
  }
  if (
    constant !== null &&
    constant.folded &&
    isInteger(constant.type) &&
    constant.intValue >= toI64(0) &&
    constant.intValue <= toI64(I32_MAX)
  ) {
    return false
  }
  if (table.isRanged(type)) {
    return table.rangeLo(type) < 0
  }
  return (
    isFloat(type) ||
    intBits(type) === 64 ||
    isNarrowSigned(type) ||
    type === T_I32 ||
    (type === T_U32 && numberMode === NUMBER_MODE_I32)
  )
}

/**
 * The longest array `new Array` makes: 2^31 - 1 elements under
 * `--number-mode i32`, where `length` is an `i32`, and 2^53 under f64, where
 * it is exact up to there. A block of more than 2^62 bytes is refused too,
 * so `n * size` cannot wrap and the allocator's rounding cannot overflow:
 * anything that size goes to `nish_arena_grow`, which fails it.
 *
 * `src/analysis/bounds.ts` skips this check for a length it proves a non-negative
 * `i32`, which assumes 2^31 - 1 elements always fit under the limit: true
 * while an element is at most 2^31 bytes (2^62 / 2^31 = 2^31), as every
 * element type is.
 */
const newArrayLimit = (emitter: Emitter, size: i32): i64 => {
  const most: i64 = emitter.opts.numberMode === NUMBER_MODE_I32 ? toI64(I32_MAX) : toI64(1) << toI64(53)
  const fits: i64 = allocRefusedBytes() / toI64(size)
  return fits < most ? fits : most
}

/** Branch to a panic unless `ok`; the message is the one every refused length prints. */
const emitLengthCheck = (emitter: Emitter, ok: string): void => {
  const fn = emitter.fn
  const failBlock = fn.newBlock("len.fail")
  const okBlock = fn.newBlock("len.ok")
  fn.emit(`br i1 ${ok}, label %${okBlock.label}, label %${failBlock.label}`)
  fn.placeBlock(failBlock)
  emitPanicTail(emitter, emitter.stringConstant("array length out of range"))
  fn.placeBlock(okBlock)
}

/**
 * `n` of `new Array<T>(n)` as an `i64`, checked when `newArrayLengthChecked`
 * says it must be and `src/analysis/bounds.ts` did not prove the `i32` non-negative
 * (`judgeArrayLength`), the proof read off the `new` itself.
 */
const emitNewArrayLength = (emitter: Emitter, expr: Node, size: i32): string => {
  const length = expr.children[2].children[0]
  const type = emitter.typeOf(length)
  const constant = emitter.program.nodeConstants[unwrapParens(length).id]
  if (
    !newArrayLengthChecked(length, type, constant, emitter.opts.numberMode, emitter.table) ||
    emitter.program.nodeProvenIndex[expr.id]
  ) {
    return emitIndex(emitter, length)
  }
  const fn = emitter.fn
  const limit = newArrayLimit(emitter, size)
  if (!isFloat(type)) {
    const n = emitIndex(emitter, length)
    emitLengthCheck(emitter, fn.emitValue(`icmp ule i64 ${n}, ${limit}`))
    return n
  }
  // The range is asked of the float itself, before `fptosi` can make poison
  // of it; `oge` is false for a NaN. Every limit is an integer below 2^53, so
  // the bound is exact as a `double`.
  let value = emitter.emitExpression(length)
  if (emitter.llvm(type) !== "double") {
    value = fn.emitValue(`fpext ${emitter.llvm(type)} ${value} to double`)
  }
  const atLeast = fn.emitValue(`fcmp oge double ${value}, 0.0`)
  const atMost = fn.emitValue(`fcmp ole double ${value}, ${limit}.0`)
  emitLengthCheck(emitter, fn.emitValue(`and i1 ${atLeast}, ${atMost}`))
  return fn.emitValue(`fptosi double ${value} to i64`)
}

/** Whether the zero fill of `expr` is stored over before any read: number and boolean elements only. */
const fillIsDead = (emitter: Emitter, expr: Node, elem: i32): boolean => {
  const sig = emitter.currentSig
  return sig !== null && (isNumeric(elem) || elem === T_BOOL) && fillIsOverwritten(sig.decl, expr)
}

/**
 * `new Array<T>(n)`: `n` zeroed elements, after the check
 * `newArrayLengthChecked` asks for, a negative `i32` `n` included
 * (docs/security/codegen.md, CG-2).
 * `new Int32Array(n)` and friends are the same lowering with `T` fixed by the
 * checker.
 */
export const emitNewArray = (emitter: Emitter, expr: Node): string => {
  const elem = emitter.table.refOf(emitter.typeOf(expr))
  const size = elementSize(emitter, elem)
  const n = emitNewArrayLength(emitter, expr, size)
  if (!emitter.isStackSite(expr) && isArrayInstance(emitter.program.activeInstance, "grow")) {
    return emitGrowInPlace(emitter, expr, elem, size, n)
  }
  const arr = emitHeader(emitter, n, expr)
  const bytes = size === 1 ? n : emitter.fn.emitValue(`mul i64 ${n}, ${size}`)
  // The slot's type spells the length out, so it has to come from the literal
  // and not from `n`, which is an IR operand: under `--number-mode f64` the
  // literal reaches here as a register (it has been through a conversion) and
  // parsing it back gave `[0 x T]`, a zero-element stack slot that then takes
  // the stores of a full-length array. `escape.ts` decided this was a stack
  // site from the same literal, so ask it the same question.
  const count = emitter.isStackSite(expr) ? literalLength(expr.children[2].children[0]) : -1
  if (count < 0 && emitter.isStackSite(expr)) {
    process.exit(internalErrorFor("emitter: a stack array whose length is not a literal", emitter.opts.json))
  }
  const data = isAtomicArrayConstructor(emitter.currentSig)
    ? emitLineData(emitter, bytes)
    : emitData(emitter, expr, elem, count, bytes)
  // `sortWith`'s scratch is copied over whole before it is read, and no
  // optimizer pass drops a fill the copy loop then overwrites. A counted loop
  // right after the declaration that stores every slot does the same
  // (`fillIsOverwritten`); an element that is a pointer or a struct keeps its
  // fill, so no slot ever holds a stale reference.
  if (!isSortInstance(emitter.program.activeInstance) && !fillIsDead(emitter, expr, elem)) {
    emitter.declare(`declare void @${MEMSET}(i8* nocapture writeonly, i8, i64, i1 immarg)`)
    const dataArg = emitter.opts.optimizeAttributes ? `i8* align 8 ${data}` : `i8* ${data}`
    // The zero fill is element traffic like any other store, and saying so keeps
    // it from being read as a clobber of the `len`/`cap` written just above.
    emitter.fn.emit(`call void @${MEMSET}(${dataArg}, i8 0, i64 ${bytes}, i1 false)${elementAccess(emitter)}`)
  }
  storeData(emitter, arr, data)
  return arr
}

// ---- Element access -------------------------------------------------------------------

/**
 * The address of `h[i]` when `h` is a fixed-length array field of a
 * `declare class` (WP66 S4): the element sits inside the object, C's
 * `T h[N]`, so it is one `getelementptr` from the object with no header.
 * The index is checked against the constant `N` unless the bounds walk
 * proved it (`provesCArrayIndex` in `src/analysis/bounds.ts`). `null` for any other
 * receiver. The element is loaded and stored as its own LLVM type, not through
 * `loadSlot`, because the checker admits only numeric elements here: a
 * `boolean` one is refused (`tests/cases/reject_ffi_array_field_bool`).
 */
const cArrayElementPointer = (emitter: Emitter, site: Node): string | null => {
  const receiver = site.children[0]
  const field = cArrayField(emitter.program, emitter.table, receiver)
  if (field === null) {
    return null
  }
  const member = unwrapParens(receiver)
  const holder = emitter.table.stripNull(emitter.typeOf(member.children[0]))
  const info = emitter.program.structByType(holder)
  if (info === null) {
    process.exit(internalErrorFor(`emitter: no struct behind \`${member.text}\``, emitter.opts.json))
  }
  const object = emitter.emitExpression(member.children[0])
  const idx = emitIndex(emitter, site.children[1])
  if (!emitter.program.nodeProvenIndex[site.id]) {
    emitRangeCheck(emitter, idx, `${field.cLength}`)
  }
  if (info.byteBody) {
    const elem = emitter.llvm(emitter.typeOf(site))
    const first = byteFieldPointer(emitter, info, object, field)
    return emitter.fn.emitValue(`getelementptr inbounds ${elem}, ${elem}* ${first}, i64 ${idx}`)
  }
  const ty = `%struct.${info.symbol}`
  return emitter.fn.emitValue(
    `getelementptr inbounds ${ty}, ${ty}* ${object}, i32 0, i32 ${field.index}, i64 ${idx}`
  )
}

/** The `, align N` of the element `site` of such a field (`accessSuffix`). */
const cArrayElementAlign = (emitter: Emitter, site: Node, elem: i32): string => {
  const member = unwrapParens(site.children[0])
  const info = emitter.program.structByType(emitter.table.stripNull(emitter.typeOf(member.children[0])))
  const field = cArrayField(emitter.program, emitter.table, site.children[0])
  if (info === null || field === null) {
    return emitter.alignSuffix(elem)
  }
  return accessSuffix(
    emitter,
    info,
    field,
    placeAlign(emitter.program, emitter.table, member.children[0], info),
    elem
  )
}

export const emitElementAccess = (emitter: Emitter, expr: Node): string => {
  const elem = emitter.typeOf(expr)
  const field = cArrayElementPointer(emitter, expr)
  if (field !== null) {
    const ty = emitter.llvm(elem)
    return emitter.fn.emitValue(`load ${ty}, ${ty}* ${field}${cArrayElementAlign(emitter, expr, elem)}`)
  }
  emitter.declareType(ARRAY_TYPE)
  const touched = elementTouched(emitter, expr.children[0])
  const base = emitTouchedBase(emitter, expr.children[0], touched)
  const idx = emitIndex(emitter, expr.children[1])
  emitBoundsCheck(emitter, base, idx, expr)
  touchElement(emitter, touched, idx)
  return loadElement(emitter, base, elem, idx)
}

/**
 * `uncheckedGet(xs, i)` and `uncheckedSet(xs, i, v)` from `nish:unsafe`: the
 * load and the store `xs[i]` and `xs[i] = v` lower to, through the same base,
 * index and slot, with the bounds check left out — no `len` load, no compare,
 * no branch to the panic. Arguments are evaluated left to right, as every
 * call's are. Answers the element, or `"void"` for the store.
 */
export const emitUncheckedElement = (emitter: Emitter, expr: Node, store: boolean): string => {
  const args = expr.children[1].children
  const elem = emitter.table.refOf(emitter.typeOf(args[0]))
  emitter.declareType(ARRAY_TYPE)
  const base = emitArrayBase(emitter, args[0])
  const idx = emitIndex(emitter, args[1])
  if (!store) {
    return loadElement(emitter, base, elem, idx)
  }
  const value = emitter.emitExpression(args[2])
  storeElement(emitter, elementPointer(emitter, base, elem, idx), elem, value)
  return "void"
}

/**
 * The one check of a vector access of `count` elements from `idx`, which the
 * bounds walk leaves out when it proved the access (`judgeVectorAccess` in
 * `src/analysis/bounds.ts`). Code after it runs in the block where it passed.
 */
const emitVectorCheck = (emitter: Emitter, base: ArrayBase, idx: string, count: i32): void => {
  const fn = emitter.fn
  const len = baseLength(emitter, base)
  const end = fn.emitValue(`add i64 ${idx}, ${count}`)
  const first = fn.emitValue(`icmp ult i64 ${idx}, ${len}`)
  const last = fn.emitValue(`icmp ule i64 ${end}, ${len}`)
  const inRange = fn.emitValue(`and i1 ${first}, ${last}`)
  const failBlock = fn.newBlock("bounds.fail")
  const okBlock = fn.newBlock("bounds.ok")
  fn.emit(`br i1 ${inRange}, label %${okBlock.label}, label %${failBlock.label}`)
  fn.placeBlock(failBlock)
  // The panic names a lane that is out of range: the first when it is, else the last.
  const lastLane = fn.emitValue(`add i64 ${idx}, ${count - 1}`)
  const shown = fn.emitValue(`select i1 ${first}, i64 ${lastLane}, i64 ${idx}`)
  fn.emit(`call void ${emitter.useRuntime("nish_panic_index")}(i64 ${shown}, i64 ${len})`)
  fn.emit("unreachable")
  fn.placeBlock(okBlock)
}

/**
 * `nish:simd`'s `loadU8x16(xs, i)` and `store(v, xs, i)` (WP38 S3): the
 * vector of elements `i` to `i + N - 1`, read or written in one access after
 * one bounds check for all of them — `i < len` and `i + N <= len`, the two
 * compares joined so a single branch reaches the panic, which reports `i`
 * against `len` as `xs[i]`'s does. Arguments are evaluated left to right.
 *
 * The access claims the lane's alignment, which is the element buffer's, and
 * never the vector's sixteen: an element can start anywhere. It carries the
 * metadata a scalar slot access of the lane type does (`valueSlotAccess`):
 * once the check has passed, every byte it reaches is element data of `T`.
 * TBAA compares tags and never sizes, so a `<N x T>` tagged `element T` is
 * MayAlias with each `T` slot it covers and NoAlias with every header and
 * class field.
 */
export const emitVectorAccess = (emitter: Emitter, expr: Node, store: boolean): string => {
  const args = expr.children[1].children
  const value = store ? emitter.emitExpression(args[0]) : ""
  const at = store ? 1 : 0
  const vector = store ? emitter.typeOf(args[0]) : emitter.typeOf(expr)
  const lane = emitter.table.refOf(vector)
  const count = emitter.table.laneCount(vector)
  emitter.declareType(ARRAY_TYPE)
  const base = emitArrayBase(emitter, args[at])
  const idx = emitIndex(emitter, args[at + 1])
  const fn = emitter.fn
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    emitVectorCheck(emitter, base, idx, count)
  }
  const slot = elementPointer(emitter, base, lane, idx)
  const ty = emitter.llvm(vector)
  const ptr = fn.emitValue(`bitcast ${slotType(emitter, lane)}* ${slot} to ${ty}*`)
  // The alignment is always stated: left out, the access would claim the vector's sixteen.
  const attrs = `, align ${emitter.table.alignOf(lane)}${valueSlotAccess(emitter, lane)}`
  if (store) {
    fn.emit(`store ${ty} ${value}, ${ty}* ${ptr}${attrs}`)
    return "void"
  }
  return fn.emitValue(`load ${ty}, ${ty}* ${ptr}${attrs}`)
}

/**
 * `a[i] = v`: array, index, value, then the check and the store (the value is
 * the expression's result). `a[i] op= v`: array, index, check, load, value,
 * op, store, matching JavaScript's read-before-right-operand order. When the
 * right side can push to or pop from the array, the store takes the slot's
 * address again after it, and checks the index again against the length the
 * right side left: JavaScript stores into the array as it is then, so
 * `xs[0] += grow(xs)` writes the block `grow` moved the elements to rather
 * than the one they left (docs/security/codegen.md, CG-10).
 */
export const emitElementAssignment = (emitter: Emitter, expr: Node): string => {
  const target = expr.children[0]
  const elem = emitter.typeOf(target)
  const field = cArrayElementPointer(emitter, target)
  if (field !== null) {
    return emitCArrayAssignment(emitter, expr, elem, field)
  }
  emitter.declareType(ARRAY_TYPE)
  const touched = elementTouched(emitter, target.children[0])
  const base = emitTouchedBase(emitter, target.children[0], touched)
  const idx = emitIndex(emitter, target.children[1])
  if (expr.text === "=") {
    const value = emitter.emitExpression(expr.children[1])
    emitBoundsCheck(emitter, base, idx, target)
    touchElement(emitter, touched, idx)
    const at = elementPointer(emitter, base, elem, idx)
    if (
      emitter.table.stripNull(elem) === T_STRING &&
      isGuardedAccess(emitter.program, emitter.table, target)
    ) {
      const old = emitter.fn.emitValue(`load i8*, i8** ${at}${emitter.alignSuffix(elem)}`)
      storeElement(emitter, at, elem, guardKeep(emitter, old, value))
      return value
    }
    storeElement(emitter, at, elem, value)
    return value
  }
  // The array and the index were evaluated once, above; the check and the GEP
  // happen once here, and the load and the store share the address. That is
  // what keeps `xs[next()] |= 1` to one call and one bounds check.
  emitBoundsCheck(emitter, base, idx, target)
  touchElement(emitter, touched, idx)
  const slot = elementPointer(emitter, base, elem, idx)
  const old = loadSlot(emitter, slot, elem, valueSlotAccess(emitter, elem))
  let value = ""
  if (isBitwiseAssignment(expr.text)) {
    value = emitBitwiseCombine(emitter, expr.text, elem, old, expr.children[1])
  } else {
    const rhs = emitter.emitExpression(expr.children[1])
    value = isFloat(elem)
      ? emitFloatArithmetic(emitter, withoutEquals(expr.text), elem, old, rhs, expr)
      : emitIntBinary(emitter, compoundIntegerOpcode(expr.text, emitter.opts.json), elem, old, rhs, expr)
  }
  emitRangedStore(emitter, expr, value)
  // A hoisted header is only hoisted out of a loop nothing in it resizes, and
  // an inline field's slots never move, so only a plain base is taken again.
  let store = slot
  if (base.header === null && base.owner === null && mayResize(emitter, expr.children[1])) {
    emitRangeCheck(emitter, idx, baseLength(emitter, base))
    store = elementPointer(emitter, base, elem, idx)
  }
  storeSlot(emitter, store, elem, value, valueSlotAccess(emitter, elem))
  return value
}

/**
 * `h[i] = v` and `h[i] op= v` on a fixed-length array field of a `declare
 * class`, once `cArrayElementPointer` checked the index and took the slot.
 * The slot is inside the object and never moves, so the right side cannot
 * invalidate it. The access carries no `!tbaa`: C code reaches the same
 * bytes through its own types.
 */
const emitCArrayAssignment = (emitter: Emitter, expr: Node, elem: i32, slot: string): string => {
  const ty = emitter.llvm(elem)
  const align = cArrayElementAlign(emitter, expr.children[0], elem)
  if (expr.text === "=") {
    const value = emitter.emitExpression(expr.children[1])
    emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${slot}${align}`)
    return value
  }
  const old = emitter.fn.emitValue(`load ${ty}, ${ty}* ${slot}${align}`)
  let value = ""
  if (isBitwiseAssignment(expr.text)) {
    value = emitBitwiseCombine(emitter, expr.text, elem, old, expr.children[1])
  } else {
    const rhs = emitter.emitExpression(expr.children[1])
    value = isFloat(elem)
      ? emitFloatArithmetic(emitter, withoutEquals(expr.text), elem, old, rhs, expr)
      : emitIntBinary(emitter, compoundIntegerOpcode(expr.text, emitter.opts.json), elem, old, rhs, expr)
  }
  emitRangedStore(emitter, expr, value)
  emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${slot}${align}`)
  return value
}

/**
 * A field store's receiver, lowered. When the receiver is an element of an
 * array that stores its records inline (`ps[i]` of `ps[i].x = v`) and the
 * store's right side may push to or pop from an array, `base` keeps the array
 * and `idx` the index, so the store can take the element's address again once
 * the right side has run (`retakeReceiver`), and `done` is the block the store
 * joins after it (`finishReceiver`). `dropped` marks the element a `pop()`
 * took out (`ps.pop().x = v`): its slot is past the length, where a push the
 * right side makes puts another element or which a move frees, and the store
 * is not made. `base` is `null` for every other receiver, whose `address` the
 * right side cannot move.
 */
export class StoreReceiver {
  address: string
  base: ArrayBase | null
  idx: string
  done: IRBlock | null
  elem: i32
  dropped: boolean

  constructor(address: string, base: ArrayBase | null, elem: i32, idx: string, dropped: boolean) {
    this.address = address
    this.base = base
    this.elem = elem
    this.idx = idx
    this.dropped = dropped
    this.done = null
  }
}

/**
 * Lower `receiver`, the object of a field store whose right side is `rhs`.
 * An inline record element is an address inside the array's block, and a
 * `push` the right side makes can move the block (`nish_array_grow_here`
 * reallocates it in place, which frees the old one), so such a receiver is
 * read as its array and index, checked, and kept for `retakeReceiver`
 * (docs/security/codegen.md, CG-14). Evaluation order is JavaScript's either
 * way: the array, then the index, then the right side.
 */
export const emitStoreReceiver = (emitter: Emitter, receiver: Node, rhs: Node): StoreReceiver => {
  const e = unwrapParens(receiver)
  if (
    e.kind === NodeKind.Index &&
    inlineStruct(emitter, emitter.typeOf(e)) !== null &&
    cArrayField(emitter.program, emitter.table, e.children[0]) === null &&
    mayResize(emitter, rhs)
  ) {
    const elem = emitter.typeOf(e)
    emitter.declareType(ARRAY_TYPE)
    const base = emitArrayBase(emitter, e.children[0])
    const idx = emitIndex(emitter, e.children[1])
    emitBoundsCheck(emitter, base, idx, e)
    const address = loadElement(emitter, base, elem, idx)
    // A hoisted header is only hoisted out of a loop nothing in it resizes,
    // and an inline field's slots never move: only a plain base is kept.
    if (base.header === null && base.owner === null) {
      return new StoreReceiver(address, base, elem, idx, false)
    }
    return new StoreReceiver(address, null, -1, "", false)
  }
  const popped =
    e.kind === NodeKind.Call &&
    e.children[0].kind === NodeKind.Member &&
    e.children[0].text === "pop" &&
    inlineStruct(emitter, emitter.typeOf(e)) !== null &&
    mayResize(emitter, rhs)
  return new StoreReceiver(emitter.emitExpression(receiver), null, -1, "", popped)
}

/**
 * The receiver's address once the store's right side has run: the same one,
 * or, for a kept element, its slot in the block the array holds now. The
 * store that follows runs only while the index is still below the length the
 * right side left; one that shortened the array past it took the element out,
 * and JavaScript's store then lands in an object no array holds, which nothing
 * can read, so it is skipped rather than written past the length. A whole-slot
 * store has no object to land in and panics there instead (CG-10). A
 * `dropped` receiver's store is never made. Every caller ends the store with
 * `finishReceiver`.
 */
export const retakeReceiver = (emitter: Emitter, receiver: StoreReceiver): string => {
  const fn = emitter.fn
  if (receiver.dropped) {
    // The popped element is in no array, so JavaScript's store reaches
    // nothing the program reads; its slot may hold a pushed element or be
    // freed. The store block is left with no way in.
    const unreached = fn.newBlock("retake.dropped")
    const skip = fn.newBlock("retake.done")
    fn.emit(`br label %${skip.label}`)
    fn.placeBlock(unreached)
    receiver.done = skip
    return receiver.address
  }
  const base = receiver.base
  if (base === null) {
    return receiver.address
  }
  const inRange = fn.emitValue(`icmp ult i64 ${receiver.idx}, ${baseLength(emitter, base)}`)
  const storeBlock = fn.newBlock("retake.store")
  const done = fn.newBlock("retake.done")
  fn.emit(`br i1 ${inRange}, label %${storeBlock.label}, label %${done.label}`)
  fn.placeBlock(storeBlock)
  receiver.done = done
  return elementPointer(emitter, base, receiver.elem, receiver.idx)
}

/** Join the block a retaken store skips to (`retakeReceiver`); nothing for any other receiver. */
export const finishReceiver = (emitter: Emitter, receiver: StoreReceiver): void => {
  const done = receiver.done
  if (done === null) {
    return
  }
  emitter.fn.emit(`br label %${done.label}`)
  emitter.fn.placeBlock(done)
}

// ---- Members ----------------------------------------------------------------------------

/** `a.length`, in the `number` width the checker recorded. */
export const emitArrayLength = (emitter: Emitter, expr: Node): string => {
  emitter.declareType(ARRAY_TYPE)
  const base = emitTouchedBase(emitter, expr.children[0], storageNamed(emitter, expr.children[0]))
  return emitNumberFromI64(emitter, baseLength(emitter, base), expr)
}

/** The byte length of a runtime string, shared by `join`. */
const stringLength = (emitter: Emitter, str: string): string => {
  const header = emitter.fn.emitValue(`bitcast i8* ${str} to i64*`)
  return emitter.fn.emitValue(`load i64, i64* ${header}${emitter.align8()}`)
}

/**
 * `===` for an element type: strings compare by content, and so do the two of
 * a `string | null` once neither is `null`; floats compare with
 * `fcmp oeq` (so a `NaN` element is never found, as in JavaScript), and
 * everything else — integers, booleans, and the pointers of classes,
 * interfaces and arrays — with `icmp eq`.
 */
const emitElementEquals = (emitter: Emitter, elem: i32, a: string, b: string): string => {
  if (elem === T_STRING) {
    return emitter.fn.emitValue(`call zeroext i1 ${emitter.useRuntime("nish_str_eq")}(i8* ${a}, i8* ${b})`)
  }
  if (emitter.table.stripNull(elem) === T_STRING) {
    return emitNullableStringEquals(emitter, a, b)
  }
  if (emitter.table.isDyn(elem)) {
    return emitDynEquality(emitter, elem, a, b, false)
  }
  const opcode = isFloat(elem) ? "fcmp oeq" : "icmp eq"
  return emitter.fn.emitValue(`${opcode} ${emitter.llvm(elem)} ${a}, ${b}`)
}

/**
 * Whether two `string | null` values are the same text or both `null`.
 * `nish_str_eq` reads both headers, so it is asked only once neither is `null`.
 * Leaves the emitter in a new block.
 */
const emitNullableStringEquals = (emitter: Emitter, a: string, b: string): string => {
  const fn = emitter.fn
  const same = fn.emitValue(`icmp eq i8* ${a}, ${b}`)
  const entry = fn.currentBlock()
  const nullBlock = fn.newBlock("eq.null")
  const textBlock = fn.newBlock("eq.text")
  const endBlock = fn.newBlock("eq.end")
  fn.emit(`br i1 ${same}, label %${endBlock.label}, label %${nullBlock.label}`)

  fn.placeBlock(nullBlock)
  const aNull = fn.emitValue(`icmp eq i8* ${a}, null`)
  const bNull = fn.emitValue(`icmp eq i8* ${b}, null`)
  const oneNull = fn.emitValue(`or i1 ${aNull}, ${bNull}`)
  fn.emit(`br i1 ${oneNull}, label %${endBlock.label}, label %${textBlock.label}`)

  fn.placeBlock(textBlock)
  const text = fn.emitValue(`call zeroext i1 ${emitter.useRuntime("nish_str_eq")}(i8* ${a}, i8* ${b})`)
  fn.emit(`br label %${endBlock.label}`)

  fn.placeBlock(endBlock)
  return fn.emitValue(
    `phi i1 [ true, %${entry.label} ], [ false, %${nullBlock.label} ], [ ${text}, %${textBlock.label} ]`
  )
}

/** `a.push(v)`: grow when full, store at `len`, and answer the new length. */
const emitPush = (emitter: Emitter, expr: Node, arr: string, elem: i32): string => {
  const value = emitter.emitExpression(expr.children[1].children[0])
  return emitNumberFromI64(emitter, emitPushValue(emitter, arr, elem, value), expr)
}

/**
 * Append `value` to `arr`, growing it first when it is full, and answer the
 * new length as an `i64`: the whole of `a.push(v)` once `v` is lowered, for
 * the code typed JSON writes too (`src/features/json/emit.ts`).
 */
export const emitPushValue = (emitter: Emitter, arr: string, elem: i32, value: string): string => {
  const fn = emitter.fn
  emitter.declareType(ARRAY_TYPE)
  const lenPtr = headerFieldPointer(emitter, arr, 0)
  const len = fn.emitValue(`load i64, i64* ${lenPtr}${emitter.align8()}${headerAccess(emitter, 0)}`)
  const cap = loadHeaderField(emitter, arr, 1, "i64")
  const full = fn.emitValue(`icmp eq i64 ${len}, ${cap}`)
  const growBlock = fn.newBlock("push.grow")
  const storeBlock = fn.newBlock("push.store")
  fn.emit(`br i1 ${full}, label %${growBlock.label}, label %${storeBlock.label}`)
  fn.placeBlock(growBlock)
  fn.emit(
    `call void ${emitter.useRuntime("nish_array_grow")}(${HEADER_PTR} ${arr}, i64 ${elementSize(emitter, elem)})`
  )
  fn.emit(`br label %${storeBlock.label}`)
  fn.placeBlock(storeBlock)
  storeElement(emitter, elementPointer(emitter, new ArrayBase(arr, null), elem, len), elem, value)
  const newLen = fn.emitValue(`add i64 ${len}, 1`)
  fn.emit(`store i64 ${newLen}, i64* ${lenPtr}${emitter.align8()}${headerAccess(emitter, 0)}`)
  return newLen
}

// ---- For code with no node behind it (typed JSON) ------------------------------------

/** Element `idx` (an `i64` below the length, which the caller has compared) of `arr`. */
export const emitElementAt = (emitter: Emitter, arr: string, elem: i32, idx: string): string =>
  loadElement(emitter, new ArrayBase(arr, null), elem, idx)

/** Write `value` into element `idx` (an i64 the caller has bounds-checked) of the array `arr`. */
export const emitSetElementAt = (
  emitter: Emitter,
  arr: string,
  elem: i32,
  idx: string,
  value: string
): void => storeElement(emitter, elementPointer(emitter, new ArrayBase(arr, null), elem, idx), elem, value)

/** A new empty array in the arena, as `[]` makes one. */
export const emitEmptyArray = (emitter: Emitter): string => {
  emitter.declareType(ARRAY_TYPE)
  const arr = arenaHeader(emitter)
  storeHeaderField(emitter, arr, 0, "0", "i64")
  storeHeaderField(emitter, arr, 1, "0", "i64")
  storeData(emitter, arr, "null")
  return arr
}

/**
 * `a.pop()`: the last element, with the length decremented. An empty array
 * panics through the same `nish_panic_index` an index does — reported as
 * `0 >= 0`, which is the access being attempted — because there is no
 * `undefined` to return and no second return type to widen to.
 */
const emitPop = (emitter: Emitter, expr: Node, arr: string, elem: i32): string => {
  const fn = emitter.fn
  const lenPtr = headerFieldPointer(emitter, arr, 0)
  const len = fn.emitValue(`load i64, i64* ${lenPtr}${emitter.align8()}${headerAccess(emitter, 0)}`)
  // A receiver known to hold an element (`judgePop`) needs no check.
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    const empty = fn.emitValue(`icmp eq i64 ${len}, 0`)
    const failBlock = fn.newBlock("pop.empty")
    const okBlock = fn.newBlock("pop.ok")
    fn.emit(`br i1 ${empty}, label %${failBlock.label}, label %${okBlock.label}`)
    fn.placeBlock(failBlock)
    fn.emit(`call void ${emitter.useRuntime("nish_panic_index")}(i64 0, i64 0)`)
    fn.emit("unreachable")
    fn.placeBlock(okBlock)
  }
  const last = fn.emitValue(`sub i64 ${len}, 1`)
  fn.emit(`store i64 ${last}, i64* ${lenPtr}${emitter.align8()}${headerAccess(emitter, 0)}`)
  // An inline record comes back as the address of the slot that was just
  // dropped. The bytes are still there; the next `push` reuses them, which is
  // why the checker counts `pop` as a mutation.
  return loadElement(emitter, new ArrayBase(arr, null), elem, last)
}

/**
 * `a.indexOf(v)`: the first index whose element is `=== v`, or -1, and
 * `a.includes(v)`: whether there is one, by SameValueZero, so that a `NaN` is
 * found where `indexOf` never finds it (`fcmp ueq` would not do: it also holds
 * where only one side is `NaN`). The probe's own test for `NaN` is made once,
 * before the loop.
 *
 * The scan is emitted here rather than in `runtime.c`, which has a budget and
 * would need one search per element type anyway. The loop counts up to `len`
 * and terminates on its own, which is what keeps `willreturn` sound.
 */
const emitArraySearch = (emitter: Emitter, expr: Node, arr: string, elem: i32): string => {
  const fn = emitter.fn
  const includes = expr.children[0].text === "includes"
  const value = emitter.emitExpression(expr.children[1].children[0])
  const probeNaN =
    includes && isFloat(elem) ? fn.emitValue(`fcmp uno ${emitter.llvm(elem)} ${value}, ${value}`) : ""
  const len = loadLength(emitter, arr)
  const slot = fn.emitAlloca("idx.at", "i64", 8)
  fn.emit(`store i64 0, i64* ${slot}, align 8`)
  const scanBlock = fn.newBlock("idx.scan")
  const testBlock = fn.newBlock("idx.test")
  const nextBlock = fn.newBlock("idx.next")
  const missBlock = fn.newBlock("idx.miss")
  const endBlock = fn.newBlock("idx.found")

  fn.emit(`br label %${scanBlock.label}`)
  fn.placeBlock(scanBlock)
  const at = fn.emitValue(`load i64, i64* ${slot}, align 8`)
  const more = fn.emitValue(`icmp ult i64 ${at}, ${len}`)
  fn.emit(`br i1 ${more}, label %${testBlock.label}, label %${missBlock.label}`)

  fn.placeBlock(testBlock)
  // For an inline record the element *is* the slot address, so the `icmp eq`
  // still asks what it always asked: is this the same object? Identity is now
  // "the same slot", which is the only identity a contiguous array has.
  const element = loadElement(emitter, new ArrayBase(arr, null), elem, at)
  let hit = emitElementEquals(emitter, elem, element, value)
  if (probeNaN !== "") {
    const elementNaN = fn.emitValue(`fcmp uno ${emitter.llvm(elem)} ${element}, ${element}`)
    const bothNaN = fn.emitValue(`and i1 ${elementNaN}, ${probeNaN}`)
    hit = fn.emitValue(`or i1 ${hit}, ${bothNaN}`)
  }
  // The comparison may have opened blocks of its own.
  const hitBlock = fn.currentBlock()
  fn.emit(`br i1 ${hit}, label %${endBlock.label}, label %${nextBlock.label}`)

  fn.placeBlock(nextBlock)
  const next = fn.emitValue(`add i64 ${at}, 1`)
  fn.emit(`store i64 ${next}, i64* ${slot}, align 8`)
  fn.emit(`br label %${scanBlock.label}`)

  fn.placeBlock(missBlock)
  fn.emit(`br label %${endBlock.label}`)

  fn.placeBlock(endBlock)
  if (includes) {
    return fn.emitValue(`phi i1 [ true, %${hitBlock.label} ], [ false, %${missBlock.label} ]`)
  }
  const found = fn.emitValue(`phi i64 [ ${at}, %${hitBlock.label} ], [ -1, %${missBlock.label} ]`)
  return emitNumberFromI64(emitter, found, expr)
}

/**
 * `parts.join(sep)` on a `string[]`: one pass over the lengths, one
 * allocation, one `memcpy` per part. Building the same text with `+` in a loop
 * copies everything again per part and never reclaims, which measured 180 MB
 * of peak arena for 88 KB of output (docs/wp14-selfhost.md §3); this is the
 * shape that replaces it.
 *
 * The separator is copied before every part but the first, with the *length*
 * selected rather than the branch taken. A part of one byte is stored rather
 * than copied, the one branch in the copy loop.
 */
const emitJoin = (emitter: Emitter, expr: Node, arr: string): string => {
  const fn = emitter.fn
  const args = expr.children[1]
  const sep =
    args.children.length > 0 ? emitter.emitExpression(args.children[0]) : emitter.stringConstant(",")
  const len = loadLength(emitter, arr)
  const sepLen = stringLength(emitter, sep)
  emitter.declare(
    `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
  )

  // The separators: `len - 1` of them, and none at all for an empty array.
  const gaps = fn.emitValue(`sub i64 ${len}, 1`)
  const sepBytes = fn.emitValue(`mul i64 ${sepLen}, ${gaps}`)
  const empty = fn.emitValue(`icmp eq i64 ${len}, 0`)
  const totalSlot = fn.emitAlloca("join.total", "i64", 8)
  const indexSlot = fn.emitAlloca("join.at", "i64", 8)
  const cursorSlot = fn.emitAlloca("join.p", "i8*", 8)
  const base = fn.emitValue(`select i1 ${empty}, i64 0, i64 ${sepBytes}`)
  fn.emit(`store i64 ${base}, i64* ${totalSlot}, align 8`)
  fn.emit(`store i64 0, i64* ${indexSlot}, align 8`)

  const sumBlock = fn.newBlock("join.sum")
  const sumBodyBlock = fn.newBlock("join.sum.body")
  const copyBlock = fn.newBlock("join.copy")
  const copyBodyBlock = fn.newBlock("join.copy.body")
  const endBlock = fn.newBlock("join.end")

  fn.emit(`br label %${sumBlock.label}`)
  fn.placeBlock(sumBlock)
  const sumAt = fn.emitValue(`load i64, i64* ${indexSlot}, align 8`)
  const sumMore = fn.emitValue(`icmp ult i64 ${sumAt}, ${len}`)
  fn.emit(`br i1 ${sumMore}, label %${sumBodyBlock.label}, label %${copyBlock.label}`)

  fn.placeBlock(sumBodyBlock)
  const partPtr = elementPointer(emitter, new ArrayBase(arr, null), T_STRING, sumAt)
  const part = fn.emitValue(
    `load i8*, i8** ${partPtr}${emitter.alignSuffix(T_STRING)}${valueSlotAccess(emitter, T_STRING)}`
  )
  const total = fn.emitValue(`load i64, i64* ${totalSlot}, align 8`)
  const grown = fn.emitValue(`add i64 ${total}, ${stringLength(emitter, part)}`)
  fn.emit(`store i64 ${grown}, i64* ${totalSlot}, align 8`)
  const sumNext = fn.emitValue(`add i64 ${sumAt}, 1`)
  fn.emit(`store i64 ${sumNext}, i64* ${indexSlot}, align 8`)
  fn.emit(`br label %${sumBlock.label}`)

  // One string of exactly that length: the 8-byte header, the bytes, the NUL.
  // A total past 2^31 - 1 asks for 2^62 bytes instead, which the allocator's
  // slow path cannot get and fails as every allocation does (`nish: out of
  // memory`, exit 1), so a joined string is held to the length a concatenation
  // is (RT-2) and its `length` never reads back negative under
  // `--number-mode i32` (docs/security/codegen.md, CG-3). The limit is a
  // `select`, not a branch: no block of its own.
  fn.placeBlock(copyBlock)
  const size = fn.emitValue(`load i64, i64* ${totalSlot}, align 8`)
  const tooLong = fn.emitValue(`icmp ugt i64 ${size}, ${I32_MAX}`)
  const exact = fn.emitValue(`add i64 ${size}, 9`)
  const bytes = fn.emitValue(`select i1 ${tooLong}, i64 ${allocRefusedBytes()}, i64 ${exact}`)
  const out = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${bytes})`)
  const outHeader = fn.emitValue(`bitcast i8* ${out} to i64*`)
  fn.emit(`store i64 ${size}, i64* ${outHeader}${emitter.align8()}`)
  const outData = fn.emitValue(`getelementptr inbounds i8, i8* ${out}, i64 8`)
  fn.emit(`store i8* ${outData}, i8** ${cursorSlot}, align 8`)
  fn.emit(`store i64 0, i64* ${indexSlot}, align 8`)
  fn.emit(`br label %${copyBodyBlock.label}`)

  fn.placeBlock(copyBodyBlock)
  const copyAt = fn.emitValue(`load i64, i64* ${indexSlot}, align 8`)
  const copyMore = fn.emitValue(`icmp ult i64 ${copyAt}, ${len}`)
  const copyPartBlock = fn.newBlock("join.part")
  fn.emit(`br i1 ${copyMore}, label %${copyPartBlock.label}, label %${endBlock.label}`)

  fn.placeBlock(copyPartBlock)
  const cursor = fn.emitValue(`load i8*, i8** ${cursorSlot}, align 8`)
  const first = fn.emitValue(`icmp eq i64 ${copyAt}, 0`)
  const gapLen = fn.emitValue(`select i1 ${first}, i64 0, i64 ${sepLen}`)
  const sepData = fn.emitValue(`getelementptr inbounds i8, i8* ${sep}, i64 8`)
  fn.emit(`call void @${MEMCPY}(i8* ${cursor}, i8* ${sepData}, i64 ${gapLen}, i1 false)`)
  const afterGap = fn.emitValue(`getelementptr inbounds i8, i8* ${cursor}, i64 ${gapLen}`)
  const itemPtr = elementPointer(emitter, new ArrayBase(arr, null), T_STRING, copyAt)
  const item = fn.emitValue(
    `load i8*, i8** ${itemPtr}${emitter.alignSuffix(T_STRING)}${valueSlotAccess(emitter, T_STRING)}`
  )
  const itemLen = stringLength(emitter, item)
  const itemData = fn.emitValue(`getelementptr inbounds i8, i8* ${item}, i64 8`)
  // A one-byte part, the `String.fromCharCode` a byte-at-a-time encoder
  // pushes, is one load and one store: as a `memcpy` of a length LLVM cannot
  // see, it was a call into libc per byte, a quarter of such a join.
  const byteBlock = fn.newBlock("join.byte")
  const bulkBlock = fn.newBlock("join.bulk")
  const nextBlock = fn.newBlock("join.next")
  const single = fn.emitValue(`icmp eq i64 ${itemLen}, 1`)
  fn.emit(`br i1 ${single}, label %${byteBlock.label}, label %${bulkBlock.label}`)
  fn.placeBlock(byteBlock)
  const byte = fn.emitValue(`load i8, i8* ${itemData}, align 1`)
  fn.emit(`store i8 ${byte}, i8* ${afterGap}, align 1`)
  fn.emit(`br label %${nextBlock.label}`)
  fn.placeBlock(bulkBlock)
  fn.emit(`call void @${MEMCPY}(i8* ${afterGap}, i8* ${itemData}, i64 ${itemLen}, i1 false)`)
  fn.emit(`br label %${nextBlock.label}`)
  fn.placeBlock(nextBlock)
  const afterItem = fn.emitValue(`getelementptr inbounds i8, i8* ${afterGap}, i64 ${itemLen}`)
  fn.emit(`store i8* ${afterItem}, i8** ${cursorSlot}, align 8`)
  const copyNext = fn.emitValue(`add i64 ${copyAt}, 1`)
  fn.emit(`store i64 ${copyNext}, i64* ${indexSlot}, align 8`)
  fn.emit(`br label %${copyBodyBlock.label}`)

  fn.placeBlock(endBlock)
  const tail = fn.emitValue(`load i8*, i8** ${cursorSlot}, align 8`)
  fn.emit(`store i8 0, i8* ${tail}, align 1`)
  return out
}

// ---- An append loop as one copy ----------------------------------------------------------

/**
 * The parts of `for (let j = J; j < B; j++) dst.push(src[P + j])` that
 * `emitAppendRange` needs: the loop variable's name and its integer type, the
 * bound `B`, the offset `P` (`null` for a bare `src[j]`), and the two arrays.
 */
class AppendRange {
  name: string
  bound: Node
  offset: Node | null
  counter: Node
  dst: Node
  src: Node
  type: i32
  elem: i32

  constructor(
    name: string,
    type: i32,
    bound: Node,
    offset: Node | null,
    counter: Node,
    dst: Node,
    src: Node,
    elem: i32
  ) {
    this.name = name
    this.type = type
    this.bound = bound
    this.offset = offset
    this.counter = counter
    this.dst = dst
    this.src = src
    this.elem = elem
  }
}

/** `node` is the identifier `name`. */
const isIdentNamed = (node: Node, name: string): boolean => node.kind === NodeKind.Ident && node.text === name

/** `call` is the builtin `toI32` or `toI64`, which keeps an integer's low bits and never panics. */
const isIntegerConversion = (emitter: Emitter, call: Node): boolean =>
  call.kind === NodeKind.Call &&
  (isBuiltinConversion(emitter.program, call, "toI32") || isBuiltinConversion(emitter.program, call, "toI64"))

/**
 * `node` has the same value on every iteration of the loop and costs nothing
 * to evaluate twice: a literal, an identifier other than the loop variable,
 * the builtin `toI32` or `toI64` of such a value typed `i32` or `i64`, or
 * `+`, `-` and `*` of those, every part typed `type`. The loop body is one
 * `push`, which writes an array and never a local, so such a value cannot
 * move while the loop runs. Its signed arithmetic can still overflow, and
 * that panics where the first iteration would.
 */
const isInvariant = (emitter: Emitter, node: Node, name: string, type: i32): boolean => {
  if (emitter.typeOf(node) !== type) {
    return false
  }
  if (node.kind === NodeKind.Paren) {
    return isInvariant(emitter, node.children[0], name, type)
  }
  if (node.kind === NodeKind.Number) {
    return true
  }
  if (node.kind === NodeKind.Ident) {
    return node.text !== name
  }
  if (isIntegerConversion(emitter, node)) {
    const arg = node.children[1].children[0]
    const argType = emitter.typeOf(arg)
    return (argType === T_I32 || argType === T_I64) && isInvariant(emitter, arg, name, argType)
  }
  if (node.kind === NodeKind.Binary && (node.text === "+" || node.text === "-" || node.text === "*")) {
    return (
      isInvariant(emitter, node.children[0], name, type) && isInvariant(emitter, node.children[1], name, type)
    )
  }
  return false
}

/** `j++`, `++j` or `j += 1`. */
const isUnitStep = (node: Node, name: string): boolean => {
  if (node.kind === NodeKind.Unary) {
    return node.text === "++" && isIdentNamed(node.children[0], name)
  }
  return (
    node.kind === NodeKind.Binary &&
    node.text === "+=" &&
    isIdentNamed(node.children[0], name) &&
    node.children[1].kind === NodeKind.Number &&
    node.children[1].text === "1"
  )
}

/**
 * The single expression statement a loop body is, or `null`. A `?.` chain
 * (`dst?.push(x)`, WP28 C1) is `null` too: it skips its call when a link is
 * missing, which no range written for the whole loop can.
 */
const soleExpression = (body: Node): Node | null => {
  if (body.kind === NodeKind.Block) {
    return body.children.length === 1 ? soleExpression(body.children[0]) : null
  }
  return body.kind === NodeKind.ExprStmt && !isOptionalChain(body.children[0]) ? body.children[0] : null
}

/** The operands of a chain of `&&`, left to right, into `out`. */
const conjunctsOf = (node: Node, out: Node[]): void => {
  if (node.kind === NodeKind.Binary && node.text === "&&") {
    conjunctsOf(node.children[0], out)
    conjunctsOf(node.children[1], out)
    return
  }
  out.push(node)
}

/** `j < B` for the loop variable `j` and an invariant `B`. */
const isBoundTest = (emitter: Emitter, node: Node, name: string): boolean => {
  if (node.kind !== NodeKind.Binary || node.text !== "<" || !isIdentNamed(node.children[0], name)) {
    return false
  }
  const type = emitter.typeOf(node.children[0])
  return (type === T_I32 || type === T_I64) && isInvariant(emitter, node.children[1], name, type)
}

/** `src.length`, or the builtin `toI32` or `toI64` of it, for the array named `src`. */
const isLengthOf = (emitter: Emitter, node: Node, src: string): boolean => {
  if (isIntegerConversion(emitter, node)) {
    return isLengthOf(emitter, node.children[1].children[0], src)
  }
  return node.kind === NodeKind.Member && node.text === "length" && isIdentNamed(node.children[0], src)
}

/**
 * `test`, one more operand of the loop's `&&` condition beside its bound,
 * holds on every iteration the copy stands for: `j >= 0`, or `j` below
 * `src.length` for the array a bare `src[j]` reads. The copy is taken only
 * once `src[J]` and `src[B - 1]` are known in range, and `j` climbs between
 * them, so neither test can stop the loop early; `src.length` cannot shrink
 * while the loop only pushes. With an offset neither follows, and the loop
 * stays as it is written.
 */
const isRangeGuard = (emitter: Emitter, test: Node, name: string, src: string): boolean => {
  if (test.kind !== NodeKind.Binary || !isIdentNamed(test.children[0], name)) {
    return false
  }
  const rhs = test.children[1]
  if (test.text === ">=") {
    return rhs.kind === NodeKind.Number && rhs.text === "0"
  }
  return test.text === "<" && isLengthOf(emitter, rhs, src)
}

/**
 * `stmt` as an `AppendRange`, or `null` when it is any other loop. The loop
 * variable is a signed 32- or 64-bit integer, both arrays are named by an
 * identifier and hold one value type that is a number or a boolean, and the
 * index is `j`, `P + j` or `j + P` for an invariant `P`. The condition is
 * `j < B`, or, for a bare `src[j]`, an `&&` chain of that and the range
 * guards `isRangeGuard` reads, as `std/array.ts`'s `slice` writes it.
 */
const appendRangeOf = (emitter: Emitter, stmt: Node): AppendRange | null => {
  const init = stmt.children[0]
  const whole = stmt.children[1]
  if (
    init.kind !== NodeKind.Var ||
    init.children[0].children.length !== 1 ||
    whole.kind !== NodeKind.Binary
  ) {
    return null
  }
  const declared = init.children[0].children[0].children[0]
  if (declared.kind !== NodeKind.Ident) {
    return null
  }
  const name = declared.text
  const tests: Node[] = []
  conjunctsOf(whole, tests)
  let at: i32 = -1
  for (let k: i32 = 0; k < tests.length; k++) {
    if (isBoundTest(emitter, tests[k], name)) {
      if (at >= 0) {
        return null
      }
      at = k
    }
  }
  if (at < 0) {
    return null
  }
  const cond = tests[at]
  const counter = cond.children[0]
  const type = emitter.typeOf(counter)
  if ((type !== T_I32 && type !== T_I64) || cond.text !== "<" || !isIdentNamed(counter, name)) {
    return null
  }
  const bound = cond.children[1]
  if (!isInvariant(emitter, bound, name, type) || !isUnitStep(stmt.children[2], name)) {
    return null
  }
  const call = soleExpression(stmt.children[3])
  if (call === null || call.kind !== NodeKind.Call || call.children[1].children.length !== 1) {
    return null
  }
  const callee = call.children[0]
  const dst = callee.kind === NodeKind.Member ? callee.children[0] : callee
  const access = call.children[1].children[0]
  if (callee.kind !== NodeKind.Member || callee.text !== "push" || dst.kind !== NodeKind.Ident) {
    return null
  }
  if (access.kind !== NodeKind.Index || access.children[0].kind !== NodeKind.Ident) {
    return null
  }
  const src = access.children[0]
  const dstType = emitter.typeOf(dst)
  const srcType = emitter.typeOf(src)
  if (!emitter.table.isArray(dstType) || !emitter.table.isArray(srcType)) {
    return null
  }
  const elem = emitter.table.refOf(dstType)
  if (
    elem !== emitter.table.refOf(srcType) ||
    elem < T_I32 ||
    elem > T_BOOL ||
    inlineStruct(emitter, elem) !== null
  ) {
    return null
  }
  const index = access.children[1]
  if (emitter.typeOf(index) !== type) {
    return null
  }
  if (isIdentNamed(index, name)) {
    for (let k: i32 = 0; k < tests.length; k++) {
      if (k !== at && !isRangeGuard(emitter, tests[k], name, src.text)) {
        return null
      }
    }
    return new AppendRange(name, type, bound, null, counter, dst, src, elem)
  }
  if (tests.length !== 1 || index.kind !== NodeKind.Binary || index.text !== "+") {
    return null
  }
  const left = index.children[0]
  const right = index.children[1]
  if (isIdentNamed(right, name) && isInvariant(emitter, left, name, type)) {
    return new AppendRange(name, type, bound, left, counter, dst, src, elem)
  }
  if (isIdentNamed(left, name) && isInvariant(emitter, right, name, type)) {
    return new AppendRange(name, type, bound, right, counter, dst, src, elem)
  }
  return null
}

/** `lhs + rhs` over `ty` and its overflow bit, as `{ sum, overflowed }`. */
const addWithOverflow = (emitter: Emitter, ty: string, lhs: string, rhs: string): string[] => {
  const fn = emitter.fn
  const pair = fn.emitValue(
    `call { ${ty}, i1 } ${emitter.useRuntime(`llvm.sadd.with.overflow.${ty}`)}(${ty} ${lhs}, ${ty} ${rhs})`
  )
  return [
    fn.emitValue(`extractvalue { ${ty}, i1 } ${pair}, 0`),
    fn.emitValue(`extractvalue { ${ty}, i1 } ${pair}, 1`),
  ]
}

/**
 * `for (let j = J; j < B; j++) dst.push(src[P + j])` as one `llvm.memcpy`,
 * when every push it would make is known to succeed before the first: the
 * loop runs at least once, `P + J` and `P + B - 1` do not overflow and both
 * index `src`, and `dst` can hold the result. Then the capacity is grown
 * once, up front (an empty `dst` too short for the result gets a block of
 * exactly its length), the elements `src[P + J .. P + B)` are copied after
 * `dst`'s last, `dst.length` is stored once, and the loop is skipped.
 * Anything else falls through to the loop as it is written, which panics or
 * fails where it always did, so the copy changes no behaviour, only the cost:
 * a vocabulary word appended to a text was a load of `len` and `cap`, a
 * bounds check and a store of `len` per byte.
 *
 * The copy is a `memcpy` even when `src` is `dst`, because the bytes read lie
 * below the old length and the bytes written at or above it. The capacity
 * loop stores the capacity as the length before each `nish_array_grow`, so
 * that the ASan build, which grows to `len + 1`, makes progress; the real
 * length is stored after it. `j` is the loop's own `let` and nothing reads it
 * after the loop, so its final value is never written.
 *
 * Answers whether `stmt` matched. The code that follows is then emitted in
 * the fallback block, and the copy has branched to `end`.
 */
export const emitAppendRange = (emitter: Emitter, stmt: Node, end: IRBlock): boolean => {
  const range = appendRangeOf(emitter, stmt)
  if (range === null) {
    return false
  }
  const fn = emitter.fn
  emitter.declareType(ARRAY_TYPE)
  const ty = emitter.llvm(range.type)
  const slow = fn.newBlock("append.slow")
  const check = fn.newBlock("append.check")
  const inRange = fn.newBlock("append.range")
  const room = fn.newBlock("append.room")
  const growTest = fn.newBlock("append.cap")
  const empty = fn.newBlock("append.empty")
  const exact = fn.newBlock("append.exact")
  const grow = fn.newBlock("append.grow")
  const copy = fn.newBlock("append.copy")

  const bound = emitter.emitExpression(range.bound)
  const first = emitter.emitExpression(range.counter)
  const runs = fn.emitValue(`icmp slt ${ty} ${first}, ${bound}`)
  fn.emit(`br i1 ${runs}, label %${check.label}, label %${slow.label}`)

  fn.placeBlock(check)
  const offsetNode = range.offset
  const offset = offsetNode === null ? "0" : emitter.emitExpression(offsetNode)
  // `bound - 1` cannot overflow: `bound` is above `first`.
  const last = fn.emitValue(`sub nsw ${ty} ${bound}, 1`)
  const lo = addWithOverflow(emitter, ty, offset, first)
  const hi = addWithOverflow(emitter, ty, offset, last)
  const wraps = fn.emitValue(`or i1 ${lo[1]}, ${hi[1]}`)
  fn.emit(`br i1 ${wraps}, label %${slow.label}, label %${inRange.label}`)

  fn.placeBlock(inRange)
  const wide = range.type === T_I64
  const lo64 = wide ? lo[0] : fn.emitValue(`sext ${ty} ${lo[0]} to i64`)
  const hi64 = wide ? hi[0] : fn.emitValue(`sext ${ty} ${hi[0]} to i64`)
  const src = emitter.emitExpression(range.src)
  const below = fn.emitValue(`icmp slt i64 ${lo64}, 0`)
  const past = fn.emitValue(`icmp uge i64 ${hi64}, ${loadLength(emitter, src)}`)
  const outside = fn.emitValue(`or i1 ${below}, ${past}`)
  fn.emit(`br i1 ${outside}, label %${slow.label}, label %${room.label}`)

  fn.placeBlock(room)
  const count = wide
    ? fn.emitValue(`sub nsw i64 ${bound}, ${first}`)
    : fn.emitValue(
        `sub nsw i64 ${fn.emitValue(`sext ${ty} ${bound} to i64`)}, ${fn.emitValue(`sext ${ty} ${first} to i64`)}`
      )
  const dst = emitter.emitExpression(range.dst)
  const len = loadLength(emitter, dst)
  const need = fn.emitValue(`add i64 ${len}, ${count}`)
  const tooLong = fn.emitValue(`icmp ugt i64 ${need}, ${I32_MAX}`)
  const size = elementSize(emitter, range.elem)
  const bytes = size === 1 ? count : fn.emitValue(`mul nuw nsw i64 ${count}, ${size}`)
  fn.emit(`br i1 ${tooLong}, label %${slow.label}, label %${growTest.label}`)

  fn.placeBlock(growTest)
  const cap = loadHeaderField(emitter, dst, 1, "i64")
  const short = fn.emitValue(`icmp ult i64 ${cap}, ${need}`)
  fn.emit(`br i1 ${short}, label %${empty.label}, label %${copy.label}`)

  fn.placeBlock(empty)
  const none = fn.emitValue(`icmp eq i64 ${len}, 0`)
  fn.emit(`br i1 ${none}, label %${exact.label}, label %${grow.label}`)

  // `dst` holds nothing to keep, so it gets exactly `need` slots, once, where
  // growing would double from four and copy the prefix at every step.
  fn.placeBlock(exact)
  const data = fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${bytes})`)
  storeHeaderField(emitter, dst, 2, data, "i8*")
  storeHeaderField(emitter, dst, 1, need, "i64")
  fn.emit(`br label %${copy.label}`)

  fn.placeBlock(grow)
  storeHeaderField(emitter, dst, 0, cap, "i64")
  fn.emit(`call void ${emitter.useRuntime("nish_array_grow")}(${HEADER_PTR} ${dst}, i64 ${size})`)
  fn.emit(`br label %${growTest.label}`)

  fn.placeBlock(copy)
  emitter.declare(
    `declare void @${MEMCPY}(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)`
  )
  const to = elementBytes(emitter, dst, range.elem, len)
  const from = elementBytes(emitter, src, range.elem, lo64)
  fn.emit(`call void @${MEMCPY}(i8* ${to}, i8* ${from}, i64 ${bytes}, i1 false)${elementAccess(emitter)}`)
  storeHeaderField(emitter, dst, 0, need, "i64")
  fn.emit(`br label %${end.label}`)

  fn.placeBlock(slow)
  return true
}

// ---- The loop-guarded additions ----------------------------------------------------------

/** Whether `node` is the identifier `name` or holds it. */
const holdsName = (node: Node, name: string): boolean => {
  if (isIdentNamed(node, name)) {
    return true
  }
  for (const child of node.children) {
    if (holdsName(child, name)) {
      return true
    }
  }
  return false
}

/** Whether anything in `node` declares `name`: a declarator or a parameter whose binding holds it. */
const redeclaresName = (node: Node, name: string): boolean => {
  if ((node.kind === NodeKind.VarDecl || node.kind === NodeKind.Param) && holdsName(node.children[0], name)) {
    return true
  }
  for (const child of node.children) {
    if (redeclaresName(child, name)) {
      return true
    }
  }
  return false
}

/**
 * Whether anything in `node` assigns or steps a variable named `name`, by
 * name or through a destructuring target. A write to an element or a field
 * writes no variable.
 */
const writesVariableNamed = (node: Node, name: string): boolean => {
  let target: Node | null = null
  if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    target = unwrapParens(node.children[0])
  } else if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    target = unwrapParens(node.children[0])
  }
  if (
    target !== null &&
    target.kind !== NodeKind.Member &&
    target.kind !== NodeKind.Index &&
    holdsName(target, name)
  ) {
    return true
  }
  for (const child of node.children) {
    if (writesVariableNamed(child, name)) {
      return true
    }
  }
  return false
}

/**
 * `node` has one value for the whole of the loop `stmt`: a literal, or a
 * local, parameter or constant typed `type` that nothing in `stmt` writes or
 * declares again. A closure cannot assign what it captures (NL2586), so a
 * call in the loop cannot move it either.
 */
const holdsAcrossLoop = (emitter: Emitter, node: Node, stmt: Node, type: i32): boolean => {
  if (emitter.typeOf(node) !== type) {
    return false
  }
  if (node.kind === NodeKind.Number) {
    return true
  }
  if (node.kind !== NodeKind.Ident) {
    return false
  }
  const program = emitter.program
  if (program.nodeLocals[node.id] === null && program.nodeConstants[node.id] === null) {
    return false
  }
  return !writesVariableNamed(stmt, node.text) && !redeclaresName(stmt, node.text)
}

/** A checked `x + i` in a counted loop's body and its loop-invariant operand `x`. */
class GuardedAdd {
  node: Node
  operand: Node

  constructor(node: Node, operand: Node) {
    this.node = node
    this.operand = operand
  }
}

/**
 * Every signed `x + i` and `i + x` in `node`, typed `type`, that the bounds
 * walk left checked and whose `x` holds across `stmt`. A function or class
 * inside the loop is emitted as a function of its own, so it is passed over.
 */
const collectGuardedAdds = (
  emitter: Emitter,
  node: Node,
  stmt: Node,
  counter: string,
  type: i32,
  out: GuardedAdd[]
): void => {
  if (node.kind === NodeKind.Arrow || node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Class) {
    return
  }
  if (
    node.kind === NodeKind.Binary &&
    node.text === "+" &&
    emitter.typeOf(node) === type &&
    !emitter.program.nodeProvenNoOverflow[node.id]
  ) {
    const left = unwrapParens(node.children[0])
    const right = unwrapParens(node.children[1])
    if (isIdentNamed(right, counter) && holdsAcrossLoop(emitter, left, stmt, type)) {
      out.push(new GuardedAdd(node, left))
    } else if (isIdentNamed(left, counter) && holdsAcrossLoop(emitter, right, stmt, type)) {
      out.push(new GuardedAdd(node, right))
    }
  }
  for (const child of node.children) {
    collectGuardedAdds(emitter, child, stmt, counter, type, out)
  }
}

/**
 * The checked additions of `for (let i = J; i < B; i++) body` that one test
 * before the loop can vouch for: each `x + i` in the body whose `x` and `B`
 * hold across the loop, where `i` is the loop's own signed 32- or 64-bit
 * `let`, stepped by one and written nowhere else. In the body `i` runs over
 * `J ..= B - 1` and `x + i` is monotone in `i`, so `x + J` and `x + B - 1`
 * fitting means every `x + i` the loop computes fits.
 *
 * The test is emitted here, after the initializer: an `i1` that is set when
 * any `x + J` or `x + (B - 1)` overflows. Each addition then branches on it
 * (`emitSignedArith`): clear, it is `add nsw`; set, it is the checked
 * addition as before, which panics at the iteration and the operator where it
 * always did — nothing is checked earlier (docs/LANGUAGE.md: an overflow
 * panics where the operation runs). The test is the same on every iteration,
 * so LLVM's loop unswitching splits the loop on it, and the copy that runs
 * when it is clear has `nsw` additions, which the loop passes widen into the
 * induction variable: a byte comparison `s[a + i] !== s[b + i]` loses two
 * overflow branches and two sign extensions per byte.
 *
 * `B - 1` is a plain `sub`: when it wraps, `B` is the minimum, the loop never
 * runs and nothing reads the test. Answers how many guards were registered
 * before, for `releaseAddGuards` once the loop is emitted.
 */
export const emitAddGuards = (emitter: Emitter, stmt: Node): i32 => {
  const mark = emitter.addGuardNodes.length
  const init = stmt.children[0]
  const cond = stmt.children[1]
  if (init.kind !== NodeKind.Var || init.children[0].children.length !== 1 || cond.kind !== NodeKind.Binary) {
    return mark
  }
  const declared = init.children[0].children[0].children[0]
  if (
    declared.kind !== NodeKind.Ident ||
    cond.text !== "<" ||
    !isIdentNamed(cond.children[0], declared.text)
  ) {
    return mark
  }
  const name = declared.text
  const counter = cond.children[0]
  const type = emitter.typeOf(counter)
  const body = stmt.children[3]
  if (
    (type !== T_I32 && type !== T_I64) ||
    !isUnitStep(stmt.children[2], name) ||
    writesVariableNamed(cond, name) ||
    writesVariableNamed(body, name) ||
    redeclaresName(body, name) ||
    !holdsAcrossLoop(emitter, cond.children[1], stmt, type)
  ) {
    return mark
  }
  const adds: GuardedAdd[] = []
  collectGuardedAdds(emitter, body, stmt, name, type, adds)
  if (adds.length === 0) {
    return mark
  }
  const fn = emitter.fn
  const ty = emitter.llvm(type)
  const bound = emitter.emitExpression(cond.children[1])
  const first = emitter.emitExpression(counter)
  const last = fn.emitValue(`sub ${ty} ${bound}, 1`)
  const seen: string[] = []
  let may = ""
  for (const add of adds) {
    if (seen.indexOf(add.operand.text) >= 0) {
      continue
    }
    seen.push(add.operand.text)
    const x = emitter.emitExpression(add.operand)
    const lo = addWithOverflow(emitter, ty, x, first)
    const hi = addWithOverflow(emitter, ty, x, last)
    const either = fn.emitValue(`or i1 ${lo[1]}, ${hi[1]}`)
    may = may === "" ? either : fn.emitValue(`or i1 ${may}, ${either}`)
  }
  for (const add of adds) {
    emitter.addGuardNodes.push(add.node.id)
    emitter.addGuardFlags.push(may)
    emitter.addGuardFns.push(fn)
  }
  return mark
}

/** Drop the guards `emitAddGuards` registered after `mark`, once their loop is emitted. */
export const releaseAddGuards = (emitter: Emitter, mark: i32): void => {
  while (emitter.addGuardNodes.length > mark) {
    emitter.addGuardNodes.pop()
    emitter.addGuardFlags.pop()
    emitter.addGuardFns.pop()
  }
}

// ---- WP34 N2: the bulk writes -------------------------------------------------------------

/** The address of element `idx` of `arr` as the `i8*` a byte intrinsic takes. */
const elementBytes = (emitter: Emitter, arr: string, elem: i32, idx: string): string => {
  const ty = slotType(emitter, elem)
  const slot = elementPointer(emitter, new ArrayBase(arr, null), elem, idx)
  return ty === "i8" ? slot : emitter.fn.emitValue(`bitcast ${ty}* ${slot} to i8*`)
}

/**
 * `dst.set(src, at)`: every element of `src` into `dst` from `at` on, as one
 * byte copy. `TypedArray.prototype.set` promises the copy behaves as if `src`
 * were read first, overlap or not, so the copy is an `llvm.memmove`; it is an
 * `llvm.memcpy` only where the checker proved the two buffers distinct
 * (`nodeDisjointCopy`), because a `memcpy` over overlapping bytes is undefined.
 *
 * The range written is checked the way `s.slice(from, to)` checks what it
 * reads, `0 <= at <= at + src.length <= dst.length`, and fails through the
 * same panic, which prints that range: JavaScript throws a `RangeError` for
 * exactly these offsets. The lengths are read after every argument has been
 * evaluated, as JavaScript reads them, and the copy carries the element
 * alias scope, because it touches element bytes and never a header.
 */
const emitSet = (emitter: Emitter, expr: Node, dst: string, elem: i32): string => {
  const fn = emitter.fn
  const args = expr.children[1].children
  const src = emitter.emitExpression(args[0])
  const at = args.length > 1 ? emitOffset(emitter, args[1]) : "0"
  const count = loadLength(emitter, src)
  // `src/analysis/bounds.ts` proved the range on the call (`judgeRangeCheck`).
  if (!emitter.program.nodeProvenIndex[expr.id]) {
    const end = fn.emitValue(`add i64 ${at}, ${count}`)
    emitSliceCheck(emitter, at, end, loadLength(emitter, dst), true, "set")
  }
  const size = elementSize(emitter, elem)
  const bytes = size === 1 ? count : fn.emitValue(`mul i64 ${count}, ${size}`)
  const disjoint = emitter.program.nodeDisjointCopy[expr.id]
  const copy = disjoint ? MEMCPY : MEMMOVE
  const noalias = disjoint ? "noalias " : ""
  emitter.declare(
    `declare void @${copy}(i8* ${noalias}nocapture writeonly, i8* ${noalias}nocapture readonly, i64, i1 immarg)`
  )
  const to = elementBytes(emitter, dst, elem, at)
  const from = elementBytes(emitter, src, elem, "0")
  fn.emit(`call void @${copy}(i8* ${to}, i8* ${from}, i64 ${bytes}, i1 false)${elementAccess(emitter)}`)
  return "void"
}

/**
 * An offset of `set` or an end of `fill` as an `i64`, converted the way
 * JavaScript's `ToIntegerOrInfinity` converts it. A float goes through
 * `llvm.fptosi.sat`, never a bare `fptosi`, whose answer for NaN, an infinity
 * or a value past the `i64` range is poison: NaN is 0, a fraction truncates
 * toward zero, and an infinity or 1e300 saturates to the `i64` bound on its
 * side, which the clamp of `fill` and the range check of `set` then answer as
 * JavaScript does. An integer is `emitIndex`'s widening: exact below 64 bits,
 * and at 64 bits the bits as they are, so a `u64` of 2^63 or more arrives as an
 * `i64` whose sign bit is set. `set`'s range check compares unsigned and
 * refuses it; `fill` has to know the type was unsigned (`relativeIndex`).
 */
export const emitOffset = (emitter: Emitter, expr: Node): string => {
  const type = emitter.typeOf(expr)
  if (!isFloat(type)) {
    return emitIndex(emitter, expr)
  }
  const ty = emitter.llvm(type)
  const value = emitter.emitExpression(expr)
  const intrinsic = emitter.useRuntime(`llvm.fptosi.sat.i64.${ty === "float" ? "f32" : "f64"}`)
  return emitter.fn.emitValue(`call i64 ${intrinsic}(${ty} ${value})`)
}

/** `expr` is an integer literal, which `emitIndex` folds to its value. */
const isIntegerLiteral = (emitter: Emitter, expr: Node): boolean =>
  unwrapParens(expr).kind === NodeKind.Number && !isFloat(emitter.typeOf(expr))

/**
 * JavaScript's relative index, which `fill` takes for each end: a negative
 * `k` counts back from `len`, and either way the answer is clamped into
 * `[0, len]`, so no offset is ever out of range and `fill` never panics. An
 * integer literal, the usual spelling of an end, is never negative (a minus
 * sign is a unary operator), so it needs only the upper half of the clamp. An
 * unsigned end is never negative either, but a `u64` of 2^63 or more has its
 * sign bit set, so its upper half is `llvm.umin`: the signed test would count
 * it back from the end, and fill the whole array where it should fill nothing.
 */
const relativeIndex = (emitter: Emitter, end: Node, k: string, len: string): string => {
  const fn = emitter.fn
  if (isUnsigned(emitter.typeOf(end))) {
    return fn.emitValue(`call i64 ${emitter.useRuntime("llvm.umin.i64")}(i64 ${k}, i64 ${len})`)
  }
  if (isIntegerLiteral(emitter, end)) {
    return fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smin.i64")}(i64 ${k}, i64 ${len})`)
  }
  const negative = fn.emitValue(`icmp slt i64 ${k}, 0`)
  const back = fn.emitValue(`add i64 ${len}, ${k}`)
  const low = fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smax.i64")}(i64 ${back}, i64 0)`)
  const high = fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smin.i64")}(i64 ${k}, i64 ${len})`)
  return fn.emitValue(`select i1 ${negative}, i64 ${low}, i64 ${high}`)
}

/**
 * `a.fill(value, start, end)`: `value` into every slot of `[start, end)`, each
 * end relative and clamped as JavaScript's are. A one-byte element is one
 * `llvm.memset`. A wider one is a store loop of the one value, counted and
 * with nothing else in it, which is the shape LLVM vectorises — and which
 * `opt -O2`'s loop-idiom pass turns into a `memset` by itself when the value
 * is a repeated byte, zero above all, so no second lowering is written here.
 * `slotType` answers `i8` for a `boolean` too, whose value is an `i1` no
 * `memset` takes, but the checker refuses `fill` and `set` on `boolean[]`
 * (`tests/cases/reject_bytes_fill_bool`), so only `u8[]` and `i8[]` reach it.
 */
const emitFill = (emitter: Emitter, expr: Node, arr: string, elem: i32): string => {
  const fn = emitter.fn
  const args = expr.children[1].children
  const value = emitter.emitExpression(args[0])
  const start = args.length > 1 ? emitOffset(emitter, args[1]) : ""
  const stop = args.length > 2 ? emitOffset(emitter, args[2]) : ""
  const len = loadLength(emitter, arr)
  const from = start.length > 0 ? relativeIndex(emitter, args[1], start, len) : "0"
  const to = stop.length > 0 ? relativeIndex(emitter, args[2], stop, len) : len
  if (slotType(emitter, elem) === "i8") {
    const span = fn.emitValue(`sub i64 ${to}, ${from}`)
    const count = fn.emitValue(`call i64 ${emitter.useRuntime("llvm.smax.i64")}(i64 ${span}, i64 0)`)
    emitter.declare(`declare void @${MEMSET}(i8* nocapture writeonly, i8, i64, i1 immarg)`)
    const at = elementBytes(emitter, arr, elem, from)
    fn.emit(`call void @${MEMSET}(i8* ${at}, i8 ${value}, i64 ${count}, i1 false)${elementAccess(emitter)}`)
    return "void"
  }
  const slot = fn.emitAlloca("fill.at", "i64", 8)
  fn.emit(`store i64 ${from}, i64* ${slot}, align 8`)
  const condBlock = fn.newBlock("fill.cond")
  const bodyBlock = fn.newBlock("fill.body")
  const endBlock = fn.newBlock("fill.end")
  fn.emit(`br label %${condBlock.label}`)
  fn.placeBlock(condBlock)
  const at = fn.emitValue(`load i64, i64* ${slot}, align 8`)
  const more = fn.emitValue(`icmp slt i64 ${at}, ${to}`)
  fn.emit(`br i1 ${more}, label %${bodyBlock.label}, label %${endBlock.label}`)
  fn.placeBlock(bodyBlock)
  storeElement(emitter, elementPointer(emitter, new ArrayBase(arr, null), elem, at), elem, value)
  const next = fn.emitValue(`add i64 ${at}, 1`)
  fn.emit(`store i64 ${next}, i64* ${slot}, align 8`)
  fn.emit(`br label %${condBlock.label}`)
  fn.placeBlock(endBlock)
  return "void"
}

export const emitArrayMethodCall = (emitter: Emitter, expr: Node, receiver: i32): string => {
  const elem = emitter.table.refOf(receiver)
  emitter.declareType(ARRAY_TYPE)
  const arr = emitter.emitExpression(expr.children[0].children[0])
  const name = expr.children[0].text
  if (name === "push") {
    return emitPush(emitter, expr, arr, elem)
  }
  if (name === "pop") {
    return emitPop(emitter, expr, arr, elem)
  }
  if (name === "indexOf" || name === "includes") {
    return emitArraySearch(emitter, expr, arr, elem)
  }
  if (name === "set") {
    return emitSet(emitter, expr, arr, elem)
  }
  if (name === "fill") {
    return emitFill(emitter, expr, arr, elem)
  }
  return emitJoin(emitter, expr, arr)
}

// ---- `for (const x of a)` ------------------------------------------------------------------

/**
 * The index lives in an i64 alloca (`%forof.idx`, which mem2reg promotes) and
 * the element is copied into the loop variable's slot at the top of the body,
 * so the body reads and writes it like any local. `break` leaves to
 * `forof.end`, `continue` goes to `forof.inc`.
 */
export const emitForOf = (emitter: Emitter, stmt: Node): void => {
  const read = emitter.program.nodeCallees[stmt.id]
  if (read !== null && isChannelReader(read)) {
    emitChannelWalk(emitter, stmt) // WP29 P3: a receive per pass
    return
  }
  if (read !== null) {
    emitWalk(emitter, stmt) // WP32: a walk of the global `Map` or `Set`
    return
  }
  const decl = stmt.children[0].children[0].children[0]
  const local = emitter.program.nodeLocals[decl.id]
  if (local === null) {
    process.exit(internalErrorFor("emitter: a `for...of` variable with no local recorded", emitter.opts.json))
  }
  if (emitter.typeOf(stmt.children[1]) === T_STRING) {
    emitStringWalk(emitter, stmt, local) // WP28 C1: `for-of-string`, a code point per pass
    return
  }
  const elem = local.type
  const ty = emitter.llvm(elem)
  const fn = emitter.fn
  emitter.declareType(ARRAY_TYPE)

  const condBlock = fn.newBlock("forof.cond")
  const bodyBlock = fn.newBlock("forof.body")
  const incBlock = fn.newBlock("forof.inc")
  const endBlock = fn.newBlock("forof.end")
  const slot = fn.emitAlloca(`${local.name}.addr`, ty, emitter.align(elem))
  emitter.setSlot(local, slot)
  const debug = emitter.debug
  if (debug !== null && !bindsHiddenReceiver(decl)) {
    debug.declareLocal(fn, local, slot, decl) // `-g`
  }
  const idxSlot = fn.emitAlloca("forof.idx", "i64", emitter.opts.optimizeAttributes ? 8 : 0)

  const arr = emitter.emitExpression(stmt.children[1])
  fn.emit(`store i64 0, i64* ${idxSlot}${emitter.align8()}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(condBlock)
  const idx = fn.emitValue(`load i64, i64* ${idxSlot}${emitter.align8()}`)
  const more = fn.emitValue(`icmp ult i64 ${idx}, ${loadLength(emitter, arr)}`)
  fn.emit(`br i1 ${more}, label %${bodyBlock.label}, label %${endBlock.label}`)

  fn.placeBlock(bodyBlock)
  // The loop variable holds what `a[i]` holds: for an inline record that is the
  // slot's address, so the body reads and writes the element in place.
  const value = loadElement(emitter, new ArrayBase(arr, null), elem, idx)
  fn.emit(`store ${ty} ${value}, ${ty}* ${slot}${emitter.alignSuffix(elem)}`)
  emitter.loops.push(new LoopTarget(endBlock, incBlock))
  emitter.emitStatement(stmt.children[2])
  emitter.loops.pop()
  if (!fn.currentBlock().terminated()) {
    fn.emit(`br label %${incBlock.label}`)
  }

  fn.placeBlock(incBlock)
  const current = fn.emitValue(`load i64, i64* ${idxSlot}${emitter.align8()}`)
  const next = fn.emitValue(`add i64 ${current}, 1`)
  fn.emit(`store i64 ${next}, i64* ${idxSlot}${emitter.align8()}`)
  fn.emit(`br label %${condBlock.label}`)

  fn.placeBlock(endBlock)
}

/**
 * A walk of `nish/bytes` lowered to its kernel (`src/features/simd/kernels.ts`). For
 * `copyBytesWalk`, `values` are `dst`, `at`, `src`, `from` and `count`, every
 * range already checked by `copyBytes`, and the copy is one `llvm.memmove`,
 * because `dst` and `src` may be one array. For a byte-class walk they are the
 * array, `from` and `to`, clamped by the public function to
 * `0 <= from <= to <= length`, and the kernel's `i64` answer lies in that
 * range, so truncating it to the walker's `i32` loses nothing.
 */
export const emitBytesKernel = (emitter: Emitter, walk: BytesWalk, values: string[]): string => {
  const fn = emitter.fn
  if (walk === BytesWalk.Copy) {
    const to = bytePointer(emitter, values[0], values[1])
    const from = bytePointer(emitter, values[2], values[3])
    const count = fn.emitValue(`sext i32 ${values[4]} to i64`)
    emitter.declare(
      `declare void @${MEMMOVE}(i8* nocapture writeonly, i8* nocapture readonly, i64, i1 immarg)`
    )
    fn.emit(`call void @${MEMMOVE}(i8* ${to}, i8* ${from}, i64 ${count}, i1 false)${elementAccess(emitter)}`)
    return "void"
  }
  const data = loadData(emitter, values[0])
  const from = fn.emitValue(`sext i32 ${values[1]} to i64`)
  const to = fn.emitValue(`sext i32 ${values[2]} to i64`)
  const stop = fn.emitValue(
    `call i64 ${emitter.useRuntime(bytesKernelOf(walk))}(i8* ${data}, i64 ${from}, i64 ${to})`
  )
  return fn.emitValue(`trunc i64 ${stop} to i32`)
}

/**
 * `JsonWriter.f64`'s walk in `nish/json`, lowered to its kernel
 * (`src/features/simd/kernels.ts`): `values` are the `u8[]`, the cursor and the `f64`. The
 * length is handed over as the walk's `toI32` reads it, which is never more
 * than the array holds, and the kernel checks the cursor and the room itself,
 * so nothing here is trusted to a caller.
 */
export const emitJsonPutF64Kernel = (emitter: Emitter, values: string[]): string => {
  const fn = emitter.fn
  const data = loadData(emitter, values[0])
  const length = fn.emitValue(`trunc i64 ${loadLength(emitter, values[0])} to i32`)
  return fn.emitValue(
    `call i32 ${emitter.useRuntime(JSON_PUT_F64_KERNEL)}(i8* ${data}, i32 ${length}, i32 ${values[1]}, double ${values[2]})`
  )
}

/**
 * `jsonPutString`'s walk in `nish/json`, lowered to its kernel
 * (`src/features/simd/kernels.ts`): `values` are the destination `u8[]`, its cursor, the
 * source `u8[]` and the window's `from` and `to`, which `jsonPutString` has
 * checked lie in the source. The destination's length is handed over as
 * `emitJsonPutF64Kernel` hands it, and the kernel checks the cursor and the
 * room itself.
 */
export const emitJsonPutStringKernel = (emitter: Emitter, values: string[]): string => {
  const fn = emitter.fn
  const data = loadData(emitter, values[0])
  const length = fn.emitValue(`trunc i64 ${loadLength(emitter, values[0])} to i32`)
  const src = loadData(emitter, values[2])
  const from = fn.emitValue(`sext i32 ${values[3]} to i64`)
  const to = fn.emitValue(`sext i32 ${values[4]} to i64`)
  return fn.emitValue(
    `call i32 ${emitter.useRuntime(JSON_PUT_STRING_KERNEL)}(i8* ${data}, i32 ${length}, i32 ${values[1]}, i8* ${src}, i64 ${from}, i64 ${to})`
  )
}

/** The address of byte `at`, an `i32` already checked to lie in `arr`, of a `u8[]`. */
const bytePointer = (emitter: Emitter, arr: string, at: string): string => {
  const data = loadData(emitter, arr)
  const offset = emitter.fn.emitValue(`sext i32 ${at} to i64`)
  return emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${offset}`)
}

// ---- WP50 S3: module storage --------------------------------------------------------

/**
 * The two globals of module storage `info` (`src/features/module-storage/storage.ts`): its
 * elements, zero-filled, and a header that points at them. Both are static,
 * so no code runs to build the storage and the header is the `%struct.nish_array`
 * every array is, which every indexing path already reads. `len` and `cap` are
 * the length, and nothing may change either. The data has external linkage
 * so a `--profile wasm-host` link can export its address (`--export=<symbol>.data`,
 * `docs/wp50-wasm-host.md` §5.2); a local symbol cannot be exported. Its
 * symbol, `nish_storage_<module>_<name>` (`Compilation.nameStorage`), is the
 * program's alone. The header is `internal` unless another module imports it.
 */
export const storageGlobals = (emitter: Emitter, info: ConstInfo, traces: RootTraces): void => {
  const slot = elementLLVMType(emitter.program, emitter.table, info.storageElem)
  const data = `[${info.intValue} x ${slot}]`
  emitter.declareType(ARRAY_TYPE)
  // WP55: a page reads no root storage, so its data stays internal and is
  // reached through the root table instead (`src/features/module-storage/root.ts`).
  const kept = info.root && emitter.opts.rootSymbols.length > 0
  emitter.declareGlobal(
    `@${info.storageSymbol}.data = ${kept ? "internal " : ""}global ${data} zeroinitializer, align 16`
  )
  if (kept) {
    rootTable(emitter, traces, info, data)
  }
  declareMirror(emitter, info)
  emitter.declareGlobal(
    `@${info.storageSymbol} = ${info.exported ? "" : "internal "}global ${ARRAY_STRUCT} { i64 ${info.intValue}, i64 ${info.intValue}, i8* bitcast (${data}* @${info.storageSymbol}.data to i8*) }, align 8`
  )
}

/**
 * The two globals of constant table `info` (`docs/LANGUAGE.md`, "Constant
 * tables"): its folded elements and a header over them, both `constant`, so
 * the table is read-only data the optimiser may read through, and no code
 * runs to build it. A byte table is a `c"…"` string, as LLVM prints one. The
 * data is `private`: nothing but the header names it. The header is
 * `internal` unless another module imports it, the storage rule; its symbol
 * is `nish_const_<module>_<name>` (`Compilation.nameStorage`).
 */
export const tableGlobals = (emitter: Emitter, info: ConstInfo): void => {
  const slot = elementLLVMType(emitter.program, emitter.table, info.storageElem)
  const data = `[${info.intValue} x ${slot}]`
  emitter.declareType(ARRAY_TYPE)
  emitter.declareGlobal(
    `@${info.storageSymbol}.data = private unnamed_addr constant ${data} ${tableInitializer(info, slot)}, align 16`
  )
  emitter.declareGlobal(
    `@${info.storageSymbol} = ${info.exported ? "" : "internal "}constant ${ARRAY_STRUCT} { i64 ${info.intValue}, i64 ${info.intValue}, i8* bitcast (${data}* @${info.storageSymbol}.data to i8*) }, align 8`
  )
}

/** A constant table's elements as an LLVM array constant: `c"\\00\\01"` for bytes, `[i32 1, i32 2]` otherwise. */
const tableInitializer = (info: ConstInfo, slot: string): string => {
  const out = new StringBuilder()
  if (info.storageElem === T_U8) {
    out.add('c"')
    for (const v of info.tableInts) {
      irEscapeByte(out, toI32(v))
    }
    out.add('"')
    return out.toText()
  }
  out.add("[")
  let i = 0
  const n = info.storageElem === T_F64 ? info.tableFloats.length : info.tableInts.length
  while (i < n) {
    if (i > 0) {
      out.add(", ")
    }
    out.add(slot)
    out.add(" ")
    out.add(info.storageElem === T_F64 ? floatText(info.tableFloats[i], T_F64) : `${info.tableInts[i]}`)
    i = i + 1
  }
  out.add("]")
  return out.toText()
}

/** The table another module declares, as this module reaches it: by its header. */
export const tableDeclaration = (emitter: Emitter, info: ConstInfo): void => {
  emitter.declareType(ARRAY_TYPE)
  emitter.declareGlobal(`@${info.storageSymbol} = external constant ${ARRAY_STRUCT}, align 8`)
}

/** Module storage as a function reaches it: its header, declared where another module's. */
export const storageHeader = (emitter: Emitter, info: ConstInfo): string => {
  if (info.origin !== emitter.program.source) {
    emitter.declareType(ARRAY_TYPE)
    emitter.declareGlobal(`@${info.storageSymbol} = external global ${ARRAY_STRUCT}, align 8`)
  }
  return `@${info.storageSymbol}`
}
