// Classes and interfaces for stage1 (stage0's `src/checker/classes.ts` pass 1,
// docs/wp14-selfhost.md milestone S3): names, fields and their layout,
// methods, the constructor and `implements`.
//
// **The layout is the ABI.** A field's index is its position in the LLVM
// struct body and its offset is where clang would put it in the equivalent C
// struct, so `--emit-header` and a C caller agree without anyone writing the
// layout down twice. `implements` is a prefix rule (WP25): the interface's
// fields are the class's first fields, indices and offsets included, which is
// what lets a `%struct.Square*` be `bitcast` to a `%struct.Shape*` with no
// adjustment. There is no inheritance, so that is the only widening there is.
//
// The parser has already refused generics, `abstract`, `declare`, `static`,
// getters and setters and index signatures, so what is here is the semantic
// half — duplicate members, `extends`, a class that does not cover the
// interface it names.

import { attachOverloads } from "../features/compat/overloads"
import { markErrorTag, writableNameMessage } from "../features/failure/failure"
import {
  admitsSecretField,
  checkHolderReleaser,
  secretFieldMessage,
  secretFieldOf,
} from "../features/secret/secret"
import {
  DISPOSE_METHOD,
  disposeElsewhereMessage,
  isIteratorMethod,
  isThreadsSource,
  markAtomicClass,
} from "../features/parallel/parallel"
import { builderNewMessage, markBuilderClass } from "../features/builder/check"
import {
  cAtArguments,
  cAtOffset,
  cBitsArguments,
  cBitsForm,
  checkMarkedLayout,
  collectTaggedField,
  layoutMarked,
  needsByteBody,
  numberFieldMessage,
  readCBits,
  resolveTagFields,
  takeLayoutMarker,
} from "./c-layout"
import { CheckContext } from "./context"
import { COMPACT_SPECIFIER, isCompactExport } from "./nish-modules"
import { JSON_OPTIONS, checkJsonOptions, noteJsonOptions } from "../features/json/typed"
import { rejectStoredMask } from "../features/simd/simd"
import { rejectStored } from "../features/dyn/refuse"
import { deferExportedLayout, rejectForeignPointer, resolveType } from "./annotations"
import { annotationSpelling } from "./arrays"
import {
  collectTypeParamNames,
  implementsDeclaration,
  instantiateWritten,
  isGenericFunction,
} from "./generics"
import { isExported, collectParams, fitArguments } from "./declarations"
import { checkNumericLiteral, memberSlotMessage } from "./expressions"
import {
  FLAG_ACCESSOR,
  FLAG_DEFINITE,
  FLAG_FOREIGN,
  FLAG_OPTIONAL,
  FLAG_READONLY,
  FLAG_STATIC,
  FLAG_STATIC_FIRST,
  Node,
  NodeKind,
} from "../syntax/nodes"
import {
  CheckedProgram,
  FieldInfo,
  FunctionSig,
  ROLE_CONSTRUCTOR,
  ROLE_METHOD,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  OwnedField,
  StructInfo,
  TemplateInfo,
} from "./program"
import { StringSet } from "../support/map"
import {
  isNumeric,
  T_BOOL,
  T_CPTR,
  T_ERROR,
  T_F32,
  T_F64,
  T_I16,
  T_I32,
  T_I8,
  T_I64,
  T_STRING,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
  TypeTable,
} from "./types"
import {
  handleFieldMessage,
  handleHeaderMessage,
  handleJsonMessage,
  isHandleFieldAnnotation,
} from "../features/handles/handles"

/**
 * Bytes in one pointer on the target being checked for: four on wasm32, whose
 * LLVM data layout is `p:32:32`, eight on every native target. A class field
 * that holds a pointer takes this width and alignment, as the LLVM struct
 * type the emitter writes for it does (WP48 stage 6).
 */
const pointerBytes = (ctx: CheckContext): i32 => (ctx.wasm ? 4 : 8)

/**
 * Size in bytes of a value stored in a struct field. `bool` is one byte
 * (`i1` has store size 1 in LLVM's data layout, matching C's `_Bool`);
 * every other type is its own alignment, which is right for every scalar
 * and every pointer, except a closure-carrying reference (`byteSize`).
 */
const sizeOfField = (ctx: CheckContext, type: i32): i32 => ctx.table.widthWithPointer(type, pointerBytes(ctx))

/**
 * The width and alignment the padding warning gives a field: four bytes for a
 * link (WP48), which `computeLayout` lays out as an `i32` offset, else its
 * type's.
 */
const paddingWidth = (ctx: CheckContext, field: FieldInfo): i32 =>
  field.link ? 4 : sizeOfField(ctx, field.type)

/** The next multiple of `align` at or above `value`; shared with `result.ts`. */
export const roundUpTo = (value: i32, align: i32): i32 => {
  const remainder = value % align
  return remainder === 0 ? value : value + align - remainder
}

/** Bytes of the `struct nish_array` header an inline array field starts with (`len`, `cap`, `data`). */
const INLINE_HEADER_BYTES: i32 = 24

/** Bytes of a boxed array field (`FieldInfo.boxed`): `len` and `data`. */
const SLICE_BYTES: i32 = 16

/**
 * The alignment one field needs: its value's, or for an inline array field
 * the larger of the header's 8 and its slots' own, as the LLVM literal struct
 * `{ %struct.nish_array, [K x T] }` is aligned. A vector slot asks sixteen.
 */
export const fieldAlign = (table: TypeTable, field: FieldInfo, pointer: i32): i32 => {
  const nested = field.nested
  if (nested !== null) {
    return nested.align
  }
  if (field.tagged.length > 0) {
    let most = 1 // WP99 S6: a C union is as aligned as its strictest member
    for (const payload of field.tagged) {
      most = Math.max(most, fieldAlign(table, payload, pointer))
    }
    return most
  }
  if (field.cLength >= 0) {
    return table.alignWithPointer(field.type, pointer) // WP66 S4: C aligns `T h[N]` as one `T`
  }
  if (field.boxed) {
    return 8
  }
  if (!field.inline()) {
    return table.alignWithPointer(field.type, pointer)
  }
  const slot = table.alignWithPointer(table.refOf(field.type), pointer)
  return slot > 8 ? slot : 8
}

/**
 * Bytes one field occupies in its object: its value's size, or for an inline
 * array field (`FieldInfo.inlineCapacity`) the header, the padding that brings
 * the first slot to its alignment, and `K` slots, rounded up to the field's
 * alignment as the LLVM literal struct `{ %struct.nish_array, [K x T] }` is.
 * The slots are values, never records: `src/analysis/inline-arrays.ts` refuses a record
 * element type.
 */
export const fieldWidth = (table: TypeTable, field: FieldInfo, pointer: i32): i32 => {
  const nested = field.nested
  if (nested !== null) {
    return nested.size
  }
  if (field.tagged.length > 0) {
    let most = 0 // WP99 S6: a C union holds its largest member
    for (const payload of field.tagged) {
      most = Math.max(most, fieldWidth(table, payload, pointer))
    }
    return roundUpTo(most, fieldAlign(table, field, pointer)) // and pads its end to its own alignment
  }
  if (field.cLength >= 0) {
    return field.cLength * table.alignWithPointer(field.type, pointer) // WP66 S4: `N` elements, no padding between
  }
  if (field.boxed) {
    return SLICE_BYTES
  }
  if (!field.inline()) {
    return table.widthWithPointer(field.type, pointer)
  }
  // Only a native build gets here: `layoutInlineArrays` inlines nothing in a
  // build that shares layouts, wasm among them, so `pointer` is 8 and the
  // stride is `elementStride`'s, which sizes the slots' memset and memcpy.
  const align = fieldAlign(table, field, pointer)
  const stride = table.widthWithPointer(table.refOf(field.type), pointer)
  const slots = roundUpTo(INLINE_HEADER_BYTES, align)
  return roundUpTo(slots + field.inlineCapacity * stride, align)
}

/**
 * WP48: whether a field of `type` is a link, a 32-bit offset in this build:
 * `type` is exactly a compact class or that class `| null`, and the build
 * compresses. An instantiation's fields follow the same rule as any other
 * class's: `Holder<Cell>`'s `value: T` is a link, as its implementer's
 * `value: Cell` is, since an interface parameter reads the implementer's
 * bytes through the interface's offsets.
 */
const isLinkType = (ctx: CheckContext, type: i32): boolean =>
  ctx.compressLinks && compactClassOf(ctx, type) !== null

/**
 * The symbol of the compact class `type` is, alone or `| null`; null for any
 * other type. Read from the compilation's shared symbols, since an imported
 * class is not yet bound in this module when its fields are laid out.
 */
const compactClassOf = (ctx: CheckContext, type: i32): string | null => {
  const inner = ctx.table.stripNull(type)
  if (!ctx.table.isStruct(inner)) {
    return null
  }
  const symbol = ctx.table.symbolOf(inner)
  return ctx.compactNames.has(symbol) ? symbol : null
}

/**
 * Offsets in declaration order, and the size and alignment clang would
 * compute. Answers the struct's *floor*: the smallest size any order of these
 * fields could reach — the sum of their widths, rounded up to the alignment —
 * which no layout can beat, because no order removes a byte a field occupies.
 *
 * It comes out of this walk rather than a second one because the walk already
 * has both numbers, and it is what the WP15 section 8 padding warning tests
 * first: a struct whose size already equals its floor cannot be improved by
 * reordering, and almost every struct is one of those.
 */
export const computeLayout = (ctx: CheckContext, info: StructInfo): i32 => {
  const pointer = pointerBytes(ctx)
  if (info.byteBody) {
    layoutMarked(ctx.table, info, pointer, false)
    return info.size
  }
  let offset = 0
  let align = 1
  let used = 0
  for (const field of info.fields) {
    field.link = !info.layout && isLinkType(ctx, field.type)
    const need = field.link ? 4 : fieldAlign(ctx.table, field, pointer)
    const width = field.link ? 4 : fieldWidth(ctx.table, field, pointer)
    offset = roundUpTo(offset, need)
    field.offset = offset
    offset = offset + width
    used = used + width
    if (need > align) {
      align = need
    }
  }
  info.size = roundUpTo(offset, align)
  info.align = align
  return roundUpTo(used, align)
}

/**
 * The size `info` would lay out to if every field that links to the class
 * whose pointer type is `target` (typed exactly that class or it `| null`)
 * were a four-byte reference, four-aligned: `computeLayout`'s walk, in the
 * same order, with those fields narrowed (docs/wp48-ref32-classes.md §3.1,
 * test 3). It reads `info` and writes nothing, so the layout every build
 * uses stays the one `computeLayout` settled; `src/analysis/compact-rule.ts` asks it.
 */
export const narrowedSize = (table: TypeTable, info: StructInfo, target: i32, wasm: boolean): i32 => {
  if (info.byteBody) {
    return info.size // a marked C layout holds no link, and its size is not its fields'
  }
  const pointer = info.layout && wasm ? 4 : 8
  let offset = 0
  let align = 1
  for (const field of info.fields) {
    const link = isLinkTo(table, field, target)
    const need = link ? 4 : fieldAlign(table, field, pointer)
    offset = roundUpTo(offset, need) + (link ? 4 : fieldWidth(table, field, pointer))
    if (need > align) {
      align = need
    }
  }
  return roundUpTo(offset, align)
}

/**
 * Whether `field` holds a pointer to the class whose pointer type is
 * `target`: typed exactly that class or it `| null`. A `declare class`
 * embedded by value (`FieldInfo.nested`) is its bytes, not a link.
 */
export const isLinkTo = (table: TypeTable, field: FieldInfo, target: i32): boolean =>
  field.nested === null && !field.boxed && !field.inline() && table.stripNull(field.type) === target

/** The size `fields` lay out to in the order given, rounded up to `align`. */
const layoutSize = (ctx: CheckContext, fields: FieldInfo[], align: i32): i32 => {
  let offset = 0
  for (const field of fields) {
    offset = roundUpTo(offset, paddingWidth(ctx, field)) + paddingWidth(ctx, field)
  }
  return roundUpTo(offset, align)
}

/**
 * The fields widest first, which is the order that reaches a struct's floor.
 *
 * A stable bucket pass rather than a sort: every alignment in the language is a
 * power of two and `align` is the largest of them, so halving from `align` down
 * to 1 visits every alignment a field of this struct can have, and taking the
 * fields of each width in declaration order keeps same-width fields where the
 * author put them. The message therefore names the smallest edit that reaches
 * the smaller layout rather than an arbitrary permutation of the declaration.
 * The halving is a shift because `width` is a power of two and an `i32` `/ 2`
 * would carry the divisor check with it.
 *
 * It runs only where the warning fires, so a struct that is already packed pays
 * for none of it.
 */
