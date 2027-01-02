// Class, interface and struct lowering for stage1 (stage0's `src/codegen/emit/
// classes.ts` and the member dispatch of `emit/members.ts`;
// docs/wp14-selfhost.md milestone S4).
//
// Layout: `%struct.<symbol> = type { <field types in declaration order> }`, with
// the size and padding the checker computed exactly as clang lays out the
// equivalent C struct. A value of struct type is a `%struct.<Name>*` into the
// arena, or an entry-block `alloca` when the escape analysis proved it does
// not outlive the function.
//
// `implements` is the only widening (WP25): `%struct.Square` lists `Shape`'s
// fields first, so every `Shape` operation works on a `Square` object through
// one `bitcast`. There is no inheritance and no vtable — a method call
// resolves to the method of the receiver's own type. A call on a `Dyn<I>` is no
// exception here: the callee the checker recorded is its dispatcher, an ordinary
// function that `src/features/dyn` synthesised.
//
// The member dispatch that stage0's `src/` spreads over three tables keyed by the
// receiver's type kind is the `if` chain in `emitPropertyAccess` and
// `emitMethodCall` here, which is D2 again: the tables needed a registration
// per family and the language has no function values to register.

import { Emitter } from "./emit"
import { emitFfiNullTest, emitRangedStore } from "./builtins"
import { rootClosureStructs } from "../features/module-storage/root"
import { emitPackedResult, emitResultReturningCall, resultTypeDecl } from "./result"
import { fieldTbaa } from "./tbaa"
import {
  arrayLoadFacts,
  emitArrayLength,
  emitArrayMethodCall,
  emitBoxedArrayAssignment,
  emitEmptyArray,
  emitInlineArrayAssignment,
  emitNewArray,
  emitStoreReceiver,
  finishReceiver,
  initInlineArrays,
  inlineHeaderPointer,
  retakeReceiver,
  SLICE_TYPE,
} from "./arrays"
import {
  emitFloatArithmetic,
  withoutEquals,
  compoundIntegerOpcode,
  emitBitwiseCombine,
  emitIntBinary,
  floatText,
  isBitwiseAssignment,
} from "./ops"
import { wrappingSub } from "nish:unsafe"
import { numericLiteralValue, parseIntegerLiteral } from "../checker/constants"
import { placeAlign } from "../checker/c-layout"
import { emitStringLength, emitStringMethodCall, guardKeep } from "./strings"
import { intrinsicType, omittedDefaults, unwrapParens } from "./util"
import {
  accessSuffix,
  byteFieldPointer,
  layoutForWindows,
  loadBits,
  objectAlign,
  storeBits,
  structBytes,
} from "./c-fields"
import { loadCUnion, storeCUnion } from "./c-union"
import { internalErrorFor } from "../support/ice"
import { isGuardedAccess } from "../features/parallel/parallel"
import { quotedKeyOf } from "../features/json/literal-key"
import { Node, NodeKind } from "../syntax/nodes"
import { FieldInfo, FunctionSig, STRUCT_INTERFACE, StructInfo } from "../checker/program"
import { ARRAY_TYPE } from "./runtime"
import { irEscape, jsonQuote } from "../support/strings"
import { ARRAY_STRUCT, isFloat, T_I32, T_STRING, T_VOID, UNION_TYPE } from "../checker/types"

// ---- Helpers ------------------------------------------------------------------------

/** The `StructInfo` behind a struct-typed value; the checker resolved the same one. */
export const structInfoOf = (emitter: Emitter, type: i32): StructInfo => {
  const info = emitter.program.structByType(type)
  if (info !== null) {
    return info
  }
  process.exit(
    internalErrorFor(`emitter: unknown struct \`${emitter.table.nameOf(type)}\``, emitter.opts.json)
  )
}

/** `%struct.<symbol>` without the trailing `*`. */
export const structTypeName = (info: StructInfo): string => `%struct.${info.symbol}`

/** Address of `field` inside the object `receiver` (a `%struct.X*` value). */
export const structFieldPointer = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo
): string => {
  if (info.byteBody) {
    return byteFieldPointer(emitter, info, receiver, field)
  }
  const ty = structTypeName(info)
  return emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${field.index}`)
}

/**
 * The value of `field` in `receiver`. `place` is the alignment of the
 * receiver's address, which only a struct nested in a packed one has less of
 * than its class says (`placeAlign`); 0 is the class's own.
 */
export const loadField = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  inLoop: boolean = false,
  place: i32 = 0
): string => {
  if (field.bitWidth >= 0) {
    return loadBits(emitter, info, receiver, field)
  }
  const ty = emitter.llvm(field.type)
  const ptr = structFieldPointer(emitter, info, receiver, field)
  const tbaa = fieldTbaa(emitter, info, field)
  if (field.link) {
    return decodeLink(emitter, ty, emitter.fn.emitValue(`load i32, i32* ${ptr}, align 4${tbaa}`))
  }
  const shared = info.kind === STRUCT_INTERFACE || info.layout || field.boxed || field.inline()
  const facts = shared || !inLoop ? "" : arrayLoadFacts(emitter, field.type)
  const align = accessSuffix(emitter, info, field, place > 0 ? place : info.align, field.type)
  return emitter.fn.emitValue(`load ${ty}, ${ty}* ${ptr}${align}${tbaa}${facts}`)
}

export const storeField = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  value: string,
  place: i32 = 0
): void => {
  if (field.bitWidth >= 0) {
    storeBits(emitter, info, receiver, field, value)
    return
  }
  const ty = emitter.llvm(field.type)
  const ptr = structFieldPointer(emitter, info, receiver, field)
  if (field.link) {
    const offset = encodeLink(emitter, ty, value)
    emitter.fn.emit(`store i32 ${offset}, i32* ${ptr}, align 4${fieldTbaa(emitter, info, field)}`)
    return
  }
  const tbaa = fieldTbaa(emitter, info, field)
  const align = accessSuffix(emitter, info, field, place > 0 ? place : info.align, field.type)
  emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${ptr}${align}${tbaa}`)
}