const widestFirst = (ctx: CheckContext, fields: FieldInfo[], align: i32): FieldInfo[] => {
  const sorted: FieldInfo[] = []
  let width = align
  while (width >= 1) {
    for (const field of fields) {
      if (paddingWidth(ctx, field) === width) {
        sorted.push(field)
      }
    }
    width = width >> 1
  }
  return sorted
}

/**
 * The fields after an `implements` prefix, in the order that lays them out
 * smallest when they start at offset `start` rather than at 0.
 *
 * Widest first is only the best order from an offset aligned to the widest
 * field. After a prefix that ends at 1 or 4, a narrow field can sit in the gap
 * that a wide one would pad over. `interface I { a: i32 }` followed by
 * `b: f64, c: i32, d: f64` is 32 bytes widest first, and 24 when `c` goes into
 * the four bytes after `a` (#108). So this walks forward from `start` and each
 * time takes the field that pads least there, and the widest of those that pad
 * equally. Same-width fields keep their declaration order, as in `widestFirst`.
 *
 * Why that is the smallest layout: every width in the language is a power of
 * two and equals its alignment, so no field can cross a multiple of the struct's
 * alignment. The layout is two parts, then. One is the gap between `start`
 * and the first such multiple. The other is everything after that multiple,
 * and it has no padding once the fields are widest first. The size depends only
 * on how many bytes of the gap get used. Taking the field that pads least,
 * widest first among equals, uses the gap as fully as any order can. The walk
 * reaches the aligned offset, pads nothing after it, and is widest first from
 * there. From `start` 0 it is exactly `widestFirst`. `layoutSize` measures the
 * order that comes out either way, so the size the warning prints is the size of
 * the order it names.
 *
 * The walk is quadratic, but it runs only for a class that already costs more
 * than its floor, over the fields it adds.
 */
const leastPaddingFirst = (ctx: CheckContext, fields: FieldInfo[], start: i32): FieldInfo[] => {
  const order: FieldInfo[] = []
  let remaining = fields
  let offset = start
  while (remaining.length > 0) {
    // Picked by position and carried as a reference, so neither list is indexed
    // and nothing here needs a bounds check (NL9007).
    let chosen: FieldInfo | null = null
    let chosenAt = 0
    let chosenPad = 0
    let chosenAlign = 0
    let index = 0
    for (const field of remaining) {
      const alignment = paddingWidth(ctx, field)
      const pad = roundUpTo(offset, alignment) - offset
      if (chosen === null || pad < chosenPad || (pad === chosenPad && alignment > chosenAlign)) {
        chosen = field
        chosenAt = index
        chosenPad = pad
        chosenAlign = alignment
      }
      index = index + 1
    }
    if (chosen === null) {
      return order
    }
    order.push(chosen)
    offset = offset + chosenPad + paddingWidth(ctx, chosen)
    const next: FieldInfo[] = []
    index = 0
    for (const field of remaining) {
      if (index !== chosenAt) {
        next.push(field)
      }
      index = index + 1
    }
    remaining = next
  }
  return order
}

/**
 * How a diagnostic names this struct: its declared name, or `Box<i32>` for an
 * instantiation, whose `name` is the mangled `Box$i32` (WP18 §6.7).
 */
const spelled = (ctx: CheckContext, info: StructInfo): string => ctx.table.typeName(info.type)

/**
 * The same name for a signature to keep. `spelled` answers for the module being
 * checked and may add the declaring file, and a kept name outlives that module:
 * `-g`, `--emit-checked` and `--emit-panics` print it.
 */
const storedName = (ctx: CheckContext, info: StructInfo): string => ctx.table.plainTypeName(info.type)

/**
 * How many fields an interface declares. Read off the declaration rather than
 * `fields` because a class may name an interface declared further down the
 * file, whose members pass 1 has not collected yet when the class's layout is
 * reported; an instantiated interface shares its template's declaration and so
 * its count.
 */
const declaredFieldCount = (iface: StructInfo): i32 => {
  if (iface.collected) {
    return iface.fields.length
  }
  let count = 0
  for (const member of iface.decl.children[1].children) {
    if (member.kind === NodeKind.Field) {
      count = count + 1
    }
  }
  return count
}

/**
 * WP15 section 8, the tenth rule: a struct whose declared field order costs it
 * bytes of padding that a different order would not spend. The message names
 * the current size, the achievable size and the order that reaches it, which
 * is what section 8's hint column specifies.
 *
 * The floor is only the gate. The size the message names is the one the named
 * order really lays out to, measured by `layoutSize`, so the two numbers stay
 * true of each other whatever the size and alignment rules come to say about a
 * type.
 *
 * It is the one section 8 warning computed in **pass 1** — a layout is known
 * the moment a struct's members are collected, long before any body is checked
 * — which is what `DiagnosticSink.reportPerformance` orders the warning list
 * for. Without that order this would print ahead of every warning in its file.
 *
 * A class that `implements` an interface is held to a narrower rewrite. The
 * interface's fields are its first fields, in order (`checkImplements`), so
 * that prefix is not the author's to permute and "declare them widest first"
 * would be advice that stops the program compiling. The fields *after* the
 * prefix are the author's, though, and a badly ordered suffix pads like any
 * other struct (#108). So `prefix` is the implemented interface with the most
 * fields — every implemented interface is a prefix of the class, so the
 * longest one fixes the most. Its fields stay first, the rest take the order
 * `leastPaddingFirst` finds from where the prefix ends, and the warning fires
 * when that order is smaller. The rest are not simply widest first, because a
 * prefix that ends off alignment leaves a gap that narrow fields can fill.
 * Padding inside the prefix is the interface's to fix, and the interface's own
 * warning reports it.
 *
 * A generic instantiation is deliberately silent, because section 8's bar is a
 * rewrite the message can name and it has none: `Box$i32` and `Box$bool` are
 * separate structs sharing one declaration, so the caret would land on the
 * same `class Box` once per instantiation, and the order that suits one type
 * argument need not suit another.
 *
 * The other side of the `implements` rule is a clause rather than a silence.
 * An *interface* may have implementers, whose first fields it is, and whether
 * it has any is `StructInfo.implemented` — set in `checkImplements`, a pass
 * after the layout this is computed beside, so it cannot be read here. The
 * message names the second half of the rewrite instead of guessing, which reads
 * as a no-op where nothing implements the interface and is the difference
 * between advice and a broken build where something does.
 *
 * The order is named in full, however many fields there are. A struct with
 * forty of them gets forty, because a truncated order is not a rewrite anybody
 * can apply and an un-actionable message is the failure this class cannot
 * afford; the length is the price of the hint being complete.
 */
const reportWastefulPadding = (
  ctx: CheckContext,
  info: StructInfo,
  floor: i32,
  prefix: StructInfo | null
): void => {
  if (floor >= info.size) {
    return
  }
  if (info.instance !== null) {
    return
  }
  const fixed = prefix === null ? 0 : declaredFieldCount(prefix)
  if (fixed > info.fields.length) {
    // The class lacks a field its interface has, which `checkImplements`
    // refuses; there is no layout here worth advice.
    return
  }
  const fields: FieldInfo[] = []
  const rest: FieldInfo[] = []
  let prefixEnd = 0
  for (const field of info.fields) {
    if (fields.length < fixed) {
      fields.push(field)
      prefixEnd = roundUpTo(prefixEnd, paddingWidth(ctx, field)) + paddingWidth(ctx, field)
    } else {
      rest.push(field)
    }
  }
  const suffix = fixed === 0 ? widestFirst(ctx, rest, info.align) : leastPaddingFirst(ctx, rest, prefixEnd)
  for (const field of suffix) {
    fields.push(field)
  }
  const packed = layoutSize(ctx, fields, info.align)
  if (packed >= info.size) {
    return
  }
  const parts: string[] = []
  for (const field of fields) {
    parts.push(`${field.name}: ${ctx.table.typeName(field.type)}`)
  }
  const order = parts.join(", ")
  const alsoImplementers =
    info.kind === STRUCT_INTERFACE
      ? " — here and in any class that `implements` it, since the interface's fields are its implementers' first fields"
      : ""
  // An interface with no fields fixes nothing, and the advice is the plain one.
  // The suffix is not always widest first (`leastPaddingFirst`), so the advice
  // points at the order it names, and one kept field reads in the singular.
  const kept = fixed === 1 ? "the first field" : `the first ${fixed} fields`
  const keptWhere = fixed === 1 ? "puts it" : "puts them"
  const rewrite =
    prefix === null || fixed === 0
      ? "declare the fields widest first"
      : `keep ${kept} where \`implements ${spelled(ctx, prefix)}\` ${keptWhere} and declare the rest in this order`
  ctx.performance(
    info.decl.children[0],
    `\`${spelled(ctx, info)}\` is ${info.size} bytes and would be ${packed} with the same fields in a different ` +
      `order, so ${info.size - packed} bytes of every value are padding the alignment rules insert and nothing ` +
      `reads: ${rewrite} — \`${order}\`${alsoImplementers}`
  )
}

/** The word a message uses for this struct's kind. */
const kindWord = (info: StructInfo): string => (info.kind === STRUCT_CLASS ? "class" : "interface")

/**
 * Whether a `declare class` is opaque (WP66 S3): it has no members and no
 * heritage clause, so it describes no layout at all.
 */
export const isOpaqueLayout = (info: StructInfo): boolean =>
  info.layout && info.decl.children[3].children.length === 0 && info.decl.children[2].children.length === 0

/**
 * Register a name so an annotation anywhere in the module resolves it. The
 * members wait for `collectStructMembers`, because a field may be typed with
 * a class declared further down the file.
 */
export const declareStruct = (ctx: CheckContext, decl: Node, kind: i32): StructInfo | null => {
  const name = decl.children[0].text
  const what = kind === STRUCT_CLASS ? "Classes" : "Interfaces"
  if (name.length === 0) {
    ctx.error(decl, `${what} must be named`)
    return null
  }
  if (name.startsWith("nish_")) {
    ctx.error(decl.children[0], "Names starting with `nish_` are reserved for the runtime")
    return null
  }
  // A generic class counts as a declaration of the name, exactly as a declared
  // one counts against a template in `registerStructTemplate`: `class Box<T>`
  // followed by `class Box` is one name declared twice, and the declared class
  // would be unreachable because `Box` in an annotation resolves to the
  // template.
  if (ctx.program.structs.has(name) || ctx.program.structTemplates.has(name)) {
    ctx.error(decl.children[0], `Duplicate declaration of \`${name}\``)
    return null
  }
  if (ctx.sigs.has(name)) {
    ctx.error(decl.children[0], `\`${name}\` is already declared as a function`)
    return null
  }
  if (ctx.program.aliases.has(name) || ctx.program.enums.has(name)) {
    ctx.error(decl.children[0], `\`${name}\` is already declared in this module`)
    return null
  }
  const info = new StructInfo(name, kind, ctx.table.declaredStructOf(name, name), decl, ctx.source)
  info.exported = isExported(decl)
  // WP27 S4.1: a `declare class` is a C struct layout, never a handle: its
  // `CPtr` fields are C's to own (docs/wp27-ffi.md §9).
  info.layout = kind === STRUCT_CLASS && (decl.flags & FLAG_FOREIGN) !== 0
  // `nish/json-typed`'s own `JsonNumber` and `JsonRaw`, marked when they are
  // declared, so a class whose members are collected first already sees them.
  if (kind === STRUCT_CLASS && ctx.program.isJsonTyped()) {
    info.jsonNumber = name === "JsonNumber"
    info.jsonRaw = name === "JsonRaw"
  }
  if (kind === STRUCT_CLASS && !info.layout) {
    declareHandle(ctx, info, decl)
  }
  // WP66 S3 (D5): a `declare class` with no members and no heritage clause
  // describes no struct at all. It is the C type a library hands out and
  // takes back, so it is opaque: a C pointer, never built or read here.
  const opaque = isOpaqueLayout(info)
  if (opaque) {
    ctx.table.setOpaque(info.type, true)
  }
  // WP89 S3b: an opaque class is exported like a `declare function`, so one
  // module holds a library's binding and the others import it. A layout with
  // fields stays in its module: nothing outside it may build or read one.
  if (info.layout && info.exported && !opaque) {
    ctx.error(
      decl.children[0],
      `\`declare class ${name}\` cannot be exported: it has fields, and a C struct layout is built and read only in the module that declares it`
    )
  }
  ctx.program.addStruct(name, info)
  ctx.program.typeNames.add(name)
  return info
}

/**
 * WP53 §4a, WP89 S5a: a class with a `CPtr` field or a `[Symbol.dispose]`
 * owns the native resources its owned fields hold, and is a handle class.
 * Marked before any field is collected, so the fields' own rules
 * (`collectField`) and every annotation naming the class know it. In
 * `nish/threads` a dispose is a scope's, and marks nothing.
 */
const declareHandle = (ctx: CheckContext, info: StructInfo, decl: Node): void => {
  const threads = isThreadsSource(ctx.program)
  for (const member of decl.children[3].children) {
    if (
      (member.kind === NodeKind.Field &&
        (member.flags & FLAG_STATIC) === 0 &&
        isHandleFieldAnnotation(member.children[1])) ||
      (member.kind === NodeKind.Method && member.children[0].text === DISPOSE_METHOD && !threads)
    ) {
      info.handle = true
      ctx.table.setHandle(info.type, true)
      break
    }
  }
  if (info.handle && decl.children[2].children.length > 0) {
    ctx.error(decl.children[0], handleHeaderMessage(info.name, "implement an interface"))
  }
}

/**
 * WP89 S5a: a class whose `[Symbol.dispose]` marked it a handle class but
 * which owns no field has nothing for its dispose to close, and its `using`
 * would close nothing: the dispose is refused as any class's outside
 * `nish/threads` is, and the class is an ordinary one from here on.
 */
const rejectEmptyHandle = (ctx: CheckContext, info: StructInfo, decl: Node): void => {
  if (!info.handle || info.owned.length > 0) {
    return
  }
  info.handle = false
  ctx.table.setHandle(info.type, false)
  // A pointer field refused by `collectField` has said why already.
  for (const member of decl.children[3].children) {
    if (member.kind === NodeKind.Field && isHandleFieldAnnotation(member.children[1])) {
      return
    }
  }
  const message = disposeElsewhereMessage(spelled(ctx, info))
  for (const member of decl.children[3].children) {
    if (member.kind === NodeKind.Method && member.children[0].text === DISPOSE_METHOD) {
      ctx.error(member.children[0], message)
    }
  }
}

/** Whether a value of `type` is one C can hand back a pointer in: a `CPtr`, an opaque class or a `HostHandle`, perhaps null. */
export const isNativePointer = (table: TypeTable, type: i32): boolean => {
  const bare = table.stripNull(type)
  return bare === T_CPTR || table.isOpaque(bare) || table.isHostHandle(bare)
}

/**
 * WP89 S5a: whether a field of a handle class typed `type` is one it owns: a
 * `CPtr`, an opaque `declare class`, a `HostHandle<K>` or another handle
 * class, each but a `HostHandle` perhaps `| null`: a `HostHandle` is a scalar,
 * refused as nullable before this runs, whose none is `0`. WP56: an `i32` too
 * in `nish:string`'s source, where `FileWriter` owns a descriptor; an `i32` a
 * program's class holds is a number nobody has to close.
 */
const ownedFieldType = (ctx: CheckContext, type: i32): boolean => {
  const bare = ctx.table.stripNull(type)
  if (isNativePointer(ctx.table, bare) || (bare === T_I32 && ctx.program.isBuilderLibrary())) {
    return true
  }
  return ctx.table.isStruct(bare) && ctx.table.isHandleClass(bare)
}

/**
 * Literal initializers only (`x: number = 0`, `next: Node | null = null`):
 * the value is stored before the constructor body runs, so it has to be one
 * the emitter can write without evaluating anything.
 */
const literalInitializerType = (ctx: CheckContext, expr: Node, want: i32): i32 => {
  // A function reference is a tag only a function's name gives (WP51 §2.1):
  // a number is not one, though both are an `i32`.
  const number = ctx.table.isFnRef(ctx.table.stripNull(want)) ? T_I32 : want
  switch (expr.kind) {
    case NodeKind.Number:
      return number
    case NodeKind.String:
      return ctx.table.stripNull(want) === T_STRING ? want : T_STRING
    case NodeKind.Template:
      // A template with no holes is one text child, and is a plain string literal.
      return expr.children.length === 1 ? T_STRING : -1
    case NodeKind.True:
      return T_BOOL
    case NodeKind.False:
      return T_BOOL
    case NodeKind.Null:
      return ctx.table.isNullable(want) ? want : -1
    case NodeKind.Unary:
      return expr.text === "-" && expr.children[0].kind === NodeKind.Number ? number : -1
    default:
      return -1
  }
}

/**
 * An enum member initializer, `readonly kind: Kind.Array = Kind.Array`: the
 * one initializer that is not a literal, because the member is a constant the
 * checker folds, and the field stores its integer as it would a number's. The
 * field is typed with the enum or one of its member types; a member type
 * holds only its own member.
 */
const checkEnumInitializer = (
  ctx: CheckContext,
  field: FieldInfo,
  init: Node,
  what: string,
  notLiteral: string
): void => {
  const receiver = init.children[0]
  const info = ctx.program.enumNamed(receiver.kind === NodeKind.Ident ? receiver.text : "")
  if (info === null) {
    ctx.error(init, notLiteral)
    return
  }
  if (!info.hasMember(init.text)) {
    ctx.errorAtProperty(init, `Enum \`${info.name}\` has no member \`${init.text}\``)
    return
  }
  const value = info.memberValue(init.text)
  field.initializerValue = value
  const type = field.type
  if (ctx.table.isEnumMemberType(type) && ctx.table.refOf(type) === info.type) {
    if (ctx.table.memberValue(type) !== value) {
      ctx.error(init, memberSlotMessage(ctx, type, `\`${ctx.table.typeName(info.type)}.${init.text}\``))
    }
    return
  }
  if (!ctx.table.assignable(info.type, type)) {
    ctx.error(
      init,
      `${what} is ${ctx.table.typeName(type)} but its initializer is ${ctx.table.typeName(info.type)}`
    )
  }
}

/**
 * `init` as the constant `field` starts as: a literal of its type, or an enum
 * member, whose integer is folded into `field.initializerValue`. A field's
 * initializer and a parameter's default (`collectParams` in
 * `src/checker/declarations.ts`) are both this, because both are written by an
 * emitter that has only the syntax and the type (`initializerConstant`).
 * `what` names the slot in a type mismatch, and `notLiteral` is the refusal
 * of anything else. A literal outside its type is refused for a ranged type,
 * and for any numeric type when `exact` (a default, which has no history of
 * wrapping the way a field's `i32 = 2463534242` does).
 */
export const checkLiteralInitializer = (
  ctx: CheckContext,
  field: FieldInfo,
  init: Node,
  what: string,
  notLiteral: string,
  exact: boolean
): void => {
  const type = field.type
  if (init.kind === NodeKind.Member) {
    checkEnumInitializer(ctx, field, init, what, notLiteral)
    return
  }
  const initType = literalInitializerType(ctx, init, type)
  if (initType < 0) {
    ctx.error(init, notLiteral)
  } else if (!ctx.table.assignable(initType, type)) {
    const got = ctx.table.typeName(initType)
    ctx.error(init, `${what} is ${ctx.table.typeName(type)} but its initializer is ${got}`)
  } else if (ctx.table.isHostHandle(type)) {
    // A handle is the page's to give out: the one number a slot may start as
    // is `0`, the handle that names nothing, as for any other literal.
    if (init.kind !== NodeKind.Number || init.text !== "0") {
      ctx.error(
        init,
        `${what} is ${ctx.table.typeName(type)}, and a handle starts as \`0\`, the handle that names nothing: every other one is given out by the page`
      )
    }
  } else if (initType === type && ((exact && isNumeric(type)) || ctx.table.isRanged(type))) {
    // The literal is stored as written, so it has to be one of the type's
    // values: a whole number for an integer, inside a range's bounds (WP31 §6).
    const negated = init.kind === NodeKind.Unary
    checkNumericLiteral(ctx, negated ? init.children[0] : init, type, negated, init)
  }
}

/** The sentence for an optional field whose default is not a plain literal. */
const optionalDefaultMessage = (what: string): string =>
  `${what}: an optional field's default must be a literal (a number, a string, a boolean or \`null\`), which every object literal that leaves the field out stores`

/**
 * Whether `init` may be an optional field's default: a number (negated or
 * not), a string, a template with no holes, `true`, `false` or `null`.
 */
const optionalDefault = (init: Node): boolean => {
  switch (init.kind) {
    case NodeKind.Number:
    case NodeKind.String:
    case NodeKind.True:
    case NodeKind.False:
    case NodeKind.Null:
      return true
    case NodeKind.Template:
      return init.children.length === 1
    case NodeKind.Unary:
      return init.text === "-" && init.children[0].kind === NodeKind.Number
    default:
      return false
  }
}

/** Whether `arg` is an argument the `new` initializer path writes from constants: a literal or an enum member. */
const constantArgument = (ctx: CheckContext, arg: Node): boolean =>
  optionalDefault(arg) ||
  (arg.kind === NodeKind.Member &&
    arg.children[0].kind === NodeKind.Ident &&
    ctx.program.enumNamed(arg.children[0].text) !== null)

/**
 * Whether a class field's `init` is one the constructor evaluates (WP65 S3)
 * rather than a constant the emitter stores: anything but a literal, an enum
 * member, `[]` and a `new` of a plain class with constant arguments. Those
 * keep the path they had before S3, so a program that compiled then is
 * lowered exactly as it was; `lowerFieldInitializers` turns the rest into
 * assignments at the top of the constructor.
 */
const evaluatedInitializer = (ctx: CheckContext, init: Node): boolean => {
  switch (init.kind) {
    case NodeKind.Empty:
      return false
    case NodeKind.Array:
      return init.children.length > 0
    case NodeKind.Member:
      return !(
        init.children[0].kind === NodeKind.Ident && ctx.program.enumNamed(init.children[0].text) !== null
      )
    case NodeKind.New: {
      const callee = init.children[0]
      if (callee.kind !== NodeKind.Ident || init.children[1].children.length > 0) {
        return true
      }
      // Only a generic class's `new` is evaluated here: any other class with
      // constant arguments, collected yet or not (imported, declared further
      // down), keeps the literal path it had before S3, so its IR does not move.
      if (ctx.program.structTemplate(callee.text) !== null) {
        return true
      }
      return !init.children[2].children.every((arg) => constantArgument(ctx, arg))
    }
    default:
      return !optionalDefault(init)
  }
}