// WP48 (docs/wp48-ref32-classes.md §4): a link is a 32-bit offset, in 4-byte
// units, into the arena's reserved range, and 0 is `null`. On Linux the range
// sits at a fixed address below 16 GiB, so the offset is the address shifted
// (zero-based) and null needs no test; elsewhere it is relative to
// `@nish_ref_base`, which the runtime sets once before `main`. The based IR
// is pinned only by its text (`tests/cases/compact_darwin.ll`): Linux CI cannot
// run a macOS binary, so no test executes it. The slot's load and store carry
// the `ref32` TBAA tag (`fieldTbaa`), so a link never aliases an `i32` field.

/** The `ty` (a `%struct.R*`) that the 32-bit link `slot` holds. */
const decodeLink = (emitter: Emitter, ty: string, slot: string): string => {
  const fn = emitter.fn
  const wide = fn.emitValue(`zext i32 ${slot} to i64`)
  const bytes = fn.emitValue(`shl nuw nsw i64 ${wide}, 2`)
  if (emitter.zeroBasedLinks) {
    return fn.emitValue(`inttoptr i64 ${bytes} to ${ty}`)
  }
  const base = loadRefBase(emitter)
  const at = fn.emitValue(`getelementptr inbounds i8, i8* ${base}, i64 ${bytes}`)
  const object = fn.emitValue(`bitcast i8* ${at} to ${ty}`)
  const isNull = fn.emitValue(`icmp eq i32 ${slot}, 0`)
  return fn.emitValue(`select i1 ${isNull}, ${ty} null, ${ty} ${object}`)
}

/** The 32-bit link that holds `value`, a `ty` (`%struct.R*`) in the range or null. */
const encodeLink = (emitter: Emitter, ty: string, value: string): string => {
  const fn = emitter.fn
  const address = fn.emitValue(`ptrtoint ${ty} ${value} to i64`)
  if (emitter.zeroBasedLinks) {
    const units = fn.emitValue(`lshr i64 ${address}, 2`)
    return fn.emitValue(`trunc i64 ${units} to i32`)
  }
  const base = fn.emitValue(`ptrtoint i8* ${loadRefBase(emitter)} to i64`)
  const bytes = fn.emitValue(`sub i64 ${address}, ${base}`)
  const units = fn.emitValue(`lshr i64 ${bytes}, 2`)
  const offset = fn.emitValue(`trunc i64 ${units} to i32`)
  const isNull = fn.emitValue(`icmp eq ${ty} ${value}, null`)
  return fn.emitValue(`select i1 ${isNull}, i32 0, i32 ${offset}`)
}

/** `@nish_ref_base`, which never changes once `main` runs (`!invariant.load`). */
const loadRefBase = (emitter: Emitter): string => {
  emitter.readsRefBase = true
  const invariant = emitter.metadata("!{}")
  return emitter.fn.emitValue(`load i8*, i8** @nish_ref_base, align 8, !invariant.load ${invariant}`)
}

/**
 * Storage for one object of `info`: an entry-block alloca when `site` was
 * proved not to escape (at least 8-aligned like arena objects, so every pointer
 * attribute stays true), else `info.size` bytes bumped from the arena.
 */
const allocate = (emitter: Emitter, info: StructInfo, site: Node): string => {
  // A compact class is never a stack site (`compactType` in escape.ts): a
  // link reaches only the arena's range.
  if (emitter.isStackSite(site)) {
    return emitter.fn.emitAlloca(`${info.name}.obj`, structTypeName(info), objectAlign(info))
  }
  return arenaObject(emitter, info)
}

/**
 * Whether an instance of `info` comes from `@nish_alloc_ref` (WP48): a compact
 * class of alignment 4 in a build that compresses, rounded to 4 rather than 8.
 * One with an 8-aligned field keeps `@nish_alloc_struct`, whose blocks are
 * 8-aligned; both are in the arena's range, which is all a link needs.
 */
const compactInstance = (emitter: Emitter, info: StructInfo): boolean =>
  info.compact && info.align < 8 && emitter.opts.compactLinks

/** `info.size` bytes from the arena, as a `%struct.X*`. */
export const arenaObject = (emitter: Emitter, info: StructInfo): string => {
  const raw = compactInstance(emitter, info)
    ? emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_ref")}(i64 ${info.size})`)
    : structBytes(emitter, info)
  return emitter.fn.emitValue(`bitcast i8* ${raw} to ${structTypeName(info)}*`)
}

/**
 * The name of `cls`'s tag constant after `@.errname.`: its symbol, unique
 * program-wide once WP57 has qualified a clashing private class, or
 * `std.Failure` for every instance of `Failure<C>`, which share one tag. No
 * symbol has a dot without a `$` before it, so a user class named `Failure`
 * keeps a tag of its own.
 */