/** One field of a class or interface, appended to `owner`. */
const collectField = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const name = decl.children[0].text
  const what = `Field \`${name}\` of ${kindWord(owner)} \`${spelled(ctx, owner)}\``
  // Typed JSON's options: the one `static` a class may declare, and not a
  // member, so an instance field or a method called `json` before it is no
  // duplicate, as in TypeScript, whose statics have a namespace of their own.
  if ((decl.flags & FLAG_STATIC) !== 0 && name === JSON_OPTIONS && owner.kind === STRUCT_CLASS) {
    if (owner.handle) {
      ctx.error(decl.children[0], handleJsonMessage(owner.name))
      return
    }
    noteJsonOptions(ctx, owner, decl)
    return
  }
  if (owner.hasMember(name)) {
    ctx.error(
      decl.children[0],
      `Duplicate member \`${name}\` in ${kindWord(owner)} \`${spelled(ctx, owner)}\``
    )
    return
  }
  // The three member headers the parser flags rather than refuses
  // (`src/syntax/nodes.ts`). Each is a rule about the *member*, so the sentence
  // names it and its class, which is what the parser could not do and why
  // these were stage0's wordings alone.
  //
  // The order is stage0's and is load-bearing: a field carries the name's
  // marker and its modifiers at once, and `static x?: i32` has to get the same
  // one of the three sentences from both compilers. stage0 reads the marker
  // first for a field (stage0's `src/checker/classes.ts`, collectField) and the
  // modifiers first for a method (rejectMethodModifiers), so the two lists
  // below are deliberately not in the same order as each other.
  //
  // A field is the member `readonly` is *legal* on, which is why there is no
  // call to `rejectMemberModifiers` here: `static` is the only modifier a field
  // cannot carry, and it is read after the marker.
  // `unit?: string = "day"` is the one optional field: a class's, with a
  // default that fills its slot when an object literal leaves it out.
  const optional = (decl.flags & FLAG_OPTIONAL) !== 0
  if (optional && (owner.kind !== STRUCT_CLASS || decl.children[2].kind === NodeKind.Empty)) {
    ctx.error(decl, `${what} cannot be optional (every field has a fixed slot)`)
    return
  }
  if ((decl.flags & FLAG_DEFINITE) !== 0) {
    ctx.error(decl, `${what}: definite-assignment assertions (\`!\`) are not supported`)
    return
  }
  if ((decl.flags & FLAG_STATIC) !== 0) {
    ctx.error(decl, `${what}: \`static\` members are not supported (use a top-level function or const)`)
    return
  }
  const numbers = ctx.numberSpellings
  const type = resolveType(decl.children[1], ctx)
  const viaNumber = ctx.numberSpellings !== numbers
  if (type === T_VOID) {
    ctx.error(decl.children[1], `${what} cannot have type void`)
    return
  }
  // WP53 §4a D1, WP89 S5a: a handle class's owned fields, each `readonly`
  // and written only by its constructor. Any other field holding a foreign
  // address is refused, as WP27 S2 refuses it everywhere: it would sit inside
  // a value the arena owns and the escape analysis walks (`src/checker/annotations.ts`).
  let owned = false
  if (owner.handle && ownedFieldType(ctx, type)) {
    const pointer = ctx.table.stripNull(type) === T_CPTR
    if (
      (pointer && !isHandleFieldAnnotation(decl.children[1])) ||
      (decl.flags & FLAG_READONLY) === 0 ||
      decl.children[2].kind !== NodeKind.Empty
    ) {
      ctx.error(decl.children[1], handleFieldMessage(owner.name))
      return
    }
    owned = true
  } else if (rejectForeignPointer(ctx, type, "a field", decl.children[1])) {
    return
  } else if (rejectOpaque(ctx, type, "a field", decl.children[1])) {
    return
  } else if (rejectStored(ctx, type, "a field", decl.children[1])) {
    return
  } else if (owner.exported) {
    deferExportedLayout(ctx, type, "a field of an exported class or interface", decl.children[1])
  }
  // `nish:secret`: a field outlives the function that made the secret, unless
  // it is a holder's `readonly` field, which its `wipe()` ends (`secret.ts`).
  if (
    ctx.table.holdsSecret(type) &&
    !admitsSecretField(ctx, owner, type, (decl.flags & FLAG_READONLY) !== 0)
  ) {
    ctx.error(decl.children[1], secretFieldMessage(name))
    return
  }

  const field = new FieldInfo(name, type, decl)
  field.index = owner.fields.length
  field.readonly = (decl.flags & FLAG_READONLY) !== 0
  field.optional = optional
  field.viaNumber = viaNumber
  field.spelling = annotationSpelling(ctx, true, decl.children[1])
  if (owned) {
    owner.owned.push(new OwnedField(name))
  }
  const initializer = decl.children[2]
  if (initializer.kind !== NodeKind.Empty) {
    const notLiteral = `${what}: initializers must be literals (assign other values in the constructor)`
    const evaluated = owner.kind === STRUCT_CLASS && !optional && evaluatedInitializer(ctx, initializer)
    if (evaluated) {
      // Run by the constructor (`lowerFieldInitializers`), which refuses one
      // that reads the object or the constructor's own names. A secret is
      // made where its owner can see it wiped, never as a side effect of `new`.
      if (type !== T_ERROR && ctx.table.holdsSecret(type)) {
        ctx.error(
          initializer,
          `${what} holds a secret, so its initializer must be a literal: assign it in the constructor`
        )
        field.initializer = initializer
      }
    } else if (optional && !optionalDefault(initializer)) {
      // An optional field's default is stored by every object literal that
      // leaves the field out, and `--emit-ts` writes it into each such
      // literal, so it is a value that reads the same anywhere: no fresh `[]`
      // or `new`, which a constructor makes once per object, and no enum
      // member, whose name another module may not have in scope.
      ctx.error(initializer, optionalDefaultMessage(what))
    } else if (initializer.kind === NodeKind.Array) {
      // `[]`: a fresh empty array per object, of the element type the field
      // declares, so a filled one would be a literal of no element type yet.
      if (type !== T_ERROR && (initializer.children.length > 0 || !ctx.table.isArray(type))) {
        ctx.error(initializer, notLiteral)
      }
    } else if (initializer.kind !== NodeKind.New) {
      // An optional field's default is new and has no history of wrapping, so
      // it is held to its type as a parameter's default is: `2.0` is no u64.
      checkLiteralInitializer(ctx, field, initializer, what, notLiteral, optional)
      // `--emit-ts` reads a literal's width from its recorded type, as it does
      // a carrier's argument: an `i64` field's `1e3` is written as a bigint.
      if (type !== T_ERROR) {
        ctx.program.nodeTypes[initializer.id] = type
        if (initializer.kind === NodeKind.Unary && initializer.children.length > 0) {
          ctx.program.nodeTypes[initializer.children[0].id] = type
        }
      }
    }
    // A `new` waits for every constructor's signature (`resolveNewInitializers`).
    // The field keeps its initializer even when that initializer was refused.
    // What it is worth is nothing; what it *says* is that the programmer wrote
    // one, and the definite-assignment pass would otherwise follow the first
    // diagnostic with `has no initializer and no constructor assigns it`,
    // which is a second complaint about the line the first one is about.
    // stage0 says one thing here because it throws out of the class
    // (`tests/cases/reject_cls_field_init_type`).
    if (!evaluated) {
      field.initializer = initializer
    }
  }
  owner.fieldIndex.set(name, owner.fields.length)
  owner.fields.push(field)
}

/**
 * The `new C(args)` initializers of `owner`'s fields, held to the rule now
 * that every constructor's signature is known (`collectField` only kept them):
 * `C` is a plain class, not generic, a handle or a layout, whose objects the
 * field's type accepts, and each argument a literal or enum member of its
 * parameter's type, so the emitter writes the call from constants alone
 * (`initializerValue` in `src/codegen/classes.ts`). A refused one leaves
 * `initNew` null and keeps its `initializer`, as `collectField` does.
 */
export const resolveNewInitializers = (ctx: CheckContext, owner: StructInfo): void => {
  for (const field of owner.fields) {
    const init = field.initializer
    // A field whose type was refused has said its one thing already.
    if (init !== null && init.kind === NodeKind.New && field.type !== T_ERROR) {
      ctx.errored = false
      resolveNewInitializer(ctx, owner, field, init)
    }
  }
  ctx.errored = false
}

/**
 * One field's `new` initializer, for `resolveNewInitializers`: a function of
 * its own, so the messages it builds belong to one field's call rather than
 * to every pass of the loop over the fields.
 */
const resolveNewInitializer = (ctx: CheckContext, owner: StructInfo, field: FieldInfo, init: Node): void => {
  const what = `Field \`${field.name}\` of ${kindWord(owner)} \`${spelled(ctx, owner)}\``
  const notLiteral = `${what}: initializers must be literals (assign other values in the constructor)`
  const callee = init.children[0]
  const name = callee.kind === NodeKind.Ident ? callee.text : ""
  const made: StructInfo | null = name === "" ? null : ctx.program.struct(name)
  if (
    made === null ||
    ctx.program.structTemplate(name) !== null ||
    init.children[1].children.length > 0 ||
    made.kind !== STRUCT_CLASS ||
    made.handle ||
    made.layout ||
    ctx.table.isOpaque(made.type)
  ) {
    ctx.error(init, notLiteral)
    return
  }
  if (made.builder && !ctx.program.isBuilderLibrary()) {
    ctx.error(init, builderNewMessage())
    return
  }
  if (!ctx.table.assignable(made.type, field.type)) {
    ctx.error(
      init,
      `${what} is ${ctx.table.typeName(field.type)} but its initializer is ${ctx.table.typeName(made.type)}`
    )
    return
  }
  const args = init.children[2]
  const ctor = made.ctor
  if (ctor === null) {
    if (args.children.length > 0) {
      ctx.error(
        init,
        `\`new ${name}\` expects 0 argument(s) (the class has no constructor), got ${args.children.length}`
      )
      return
    }
  } else if (ctor.restIndex >= 0 || ctor.captures.length > 0) {
    ctx.error(init, notLiteral)
    return
  } else if (!fitArguments(ctx, init, args, ctor, 1, `new ${name}`)) {
    return
  }
  const carried: FieldInfo[] = []
  let refused = false
  let i = 0
  while (i < args.children.length && ctor !== null) {
    const arg = args.children[i]
    const type = ctor.paramTypes[i + 1]
    const slot = `Argument ${i + 1} of \`new ${name}\` in ${what}`
    const carrier = new FieldInfo(ctor.paramNames[i + 1], type, field.decl)
    carrier.initializer = arg
    carrier.index = -1
    if (ctor.isCompileTime(i + 1) || arg.kind === NodeKind.Array || arg.kind === NodeKind.New) {
      ctx.error(arg, notLiteral)
    } else {
      checkLiteralInitializer(ctx, carrier, arg, slot, notLiteral, false)
    }
    if (ctx.errored) {
      refused = true
      break
    }
    ctx.program.nodeTypes[arg.id] = type
    if (arg.kind === NodeKind.Unary && arg.children.length > 0) {
      ctx.program.nodeTypes[arg.children[0].id] = type
    }
    carried.push(carrier)
    i = i + 1
  }
  // An exported class with no constructor, or an instance of an exported
  // generic class, has its initializers emitted where it is built, which
  // may be another module: a private class's constructor is `internal`
  // there and would not link.
  const instance = owner.instance
  const runsElsewhere = instance !== null ? instance.template.exported : owner.exported && owner.ctor === null
  if (!refused && runsElsewhere && !made.exported) {
    ctx.error(
      init,
      `${what}: \`${name}\` is not exported, but this class's initializers run in the module that builds it (export \`${name}\`)`
    )
    refused = true
  }
  if (!refused) {
    field.initNew = made
    field.initArgs = carried
    ctx.program.nodeTypes[init.id] = made.type
  }
}

/**
 * Whether the initializers of `at`, or of a class one of them constructs,
 * construct `target`: `seen` holds the classes already walked, so a cycle
 * that does not pass through `target` ends the walk instead of looping.
 */
const constructs = (at: StructInfo, target: StructInfo, seen: StringSet): boolean => {
  for (const field of at.fields) {
    const made = field.initNew
    if (made === null) {
      continue
    }
    if (made === target) {
      return true
    }
    if (!seen.has(made.symbol)) {
      seen.add(made.symbol)
      if (constructs(made, target, seen)) {
        return true
      }
    }
  }
  return false
}

/**
 * Adds to `reported` every class `at`'s initializers reach that constructs
 * `owner` again: the other members of `owner`'s cycle.
 */
const markCycle = (at: StructInfo, owner: StructInfo, reported: StringSet, seen: StringSet): void => {
  for (const field of at.fields) {
    const made = field.initNew
    if (made === null || seen.has(made.symbol)) {
      continue
    }
    seen.add(made.symbol)
    const back = new StringSet()
    back.add(made.symbol)
    if (made === owner || constructs(made, owner, back)) {
      reported.add(made.symbol)
    }
    markCycle(made, owner, reported, seen)
  }
}

/** Refuse `field` of `owner`, whose initializers construct `owner` again. */
const reportInitializerCycle = (ctx: CheckContext, owner: StructInfo, field: FieldInfo): void => {
  const init = field.initializer
  if (init !== null) {
    ctx.error(
      init,
      `Field \`${field.name}\` of ${kindWord(owner)} \`${spelled(ctx, owner)}\`: initializers construct \`${spelled(ctx, owner)}\` again, which never ends (assign it in the constructor)`
    )
  }
}

/**
 * A class whose initializers construct the class again, directly or through
 * another class's initializers, would construct forever: each object's
 * initializers run before its constructor's body, with no condition to stop
 * them. The first field that starts such a chain is refused.
 */
export const checkInitializerCycle = (ctx: CheckContext, owner: StructInfo, reported: StringSet): void => {
  if (reported.has(owner.symbol)) {
    return
  }
  for (const field of owner.fields) {
    const made = field.initNew
    if (made === null) {
      continue
    }
    const seen = new StringSet()
    seen.add(made.symbol)
    if (made === owner || constructs(made, owner, seen)) {
      reportInitializerCycle(ctx, owner, field)
      // One report per cycle: every class on it would say the same thing.
      reported.add(owner.symbol)
      markCycle(owner, owner, reported, new StringSet())
      ctx.errored = false
      return
    }
  }
}

/**
 * Whether a member's `static` is the modifier to name: it carries `static`, and
 * `readonly` too only if `static` was written first (`FLAG_STATIC_FIRST`), as
 * stage0 reports the first modifier in source order a member cannot have.
 */
export const staticNamedFirst = (decl: Node): boolean =>
  (decl.flags & FLAG_STATIC) !== 0 &&
  ((decl.flags & FLAG_READONLY) === 0 || (decl.flags & FLAG_STATIC_FIRST) !== 0)

/**
 * The modifiers a method or a constructor may not carry, in stage0's order.
 *
 * stage0 walks the modifier list in source order and reports the first one the
 * member cannot have (`rejectMethodModifiers` in stage0's `src/checker/classes.ts`);
 * both `static` and `readonly` are, so which of the two was written first
 * decides the sentence. The parser hands that over as `FLAG_STATIC_FIRST`
 * rather than as a list, because it is the only ordering anything asks about.
 * `public` / `private` / `protected` are accepted and ignored on both sides,
 * and every other modifier is a word stage1's parser never reads as one.
 *
 * Answers whether it reported, so a caller that must stop can.
 */
const rejectMemberModifiers = (ctx: CheckContext, decl: Node, what: string): boolean => {
  if (staticNamedFirst(decl)) {
    ctx.error(decl, `${what}: \`static\` members are not supported (use a top-level function)`)
    return true
  }
  if ((decl.flags & FLAG_READONLY) !== 0) {
    ctx.error(decl, `${what}: unsupported modifier \`readonly\``)
    return true
  }
  return false
}

/**
 * WP53 D5: a handle class declares exactly one `[Symbol.dispose]`, an instance
 * method, so two of the member rules `collectMethod` applies to every other
 * method apply to it too: no second one, and no modifier. The parser refuses a
 * `?` after a computed name, so an optional one never gets here.
 */
const collectHandleDispose = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const shown = spelled(ctx, owner)
  for (const member of owner.decl.children[3].children) {
    if (member === decl) {
      break
    }
    if (member.kind === NodeKind.Method && member.children[0].text === DISPOSE_METHOD) {
      ctx.error(decl.children[0], `Duplicate member \`${DISPOSE_METHOD}\` in class \`${shown}\``)
      return
    }
  }
  rejectMemberModifiers(ctx, decl, `Method \`${DISPOSE_METHOD}\` of class \`${shown}\``)
}

const collectMethod = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const name = decl.children[0].text
  // WP29 P2: the method `using` calls is the scope's, and the scope's join is
  // emitted by the construct rather than called, so the declaration is for
  // TypeScript and Node and has no signature here.
  if (name === DISPOSE_METHOD) {
    // WP53 §4b: a handle class's dispose names its close, and is checked once
    // every body is (`src/features/handles/handles.ts`).
    if (!owner.handle && !isThreadsSource(ctx.program)) {
      ctx.error(decl.children[0], disposeElsewhereMessage(spelled(ctx, owner)))
    } else if (owner.handle) {
      collectHandleDispose(ctx, owner, decl)
    }
    return
  }
  // WP29 P3: `Channel`'s `[Symbol.iterator]`, the one computed name the
  // validator lets through, and only in `nish/threads`: it is Node's way into
  // a `for...of`, which the compiler lowers itself (`src/features/parallel/emit.ts`).
  if (isIteratorMethod(decl)) {
    return
  }
  const what = `Method \`${name}\``
  const shown = spelled(ctx, owner)
  if (owner.hasMember(name)) {
    ctx.error(decl.children[0], `Duplicate member \`${name}\` in class \`${shown}\``)
    return
  }
  // As in `collectField` above, and worth the repetition rather than a shared
  // helper: the two sentences differ, and so does the order — stage0 reads a
  // method's modifiers before its `?` (`rejectMethodModifiers`), so
  // `readonly m?()` is about the modifier and not about the marker.
  if (rejectMemberModifiers(ctx, decl, `${what} of class \`${shown}\``)) {
    return
  }
  if ((decl.flags & FLAG_OPTIONAL) !== 0) {
    ctx.error(decl, `${what} of class \`${shown}\` cannot be optional`)
    return
  }
  // WP18 G8: a generic method has no signature until a call picks its type
  // arguments, so it becomes a template here, after every rule above that is
  // about the member rather than about its types.
  if (isGenericFunction(decl)) {
    declareMethodTemplate(ctx, owner, decl)
    return
  }
  const shownName = `${storedName(ctx, owner)}.${name}`
  const sig = collectMethodSignature(ctx, owner, decl, `${owner.symbol}.${name}`, shownName)
  owner.methodIndex.set(name, owner.methodSigs.length)
  owner.methodSigs.push(sig)
  ctx.program.functions.push(sig)
}

/**
 * Whether an interface's method is the one form an interface declares (WP60):
 * a plain signature, `m(params): R;`, with no accessor, `static`, `readonly`,
 * `?` or type parameters, and not named `constructor`, which no class method
 * can be, so no class could implement it. `public`, `private` and `protected`
 * set no flag, so they are read and dropped here as on a field.
 */
export const plainSignature = (member: Node): boolean =>
  (member.flags & (FLAG_ACCESSOR | FLAG_STATIC | FLAG_READONLY | FLAG_OPTIONAL)) === 0 &&
  member.children.length <= 4 &&
  member.children[0].text !== "constructor"

/** NL2197's duplicate member, named where the second one is written. */
const duplicateMember = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  ctx.error(
    decl.children[0],
    `Duplicate member \`${decl.children[0].text}\` in ${kindWord(owner)} \`${spelled(ctx, owner)}\``
  )
}

/**
 * WP60: one method signature of an interface, recorded in the interface's
 * own list (`StructInfo.signatures`) and nowhere a method is emitted from.
 * `hasMember` does not see that list, so a name a field or an earlier
 * signature has is refused here, and `collectStructMembers` refuses a field
 * an earlier signature names. The sweep has refused every form but a plain
 * signature (NL2904) and a missing return type (NL2096), so what remains is
 * only resolved.
 */
const collectSignature = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const name = decl.children[0].text
  if (owner.hasMember(name) || owner.signature(name) !== null) {
    duplicateMember(ctx, owner, decl)
    return
  }
  const sig = new FunctionSig(`${owner.symbol}.${name}`, `${storedName(ctx, owner)}.${name}`, decl)
  sig.origin = ctx.source
  sig.owner = owner
  sig.role = ROLE_METHOD
  collectParams(ctx, sig, decl.children[1], owner.type, false)
  const returnAnnotation = decl.children[2]
  if (returnAnnotation.kind === NodeKind.Empty) {
    sig.returnType = T_ERROR
  } else {
    sig.returnType = resolveType(returnAnnotation, ctx)
    sig.returnSpelling = annotationSpelling(ctx, true, returnAnnotation)
  }
  owner.signatures.push(sig)
}

/**
 * One method's signature, with `this` first: the declared method's, and since
 * WP18 G8 each instantiation of a generic one, which calls this with the
 * method's type parameters bound in `ctx.typeBindings` and its own symbol and
 * display name.
 */
export const collectMethodSignature = (
  ctx: CheckContext,
  owner: StructInfo,
  decl: Node,
  symbol: string,
  shownName: string
): FunctionSig => {
  const sig = new FunctionSig(symbol, shownName, decl)
  sig.origin = ctx.source
  sig.exported = owner.exported
  sig.owner = owner
  sig.role = ROLE_METHOD
  collectParams(ctx, sig, decl.children[1], owner.type, false)
  const returnAnnotation = decl.children[2]
  if (returnAnnotation.kind === NodeKind.Empty) {
    // The pass 1 sweep has refused it (NL2096, `refuseUnsupportedForms`).
    sig.returnType = T_ERROR
  } else {
    sig.returnType = resolveType(returnAnnotation, ctx)
    sig.returnSpelling = annotationSpelling(ctx, true, returnAnnotation)
    rejectForeignPointer(
      ctx,
      sig.returnType,
      "the return type of a function this program defines",
      returnAnnotation
    )
    rejectOpaque(ctx, sig.returnType, "the return type of a function this program defines", returnAnnotation)
    rejectStoredMask(ctx, sig.returnType, "the return type of a method", returnAnnotation)
    if (sig.exported) {
      deferExportedLayout(
        ctx,
        sig.returnType,
        "the return type of an exported class's method",
        returnAnnotation
      )
    }
  }
  attachOverloads(ctx, sig, owner.type, shownName)
  return sig
}

/**
 * A generic method of `owner` (WP18 G8): a template keyed by the receiver,
 * which is `owner` itself — a declared class, or one instantiation of a
 * generic one — so an instantiation is one (receiver × method tuple) and one
 * `define`. The declaration-level rules (shadowing, an uninferable parameter,
 * the constraints) are the class declaration's and run once for it, in
 * `declareMethodTypeParameters`; the constraint list they resolve is shared
 * with every receiver through `methodConstraintList`.
 */
const declareMethodTemplate = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const name = decl.children[0].text
  const template = new TemplateInfo(`${storedName(ctx, owner)}.${name}`, decl, ctx.source, ctx)
  template.owner = owner
  template.exported = owner.exported
  template.typeParams = collectTypeParamNames(decl)
  template.constraints = ctx.program.methodConstraintList(decl)
  owner.methodTemplates.set(name, owner.methodTemplateList.length)
  owner.methodTemplateList.push(template)
  ctx.program.methodTemplateList.push(template)
}

/**
 * Whether `node` holds a `new` of the class named `name`, at any depth. A
 * `new` reached through a call is not followed: that cycle recurses at run
 * time, as any unbounded recursion does (docs/LANGUAGE.md, "Fields").
 */
const constructsClass = (node: Node, name: string): boolean => {
  if (
    node.kind === NodeKind.New &&
    node.children[0].kind === NodeKind.Ident &&
    node.children[0].text === name
  ) {
    return true
  }
  return node.children.some((child) => constructsClass(child, name))
}

/** Adds to `into` the parameters in `params` and the names `body`, when it is a block, declares at its top level. */
const collectOwnNames = (params: Node, body: Node, into: StringSet): void => {
  for (const param of params.children) {
    if (param.kind === NodeKind.Param) {
      into.add(param.children[0].text)
    }
  }
  if (body.kind !== NodeKind.Block) {
    return
  }
  // A `const a = 1, b = 2` statement is a Var holding a list of its declarations.
  for (const statement of body.children) {
    if (statement.kind !== NodeKind.Var) {
      continue
    }
    for (const list of statement.children) {
      for (const declaration of list.children) {
        if (declaration.kind === NodeKind.VarDecl && declaration.children[0].kind === NodeKind.Ident) {
          into.add(declaration.children[0].text)
        }
      }
    }
  }
}

/**
 * Adds to `into` the names `node` declares for the siblings after it: a
 * parameter list for its arrow's body, a declaration for the statements that
 * follow, a loop's head for the rest of the loop. A block declares nothing
 * past its own end.
 */
const addDeclaredNames = (node: Node, into: StringSet): void => {
  if (node.kind === NodeKind.Param || node.kind === NodeKind.VarDecl) {
    into.add(node.children[0].text)
    return
  }
  if (node.kind !== NodeKind.Var && node.kind !== NodeKind.List) {
    return
  }
  // A `case` body is a List of statements, whose declarations end with it.
  for (const child of node.children) {
    if (child.kind !== NodeKind.Var) {
      addDeclaredNames(child, into)
    }
  }
}

/** `names` without the ones `node` declares for the siblings after it (`addDeclaredNames`). */
const withoutDeclared = (names: StringSet, node: Node): StringSet => {
  const declared = new StringSet()
  addDeclaredNames(node, declared)
  if (declared.size() === 0) {
    return names
  }
  const left = new StringSet()
  for (let i = 0; i < names.size(); i++) {
    const name = names.at(i)
    if (!declared.has(name)) {
      left.add(name)
    }
  }
  return left
}

/**
 * The first name in `node` an evaluated field initializer may not read, or
 * `""`: `this`, whose fields are not all stored yet, and a name the
 * constructor declares, which TypeScript resolves outside the constructor
 * but the lowered assignment would resolve inside it. `outer` holds the
 * constructor's parameters and the names its body declares at its top level.
 *
 * A name an arrow in the initializer declares is the arrow's only after its
 * declaration: the checker resolves an earlier read to the outer name, which
 * is the constructor's.
 */
const constructorRead = (node: Node, outer: StringSet): string => {
  if (node.kind === NodeKind.This) {
    return "this"
  }
  if (node.kind === NodeKind.Ident) {
    return outer.has(node.text) ? node.text : ""
  }
  // The name a declaration binds is not a read, nor is the pattern a
  // destructuring keeps beside the reads it lowers to (`Parser.lowerPattern`).
  const declares = node.kind === NodeKind.Param || node.kind === NodeKind.VarDecl
  // A `for...of` reads its iterable before its variable exists.
  if (node.kind === NodeKind.ForOf) {
    const found = constructorRead(node.children[1], outer)
    if (found !== "") {
      return found
    }
  }
  // An arm of an `if` and the body of a `do` are scopes of their own, braced
  // or not: what one declares, the `else` or the condition does not see.
  const scoped = node.kind === NodeKind.If || node.kind === NodeKind.Do
  let names = outer
  let at = 0
  for (const child of node.children) {
    if (!declares || at === 1 || at === 2) {
      const found = constructorRead(child, names)
      if (found !== "") {
        return found
      }
    }
    if (!scoped) {
      names = withoutDeclared(names, child)
    }
    at += 1
  }
  return ""
}

/** Refuse `field` of `owner`, whose evaluated initializer reads `read` (`constructorRead`). */
const reportConstructorRead = (
  ctx: CheckContext,
  owner: StructInfo,
  field: FieldInfo,
  read: string
): void => {
  const init = field.initializer
  if (init === null) {
    return
  }
  const what = `Field \`${field.name}\` of ${kindWord(owner)} \`${spelled(ctx, owner)}\``
  const reason =
    read === "this"
      ? "reads `this`, whose fields are not all stored when it runs"
      : `reads \`${read}\`, which the constructor declares`
  ctx.error(init, `${what}: its initializer ${reason} (assign the field in the constructor)`)
}