export const errorTagName = (cls: StructInfo): string => (cls.instance !== null ? FAILURE_TAG : cls.symbol)

/** The tag every `Failure<C>` shares (`errorTagName`). */
export const FAILURE_TAG: string = "std.Failure"

/**
 * WP67 S2: the class tag `@.errname.<tag>` of an `Error` implementer, whose
 * address its `name` field holds. Unlike every other string constant it is
 * not `unnamed_addr`, so LLVM never merges it with an equal literal and its
 * address names the class; `linkonce_odr` keeps one copy per program, so every
 * module that builds the class stores, and every query compares, the same
 * address (docs/wp67-error-causes.md §6).
 */
export const errorTagConstant = (emitter: Emitter, tag: string, text: string): string =>
  addressedString(emitter, `@.errname.${tag}`, text)

/**
 * A string constant whose address is its identity: `global`, `linkonce_odr`
 * and not `unnamed_addr`, holding `text`. Every module that names `global`
 * defines it with the same text, so the program keeps one copy and an
 * address compare tells it from every other string.
 */
export const addressedString = (emitter: Emitter, global: string, text: string): string => {
  const array = `[${text.length + 1} x i8]`
  const type = `{ i64, ${array} }`
  emitter.declareGlobal(
    `${global} = linkonce_odr constant ${type} { i64 ${text.length}, ${array} c"${irEscape(text)}\\00" }, align 8`
  )
  return `bitcast (${type}* ${global} to i8*)`
}

/**
 * The LLVM constant for a field initializer, from its syntax and the field's
 * type alone, or, for an enum member such as `Kind.Array`, from the value the
 * checker folded into `field.initializerValue`. The checker only admits
 * literals and enum members here, and the node may belong to another module
 * (an imported class `new`ed without a constructor), whose type table and
 * enums this emitter does not have.
 */
const initializerConstant = (emitter: Emitter, field: FieldInfo): string => {
  const init = field.initializer
  if (init === null) {
    process.exit(internalErrorFor("emitter: a field initializer that is not there", emitter.opts.json))
  }
  const negated = init.kind === NodeKind.Unary
  const literal = negated ? init.children[0] : init
  if (literal.kind === NodeKind.True) {
    return "true"
  }
  if (literal.kind === NodeKind.False) {
    return "false"
  }
  if (literal.kind === NodeKind.Null) {
    // A nullable function reference is an `i32` tag whose `null` is 0 (WP51
    // stage 2), and a closure's is that tag with every slot clear (WP93 S4).
    if (emitter.table.fnRefWidth(field.type) > 0) {
      return "zeroinitializer"
    }
    return emitter.table.isFnRef(emitter.table.stripNull(field.type)) ? "0" : "null"
  }
  if (literal.kind === NodeKind.String) {
    const tagged = field.errorClass
    return tagged !== null
      ? errorTagConstant(emitter, errorTagName(tagged), literal.text)
      : emitter.stringConstant(literal.text)
  }
  if (literal.kind === NodeKind.Template) {
    // A template with no holes is a string literal; its one text part is the value.
    return emitter.stringConstant(literal.children.length > 0 ? literal.children[0].text : "")
  }
  if (literal.kind === NodeKind.Member) {
    return `${field.initializerValue}` // `Kind.Array`, folded by the checker
  }
  if (isFloat(field.type)) {
    const value = numericLiteralValue(literal.text)
    return floatText(negated ? -value : value, field.type)
  }
  // `-9223372036854775808` reads as `i64` min, whose negation is itself.
  let value = parseIntegerLiteral(literal.text)
  if (negated) {
    value = wrappingSub(toI64(0), value)
  }
  return field.type === T_I32 ? `${toI32(value)}` : `${value}`
}

/**
 * The value a call passes for parameter `p` of `sig`, which it leaves out:
 * the default's constant, or, for a default that names an earlier parameter,
 * the value the call passed for that one, which `passed` holds by parameter
 * index. No branch in the callee: a call that writes every argument is the
 * call it always was.
 */
export const defaultValue = (emitter: Emitter, sig: FunctionSig, p: i32, passed: string[]): string => {
  const field = sig.defaultOf(p)
  if (field === null) {
    process.exit(
      internalErrorFor(`emitter: no default for parameter ${p} of \`${sig.name}\``, emitter.opts.json)
    )
  }
  return field.index >= 0 ? passed[field.index] : initializerConstant(emitter, field)
}

/**
 * The value a field initializer stores: a fresh empty array for `[]`, a fresh
 * arena object built by its class's constructor (or initializers) for
 * `new C(...)`, whose arguments are constants (`FieldInfo.initArgs`), and
 * the constant `initializerConstant` writes for anything else. Read from the
 * field and the classes alone, as `initializerConstant` is, because a class
 * without a constructor runs its initializers at another module's `new`.
 * Always the arena: the object is stored into another one, which the escape
 * analysis has not followed (`initializersAllocate`).
 */