/**
 * WP65 S3: each field initializer `collectField` left to the constructor
 * (`evaluatedInitializer`) becomes `this.f = <initializer>` at the top of the
 * constructor's body, in declaration order, after the constant initializers
 * the prologue stores; a class with none gets a constructor with no
 * parameters. The declaration is rewritten in place, so `--emit-ts`, the
 * definite-assignment pass and every later instantiation of a generic class
 * read the constructor as if it had been written that way.
 */
const lowerFieldInitializers = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const members = decl.children[3].children
  let ctorDecl: Node | null = null
  for (const member of members) {
    if (member.kind === NodeKind.Constructor && ctorDecl === null) {
      ctorDecl = member
    }
  }
  const ctorNames = new StringSet()
  if (ctorDecl !== null) {
    collectOwnNames(ctorDecl.children[0], ctorDecl.children[1], ctorNames)
  }
  const lowered: Node[] = []
  const none: Node[] = []
  for (const member of members) {
    if (member.kind !== NodeKind.Field || (member.flags & (FLAG_OPTIONAL | FLAG_STATIC)) !== 0) {
      continue
    }
    const init = member.children[2]
    if (!evaluatedInitializer(ctx, init)) {
      continue
    }
    const field = owner.field(member.children[0].text)
    if (field === null || field.decl !== member || field.initializer !== null || field.type === T_ERROR) {
      continue
    }
    // The old path's cycle refusal, for a `new` it no longer sees: each
    // object would build another before its own constructor ran.
    // A refused initializer is kept, as a refused literal's is, so the
    // definite-assignment pass does not follow with a second complaint.
    if (constructsClass(init, decl.children[0].text)) {
      field.initializer = init
      reportInitializerCycle(ctx, owner, field)
      continue
    }
    const read = constructorRead(init, ctorNames)
    if (read !== "") {
      field.initializer = init
      reportConstructorRead(ctx, owner, field, read)
      continue
    }
    const program = ctx.program
    const self = program.newNode(NodeKind.This, member.start, member.start, "", none)
    const target = program.newNode(NodeKind.Member, member.start, init.end, field.name, [self])
    const store = program.newNode(NodeKind.Binary, member.start, init.end, "=", [target, init])
    lowered.push(program.newNode(NodeKind.ExprStmt, member.start, init.end, "", [store]))
    // The slot keeps the initializer's span, which is where `--emit-ts`
    // writes the initializer back (`loweredInitializer` in src/emit-ts/edits.ts).
    member.children[2] = program.newNode(NodeKind.Empty, init.start, init.end, "", none)
  }
  if (lowered.length === 0) {
    return
  }
  // The effect analysis finds a store by its parent link, and the module's
  // links were taken before these nodes existed.
  ctx.program.gathered = true
  if (ctorDecl === null) {
    const params = ctx.program.newNode(NodeKind.List, decl.end, decl.end, "", none)
    const body = ctx.program.newNode(NodeKind.Block, decl.end, decl.end, "", lowered)
    const made = ctx.program.newNode(NodeKind.Constructor, decl.end, decl.end, "", [params, body])
    members.push(made)
    ctx.program.grewNodes()
    collectConstructor(ctx, owner, made)
    return
  }
  const body = ctorDecl.children[1]
  // The seed compiler has no `concat`, array spread or `unshift`, so the body
  // is appended to the initializers by count.
  const count = body.children.length
  for (let k = 0; k < count; k++) {
    lowered.push(body.children[k])
  }
  body.children = lowered
  ctx.program.grewNodes()
}

const collectConstructor = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const shown = spelled(ctx, owner)
  if (owner.ctor !== null) {
    ctx.error(decl, `Class \`${shown}\` has more than one constructor (no overloads)`)
    return
  }
  // stage0 reads a constructor's modifiers with the same function it reads a
  // method's (`rejectMethodModifiers`), so the sentence is the method's with
  // `Constructor` in front of it, and the order is the same: after the
  // duplicate check, before anything about the body. Without this a `static`
  // constructor is not merely accepted, it *runs* — as the instance
  // constructor, which is the one thing `static` says it is not
  // (`tests/cases/reject_cls_ctor_static`).
  //
  // Reported and then collected anyway, rather than returned from: a class
  // whose only constructor is dropped has no constructor at all, and the
  // definite-assignment pass would open the report with `Field \`x\` ... has no
  // initializer and no constructor assigns it` — advice about a constructor
  // that is right there. stage0 says one thing here because it throws out of
  // the class, and this is that, without the throw.
  const modifiers = `Constructor of class \`${shown}\``
  rejectMemberModifiers(ctx, decl, modifiers)
  const symbol = `${owner.symbol}.constructor`
  const sig = new FunctionSig(symbol, `${storedName(ctx, owner)}.constructor`, decl)
  sig.origin = ctx.source
  sig.exported = owner.exported
  sig.owner = owner
  sig.role = ROLE_CONSTRUCTOR
  sig.returnType = T_VOID
  collectParams(ctx, sig, decl.children[0], owner.type, false)
  attachOverloads(ctx, sig, owner.type, `new ${shown}`)
  owner.ctor = sig
  ctx.program.functions.push(sig)
}

/** The scalar types a C struct layout's field may have: C's fixed-width integers and floats. */
export const isLayoutScalar = (t: i32): boolean =>
  t === T_I32 ||
  t === T_I64 ||
  t === T_I8 ||
  t === T_I16 ||
  t === T_U8 ||
  t === T_U16 ||
  t === T_U32 ||
  t === T_U64 ||
  t === T_F32 ||
  t === T_F64

/**
 * Refuses an opaque `declare class` (WP66 S3) at `position`, a place a `CPtr`
 * may not stand either (`rejectForeignPointer`): it is the same C pointer
 * under a name, so it lives where a `CPtr` does -- a `declare function`
 * signature and the locals bound from one -- and nowhere this compiler would
 * have to lay out or keep alive. Returns whether it refused.
 */
export const rejectOpaque = (ctx: CheckContext, type: i32, position: string, node: Node): boolean => {
  const bare = ctx.table.stripNull(type)
  if (!ctx.table.isOpaque(bare)) {
    return false
  }
  ctx.error(
    node,
    `\`${ctx.table.typeName(bare)}\` cannot be ${position}: an opaque \`declare class\` is a C pointer, so like a \`CPtr\` it may only appear in a \`declare function\` signature or on a local bound to one`
  )
  return true
}

/**
 * The `declare class` (WP27 S4.1) the non-null type `type` names, or `null`:
 * a C struct layout, which a field embeds by value and a `declare function`
 * takes by pointer.
 */
export const layoutClass = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo | null => {
  if (type < 0 || !table.isStruct(type)) {
    return null
  }
  const info = program.structByType(type)
  return info !== null && info.layout ? info : null
}

/** The most elements a fixed-length array field holds: its bytes stay well inside an `i32` offset. */
const C_ARRAY_MAX: i32 = 16777216

/**
 * WP66 S4: the two type arguments of `Record<K, T>` written as a field's
 * annotation, or `null` for any other annotation. A `declare class` field so
 * spelled is a fixed-length array, which TypeScript reads as the object it
 * indexes by `K`, and which tsc accepts against `runtime/nish.d.ts` as it
 * stands: the spelling needs no declaration of its own.
 */
const cArrayArguments = (annotation: Node): Node | null => {
  if (annotation.kind !== NodeKind.TypeRef || annotation.text !== "Record") {
    return null
  }
  const args = annotation.children[0]
  return args.kind === NodeKind.List && args.children.length === 2 ? args : null
}

/**
 * The element count a fixed-length array's key `integer<0, Hi>` spells,
 * `Hi + 1`, or -1 once the key is refused: a range from 0, as C indexes, and
 * no longer than `C_ARRAY_MAX`.
 */
const cArrayLength = (ctx: CheckContext, what: string, keyNode: Node): i32 => {
  const key = resolveType(keyNode, ctx)
  if (key === T_ERROR) {
    return -1
  }
  if (ctx.table.isRanged(key) && ctx.table.rangeLo(key) === 0 && ctx.table.rangeHi(key) < C_ARRAY_MAX) {
    return ctx.table.rangeHi(key) + 1
  }
  ctx.error(
    keyNode,
    `${what} is a fixed-length array, \`Record<integer<0, Hi>, T>\` for C's \`T name[Hi + 1]\`: its key must be \`integer<0, Hi>\`, a range from 0 with Hi below ${C_ARRAY_MAX}, got \`${ctx.table.typeName(key)}\``
  )
  return -1
}

/**
 * The unsigned width a buffer's named count is read at (WP66 S5,
 * `docs/LANGUAGE.md` "`CountedBy`"): `u8`, `u16`, `u32` or `u64`
 * itself, or the one field of a `declare class` that holds nothing else, the
 * out class C's `uLongf *destLen` is declared as. -1 for any other type.
 */
export const foreignCountWidth = (program: CheckedProgram, table: TypeTable, type: i32): i32 => {
  if (isUnsignedScalar(type)) {
    return type
  }
  const info = layoutClass(program, table, type)
  return info !== null && info.fields.length === 1 && !info.byteBody && isUnsignedScalar(info.fields[0].type)
    ? info.fields[0].type
    : -1
}

const isUnsignedScalar = (t: i32): boolean => t === T_U8 || t === T_U16 || t === T_U32 || t === T_U64

/**
 * One field of a `declare class` (WP27 S4.1, docs/wp27-ffi.md §9b): a C
 * scalar, a `CPtr` (nullable or not) or another layout embedded by value.
 * No initializer and no `readonly`: `new` zero-fills the struct, and C may
 * write any field through the pointer it is lent.
 */
const collectLayoutField = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  const name = decl.children[0].text
  const what = `Field \`${name}\` of \`declare class ${owner.name}\``
  if (owner.hasMember(name)) {
    ctx.error(decl.children[0], `Duplicate member \`${name}\` in class \`${owner.name}\``)
    return
  }
  if ((decl.flags & (FLAG_STATIC | FLAG_OPTIONAL | FLAG_DEFINITE | FLAG_READONLY)) !== 0) {
    ctx.error(
      decl,
      `${what} must be a plain field: a C struct field is not \`static\`, optional or \`readonly\``
    )
    return
  }
  if (decl.children[2].kind !== NodeKind.Empty) {
    ctx.error(decl.children[2], `${what} cannot have an initializer: \`new\` zero-fills a C struct`)
    return
  }
  // WP99 S6: `CAt<T, Offset>` and `CBits<T, N, At>` wrap the field's own type.
  const bits = cBitsArguments(ctx, decl.children[1])
  if (bits !== null && !cBitsForm(ctx, decl.children[1], bits)) {
    return
  }
  const at = cAtArguments(ctx, decl.children[1])
  const offset = at !== null ? cAtOffset(ctx, decl.children[1], at) : -1
  if (at !== null && offset < 0) {
    return
  }
  const wrapper = bits ?? at
  const written = wrapper !== null ? wrapper.children[0] : decl.children[1]
  // WP66 S4: `Record<integer<0, Hi>, T>` is C's `T name[Hi + 1]`, laid out
  // inline; the field's type is then the element's (`FieldInfo.cLength`).
  let elements: Node | null = null
  if (bits === null) {
    elements = cArrayArguments(written)
  }
  let length = -1
  if (elements !== null) {
    length = cArrayLength(ctx, what, elements.children[0])
    if (length < 0) {
      return
    }
  }
  // `number` is i32 or f64 as `--number-mode` says, and a C struct has one
  // layout whatever flag the program is built with. The resolver counts every
  // spelling that reaches it (parentheses, an alias chain, an imported alias).
  const annotation = elements !== null ? elements.children[1] : written
  const before = ctx.numberSpellings
  const type = resolveType(annotation, ctx)
  if (type === T_ERROR) {
    return
  }
  if (ctx.numberSpellings !== before) {
    ctx.error(annotation, numberFieldMessage(what))
    return
  }
  if (length >= 0) {
    if (!isLayoutScalar(type)) {
      ctx.error(
        annotation,
        `${what} is a fixed-length array of \`${ctx.table.typeName(type)}\`, which has no C element layout: an element of a fixed-length array is i32, i64, i8, i16, u8, u16, u32, u64, f32 or f64`
      )
      return
    }
    const array = new FieldInfo(name, type, decl)
    array.index = owner.fields.length
    array.cLength = length
    array.cOffset = offset
    owner.fieldIndex.set(name, owner.fields.length)
    owner.fields.push(array)
    return
  }
  if (rejectOpaque(ctx, type, "a field", written)) {
    return
  }
  // A nested layout is collected first, so its size and alignment are known;
  // one that is still being collected embeds itself, which no C struct can.
  const nested = layoutClass(ctx.program, ctx.table, type)
  if (nested !== null) {
    if (nested.laying) {
      ctx.error(
        written,
        `${what} embeds \`${nested.name}\` in itself: a C struct cannot contain itself by value`
      )
      return
    }
    collectStructMembers(ctx, nested)
  } else if (bits === null && ctx.table.isUnion(type)) {
    const tagged = new FieldInfo(name, type, decl)
    tagged.index = owner.fields.length
    tagged.cOffset = offset
    if (collectTaggedField(ctx, owner, tagged, written)) {
      owner.fieldIndex.set(name, owner.fields.length)
      owner.fields.push(tagged)
    }
    return
  } else if (!isLayoutScalar(type) && ctx.table.stripNull(type) !== T_CPTR) {
    const target = compactClassOf(ctx, type)
    if (target !== null) {
      ctx.error(written, compactLayoutFieldMessage(owner.name, name, target))
      return
    }
    if (ctx.table.isRanged(type)) {
      ctx.error(
        written,
        `${what} has type \`${ctx.table.typeName(type)}\`, which has no C layout: a C bitfield is written with its integer type and its width in bits, as in \`CBits<u32, 3>\``
      )
      return
    }
    ctx.error(
      written,
      `${what} has type \`${ctx.table.typeName(type)}\`, which has no C layout: a field of a \`declare class\` is i32, i64, i8, i16, u8, u16, u32, u64, f32, f64, \`CPtr\`, \`CPtr | null\` or another \`declare class\``
    )
    return
  }
  // `scripts/build.sh` recompiles the IR of an `--emit-dts` compile with no
  // `--target` for wasm32, so the layout is C's there only while no field is
  // a pointer: this compile gives one eight bytes and that C gives it four.
  if (nested === null && ctx.pageModule && !ctx.wasm && ctx.table.stripNull(type) === T_CPTR) {
    ctx.error(
      written,
      `${what} is a pointer, which is eight bytes in this build and four in the wasm module a page loads: pass \`--target wasm32\` with \`--emit-dts\`, so the layout is that module's`
    )
    return
  }
  const field = new FieldInfo(name, type, decl)
  field.index = owner.fields.length
  field.nested = nested
  field.cOffset = offset
  if (bits !== null && !readCBits(ctx, field, bits)) {
    return
  }
  owner.fieldIndex.set(name, owner.fields.length)
  owner.fields.push(field)
}

/**
 * The members of a `declare class`: its fields, laid out in declaration order
 * as clang lays out the C struct, with no padding warning, since the order is
 * C's. Everything a C struct cannot have is refused: a heritage clause other
 * than a layout marker (WP99 S6), a method, a constructor.
 */
const collectLayoutMembers = (ctx: CheckContext, info: StructInfo): void => {
  const decl = info.decl
  info.laying = true
  let clause: Node | null = decl.children[1].kind !== NodeKind.Empty ? decl.children[1] : null
  for (const iface of decl.children[2].children) {
    if (!takeLayoutMarker(ctx, info, iface) && clause === null) {
      clause = iface
    }
  }
  if (clause !== null) {
    ctx.error(
      clause,
      namesMarker(ctx, clause, "Compact")
        ? compactLayoutMessage(info.name)
        : `\`declare class ${info.name}\` cannot \`extends\` or \`implements\`: a C struct layout is its own fields`
    )
    info.poisoned = true
  }
  for (const member of decl.children[3].children) {
    if (member.kind === NodeKind.Field) {
      collectLayoutField(ctx, info, member)
    } else {
      // An index signature or a `static` block is neither, and a C struct has
      // no member of its kind either.
      let word = "a member other than a field"
      if (member.kind === NodeKind.Constructor) {
        word = "a constructor"
      } else if (member.kind === NodeKind.Method) {
        word = "a method or accessor"
      }
      ctx.error(
        member,
        `\`declare class ${info.name}\` cannot have ${word}: a C struct layout has fields only`
      )
    }
  }
  resolveTagFields(ctx, info)
  info.byteBody = needsByteBody(info)
  computeLayout(ctx, info)
  if (info.byteBody) {
    checkMarkedLayout(ctx, info, pointerBytes(ctx))
  }
  info.laying = false
  info.collected = true
}

/**
 * Whether `iface`, one entry of a class's `implements` list, names a
 * `nish:compact` marker through this module's import (an `as` rename too).
 */
const namesCompactMarker = (ctx: CheckContext, iface: Node): boolean => {
  if (
    iface.kind !== NodeKind.TypeRef ||
    (iface.children.length > 0 && iface.children[0].children.length > 0)
  ) {
    return false
  }
  const imported = ctx.program.importNamed(iface.text)
  return (
    imported !== null && imported.specifier === COMPACT_SPECIFIER && isCompactExport(imported.importedName)
  )
}

/** Whether the class `decl` writes `implements Compact` (WP48). */
export const declaresCompact = (ctx: CheckContext, decl: Node): boolean =>
  declaresMarker(ctx, decl, "Compact")

/** Whether the class `decl` writes `implements Wide` (WP48), which the compact-class rule never picks. */
export const declaresWide = (ctx: CheckContext, decl: Node): boolean => declaresMarker(ctx, decl, "Wide")

/** Whether the class `decl` names the `nish:compact` export `marker` in its heritage. */
const declaresMarker = (ctx: CheckContext, decl: Node, marker: string): boolean => {
  if (decl.kind !== NodeKind.Class) {
    return false
  }
  for (const iface of decl.children[2].children) {
    if (namesMarker(ctx, iface, marker)) {
      return true
    }
  }
  return false
}

/** Whether the heritage entry `iface` names the `nish:compact` export `marker` itself. */
const namesMarker = (ctx: CheckContext, iface: Node, marker: string): boolean => {
  if (!namesCompactMarker(ctx, iface)) {
    return false
  }
  const imported = ctx.program.importNamed(iface.text)
  return imported !== null && imported.importedName === marker
}

/**
 * WP48: a compact class holds no `Secret`, whose wipe reads the payload
 * through the pointer the field holds (`src/features/secret/emit.ts`). The two
 * `declare class` refusals sit in `collectLayoutMembers` and
 * `collectLayoutField`, where the C-layout checks would otherwise answer first.
 */
export const checkCompactClass = (ctx: CheckContext, info: StructInfo): void => {
  if (info.wide && info.compact) {
    ctx.error(info.decl.children[0], compactWideMessage(info.name))
    return
  }
  if (!info.compact) {
    return
  }
  const secret = secretFieldOf(ctx.table, info)
  if (secret !== null) {
    ctx.error(secret.decl.children[1], compactSecretMessage(info.name, secret.name))
  }
}

/**
 * WP48: a generic class cannot implement `Compact` yet. Its instantiations
 * are laid out per type argument and keep full pointers (`computeLayout`
 * links only a non-generic class's fields), so the marker would compress
 * nothing; refusing it says so once, at the declaration.
 */
export const refuseCompactTemplate = (ctx: CheckContext, decl: Node): void => {
  if (declaresCompact(ctx, decl)) {
    ctx.error(decl.children[0], compactTemplateMessage(decl.children[0].text))
  }
}

const compactTemplateMessage = (name: string): string =>
  `\`${name}\` is generic, and a generic class cannot implement \`Compact\` in this version: its links would stay full pointers; drop the type parameters or the marker`

const compactLayoutMessage = (name: string): string =>
  `\`${name}\` is a \`declare class\`, which C lays out with a pointer-wide slot per link, so it cannot implement \`Compact\`; drop the marker`

const compactLayoutFieldMessage = (owner: string, field: string, target: string): string =>
  `Field \`${field}\` of \`declare class\` \`${owner}\` holds the compact class \`${target}\`, whose links C would read as pointers; a \`declare class\` holds no object of a class that implements \`Compact\``

const compactWideMessage = (name: string): string =>
  `\`${name}\` implements both \`Compact\` and \`Wide\`, which ask for its links to be 32-bit offsets and full pointers at once; keep one marker`

const compactSecretMessage = (owner: string, field: string): string =>
  `\`${owner}\` implements \`Compact\` and holds the \`Secret\` field \`${field}\`: the wipe reads a secret through a full pointer, so a class that holds one cannot implement \`Compact\`; keep the secret in a class of its own that does not`

/**
 * The fields, layout, methods and constructor of a declared struct.
 *
 * **One diagnostic per declaration, however many members are wrong.** The
 * member loops below do not clear `errored`, so the first member to be refused
 * silences the ones after it: `class Pair { first: i32 = "one"; second: i32 =
 * "two"; }` names `first` and says nothing about `second` (#94,
 * `tests/cases/reject_cls_field_init_type_twice`, which fails when this
 * changes).
 *
 * That is the granularity `docs/LANGUAGE.md` states — pass 1 recovers per
 * declaration — and `errored` is how this compiler keeps it. The flag is its
 * error-value unwinding in a language with no `throw` (`context.ts`): cleared
 * per declaration in `checker.ts` and per statement in `statements.ts`, and
 * restored on purpose at the one site that reports and carries on,
 * `instantiateStruct` in `generics.ts`, which is why
 * `reject_generic_expanding_field_twice` gets two diagnostics out of one class
 * body.
 *
 * Clearing it per member would report every refused member instead. That is a
 * change to the language rule rather than a bug fix, so it is made there first,
 * and it is a question of completeness rather than soundness: the program is
 * refused either way. Measured on 2026-09-21, the reset changed the output of
 * none of the 926 programs of the corpus (`docs/wp19-stage0-retirement.md` §5a,
 * item 6), so no gate but the case above would notice it.
 */
export const collectStructMembers = (ctx: CheckContext, info: StructInfo): void => {
  if (info.collected) {
    return
  }
  if (info.layout) {
    collectLayoutMembers(ctx, info)
    return
  }
  const decl = info.decl
  // The implemented interface with the most fields, whose fields the padding
  // rule keeps first (`reportWastefulPadding`).
  let prefix: StructInfo | null = null
  if (info.kind === STRUCT_CLASS) {
    const extendsName = decl.children[1]
    if (extendsName.kind !== NodeKind.Empty) {
      // WP25. The rule lives in the checker rather than in Phase 0 because
      // inheritance needs nothing Phase 0 exists to refuse — it compiled until
      // WP25 — and the message names the rewrite, the way a removed spelling's
      // should.
      ctx.error(
        extendsName,
        `\`extends\` is not supported: Nish has no inheritance. Declare the base's fields as the first fields of \`${spelled(ctx, info)}\` and \`implements\` an interface to convert between them`
      )
      // Stop here, which is what stage0's `throw` out of pass 1b leaves
      // behind: the struct is registered but has no members and no layout.
      info.poisoned = true
      return
    }
    for (const iface of decl.children[2].children) {
      // WP18 G5: `class Box<T> implements Container<T>` names an instantiated
      // interface. It is resolved here, while `T` is bound to *this*
      // instantiation's argument, so the check is the ordinary field-prefix one
      // against `Container$i32` rather than a comparison between two
      // uninstantiated field lists — which would need a type variable, and a
      // type parameter is never a type in this implementation.
      // `implements a.B` reads as a dotted reference, the shape of an enum
      // member type, and is the same mistake.
      if (iface.kind !== NodeKind.TypeRef || iface.text.indexOf(".") >= 0) {
        // `implements number[]`: stage0 sees a heritage expression that is not
        // an identifier and says this, so stage1 says it where its own grammar
        // puts the same mistake.
        ctx.error(iface, "`implements` must name a declared interface")
        continue
      }
      // A `nish:compact` marker has no fields to check as a prefix: it picks
      // the class's layout, marked before pass 1b (`declaresCompact`).
      if (namesCompactMarker(ctx, iface)) {
        continue
      }
      const template = ctx.program.structTemplate(iface.text)
      let target: StructInfo | null = null
      if (template !== null) {
        target = instantiateWritten(ctx, template, iface.children[0], iface)
        if (target === null) {
          continue
        }
      } else if (iface.children[0].children.length > 0) {
        ctx.error(iface, "`implements` must name a declared interface")
        continue
      } else {
        target = ctx.program.struct(iface.text)
      }
      if (target === null || target.kind !== STRUCT_INTERFACE) {
        ctx.error(iface, `\`${iface.text}\` is not a declared interface`)
        continue
      }
      info.implementsInfos.push(target)
      if (prefix === null || declaredFieldCount(target) > declaredFieldCount(prefix)) {
        prefix = target
      }
    }
    for (const member of decl.children[3].children) {
      if (member.kind === NodeKind.Field) {
        collectField(ctx, info, member)
      } else if (member.kind === NodeKind.Method) {
        collectMethod(ctx, info, member)
      } else if (member.kind === NodeKind.Constructor) {
        collectConstructor(ctx, info, member)
      }
    }
    lowerFieldInitializers(ctx, info, decl)
    rejectEmptyHandle(ctx, info, decl)
    checkHolderReleaser(ctx, info)
    markErrorTag(ctx, info)
  } else {
    for (const member of decl.children[1].children) {
      if (member.kind === NodeKind.Field) {
        if (info.signature(member.children[0].text) !== null) {
          duplicateMember(ctx, info, member)
        } else {
          collectField(ctx, info, member)
        }
      } else if (
        member.kind === NodeKind.Method &&
        member.children[0].kind === NodeKind.Ident &&
        plainSignature(member)
      ) {
        // A refused form (NL2904) is reported where `refuseMembers` reads it.
        collectSignature(ctx, info, member)
      }
    }
  }
  checkJsonOptions(ctx, info)
  markAtomicClass(ctx.program, info)
  markBuilderClass(ctx.program, info)
  const floor = computeLayout(ctx, info)
  info.collected = true
  reportWastefulPadding(ctx, info, floor, prefix)
}