export const initializerValue = (emitter: Emitter, field: FieldInfo): string => {
  const init = field.initializer
  if (init !== null && init.kind === NodeKind.Array) {
    return emitEmptyArray(emitter)
  }
  const made = field.initNew
  if (init === null || made === null) {
    return initializerConstant(emitter, field)
  }
  const obj = arenaObject(emitter, made)
  initInlineArrays(emitter, made, obj)
  const ctor = made.ctor
  if (ctor !== null) {
    const none: Node[] = []
    emitCall(emitter, ctor, obj, none, field.initArgs, init)
  } else {
    emitFieldInitializers(emitter, made, obj)
  }
  return obj
}

/** Store the initializers of the fields `info` declares itself, in declaration order. */
const emitFieldInitializers = (emitter: Emitter, info: StructInfo, receiver: string): void => {
  for (const field of info.fields) {
    if (field.initializer !== null) {
      storeField(emitter, info, receiver, field, initializerValue(emitter, field))
    }
  }
}

/**
 * Run the construction of `info` on the object at `receiver` with `args`: its
 * constructor when it has one, otherwise its literal initializers.
 */
const constructObject = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  args: Node[],
  site: Node
): void => {
  const ctor = info.ctor
  if (ctor !== null) {
    const constants: FieldInfo[] = []
    emitCall(emitter, ctor, receiver, args, constants, site)
    return
  }
  emitFieldInitializers(emitter, info, receiver)
}

/** Constructor prologue: the literal initializer stores, before the body runs. */
export const emitConstructorPrologue = (emitter: Emitter, sig: FunctionSig): void => {
  const info = sig.owner
  if (info === null) {
    process.exit(internalErrorFor("emitter: a constructor with no owning class", emitter.opts.json))
  }
  emitFieldInitializers(emitter, info, "%this")
}

// ---- Expressions ----------------------------------------------------------------------

/**
 * `...s` among a literal's properties: each field the checker recorded
 * (`nodeSpreadCopies`) loaded from `s` and stored into the literal -- the
 * fields no later entry sets, so a field is stored once whichever entry wins.
 * A name is read again for each field, as the `f: s.f` written out would
 * read it; anything else is evaluated once, where it stands.
 */
const emitSpreadCopy = (emitter: Emitter, info: StructInfo, obj: string, spread: Node): void => {
  const copy = emitter.program.nodeSpreadCopies[spread.id]
  if (copy === null) {
    process.exit(internalErrorFor("emitter: an object spread the checker did not record", emitter.opts.json))
  } else {
    const sourceInfo = structInfoOf(emitter, copy.source)
    const value = spread.children[0]
    const named = value.kind === NodeKind.Ident
    const once = named ? "" : emitter.emitExpression(value)
    for (const name of copy.fields) {
      const from = sourceInfo.field(name)
      const into = info.field(name)
      if (from === null || into === null) {
        process.exit(
          internalErrorFor(
            `emitter: spread field \`${name}\` missing from \`${info.name}\``,
            emitter.opts.json
          )
        )
      } else {
        const source = named ? emitter.emitExpression(value) : once
        storeField(emitter, info, obj, into, loadField(emitter, sourceInfo, source, from))
      }
    }
  }
}

export const emitObjectLiteral = (emitter: Emitter, expr: Node): string => {
  const info = structInfoOf(emitter, emitter.typeOf(expr))
  const obj = allocate(emitter, info, expr)
  for (const prop of expr.children) {
    if (prop.kind === NodeKind.Spread) {
      emitSpreadCopy(emitter, info, obj, prop)
      continue
    }
    const field = info.field(prop.text)
    if (field === null) {
      process.exit(
        internalErrorFor(`emitter: unknown field \`${prop.text}\` on \`${info.name}\``, emitter.opts.json)
      )
    } else {
      storeField(emitter, info, obj, field, emitter.emitExpression(prop.children[0]))
    }
  }
  emitOmittedDefaults(emitter, info, obj, expr)
  return obj
}

/**
 * Store the default of each optional class field the literal `expr` leaves out,
 * which only a field with one may be (`checkObjectLiteral`): a field set by
 * name or copied by a spread keeps the value it was given.
 */
const emitOmittedDefaults = (emitter: Emitter, info: StructInfo, obj: string, expr: Node): void => {
  for (const field of omittedDefaults(emitter.program, info, expr)) {
    storeField(emitter, info, obj, field, initializerConstant(emitter, field))
  }
}

/** `new C(...)`, or `new Array<T>(n)` and its typed-array aliases. */
export const emitNew = (emitter: Emitter, expr: Node): string => {
  if (emitter.table.isArray(emitter.typeOf(expr))) {
    return emitNewArray(emitter, expr)
  }
  // The class named, not the type it converts to.
  const info = structInfoOf(emitter, intrinsicType(emitter.program, expr))
  const obj = allocate(emitter, info, expr)
  if (info.layout) {
    // A C struct layout (WP27 S4.1) has no constructor: `new` zero-fills it,
    // every byte, padding included. A `zeroinitializer` store need not write
    // the padding, and the arena hands out memory nobody cleared, so C (which
    // may copy the whole struct out) would read what was there before.
    const bytes = emitter.fn.emitValue(`bitcast ${structTypeName(info)}* ${obj} to i8*`)
    emitter.declare("declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)")
    emitter.fn.emit(`call void @llvm.memset.p0i8.i64(i8* align 8 ${bytes}, i8 0, i64 ${info.size}, i1 false)`)
    return obj
  }
  initInlineArrays(emitter, info, obj)
  constructObject(emitter, info, obj, expr.children[2].children, expr)
  return obj
}