/**
 * A generic class's `implements` clause, marked on each plain interface it
 * names when the template is declared rather than when it is instantiated.
 * Whether an interface has an implementer decides whether `I[]` is laid out
 * inline, and module storage (WP50 §5.1) reads that before any body has asked
 * for `Box<i32>`; a template with no instantiation at all still makes `I` a
 * view. An instantiated interface (`implements Container<T>` or
 * `implements Container<i32>`) marks the interface's template instead, since
 * which instantiation it reaches waits for `T`; the instantiation still
 * resolves it with `T` bound for the layout check.
 */
export const markTemplateImplements = (program: CheckedProgram, decl: Node): void => {
  if (decl.kind !== NodeKind.Class) {
    return
  }
  for (const iface of decl.children[2].children) {
    if (iface.kind !== NodeKind.TypeRef) {
      continue
    }
    if (iface.children[0].children.length === 0) {
      const target = program.struct(iface.text)
      if (target !== null && target.kind === STRUCT_INTERFACE) {
        target.implemented = true
      }
      continue
    }
    const template = program.structTemplate(iface.text)
    if (template !== null && template.kind === STRUCT_INTERFACE) {
      template.implemented = true
    }
  }
}

/**
 * `class C implements I` is a layout check, not a subtype relation: `I`'s
 * fields must be the *first* fields of `C`, in the same order and with the
 * same types, so a `%struct.C*` is a `%struct.I*` with no adjustment. `C` may
 * declare more fields after them (WP25) — that prefix is what replaced
 * inheritance as the way a wider struct is used as a narrower one.
 */
export const checkImplements = (ctx: CheckContext, cls: StructInfo): void => {
  for (const iface of cls.implementsInfos) {
    // A refused interface has been reported where it is declared.
    if (iface.poisoned) {
      continue
    }
    // WP15 section 2a: an interface with an implementer is a *view*, not a
    // record — an `I[]` may hold any implementer and they are all longer than
    // `I` — so its elements stay one pointer per slot. `StructInfo` objects are
    // shared across the modules of a compilation, so marking the one here is
    // what makes every module lay `I[]` out the same way.
    iface.implemented = true
    iface.compactImplementer = iface.compactImplementer || cls.compact
    const writable = writableNameMessage(ctx, cls, iface)
    if (writable !== null) {
      ctx.error(cls.decl.children[0], writable)
      continue
    }
    let i = 0
    while (i < iface.fields.length) {
      const want = iface.fields[i]
      if (i < cls.fields.length) {
        const got = cls.fields[i]
        if (want.name === got.name && want.type === got.type) {
          i = i + 1
          continue
        }
        ctx.error(
          cls.decl.children[0],
          `Class \`${spelled(ctx, cls)}\` does not implement \`${spelled(ctx, iface)}\`: field ${i + 1} is ${describeField(ctx, want)} in \`${spelled(ctx, iface)}\` but ${describeField(ctx, got)} in \`${spelled(ctx, cls)}\` (the interface's fields must be the class's first fields, in order)`
        )
        return
      }
      ctx.error(
        cls.decl.children[0],
        `Class \`${spelled(ctx, cls)}\` does not implement \`${spelled(ctx, iface)}\`: it lacks field ${describeField(ctx, want)} (the interface's fields must be the class's first fields, in order)`
      )
      return
    }
    if (!implementsSignatures(ctx, cls, iface)) {
      return
    }
  }
}

/**
 * WP60: each method signature `iface` declares names a method of `cls` with
 * the same parameter and return types, because a call through `<T extends I>`
 * runs the class's method as if it had the interface's signature. Reports the
 * first one that does not, and answers whether all of them do.
 */
const implementsSignatures = (ctx: CheckContext, cls: StructInfo, iface: StructInfo): boolean => {
  for (const want of iface.signatures) {
    const got = cls.method(want.decl.children[0].text)
    if (got === null || !signatureMatches(want, got)) {
      reportSignature(ctx, cls, iface, want, got)
      return false
    }
  }
  return true
}

/**
 * The error for `cls` missing or mistyping `iface`'s signature `want`, out of
 * `implementsSignatures`' loop so its strings are not left in the arena on
 * every pass (NL9011).
 */
const reportSignature = (
  ctx: CheckContext,
  cls: StructInfo,
  iface: StructInfo,
  want: FunctionSig,
  got: FunctionSig | null
): void => {
  const method = want.decl.children[0].text
  const why =
    got === null
      ? `it lacks method \`${method}${describeSignature(ctx, want)}\``
      : `method \`${method}\` is \`${describeSignature(ctx, got)}\` in \`${spelled(ctx, cls)}\` but \`${describeSignature(ctx, want)}\` in \`${spelled(ctx, iface)}\``
  ctx.error(
    cls.decl.children[0],
    `Class \`${spelled(ctx, cls)}\` does not implement \`${spelled(ctx, iface)}\`: ${why} (each method the interface declares must be one of the class's, taking and returning the same types)`
  )
}

/** Whether two methods take the same parameter types after `this` and return the same type. */
const signatureMatches = (a: FunctionSig, b: FunctionSig): boolean => {
  if (a.returnType !== b.returnType || a.paramTypes.length !== b.paramTypes.length) {
    return false
  }
  let i = 1
  while (i < a.paramTypes.length) {
    if (a.paramTypes[i] !== b.paramTypes[i]) {
      return false
    }
    i = i + 1
  }
  return true
}

/** A method's parameters after `this` and its return type, as `(r: f64): f64`. */
const describeSignature = (ctx: CheckContext, sig: FunctionSig): string => {
  const params: string[] = []
  let i = 1
  while (i < sig.paramTypes.length) {
    params.push(describeParam(ctx, sig, i))
    i = i + 1
  }
  return `(${params.join(", ")}): ${ctx.table.typeName(sig.returnType)}`
}

/** Parameter `i` of `sig` as `r: f64`, out of `describeSignature`'s loop (NL9011). */
const describeParam = (ctx: CheckContext, sig: FunctionSig, i: i32): string =>
  `${sig.paramNames[i]}: ${ctx.table.typeName(sig.paramTypes[i])}`

const describeField = (ctx: CheckContext, field: FieldInfo): string =>
  `\`${field.name}: ${ctx.table.typeName(field.type)}\``

/** Append the struct type `type` to `out` unless it is there already, keeping first-seen order. */
const addStructType = (out: i32[], type: i32): void => {
  for (const seen of out) {
    if (seen === type) {
      return
    }
  }
  out.push(type)
}

/**
 * The struct types a type mentions, following `T[]` and `T | null` inwards,
 * in the order first met. A struct reached this way is a *layout* this module
 * needs even though it never wrote the name. It answers types, not names
 * (WP57 S3a): a walk across modules finds each struct by its identity, which
 * stays one struct when two modules use one source name.
 */
export const noteStructTypes = (table: TypeTable, type: i32, out: i32[]): void => {
  if (table.isStruct(type)) {
    addStructType(out, type)
    return
  }
  // A `Result<Config, IoError>` hands the importer both payload layouts
  // without either name appearing in its source (WP16), so both arms count.
  if (table.isResult(type)) {
    noteStructTypes(table, table.okOf(type), out)
    noteStructTypes(table, table.errOf(type), out)
    return
  }
  // A union is laid out as each of its variants.
  if (table.isUnion(type)) {
    for (const variant of table.variantsOf(type)) {
      noteStructTypes(table, variant, out)
    }
    return
  }
  // A call through a reference hands over its parameters and hands back its
  // result, so this module may read the layout of each.
  if (table.isFnRef(type)) {
    for (const param of table.fnRefParamsOf(type)) {
      noteStructTypes(table, param, out)
    }
    noteStructTypes(table, table.fnRefResultOf(type), out)
    return
  }
  // Below, `refOf` is a type. A range keeps its low bound there instead, and
  // following that as a type would note whichever struct has that number.
  if (table.isRanged(type)) {
    return
  }
  const inner = table.refOf(type)
  if (inner >= 0) {
    noteStructTypes(table, inner, out)
  }
}

/**
 * The struct types a signature mentions. `this` is skipped: it is the owner or
 * its base, which is reached through the `StructInfo` itself rather than by
 * its type, and noting it would pull an inherited constructor's
 * `%struct.Base` in behind a derived class.
 */
export const signatureStructTypes = (table: TypeTable, sig: FunctionSig, out: i32[]): void => {
  let i = sig.owner === null ? 0 : 1
  while (i < sig.paramTypes.length) {
    noteStructTypes(table, sig.paramTypes[i], out)
    i = i + 1
  }
  noteStructTypes(table, sig.returnType, out)
}

/**
 * The struct types `info` mentions through its fields and its members, its
 * inherited ones included. Its own type is among them only through a
 * self-referential field.
 *
 * An interface's method signatures count when the program imports `nish:dyn`
 * (WP60): a call through `Dyn<I>` hands this module what `I`'s method returns,
 * with no class of `I`'s in sight. Without the import they are never called,
 * and noting them would add layouts to a program that has no use for them.
 */
export const referencedStructTypes = (table: TypeTable, info: StructInfo, out: i32[]): void => {
  for (const field of info.fields) {
    noteStructTypes(table, field.type, out)
  }
  for (const method of info.methodSigs) {
    signatureStructTypes(table, method, out)
  }
  if (table.hasDyn) {
    for (const sig of info.signatures) {
      signatureStructTypes(table, sig, out)
    }
  }
  const ctor = info.ctor
  if (ctor !== null) {
    signatureStructTypes(table, ctor, out)
  }
}

/**
 * Whether `from` may become the `Dyn<I>` `want`: it is a class, not an
 * interface, that declares `implements I`.
 */
const becomesDyn = (ctx: CheckContext, from: i32, want: i32): boolean => {
  if (!ctx.table.isStruct(from)) {
    return false
  }
  const source = ctx.program.structByType(from)
  const wanted = ctx.program.structByType(ctx.table.dynInterface(want))
  if (source === null || wanted === null || source.kind !== STRUCT_CLASS) {
    return false
  }
  return implementsDeclaration(source, wanted)
}

/**
 * Whether a class value may stand where `want` is expected without a
 * conversion the reader has to write: `want` is an interface it implements.
 * That is one pointer `bitcast` — the interface's fields are the class's first
 * fields — so nothing is checked at run time and nothing converts back.
 *
 * "Implements" means the *declaration*, not the name (#173). The `TypeTable`
 * interns a struct by name alone, so this module's own `interface Shape` and
 * the `Shape` an imported `Circle` implements are one type id; comparing names
 * accepted the conversion and then read `Circle`'s layout as this module's
 * `Shape`'s. `implementsDeclaration` is the test a constraint uses (#161).
 */
export const coercesTo = (ctx: CheckContext, from: i32, want: i32): boolean => {
  if (want < 0) {
    return false
  }
  // WP60 S2: a class to `Dyn<I>` when it declares `implements I`, and a
  // `Dyn<I>` back to `I`, which drops the tag.
  if (ctx.table.hasDyn) {
    if (ctx.table.isDyn(want)) {
      return becomesDyn(ctx, from, want)
    }
    if (ctx.table.isDyn(from)) {
      // Only a `$dyn.` dispatcher's arm narrows to a member class: the tag it
      // switched on says which class the value holds.
      const current = ctx.current
      const narrows =
        current !== null &&
        current.dynDispatcher &&
        ctx.table.dynMembersOf(ctx.table.dynInterface(from)).indexOf(want) >= 0
      return narrows || ctx.table.dynInterface(from) === want
    }
  }
  const target = ctx.table.stripNull(want) // a class converts to `I | null` as it does to `I`
  // A variant converts to its union, and a nullable one to the nullable
  // union. Only the variant itself: a class that implements an interface
  // variant converts to that interface first, as a narrower rule than tsc's.
  if (ctx.table.isUnion(target)) {
    const variant = ctx.table.stripNull(from)
    return (variant === from || target !== want) && ctx.table.hasVariant(target, variant)
  }
  if (!ctx.table.isStruct(from)) {
    return false
  }
  if (!ctx.table.isStruct(target) || target === from) {
    return false
  }
  const source = ctx.program.structByType(from)
  const wanted = ctx.program.structByType(target)
  if (source === null || wanted === null) {
    return false
  }
  return wanted.kind === STRUCT_INTERFACE && implementsDeclaration(source, wanted)
}