/**
 * `new C()` with no arguments, for code that has no `new` node behind it
 * (typed JSON, `src/features/json/emit.ts`): arena storage, since nothing proves it
 * could be a stack slot, then the constructor, or the literal initializers
 * when there is none. `site` stands in for the node; with no arguments it is
 * never read.
 */
export const emitNewWithoutArguments = (emitter: Emitter, info: StructInfo, site: Node): string => {
  const obj = arenaObject(emitter, info)
  initInlineArrays(emitter, info, obj)
  const none: Node[] = []
  constructObject(emitter, info, obj, none, site)
  return obj
}

/** Copies `size` bytes between two `i8*`s that do not overlap, each with the alignment it is known to have. */
export const copyStruct = (
  emitter: Emitter,
  to: string,
  toAlign: i32,
  from: string,
  fromAlign: i32,
  size: i32
): void => {
  emitter.declare(
    "declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)"
  )
  emitter.fn.emit(
    `call void @llvm.memcpy.p0i8.p0i8.i64(i8* align ${toAlign} ${to}, i8* align ${fromAlign} ${from}, i64 ${size}, i1 false)`
  )
}

/** A new arena object of `info` holding a copy of the struct at the `i8*` `from`, which is aligned to `fromAlign`. */
export const freshCopy = (emitter: Emitter, info: StructInfo, from: string, fromAlign: i32): string => {
  const bytes = structBytes(emitter, info)
  copyStruct(emitter, bytes, objectAlign(info), from, fromAlign, info.size)
  return emitter.fn.emitValue(`bitcast i8* ${bytes} to ${structTypeName(info)}*`)
}

/**
 * `readStruct(p)` (WP27 S4.2): a fresh arena instance of the layout `info`,
 * holding a copy of the `info.size` bytes at the C address `from`, which is
 * first tested for `NULL` (`emitFfiNullTest`, the `ffi-null` panic). One
 * `llvm.memcpy`, so padding is copied as C left it, and nothing of the
 * result points back into C's memory once the call returns. The source's
 * alignment is unknown (C promised the struct, not the address), so it is
 * read at `align 1`.
 */
export const emitStructCopy = (emitter: Emitter, info: StructInfo, from: string): string => {
  emitFfiNullTest(emitter, from, `\`readStruct\` read a NULL pointer into a \`${info.name}\``)
  return freshCopy(emitter, info, from, 1)
}

// ---- Members --------------------------------------------------------------------------------

/** `recv.name` where `recv` is a value: a field load, or the `.length` of a string or array. */
export const emitPropertyAccess = (emitter: Emitter, expr: Node): string => {
  const receiver = emitter.typeOf(expr.children[0])
  if (receiver === T_STRING) {
    return emitStringLength(emitter, expr)
  }
  if (emitter.table.isArray(receiver)) {
    return emitArrayLength(emitter, expr)
  }
  if (emitter.table.isUnion(receiver)) {
    // The tag, the one member read through the union itself: every variant's
    // first field, so at offset 0 whichever variant it holds. No TBAA tag,
    // because the access aliases each variant's own tag field.
    const union = emitter.emitExpression(expr.children[0])
    const ptr = emitter.fn.emitValue(
      `getelementptr inbounds %union.tagged, ${UNION_TYPE} ${union}, i32 0, i32 0`
    )
    return emitter.fn.emitValue(`load i32, i32* ${ptr}, align 4`)
  }
  const info = structInfoOf(emitter, receiver)
  const field = info.field(expr.text)
  if (field !== null && field.inline()) {
    // The array lives in the object, so the field's value is its header's
    // address; only an element access or a `.length` ever asks for it.
    return inlineHeaderPointer(emitter, info, emitter.emitExpression(expr.children[0]), field)
  }
  if (field !== null && field.nested !== null) {
    // A layout embedded by value (WP27 S4.1): its value is its address
    // inside the outer object, read only as a receiver or a foreign argument.
    return structFieldPointer(emitter, info, emitter.emitExpression(expr.children[0]), field)
  }
  if (field !== null && field.boxed) {
    process.exit(
      internalErrorFor(`emitter: boxed field \`${field.name}\` read as a value`, emitter.opts.json)
    )
  }
  if (field !== null) {
    const inLoop = unwrapParens(expr.children[0]).kind === NodeKind.This && emitter.inLoopSource(expr)
    const place = placeAlign(emitter.program, emitter.table, expr.children[0], info)
    const object = emitter.emitExpression(expr.children[0])
    return field.tagged.length > 0
      ? loadCUnion(emitter, info, object, field, place)
      : loadField(emitter, info, object, field, inLoop, place)
  }
  process.exit(
    internalErrorFor(`emitter: unknown field \`${expr.text}\` on \`${info.name}\``, emitter.opts.json)
  )
}

/**
 * `call <ret> @Sym(<this>, args...)` for a method or constructor. The
 * arguments are `args`, or, for a `new` initializer, which has no node the
 * emitter may read, the constants `constants` holds (`FieldInfo.initArgs`).
 */
const emitCall = (
  emitter: Emitter,
  callee: FunctionSig,
  receiver: string,
  args: Node[],
  constants: FieldInfo[],
  site: Node
): string => {
  const calleeAbi = callee.resultAbi(emitter.table)
  const operands: string[] = [`${emitter.llvm(callee.paramTypes[0])} ${receiver}`]
  const passed: string[] = [receiver]
  // The parameters the call leaves out pass their defaults (`defaultValue`).
  const written = callee.writtenArity() - 1
  let i = 0
  while (i < written) {
    // WP29 P2: `spawn`'s task is a function argument, which chose the method
    // this call reaches and is no value to pass.
    if (i < args.length && callee.isCompileTime(i + 1)) {
      passed.push("")
      i = i + 1
      continue
    }
    // WP17: as in the plain call, a `Result` argument the ABI packs travels as the word.
    const want = callee.paramTypes[i + 1]
    let value = ""
    if (i < constants.length) {
      value = initializerConstant(emitter, constants[i])
    } else if (i >= args.length) {
      value = defaultValue(emitter, callee, i + 1, passed)
    } else if (emitter.table.passesResultByValue(want, calleeAbi)) {
      value = emitPackedResult(emitter, args[i], want, calleeAbi)
    } else {
      value = emitter.emitArgument(args[i], callee, i + 1)
    }
    operands.push(`${emitter.llvmAbi(want, calleeAbi)} ${value}`)
    passed.push(value)
    i = i + 1
  }
  // WP29: an arrow task's captures, after everything written (`capturesOf`).
  for (const operand of emitter.captureOperands(callee, calleeAbi)) {
    operands.push(operand)
  }
  // WP9: after the receiver and the arguments, so the bracket holds only what
  // the method itself allocates (`Emitter.beginReclaim`).
  const mark = emitter.beginReclaim(callee)
  const call = `call ${emitter.llvmAbi(callee.returnType, calleeAbi)} @${callee.name}(${operands.join(", ")})`
  if (callee.returnType === T_VOID) {
    emitter.fn.emit(call)
    return "void"
  }
  // WP17: a small `Result` comes back in a register, exactly as it does from a
  // plain function; the unpacked object belongs to this caller.
  if (emitter.table.passesResultByValue(callee.returnType, calleeAbi)) {
    return emitResultReturningCall(emitter, call, callee.returnType, site, calleeAbi)
  }
  return emitter.endReclaim(mark, emitter.fn.emitValue(call))
}

/** `recv.m(args)` where `recv` is a value: a struct method, or a string or array method. */
export const emitMethodCall = (emitter: Emitter, expr: Node): string => {
  const access = expr.children[0]
  const receiverType = emitter.typeOf(access.children[0])
  if (receiverType === T_STRING) {
    return emitStringMethodCall(emitter, expr)
  }
  if (emitter.table.isArray(receiverType)) {
    return emitArrayMethodCall(emitter, expr, receiverType)
  }
  const callee = emitter.program.nodeCallees[expr.id]
  if (callee === null) {
    process.exit(internalErrorFor(`emitter: no method recorded for \`${access.text}\``, emitter.opts.json))
  }
  const receiver = emitter.emitExpression(access.children[0])
  const quotedKey = quotedKeyOf(emitter.program, expr)
  if (quotedKey !== null) {
    const key = unwrapParens(expr.children[1].children[0]).text
    const quoted = emitter.stringConstant(`${jsonQuote(key)}:`)
    const writer = emitter.llvm(quotedKey.paramTypes[0])
    emitter.fn.emit(`call void @${quotedKey.name}(${writer} ${receiver}, i8* ${quoted})`)
    return "void"
  }
  const constants: FieldInfo[] = []
  return emitCall(emitter, callee, receiver, expr.children[1].children, constants, expr)
}

/** `recv.f = v` stores `v`; `recv.f op= v` reads the field first, as JS does. */
export const emitFieldAssignment = (emitter: Emitter, expr: Node): string => {
  const target = expr.children[0]
  const info = structInfoOf(emitter, emitter.typeOf(target.children[0]))
  const field = info.field(target.text)
  if (field === null) {
    process.exit(
      internalErrorFor(`emitter: unknown field \`${target.text}\` on \`${info.name}\``, emitter.opts.json)
    )
  }
  if (field.inline()) {
    return emitInlineArrayAssignment(emitter, expr, field)
  }
  if (field.boxed) {
    return emitBoxedArrayAssignment(emitter, expr, field)
  }
  // The receiver is evaluated first and kept: when it is an inline record
  // element and the right side may move the array, the store addresses it
  // again afterwards (`emitStoreReceiver`, CG-14).
  const kept = emitStoreReceiver(emitter, target.children[0], expr.children[1])
  const place = placeAlign(emitter.program, emitter.table, target.children[0], info)
  if (expr.text === "=") {
    const value = emitter.emitExpression(expr.children[1])
    const receiver = retakeReceiver(emitter, kept)
    if (
      emitter.table.stripNull(field.type) === T_STRING &&
      isGuardedAccess(emitter.program, emitter.table, target)
    ) {
      const old = loadField(emitter, info, receiver, field)
      storeField(emitter, info, receiver, field, guardKeep(emitter, old, value))
      finishReceiver(emitter, kept)
      return value
    }
    if (field.tagged.length > 0) {
      storeCUnion(emitter, info, receiver, field, value, place)
    } else {
      storeField(emitter, info, receiver, field, value, place)
    }
    finishReceiver(emitter, kept)
    return value
  }
  // A compact link takes no arithmetic or bitwise operator, so no compound
  // assignment reaches one; the raw load and store below skip its encoding.
  if (field.link) {
    process.exit(internalErrorFor("emitter: a compound assignment to a compact link", emitter.opts.json))
  }
  // One GEP for both halves of the read-modify-write, so `p.f op= e` addresses
  // the field once however the receiver was spelled, unless the right side
  // may have moved the element the receiver is.
  // A bitfield has no address: its read and its write take the object's.
  const bits = field.bitWidth >= 0
  const ptr = bits ? kept.address : structFieldPointer(emitter, info, kept.address, field)
  const ty = emitter.llvm(field.type)
  const align = accessSuffix(emitter, info, field, place, field.type)
  // Tagged as loadField and storeField tag a plain access, so `this.end += 1`
  // does not make every other field and array header look clobbered.
  const tbaa = fieldTbaa(emitter, info, field)
  const old = bits
    ? loadBits(emitter, info, ptr, field)
    : emitter.fn.emitValue(`load ${ty}, ${ty}* ${ptr}${align}${tbaa}`)
  let value = ""
  if (isBitwiseAssignment(expr.text)) {
    value = emitBitwiseCombine(emitter, expr.text, field.type, old, expr.children[1])
  } else {
    const rhs = emitter.emitExpression(expr.children[1])
    value = isFloat(field.type)
      ? emitFloatArithmetic(emitter, withoutEquals(expr.text), field.type, old, rhs, expr)
      : emitIntBinary(
          emitter,
          compoundIntegerOpcode(expr.text, emitter.opts.json),
          field.type,
          old,
          rhs,
          expr
        )
  }
  emitRangedStore(emitter, expr, value)
  let store = ptr
  if (kept.base !== null || kept.dropped) {
    // Never a bitfield's: no array holds a `declare class` inline.
    store = structFieldPointer(emitter, info, retakeReceiver(emitter, kept), field)
  }
  if (bits) {
    storeBits(emitter, info, store, field, value)
  } else {
    emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${store}${align}${tbaa}`)
  }
  finishReceiver(emitter, kept)
  return value
}

// ---- Type declarations ------------------------------------------------------------------------

/**
 * `%struct.X = type { ... }` for every struct visible in the module, plus
 * `type opaque` for struct types the module only points at (a field or a
 * parameter of an imported declaration whose class was not imported here).
 * Pointers to opaque types are legal; only field access needs the body.
 *
 * The array header is declared here too when a layout or a signature mentions
 * an array, because `%struct.nish_array*` in a struct body is a reference like
 * any other and the module that writes it has to define it. An importer of a
 * class with an array field is the case that needs saying: it emits the whole
 * body — arrays and all — while its own code may never touch an array, so
 * nothing else in the module would ever ask for the header.
 */
export const structTypeDeclarations = (emitter: Emitter): string[] => {
  const lines: string[] = []
  const declared: string[] = []
  const referenced: string[] = []
  // A `Result` layout is derived from the type, not declared (WP16), so it is
  // emitted here rather than looked up: a field or signature that mentions one
  // is enough to need it in this module.
  const results: string[] = []
  // The array header, as a list rather than the flag stage0's `src/` uses, because
  // `noteStruct` is a free function here and has nothing to close over.
  const headers: string[] = []
  // A nested layout (WP27 S4.1) needs its body here even when this module
  // only imported the class that embeds it, so it joins the list.
  const infos: StructInfo[] = []
  for (const info of emitter.program.structList) {
    infos.push(info)
  }
  // A library that writes no `.ll` of its own has its functions copied into
  // each module that reaches them, so the copies' own non-generic classes,
  // which no program names (`std/failure.ts`'s `PlainError` and
  // `FailureField`, WP67), are laid out here. A generic one is instantiated
  // by the module that names it.
  for (const library of emitter.libraries) {
    if (library.writesNoOutput()) {
      for (const info of library.structList) {
        if (info.origin === library.source && info.instance === null) {
          infos.push(info)
        }
      }
    }
  }
  // WP55: a root's trace descriptors measure every struct it reaches.
  for (const info of rootClosureStructs(emitter)) {
    infos.push(info)
  }
  // WP99 S5: a struct a C function takes or returns by value is named by its
  // body. Only the module that declares the function calls it: an exported one
  // that names a C struct is refused.
  for (const sig of emitter.program.functions) {
    noteByValue(emitter, infos, sig)
  }
  layoutForWindows(emitter, infos)
  let at = 0
  while (at < infos.length) {
    const info = infos[at]
    at = at + 1
    if (declared.indexOf(info.symbol) >= 0) {
      continue
    }
    declared.push(info.symbol)
    for (const field of info.fields) {
      const nested = field.nested
      if (nested !== null) {
        infos.push(nested)
      }
    }
    lines.push(structBodyLine(emitter, info))
    for (const field of info.fields) {
      noteStruct(emitter, referenced, results, headers, field.type)
    }
    // Inherited constructors and methods are called through the base type,
    noteStruct(emitter, referenced, results, headers, info.type)
    for (const method of info.methodSigs) {
      noteSignature(emitter, referenced, results, headers, method)
    }
    const ctor = info.ctor
    if (ctor !== null) {
      noteSignature(emitter, referenced, results, headers, ctor)
    }
  }
  for (const sig of emitter.program.functions) {
    noteSignature(emitter, referenced, results, headers, sig)
  }
  for (const imp of emitter.program.imports) {
    const sig = imp.sig
    if (sig !== null) {
      noteSignature(emitter, referenced, results, headers, sig)
    }
  }
  // A member another module defines, which a `Dyn<I>` here reaches, takes a
  // class this module may never name. Only with a `Dyn`: in any other program
  // the operations that use these types declare them, in their own order.
  if (emitter.table.hasDyn) {
    for (const sig of emitter.program.externalInstances) {
      noteSignature(emitter, referenced, results, headers, sig)
    }
  }
  for (const name of referenced) {
    if (declared.indexOf(name) < 0) {
      lines.push(`%struct.${name} = type opaque`)
    }
  }
  for (const decl of results) {
    lines.push(decl)
  }
  // Last, so that a module which also declares the header for a signature or an
  // array operation puts it in the same place it always did: `addTypeDecl`
  // dedupes by first insertion, and these lines precede both.
  for (const decl of headers) {
    lines.push(decl)
  }
  // Every discriminated union is this one type: the tag every variant keeps
  // as its first field (docs/LANGUAGE.md, "Discriminated unions").
  if (emitter.table.unions.length > 0) {
    lines.push("%union.tagged = type { i32 }")
  }
  return lines
}

/** Adds the classes `sig` passes or returns by value to `infos`. */
const noteByValue = (emitter: Emitter, infos: StructInfo[], sig: FunctionSig): void => {
  let i = 0
  for (const type of sig.paramTypes) {
    if (sig.passesByValue(i)) {
      infos.push(structInfoOf(emitter, type))
    }
    i = i + 1
  }
  if (sig.byValueResult) {
    infos.push(structInfoOf(emitter, sig.returnType))
  }
}

/**
 * `%struct.<info> = type { ... }`, the body line `structTypeDeclarations`
 * writes, for a seam that reads a struct no declaration of the module names
 * (`src/features/failure/seams.ts`); `addTypeDecl` keeps one copy of the same text.
 */
export const structBodyLine = (emitter: Emitter, info: StructInfo): string => {
  if (info.byteBody) {
    return `%struct.${info.symbol} = type { [${info.size} x i8] }`
  }
  const types: string[] = []
  for (const field of info.fields) {
    types.push(fieldLLVMType(emitter, field))
  }
  const body = types.length > 0 ? ` ${types.join(", ")} ` : ""
  return `%struct.${info.symbol} = type {${body}}`
}

/**
 * The LLVM type of one field in its struct body. An inline array field is one
 * member, so no field's index moves: the header, then its `K` slots
 * (`src/analysis/inline-arrays.ts`). A nested layout is its whole body, by value.
 */
const fieldLLVMType = (emitter: Emitter, field: FieldInfo): string => {
  if (field.boxed) {
    return SLICE_TYPE
  }
  const nested = field.nested
  if (nested !== null) {
    return structTypeName(nested)
  }
  if (field.link) {
    return "i32"
  }
  if (field.cLength >= 0) {
    return `[${field.cLength} x ${emitter.llvm(field.type)}]`
  }
  if (!field.inline()) {
    return emitter.llvm(field.type)
  }
  const slot = emitter.llvm(emitter.table.refOf(field.type))
  return `{ ${ARRAY_STRUCT}, [${field.inlineCapacity} x ${slot}] }`
}

const noteStruct = (
  emitter: Emitter,
  referenced: string[],
  results: string[],
  headers: string[],
  type: i32
): void => {
  const table = emitter.table
  if (table.isArray(type)) {
    if (headers.indexOf(ARRAY_TYPE) < 0) {
      headers.push(ARRAY_TYPE)
    }
    noteStruct(emitter, referenced, results, headers, table.refOf(type))
    return
  }
  if (table.isNullable(type)) {
    noteStruct(emitter, referenced, results, headers, table.refOf(type))
    return
  }
  if (table.isResult(type)) {
    noteStruct(emitter, referenced, results, headers, table.okOf(type))
    noteStruct(emitter, referenced, results, headers, table.errOf(type))
    const decl = resultTypeDecl(table, type)
    if (results.indexOf(decl) < 0) {
      results.push(decl)
    }
    return
  }
  // A `Dyn<I>` is laid out as a pointer to its one class, or as the interface's beside a tag.
  if (table.isDyn(type)) {
    const iface = table.dynInterface(type)
    const sole = table.dynSole(iface)
    noteStruct(emitter, referenced, results, headers, sole >= 0 ? sole : iface)
    return
  }
  if (!table.isStruct(type)) {
    return
  }
  const name = table.symbolOf(type)
  if (referenced.indexOf(name) < 0) {
    referenced.push(name)
  }
}

const noteSignature = (
  emitter: Emitter,
  referenced: string[],
  results: string[],
  headers: string[],
  sig: FunctionSig
): void => {
  for (const type of sig.paramTypes) {
    noteStruct(emitter, referenced, results, headers, type)
  }
  noteStruct(emitter, referenced, results, headers, sig.returnType)
}

/**
 * The constructor and methods an importer of `info` may call; each gets a
 * `declare`.
 */
export const structFunctions = (info: StructInfo): FunctionSig[] => {
  const out: FunctionSig[] = []
  const ctor = info.ctor
  if (ctor !== null) {
    out.push(ctor)
  }
  for (const method of info.methodSigs) {
    out.push(method)
  }
  return out
}
