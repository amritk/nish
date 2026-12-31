// Type annotations, for stage1 (docs/wp14-selfhost.md, milestone S3): the
// `resolveTypeNode` of stage0's `src/types.ts`, over the `NodeKind.Type*` nodes of
// `src/syntax/nodes.ts` and against a module's own named types.
//
// Every message here is byte-for-byte stage0's, because the `.err` goldens
// match on them (`tests/cases/reject_any`, `reject_union_type`,
// `reject_nullable_scalar`, ...). Where stage0 throws a `CompileError`, this
// reports into the sink and answers `T_ERROR`: D1's error-value threading, so
// a bad annotation gives one diagnostic and the declaration around it still
// gets a signature rather than cascading.
//
// The named-type lookup is a *parameter* rather than the `WeakMap` registry
// keyed by source file that stage0's `src/types.ts` uses. That registry exists to keep
// `resolveTypeNode`'s signature unchanged for recursive callers; here the
// context is one argument that is already being threaded.

import { containerMessage as secretContainerMessage } from "../features/secret/secret"
import { simdImportMessage, simdLaneType, simdMaskLane } from "../features/simd/simd"
import { rejectStored } from "../features/dyn/refuse"
import { LANGUAGE } from "../driver/branding"
import { StringMap, StringSet } from "../support/map"
import { CheckContext, ExportedLayoutUse, NUMBER_MODE_I32 } from "./context"
import {
  AliasInfo,
  CheckedProgram,
  ExportedLayout,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  StructInfo,
} from "./program"
import { DYN_ARITY, dynNotDispatchable } from "../features/dyn/messages"
import { isLayoutMarker, layoutMarkerPlaceMessage } from "./c-layout"
import { layoutClass, rejectOpaque } from "./structs"
import { isFractional, numericLiteralValue, parseIntegerLiteral } from "./constants"
import { deferInstantiation, instantiateWritten } from "./generics"
import { DYN_SPECIFIER, REGION_SPECIFIER, SIMD_SPECIFIER, simdMaskWidth } from "./nish-modules"
import { TEMPORAL_GLOBAL, temporalExport, temporalOutsideMessage } from "../features/temporal/global"
import {
  FLAG_DEFAULT,
  FLAG_OPTIONAL,
  FLAG_READONLY,
  FLAG_REST,
  FLAG_STATIC,
  Node,
  NodeKind,
} from "../syntax/nodes"
import {
  CADDRESS_NAME,
  CPTR_NAME,
  K_ARRAY,
  K_NULLABLE,
  K_RESULT,
  K_STRUCT,
  T_BOOL,
  T_CPTR,
  T_ERROR,
  T_F32,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_I16,
  T_I8,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
  R_UNKNOWN,
  TypeTable,
} from "./types"

const SUPPORTED_REFERENCES: string =
  "(supported: i32, i64, i8, i16, u8, u16, u32, u64, f32, f64, boolean, string, void, T[], Result<T, E>, Int32Array/Float64Array/BigInt64Array, and declared classes/interfaces)"
const SUPPORTED_TYPES: string =
  "(Phase 1 supports i32, i64, i8, i16, u8, u16, u32, u64, f32, f64, boolean, string, void)"

/** The element type of a typed-array alias, or -1 when `name` is not one. */
export const typedArrayElement = (name: string): i32 => {
  if (name === "Int32Array") {
    return T_I32
  }
  if (name === "Float32Array") {
    return T_F32
  }
  if (name === "Float64Array") {
    return T_F64
  }
  if (name === "BigInt64Array") {
    return T_I64
  }
  return -1
}

/**
 * The scalar type a bare name spells, or -1 when it is not a scalar keyword.
 * A chain of `===` rather than a `switch`, because the language's `switch` is
 * integer-only by design (docs/wp14-selfhost.md §5) and string equality
 * compares the lengths first anyway.
 */
const scalarNamed = (name: string, numberMode: i32): i32 => {
  if (name === "number") {
    return numberMode === NUMBER_MODE_I32 ? T_I32 : T_F64
  }
  if (name === "boolean") {
    return T_BOOL
  }
  if (name === "string") {
    return T_STRING
  }
  if (name === "void") {
    return T_VOID
  }
  if (name === "i32") {
    return T_I32
  }
  if (name === "i64") {
    return T_I64
  }
  if (name === "i8") {
    return T_I8
  }
  if (name === "i16") {
    return T_I16
  }
  if (name === "u8") {
    return T_U8
  }
  if (name === "u16") {
    return T_U16
  }
  if (name === "u32") {
    return T_U32
  }
  if (name === "u64") {
    return T_U64
  }
  if (name === "f32") {
    return T_F32
  }
  if (name === "f64") {
    return T_F64
  }
  // WP27 S2. Answered here rather than from a declared name because it is not
  // declared anywhere: there is no `class CPtr` for a module to import, and the
  // name means the same thing in every file.
  if (name === CPTR_NAME) {
    return T_CPTR
  }
  return -1
}

/**
 * Refuses a `declare class` as an array element, wherever the element type
 * comes from: an annotation, an array literal or `new Array<T>`.
 *
 * WP27 S4.1: an element is a pointer to an object, and C wants the structs
 * themselves side by side; S4.2 lays out an array of structs.
 *
 * @returns whether it reported
 */
export const rejectLayoutElement = (ctx: CheckContext, elem: i32, node: Node): boolean => {
  const layout = layoutClass(ctx.program, ctx.table, ctx.table.stripNull(elem))
  if (layout === null) {
    return false
  }
  ctx.error(
    node,
    `\`declare class ${layout.name}\` cannot be an array element: a C struct layout is lent to C one at a time, by pointer`
  )
  return true
}

/** An array's element type, refused when it is a foreign pointer (WP27 S2). */
const elementType = (node: Node, ctx: CheckContext): i32 => {
  const elem = resolveType(node, ctx)
  if (rejectForeignPointer(ctx, elem, "an array element", node)) {
    return T_ERROR
  }
  if (rejectStored(ctx, elem, "an array element", node)) {
    return T_ERROR
  }
  if (rejectLayoutElement(ctx, elem, node)) {
    return T_ERROR
  }
  // `nish:secret`: an element outlives the function that made the secret.
  if (ctx.table.holdsSecret(elem)) {
    return ctx.errorType(node, secretContainerMessage(`${ctx.table.typeName(elem)}[]`))
  }
  return elem
}

/**
 * Where a `CPtr` may be written, and the one diagnostic for everywhere else
 * (WP27 S2, `docs/wp27-ffi.md` §7). Answers true when it refused.
 *
 * The allowed positions are a `declare function`'s parameters and return type,
 * and a local that holds what such a call answered. Everything else is refused,
 * and the refusals are not timidity — each one is a place where the compiler
 * would have to make a claim about the pointer that it cannot support:
 *
 *   - A field, an array element or a `Result` arm would put a foreign address
 *     inside a value this compiler lays out and the arena owns, and the escape
 *     analysis walks those. A `CPtr` is not arena memory and must never be
 *     treated as though it were, which is the bug class WP26 fixed in `getenv`
 *     and §2 says FFI re-opens in user code.
 *   - A parameter or return type of a function this program defines would put
 *     one across a boundary the C header, the `.d.ts` and the N-API shim all
 *     describe, and none of the three has a spelling for an address whose
 *     provenance and lifetime are unknown.
 *
 * What is left is a pointer that comes out of C, sits in a local and goes back
 * into C, which needs no claim about it at all beyond its width.
 */
export const rejectForeignPointer = (ctx: CheckContext, type: i32, position: string, node: Node): boolean => {
  if (ctx.table.stripNull(type) !== T_CPTR) {
    return false
  }
  ctx.error(
    node,
    `\`${CPTR_NAME}\` cannot be ${position}: a foreign pointer may only appear in a \`declare function\` signature or on a local bound to one, because it is an address a C function owns and this compiler can neither lay it out nor say how long it lives`
  )
  return true
}

/**
 * Holds `type`, a place an exported signature or an exported class's field
 * puts it, for `checkExportedLayouts`, which runs once every struct of the
 * module has its fields.
 */
export const deferExportedLayout = (ctx: CheckContext, type: i32, position: string, node: Node): void => {
  ctx.exportedLayoutUses.push(new ExportedLayoutUse(type, position, node, false))
}

/** `deferExportedLayout` for a parameter of an exported `declare function`. */
export const deferForeignLayout = (ctx: CheckContext, type: i32, position: string, node: Node): void => {
  ctx.exportedLayoutUses.push(new ExportedLayoutUse(type, position, node, true))
}

/**
 * Settles each exported signature and exported class's field that names a
 * `declare class` (WP27 S4.1) or holds one. A C header writes the layout as
 * the struct it is, so a native build accepts the use and records it on the
 * program, for the header to define and an N-API build to refuse. A wasm build
 * and `--emit-dts` refuse it here: their readers see an object by its fields'
 * TypeScript types, and a layout's are C's. An exported `declare function`
 * (WP89 S3b) is refused in every build: its signature reaches the importing
 * modules, where the layout does not. Holding is transitive -- an element, a
 * `Result` arm, a field of a record named there -- because each of those is a
 * type the generators would have to describe.
 *
 * A marked layout (WP99 S6) is refused in every build too: the C header writes
 * a plain struct, whose fields the host's compiler would lay out elsewhere.
 */
export const checkExportedLayouts = (ctx: CheckContext): void => {
  for (const use of ctx.exportedLayoutUses) {
    ctx.errored = false
    const direct = layoutClass(ctx.program, ctx.table, ctx.table.stripNull(use.type))
    const layout = direct ?? heldLayout(ctx.program, ctx.table, use.type, new StringSet(), false)
    if (layout !== null) {
      settleExportedLayout(ctx, use, layout, direct !== null)
      refuseMarkedExport(ctx, use)
    }
  }
  ctx.exportedLayoutUses = []
  ctx.errored = false
}

/**
 * Refuses or records one exported use of `layout`, which `use.type` is
 * (`direct`) or holds.
 * Its own function, so the loop over the uses allocates nothing per pass.
 */
const settleExportedLayout = (
  ctx: CheckContext,
  use: ExportedLayoutUse,
  layout: StructInfo,
  direct: boolean
): void => {
  const what = direct
    ? `\`declare class ${layout.name}\``
    : `\`${ctx.table.typeName(use.type)}\` holds a \`declare class ${layout.name}\` and`
  // The importing module is what lacks the layout there, whatever is written.
  const reason = use.foreign
    ? "so declare the function there and export one that calls it"
    : "and only a C header describes one, never a `.d.ts`, a wasm module or an N-API binding"
  const message = `${what} cannot be ${use.position}: only the module that declares a C struct can name it, ${reason}`
  if (use.foreign || ctx.wasm || ctx.pageModule) {
    ctx.error(use.node, message)
    return
  }
  ctx.program.exportedLayouts.push(new ExportedLayout(use.type, use.node, message))
}

/** Refuses an export `use` that is, or holds, a layout stated with markers, unless `use` is refused already. */
const refuseMarkedExport = (ctx: CheckContext, use: ExportedLayoutUse): void => {
  const marked = heldLayout(ctx.program, ctx.table, use.type, new StringSet(), true)
  if (marked !== null) {
    ctx.error(
      use.node,
      `\`declare class ${marked.name}\` cannot be ${use.position}: a C header describes a struct by its fields alone, and this layout holds a C union or is stated with \`CPacked\`, \`CAligned\`, \`CSized\`, \`CAt\` or \`CBits\`, so export a function that takes the values it needs`
    )
  }
}

/**
 * The `declare class` `t` holds, or `null`: `t` itself, the type under a
 * `| null`, an element, a `Result` arm, or a field of a record `t` names,
 * through any depth of records (`seen` stops a cycle). `marked` asks only for
 * one whose layout is stated with markers.
 */
const heldLayout = (
  program: CheckedProgram,
  table: TypeTable,
  t: i32,
  seen: StringSet,
  marked: boolean
): StructInfo | null => {
  if (t < 0) {
    return null
  }
  const kind = table.kindOf(t)
  if (kind === K_NULLABLE || kind === K_ARRAY) {
    return heldLayout(program, table, table.refOf(t), seen, marked)
  }
  if (kind === K_RESULT) {
    const ok = heldLayout(program, table, table.okOf(t), seen, marked)
    return ok ?? heldLayout(program, table, table.errOf(t), seen, marked)
  }
  if (kind !== K_STRUCT) {
    return null
  }
  const info = program.structByType(t)
  if (info === null || seen.has(info.symbol)) {
    return null
  }
  if (marked ? info.byteBody : info.layout) {
    return info
  }
  seen.add(info.symbol)
  for (const field of info.fields) {
    const held = heldLayout(program, table, field.type, seen, marked)
    if (held !== null) {
      return held
    }
  }
  return null
}

/** Whether `name` spells `nish:region`'s `Region` here: imported from it, under any local name, or inside it. */
export const namesRegion = (ctx: CheckContext, name: string): boolean => {
  const imported = ctx.program.importNamed(name)
  if (imported !== null) {
    return imported.specifier === REGION_SPECIFIER && imported.importedName === "Region"
  }
  return name === "Region" && ctx.program.isRegionLibrary()
}

/** `node` with any parentheses around it taken off. */
const unwrapTypeParen = (node: Node): Node =>
  node.kind === NodeKind.TypeParen ? unwrapTypeParen(node.children[0]) : node

/**
 * `(x: A, y: B) => R` outside a parameter of a top-level function: the
 * function reference type of that signature (WP51 S1). Every parameter is one
 * the caller passes -- none is a rest, optional or defaulted one -- and none is
 * itself a function, because a function that takes a function is a template
 * with no single body a tag could name.
 */
const resolveFunctionReference = (node: Node, ctx: CheckContext): i32 => {
  const params: i32[] = []
  const shown = ctx.textOf(node)
  for (const param of node.children[0].children) {
    let partial = ""
    if ((param.flags & FLAG_REST) !== 0) {
      partial = "a rest parameter"
    } else if ((param.flags & FLAG_OPTIONAL) !== 0) {
      partial = "an optional parameter"
    } else if ((param.flags & FLAG_DEFAULT) !== 0) {
      partial = "a parameter with a default"
    }
    if (partial !== "") {
      return ctx.errorType(
        param,
        `\`${shown}\` has ${partial}: a function reference names a function whose every parameter ` +
          "the caller passes"
      )
    }
    if (unwrapTypeParen(param.children[1]).kind === NodeKind.TypeFunction) {
      return ctx.errorType(
        param,
        `\`${shown}\` takes a function parameter, so no function it could name has a single body ` +
          "to refer to"
      )
    }
    const type = resolveType(param.children[1], ctx)
    if (type === T_ERROR) {
      return T_ERROR
    }
    params.push(type)
  }
  const result = resolveType(node.children[1], ctx)
  if (result === T_ERROR) {
    return T_ERROR
  }
  return ctx.table.fnRefOf(params, result)
}

/**
 * Resolve one annotation into a type id. Anything outside the rigid set is a
 * rejection: the language has no `any`, no `unknown`, no union but `T | null`, no
 * generics beyond `Array<T>`, and no structural object types.
 */
export const resolveType = (node: Node, ctx: CheckContext): i32 => {
  switch (node.kind) {
    case NodeKind.TypeParen:
      // Transparent, as `ParenthesizedType` is in stage0's `src/types.ts`: the
      // parentheses exist to group, and `(T | null)[]` is the shape that needs
      // them, because `T | null[]` groups the other way.
      return resolveType(node.children[0], ctx)
    case NodeKind.TypeArray:
      return ctx.table.arrayOf(elementType(node.children[0], ctx))
    case NodeKind.TypeReadonly:
      return resolveReadonly(node, ctx)
    case NodeKind.TypeUnion:
      return resolveUnion(node, ctx)
    case NodeKind.TypeRef:
      return resolveReference(node, ctx)
    case NodeKind.TypeFunction:
      // WP29: a parameter of a top-level function takes a function type
      // without coming here (`collectParams`), because it names a callee the
      // checker resolves at each call. Anywhere else a function type is a
      // function reference (WP51 S1): an `i32` tag naming one capture-free
      // top-level function of this signature.
      return resolveFunctionReference(node, ctx)
    case NodeKind.TypeLiteral:
      if (isStringLiteralType(node)) {
        return ctx.errorType(
          node,
          `A string literal type \`${node.text}\` is only allowed as the kind of a \`HostHandle<"kind">\``
        )
      }
      // WP31 §4: a literal type is a bound of `integer<Lo, Hi>` and nothing
      // else, which `rangedBound` reads without coming here. Anywhere else it
      // would be a literal type argument in general, a const generic, which is
      // a construct of its own that nothing has designed.
      return ctx.errorType(
        node,
        `A literal type \`${node.text}\` is only allowed as a bound of \`integer<Lo, Hi>\``
      )
    default:
      // `keyof T` (NodeKind.TypeOperator) among them, which `refuseTypeForm` says first.
      return ctx.errorType(node, unsupportedType(ctx, node))
  }
}

/** The sentence for a type annotation with no case above. */
const unsupportedType = (ctx: CheckContext, node: Node): string =>
  `Unsupported type \`${ctx.textOf(node)}\` ${SUPPORTED_TYPES}`

/**
 * WP33 R1: one node of the pass 1 sweep (`refuseUnsupportedForms`), refusing
 * the type forms the parser reads for the checker: `keyof T` (NL2038), which
 * `resolveType` has no case for, and a default type argument (NL2292). Here
 * rather than where annotations are resolved because a template's are
 * resolved only when something instantiates it, and one nothing does would
 * compile.
 */
export const refuseTypeForm = (ctx: CheckContext, node: Node): void => {
  if (node.kind === NodeKind.TypeOperator) {
    ctx.error(node, unsupportedType(ctx, node))
  } else if (node.kind === NodeKind.Ident && (node.flags & FLAG_DEFAULT) !== 0) {
    ctx.error(
      node,
      "a default type argument (`T = ...`) is not supported: a type argument is inferred from the arguments"
    )
  }
}

/**
 * `readonly T[]`. TypeScript allows the modifier on nothing else (TS1354,
 * "only permitted on array and tuple literal types"), so `readonly` in front of
 * a scalar or a class is not a construct this compiler has yet to support — it
 * is not TypeScript either, and the message says which rule it broke.
 */
const resolveReadonly = (node: Node, ctx: CheckContext): i32 => {
  const inner = resolveType(node.children[0], ctx)
  if (inner === T_ERROR) {
    return T_ERROR // D1: the inner annotation already reported; do not report twice
  }
  if (ctx.table.kindOf(inner) !== K_ARRAY) {
    return ctx.errorType(
      node,
      `\`readonly\` is only permitted on an array type, got ${ctx.table.typeName(inner)}`
    )
  }
  return ctx.table.readonlyArrayOf(ctx.table.refOf(inner))
}

/**
 * WP49: a `Promise<T>` is never a value, so the type is spelled in exactly
 * two places — an `async` function's return and the return of a
 * function-typed parameter an async arrow is passed to — and each unwraps it
 * to `T` before resolving. Anywhere else it reaches here and is refused.
 */
const PROMISE_HERE_MESSAGE: string =
  "`Promise<T>` is only an `async` function's return type: a promise is never a value, so it cannot be held, passed or stored — `await` the call where it is made"

/** An `async` function or arrow whose return annotation is not a `Promise<T>`. */
export const ASYNC_RETURN_MESSAGE: string =
  "An `async` function's return type is `Promise<T>`: write the answer `T` inside it, `Promise<void>` for none"

/** `T` of a `Promise<T>` annotation, or null when the annotation is not one. */
export const promiseArgument = (annotation: Node): Node | null => {
  if (annotation.kind !== NodeKind.TypeRef || annotation.text !== "Promise") {
    return null
  }
  const args = annotation.children[0]
  return args.kind === NodeKind.List && args.children.length === 1 ? args.children[0] : null
}

/** The global type a C struct passed or returned by value is written with (WP99 S5). */
const BY_VALUE: string = "ByValue"

/** `ByValue<T>` anywhere but the whole type of a C function's parameter or result. */
const BY_VALUE_PLACE_MESSAGE: string =
  "`ByValue` copies a struct into or out of a C call, so it is written only as the whole type of a parameter or of the result of a `declare function` that C defines"

/** `ByValue` with other than one C struct. */
const BY_VALUE_FORM_MESSAGE: string =
  "`ByValue` takes one `declare class` with fields and no `null`, and its parameter is required, e.g. `p: ByValue<Point>`"

/** The element type of a C function's `...`, and the marker of the format string it follows (WP99 S7). */
export const C_VAR_ARG: string = "CVarArg"
export const C_FORMAT: string = "CFormat"

const isVariadicMarker = (name: string): boolean => name === C_VAR_ARG || name === C_FORMAT

/** `CVarArg` or `CFormat` anywhere but the signature of a variadic C function. */
export const variadicMarkerPlaceMessage = (name: string): string =>
  name === C_VAR_ARG
    ? "`CVarArg` is what a C function's `...` takes, so it is written only as the element of the rest parameter `...args: CVarArg[]` that ends a `declare function`"
    : "`CFormat` marks the format string of a variadic C function, so it is written only on one parameter of a `declare function` that ends in `...args: CVarArg[]`"

/**
 * Whether this module declares or imports a type `name` of its own, which
 * takes the place of the global one. `typeNames` holds every imported name.
 */
export const declaresType = (ctx: CheckContext, name: string): boolean =>
  ctx.program.typeNames.has(name) ||
  ctx.program.enumNamed(name) !== null ||
  ctx.program.alias(name) !== null ||
  ctx.program.structTemplate(name) !== null

/** The type argument list of `annotation` when it is the global `ByValue<…>`, or `null`. */
export const byValueArguments = (annotation: Node, ctx: CheckContext): Node | null => {
  if (annotation.kind !== NodeKind.TypeRef || annotation.text !== BY_VALUE) {
    return null
  }
  const args = annotation.children[0]
  return args.kind !== NodeKind.List || declaresType(ctx, BY_VALUE) ? null : args
}

/**
 * The C struct `args`, the arguments of a `ByValue<…>`, names, or `T_ERROR`
 * with the refusal reported at `annotation`.
 */
export const resolveByValue = (args: Node, annotation: Node, ctx: CheckContext): i32 => {
  if (args.children.length !== 1) {
    return ctx.errorType(annotation, BY_VALUE_FORM_MESSAGE)
  }
  const type = resolveType(args.children[0], ctx)
  // An opaque class is a `declare class` too, but C keeps its fields, so there
  // is nothing to copy.
  const struct = layoutClass(ctx.program, ctx.table, type) !== null && !ctx.table.isOpaque(type)
  if (type === T_ERROR || struct) {
    return type
  }
  return ctx.errorType(annotation, BY_VALUE_FORM_MESSAGE)
}

/** A named type, with or without type arguments. */
const resolveReference = (node: Node, ctx: CheckContext): i32 => {
  const name = node.text
  const args = node.children[0]
  const argc = args.kind === NodeKind.List ? args.children.length : 0

  if (name === "Result") {
    return resolveResult(node, args, argc, ctx)
  }

  // `checkCGlobal` takes the one place it may stand without coming here.
  if (name === CADDRESS_NAME) {
    return ctx.errorType(
      node,
      `\`${CADDRESS_NAME}\` is only the whole type of a \`declare const\`: it says that C's variable of that name is an array, whose address the name reads as, so a value that holds one is a \`${CPTR_NAME}\``
    )
  }

  // `Kind.Array`, which the parser keeps as the dotted text of the reference.
  // Nothing declared can spell a dot, so it is answered before every name.
  const dot = name.indexOf(".")
  // WP64 S2: `Temporal.PlainDate` is the class `importTemporal` bound under
  // that spelling, unless the module declares an enum of its own named so.
  if (
    dot >= 0 &&
    name.substring(0, dot) === TEMPORAL_GLOBAL &&
    ctx.program.enumNamed(TEMPORAL_GLOBAL) === null
  ) {
    return resolveTemporalType(node, name, argc, ctx)
  }
  if (dot >= 0) {
    return resolveEnumMemberType(node, name.substring(0, dot), name.substring(dot + 1), argc, ctx)
  }

  // `integer<Lo, Hi>`, a ranged integer (WP31 §4). It is answered before
  // every declared name and type parameter, which is why the name has been
  // reserved since 0.10.0: `integer` never means anything else.
  if (name === "integer") {
    return resolveRanged(node, args, argc, ctx)
  }

  if (name === "HostHandle") {
    return resolveHostHandle(node, args, argc, ctx)
  }

  // WP60 S2: `nish:dyn`'s `Dyn<I>`, by the name its import bound.
  if (ctx.program.importsDyn) {
    const dynImport = ctx.program.importNamed(name)
    if (dynImport !== null && dynImport.specifier === DYN_SPECIFIER) {
      return resolveDyn(node, args, argc, ctx)
    }
  }

  if (name === "Array") {
    if (argc !== 1) {
      return ctx.errorType(node, "`Array` needs exactly one type argument, e.g. `Array<number>`")
    }
    return ctx.table.arrayOf(elementType(args.children[0], ctx))
  }

  // `ReadonlyArray<T>` is `readonly T[]`, the way `Array<T>` is `T[]`.
  if (name === "ReadonlyArray") {
    if (argc !== 1) {
      return ctx.errorType(
        node,
        "`ReadonlyArray` needs exactly one type argument, e.g. `ReadonlyArray<number>`"
      )
    }
    return ctx.table.readonlyArrayOf(elementType(args.children[0], ctx))
  }

  const alias = typedArrayElement(name)
  if (alias >= 0 && argc > 0) {
    const spelled = ctx.table.typeName(ctx.table.arrayOf(alias))
    return ctx.errorType(node, `\`${name}\` takes no type argument (it is an alias of \`${spelled}\`)`)
  }

  // WP18 G5: a user generic with its arguments written. Answered after the
  // built-in constructors above — so nothing that was already a type argument
  // list changes meaning — and before the refusal below, so a template written
  // with the wrong number of arguments is refused by the rule that names it
  // rather than by "unsupported type reference".
  if (argc > 0) {
    // `nish:region`'s `Region<T>` is a handle, not the class `std/region.ts`
    // declares for `tsc` (docs/LANGUAGE.md, "Regions"): answered before the
    // class could be, here and inside that module alike.
    if (namesRegion(ctx, name)) {
      if (argc !== 1) {
        return ctx.errorType(
          node,
          "`Region` needs exactly one type argument, its root's type, e.g. `Region<Session>`"
        )
      }
      return ctx.table.regionOf(resolveType(args.children[0], ctx))
    }
    // WP93 S1: an alias of a function type with its type arguments written.
    const generic = ctx.program.alias(name)
    if (generic !== null && isGenericAlias(generic)) {
      return instantiateAlias(ctx, generic, args, node)
    }
    const written = ctx.program.structTemplate(name)
    if (written !== null) {
      const instantiated = instantiateWritten(ctx, written, args, node)
      return instantiated === null ? T_ERROR : instantiated.type
    }
    // WP18 G7: `Box<i32>` where `Box` comes from another module, resolved
    // during pass 1 — before any import is bound, so the branch above has
    // nothing to answer with. The request is written down and made as soon as
    // every module has bound; from pass 1b on the branch above answers instead,
    // because binding the import put the template in scope.
    const imported = ctx.program.importNamed(name)
    if (imported !== null) {
      return deferInstantiation(ctx, imported, args, node)
    }
    if (name === "Promise") {
      return ctx.errorType(node, PROMISE_HERE_MESSAGE)
    }
    if (name === BY_VALUE && !declaresType(ctx, BY_VALUE)) {
      return ctx.errorType(node, BY_VALUE_PLACE_MESSAGE)
    }
    if (isVariadicMarker(name) && !declaresType(ctx, name)) {
      return ctx.errorType(node, variadicMarkerPlaceMessage(name))
    }
    if (isLayoutMarker(name) && !declaresType(ctx, name)) {
      return ctx.errorType(node, layoutMarkerPlaceMessage(name))
    }
    return ctx.errorType(node, `Unsupported type reference \`${ctx.textOf(node)}\` ${SUPPORTED_REFERENCES}`)
  }

  if (name === "any") {
    return ctx.errorType(node, "`any` is forbidden in " + LANGUAGE)
  }
  if (name === "unknown") {
    return ctx.errorType(node, "`unknown` is forbidden in " + LANGUAGE)
  }

  const scalar = scalarNamed(name, ctx.numberMode)
  if (scalar >= 0) {
    if (name === "number") {
      ctx.numberSpellings = ctx.numberSpellings + 1
    }
    return scalar
  }
  if (alias >= 0) {
    return ctx.table.arrayOf(alias)
  }

  // WP18 G5: a generic class or interface named without its type arguments.
  // Here rather than in the branch above, and after the scalars, because that
  // is where stage0's named-type resolver answers a reference with no argument
  // list: `Box` on its own is not a type, and the message says how to write it.
  const bare = ctx.program.structTemplate(name)
  if (bare !== null) {
    instantiateWritten(ctx, bare, args, node)
    return T_ERROR
  }

  // WP18: a type parameter, while an instantiation is being resolved or
  // checked. It answers here — after the built-in scalars, before anything
  // declared — which is exactly where stage0's named-type resolver sits, so
  // the two compilers shadow the same set of names.
  const bound = ctx.typeBindings.get(name, -1)
  if (bound >= 0) {
    return bound
  }

  // A `type` alias is the type it names, so it answers here and the caller
  // never learns that a name was involved (docs/LANGUAGE.md, Type aliases).
  const declared = ctx.program.alias(name)
  if (declared !== null && isGenericAlias(declared)) {
    return instantiateAlias(ctx, declared, args, node)
  }
  if (declared !== null) {
    const aliased = aliasType(declared)
    if (declared.viaNumber) {
      ctx.numberSpellings = ctx.numberSpellings + 1
    }
    return aliased
  }

  // An enum is a type of its own, and its name is the only way to spell it
  // (docs/LANGUAGE.md, Enums). An imported one answers here too: it is bound
  // before pass 1, so it never reaches the provisional class below.
  const declaredEnum = ctx.program.enumNamed(name)
  if (declaredEnum !== null) {
    return declaredEnum.type
  }

  // A `nish:simd` vector (WP38 S3), spelled by the name its import bound. A
  // vector type is a name in that module and nowhere else, so an `as` rename
  // spells it too, and an unimported `u8x16` is refused below.
  const imported = ctx.program.importNamed(name)
  if (imported !== null && imported.specifier === SIMD_SPECIFIER) {
    const lane = simdLaneType(imported.importedName)
    if (lane !== T_ERROR) {
      return ctx.table.vectorOf(lane)
    }
    // A mask, which a compare answers: its lanes are as wide as an unsigned
    // integer of the width its name spells, which is all `laneCount` reads.
    const width = simdMaskWidth(imported.importedName)
    if (width > 0) {
      return ctx.table.maskOf(simdMaskLane(width))
    }
  }

  // A class or interface: one this module declares or imports. A name that is
  // imported but not yet bound resolves provisionally, exactly as stage0 does,
  // and pass 1b rejects it if it turns out to name a function or a constant.
  // The provisional type is the exported name's: that is the symbol an exported
  // class carries, whatever `as` calls it here.
  if (ctx.program.typeNames.has(name)) {
    const struct = ctx.program.struct(name)
    if (struct !== null) {
      return struct.type
    }
    ctx.program.importsUsedAsTypes.add(name)
    return ctx.table.structOf(imported !== null ? imported.importedName : name)
  }

  if (simdLaneType(name) !== T_ERROR || simdMaskWidth(name) > 0) {
    return ctx.errorType(node, simdImportMessage(name))
  }

  if (name === "Promise") {
    return ctx.errorType(node, PROMISE_HERE_MESSAGE)
  }
  if (name === BY_VALUE) {
    return ctx.errorType(node, BY_VALUE_PLACE_MESSAGE)
  }
  if (isVariadicMarker(name)) {
    return ctx.errorType(node, variadicMarkerPlaceMessage(name))
  }
  if (isLayoutMarker(name)) {
    return ctx.errorType(node, layoutMarkerPlaceMessage(name))
  }

  return ctx.errorType(node, `Unsupported type reference \`${ctx.textOf(node)}\` ${SUPPORTED_REFERENCES}`)
}

/**
 * A class of the global `Temporal`, `Temporal.PlainDate`, which `importTemporal`
 * bound under its dotted spelling when the subset has it.
 */
const resolveTemporalType = (node: Node, name: string, argc: i32, ctx: CheckContext): i32 => {
  if (!ctx.program.typeNames.has(name)) {
    return ctx.errorType(node, temporalOutsideMessage(name))
  }
  if (argc > 0) {
    return ctx.errorType(node, `Unsupported type reference \`${ctx.textOf(node)}\` ${SUPPORTED_REFERENCES}`)
  }
  const struct = ctx.program.struct(name)
  if (struct !== null) {
    return struct.type
  }
  // Provisionally the class's own name, which the bound struct's type carries.
  ctx.program.importsUsedAsTypes.add(name)
  return ctx.table.structOf(temporalExport(name))
}

/**
 * An enum member type, `Kind.Array`: the qualifier names an enum this module
 * declares or imports, and the name one of its members. Written with type
 * arguments it is refused as any other reference with arguments it cannot
 * take is.
 */
const resolveEnumMemberType = (
  node: Node,
  qualifier: string,
  member: string,
  argc: i32,
  ctx: CheckContext
): i32 => {
  const info = ctx.program.enumNamed(qualifier)
  if (info === null) {
    return ctx.errorType(
      node,
      `\`${qualifier}.${member}\` is not a type: only a member of an enum may be named with a dot in a type, and \`${qualifier}\` is not an enum`
    )
  }
  if (!info.hasMember(member)) {
    return ctx.errorType(node, `Enum \`${info.name}\` has no member \`${member}\` to name as a type`)
  }
  if (argc > 0) {
    return ctx.errorType(node, `Unsupported type reference \`${ctx.textOf(node)}\` ${SUPPORTED_REFERENCES}`)
  }
  const value = info.memberValue(member)
  return ctx.table.enumMemberOf(info.type, value, info.memberNameOf(value))
}

/**
 * `integer<Lo, Hi>` (WP31 §4). Both bounds are integer literals, the range is
 * not empty, and both ends lie in `i32`, because a ranged value is always an
 * `i32` (§5). `integer<0, 0xFF>` is `integer<0, 255>`: the type is interned by
 * the values, not by the spelling.
 */
const resolveRanged = (node: Node, args: Node, argc: i32, ctx: CheckContext): i32 => {
  if (argc !== 2) {
    return ctx.errorType(node, "`integer` needs exactly two bounds, e.g. `integer<0, 255>`")
  }
  const loNode = args.children[0]
  const hiNode = args.children[1]
  const lo = rangedBound(ctx, loNode)
  if (lo === BOUND_REFUSED) {
    return T_ERROR
  }
  const hi = rangedBound(ctx, hiNode)
  if (hi === BOUND_REFUSED) {
    return T_ERROR
  }
  if (lo > hi) {
    return ctx.errorType(
      node,
      `\`integer<${loNode.text}, ${hiNode.text}>\` is an empty range: the lower bound is greater than the upper bound`
    )
  }
  return ctx.table.rangedOf(toI32(lo), toI32(hi))
}

/**
 * `Dyn<I>` (WP60 S2, `docs/wp60-dyn-dispatch.md` §3): a tag and a pointer to
 * an instance of a class that implements `I`. `I` must declare a method,
 * read from its declaration rather than its collected signatures so the
 * answer does not hang on which declaration was collected first.
 */
const resolveDyn = (node: Node, args: Node, argc: i32, ctx: CheckContext): i32 => {
  if (argc !== 1) {
    return ctx.errorType(node, DYN_ARITY)
  }
  const iface = resolveType(args.children[0], ctx)
  if (iface === T_ERROR) {
    return T_ERROR
  }
  const named = ctx.table.kindOf(iface) === K_STRUCT
  if (named && ctx.program.structByType(iface) === null) {
    // An import pass 1b has not bound yet: asked again once it is.
    ctx.program.deferredDyn.push(node)
    ctx.program.deferredDynArgs.push(args.children[0])
    return ctx.table.dynOf(iface)
  }
  return refuseUndispatchable(node, iface, ctx) ? T_ERROR : ctx.table.dynOf(iface)
}

/**
 * Refuses `Dyn<I>` at `node` when `I`, already resolved, is not an interface
 * that declares a method; whether it did.
 */
const refuseUndispatchable = (node: Node, iface: i32, ctx: CheckContext): boolean => {
  const info: StructInfo | null =
    ctx.table.kindOf(iface) === K_STRUCT ? ctx.program.structByType(iface) : null
  const isInterface = info !== null && info.kind === STRUCT_INTERFACE
  if (info === null || !isInterface || !declaresMethod(info.decl)) {
    ctx.error(node, dynNotDispatchable(ctx.table.typeName(iface), isInterface))
    return true
  }
  return false
}

/** The `Dyn<I>` checks pass 1 deferred, made now that every import is bound. */
export const checkDeferredDyn = (ctx: CheckContext): void => {
  let i = 0
  while (i < ctx.program.deferredDyn.length) {
    refuseUndispatchable(ctx.program.deferredDyn[i], resolveType(ctx.program.deferredDynArgs[i], ctx), ctx)
    i = i + 1
  }
  ctx.program.deferredDyn = []
  ctx.program.deferredDynArgs = []
}

/** Whether an interface declaration has a method member. */
const declaresMethod = (decl: Node): boolean =>
  decl.children[1].children.some((member) => member.kind === NodeKind.Method)

/** Whether a literal type is a string, `"canvas"`, rather than a number: its text keeps the quotes. */
const isStringLiteralType = (node: Node): boolean => node.text.startsWith('"') || node.text.startsWith("'")

/**
 * `HostHandle<"kind">` (WP50 S2, `docs/wp50-wasm-host.md` §4): an `i32` the
 * page gave out, one type per kind. The kind is a name, letters, digits and
 * `_` after a letter, because it is spelled into the mangled name of every
 * function instantiated over the handle.
 */
const resolveHostHandle = (node: Node, args: Node, argc: i32, ctx: CheckContext): i32 => {
  const kind = argc === 1 && isStringLiteralType(args.children[0]) ? args.children[0].text : ""
  const name = kind.length > 2 ? kind.substring(1, kind.length - 1) : ""
  if (!isHandleKind(name)) {
    return ctx.errorType(
      node,
      '`HostHandle` takes one type argument, its kind as a string literal of letters, digits and `_`, e.g. `HostHandle<"canvas">`'
    )
  }
  return ctx.table.hostHandleOf(name)
}

const isHandleKind = (name: string): boolean => {
  if (name.length === 0) {
    return false
  }
  for (let i = 0; i < name.length; i++) {
    const c = name.charCodeAt(i)
    const letter = (c >= 97 && c <= 122) || (c >= 65 && c <= 90)
    const digit = c >= 48 && c <= 57
    if (!(letter || (i > 0 && (digit || c === 95)))) {
      return false
    }
  }
  return true
}

/** What `rangedBound` answers once it has reported; no bound in `i32` is this far out. */
const BOUND_REFUSED: i64 = 1099511627776

/**
 * The value one bound of `integer<Lo, Hi>` denotes, or `BOUND_REFUSED` once it
 * has said why it is not one. A bound is a literal as written, sign included,
 * because a constant is a value and a type argument cannot name one without
 * `typeof`, which Phase 0 forbids (WP31 §11).
 */
const rangedBound = (ctx: CheckContext, bound: Node): i64 => {
  if (bound.kind !== NodeKind.TypeLiteral || isStringLiteralType(bound)) {
    ctx.error(
      bound,
      `A bound of \`integer<Lo, Hi>\` must be an integer literal, got \`${ctx.textOf(bound)}\` (a type or a constant cannot state a bound)`
    )
    return BOUND_REFUSED
  }
  const text = bound.text
  const negative = text.startsWith("-")
  const digits = negative ? text.substring(1) : text
  if (isFractional(digits)) {
    ctx.error(bound, `Non-integer literal \`${text}\` where a bound of \`integer<Lo, Hi>\` is expected`)
    return BOUND_REFUSED
  }
  // `parseIntegerLiteral` wraps past `u64`, so a literal is measured before it
  // is read: one past 2^31 is outside `i32` whatever it reads as, and anything
  // smaller reads exactly.
  const magnitude = numericLiteralValue(digits) <= 2147483648.0 ? parseIntegerLiteral(digits) : BOUND_REFUSED
  const value = negative ? -magnitude : magnitude
  if (value < toI64(-2147483648) || value > toI64(2147483647)) {
    ctx.error(
      bound,
      `Bound \`${text}\` of \`integer<Lo, Hi>\` is outside i32 (a ranged integer is always an i32)`
    )
    return BOUND_REFUSED
  }
  return value
}

/**
 * WP51: a `Result` arm is not a reference place, so `Ok(f)` would store a tag
 * no dispatcher's set was built from. An array of references under an arm is
 * fine, because its elements share the element place.
 */
const resultArmIsReference = (ctx: CheckContext, arm: i32): boolean =>
  ctx.table.isFnRef(arm) || (ctx.table.isNullable(arm) && ctx.table.isFnRef(ctx.table.refs[arm]))

/**
 * `Result<T, E>` (WP16). Written like a generic, but there are no user
 * generics in the language: this is one built-in type constructor whose two
 * arguments pick a monomorphised layout, exactly as `Array<T>` does.
 *
 * `T` may be `void` — `Result<void, E>` is the fallible operation that has
 * nothing to hand back, and it carries no `value` field at all. `E` may not
 * be, because a failure that says nothing is what `panic` is for.
 */
const resolveResult = (node: Node, args: Node, argc: i32, ctx: CheckContext): i32 => {
  if (argc !== 2) {
    return ctx.errorType(node, "`Result` needs exactly two type arguments, e.g. `Result<number, string>`")
  }
  const ok = resolveType(args.children[0], ctx)
  const err = resolveType(args.children[1], ctx)
  if (ok === T_ERROR || err === T_ERROR) {
    return T_ERROR
  }
  if (rejectForeignPointer(ctx, ok, "a `Result` arm", args.children[0])) {
    return T_ERROR
  }
  if (rejectForeignPointer(ctx, err, "a `Result` arm", args.children[1])) {
    return T_ERROR
  }
  if (rejectOpaque(ctx, ok, "a `Result` arm", args.children[0])) {
    return T_ERROR
  }
  if (rejectOpaque(ctx, err, "a `Result` arm", args.children[1])) {
    return T_ERROR
  }
  if (rejectStored(ctx, ok, "a `Result` arm", args.children[0])) {
    return T_ERROR
  }
  if (rejectStored(ctx, err, "a `Result` arm", args.children[1])) {
    return T_ERROR
  }
  if (ctx.table.holdsSecret(ok) || ctx.table.holdsSecret(err)) {
    const spelled = `Result<${ctx.table.typeName(ok)}, ${ctx.table.typeName(err)}>`
    return ctx.errorType(node, secretContainerMessage(spelled))
  }
  if (resultArmIsReference(ctx, ok) || resultArmIsReference(ctx, err)) {
    const spelled = `Result<${ctx.table.typeName(ok)}, ${ctx.table.typeName(err)}>`
    return ctx.errorType(
      node,
      `\`${spelled}\` cannot hold a function reference in an arm: an arm is not a place a reference's set is built from, so hold it in a class field or an array`
    )
  }
  if (err === T_VOID) {
    return ctx.errorType(
      args.children[1],
      "`Result<T, void>` is not supported: an error must carry a value (use `Result<T, string>`)"
    )
  }
  return ctx.table.resultOf(ok, err, R_UNKNOWN)
}

const UNION_REFUSED: string = "Union types other than `T | null` are forbidden in "

/**
 * `T | null`, or a discriminated union of tagged classes and interfaces,
 * nullable or not. The validator has refused every other shape it can see;
 * what it cannot see is what a name is, so a member that turns out not to be
 * a class or an interface gets its sentence here.
 */
const resolveUnion = (node: Node, ctx: CheckContext): i32 => {
  let nulls = 0
  const members: Node[] = []
  for (const member of node.children) {
    if (member.kind === NodeKind.TypeNull) {
      nulls = nulls + 1
    } else {
      members.push(member)
    }
  }
  if (members.length === 1 && nulls === 1) {
    return nullableOfChecked(ctx, node, ctx.table.stripNull(resolveType(members[0], ctx)))
  }
  if (members.length < 2 || nulls > 1) {
    return ctx.errorType(node, UNION_REFUSED + LANGUAGE + " (values have one fixed layout)")
  }
  const variants: i32[] = []
  const spelledAt: Node[] = []
  for (const member of members) {
    const type = resolveType(member, ctx)
    if (type === T_ERROR) {
      return T_ERROR
    }
    if (ctx.table.isUnion(type)) {
      for (const variant of ctx.table.variantsOf(type)) {
        variants.push(variant)
        spelledAt.push(member)
      }
    } else if (ctx.table.isStruct(type)) {
      variants.push(type)
      spelledAt.push(member)
    } else {
      return ctx.errorType(member, UNION_REFUSED + LANGUAGE + " (values have one fixed layout)")
    }
  }
  const distinct: i32[] = []
  const tags: i32[] = []
  let firstVariant = -1
  let firstTag = -1
  let tagName = ""
  let i = 0
  while (i < variants.length && i < spelledAt.length) {
    const variant = variants[i]
    const info = ctx.program.structByType(variant)
    if (info === null) {
      return ctx.errorType(spelledAt[i], UNION_REFUSED + LANGUAGE + " (values have one fixed layout)")
    }
    if (info.poisoned) {
      return T_ERROR
    }
    const tag = variantTagOf(ctx, spelledAt[i], variant, info)
    if (tag === T_ERROR) {
      return T_ERROR
    }
    if (firstVariant < 0) {
      firstVariant = variant
      firstTag = tag
      tagName = variantTagName(info)
    } else if (tagsDisagree(ctx, node, firstVariant, firstTag, tagName, variant, tag, variantTagName(info))) {
      return T_ERROR
    }
    if (distinct.indexOf(variant) < 0) {
      const other = clashingTag(ctx, distinct, tags, tag)
      if (other >= 0) {
        return reportTagClash(ctx, node, other, variant, tag)
      }
      distinct.push(variant)
      tags.push(tag)
    }
    i = i + 1
  }
  if (distinct.length < 2) {
    return ctx.errorType(
      node,
      `A union needs two different variants: this one names only \`${ctx.table.typeName(distinct[0])}\`, so write that type itself`
    )
  }
  const union = ctx.table.unionOf(distinct, tags, ctx.table.baseOf(firstTag), tagName)
  return nulls === 1 ? ctx.table.nullableOf(union) : union
}

/**
 * Refuses the variant spelled at `at`, once however often its union is named:
 * an alias that failed is resolved again at each reference (`aliasType`), and
 * every one of them would point at this same variant. A type parameter spelled
 * at `at` is another variant in each instance, so what is said counts too. A
 * statement that has already reported says nothing here, so the next reference
 * still can.
 */
const refuseVariant = (ctx: CheckContext, at: Node, message: string): i32 => {
  if (!ctx.errored) {
    ctx.errorOnceAs(at, at.start, message, `${at.id} ${message}`)
  }
  return T_ERROR
}

/**
 * The tag of `variant`, spelled at `at`: a member type, or `T_ERROR` once it
 * has reported why the class or interface cannot be a variant.
 */
const variantTagOf = (ctx: CheckContext, at: Node, variant: i32, info: StructInfo): i32 => {
  if (info.instance !== null) {
    return refuseVariant(
      ctx,
      at,
      `\`${ctx.table.typeName(variant)}\` cannot be a union variant: a variant is a class or an interface that is not generic, because its tag is a field it declares itself`
    )
  }
  const tag = variantTag(ctx, info)
  const whole = wholeEnumTag(ctx, info)
  if (whole !== "") {
    return refuseVariant(
      ctx,
      at,
      `\`${ctx.table.typeName(variant)}\` cannot be a union variant: its tag \`${variantTagName(info)}\` has the whole enum \`${whole.slice(0, whole.indexOf("."))}\` as its type, which every variant shares, so give it the one member it holds instead: \`readonly ${variantTagName(info)}: ${whole} = ${whole}\``
    )
  }
  if (!ctx.table.isEnumMemberType(tag)) {
    return refuseVariant(
      ctx,
      at,
      `\`${ctx.table.typeName(variant)}\` cannot be a union variant: its first field must be its tag, a field whose type is one member of an enum, such as \`readonly kind: Kind.Circle = Kind.Circle\``
    )
  }
  if (!variantTagReadonly(info)) {
    // Stricter than tsc, which accepts a mutable tag: a tag fixed once the
    // variant is built is what lets the union tell its variants apart.
    return refuseVariant(
      ctx,
      at,
      `\`${ctx.table.typeName(variant)}\` cannot be a union variant: its tag \`${variantTagName(info)}\` must be \`readonly\`, because the union tells its variants apart by it`
    )
  }
  return tag
}

/**
 * Refuses `variant` when its tag, the field `tagName`, comes from another enum
 * than the first variant's or has another name. True once it has reported.
 */
const tagsDisagree = (
  ctx: CheckContext,
  node: Node,
  first: i32,
  firstTag: i32,
  firstTagName: string,
  variant: i32,
  tag: i32,
  tagName: string
): boolean => {
  const firstName = ctx.table.typeName(first)
  const name = ctx.table.typeName(variant)
  const tagEnum = ctx.table.baseOf(firstTag)
  if (ctx.table.baseOf(tag) !== tagEnum) {
    ctx.error(
      node,
      `Union variants must take their tags from one enum: \`${firstName}.${firstTagName}\` is a \`${ctx.table.typeName(tagEnum)}\` and \`${name}.${tagName}\` is a \`${ctx.table.typeName(ctx.table.baseOf(tag))}\``
    )
    return true
  }
  if (tagName !== firstTagName) {
    ctx.error(
      node,
      `Union variants must give their tag one name: the first field of \`${firstName}\` is \`${firstTagName}\` and the first field of \`${name}\` is \`${tagName}\``
    )
    return true
  }
  return false
}

/** The variant among `distinct` whose tag has `tag`'s value, or -1. */
const clashingTag = (ctx: CheckContext, distinct: i32[], tags: i32[], tag: i32): i32 => {
  let j = 0
  while (j < distinct.length && j < tags.length) {
    if (ctx.table.memberValue(tags[j]) === ctx.table.memberValue(tag)) {
      return distinct[j]
    }
    j = j + 1
  }
  return -1
}

/** Refuses `variant`, whose tag `tag` is also the tag of the variant `other`. */
const reportTagClash = (ctx: CheckContext, node: Node, other: i32, variant: i32, tag: i32): i32 =>
  ctx.errorType(
    node,
    `Union variants \`${ctx.table.typeName(other)}\` and \`${ctx.table.typeName(variant)}\` both have the tag \`${ctx.table.typeName(tag)}\`, so it cannot tell them apart`
  )

/**
 * The field declarations of `info`, in order: a class keeps its members after
 * its `extends` and `implements` clauses, an interface straight after its name.
 */
const declaredMembers = (info: StructInfo): Node[] =>
  info.kind === STRUCT_CLASS ? info.decl.children[3].children : info.decl.children[1].children

/** A variant's first instance field, as declared; `null` when it declares none. */
const firstField = (info: StructInfo): Node | null => {
  for (const member of declaredMembers(info)) {
    if (member.kind === NodeKind.Field && (member.flags & FLAG_STATIC) === 0) {
      return member
    }
  }
  return null
}

/**
 * The member a variant's first field should have been typed with, `Kind.A`,
 * when it is typed with its whole enum, `readonly kind: Kind = Kind.A`, and
 * `""` otherwise: such a field holds a tag, but its type is every variant's,
 * so the union could not tell them apart by it. The member is the one the
 * initializer names, else the enum's first.
 */
const wholeEnumTag = (ctx: CheckContext, info: StructInfo): string => {
  const field = firstField(info)
  if (field === null) {
    return ""
  }
  const annotation = field.children[1]
  if (
    annotation.kind !== NodeKind.TypeRef ||
    annotation.text.indexOf(".") >= 0 ||
    (annotation.children.length > 0 && annotation.children[0].children.length > 0)
  ) {
    return ""
  }
  const declared = ctx.program.enumNamed(annotation.text)
  if (declared === null) {
    return ""
  }
  const init = field.children[2]
  if (
    init.kind === NodeKind.Member &&
    init.children[0].kind === NodeKind.Ident &&
    init.children[0].text === annotation.text &&
    declared.hasMember(init.text)
  ) {
    return `${annotation.text}.${init.text}`
  }
  return declared.memberNames.length > 0 ? `${annotation.text}.${declared.memberNames[0]}` : ""
}

/**
 * The type of a variant's tag, its first field, or -1. A variant collected
 * already has the field; one that is not yet is a later declaration of this
 * module (or the struct whose fields are being collected, `next: A | B`), and
 * its first field is read from the declaration, where only an enum member type
 * is worth resolving — it names an enum, never a struct, so resolving it cannot
 * come back here.
 */
const variantTag = (ctx: CheckContext, info: StructInfo): i32 => {
  if (info.collected) {
    return info.fields.length > 0 ? info.fields[0].type : -1
  }
  const field = firstField(info)
  if (field === null || info.origin !== ctx.source) {
    return -1
  }
  const annotation = field.children[1]
  if (annotation.kind !== NodeKind.TypeRef || annotation.text.indexOf(".") < 0) {
    return -1
  }
  return resolveType(annotation, ctx)
}

/** The name of a variant's tag field, whose type `variantTag` has found to be a member type. */
const variantTagName = (info: StructInfo): string => {
  if (info.collected) {
    return info.fields[0].name
  }
  const field = firstField(info)
  return field === null ? "" : field.children[0].text
}

/** Whether a variant's tag, its first field, is declared `readonly`. */
const variantTagReadonly = (info: StructInfo): boolean => {
  if (info.collected) {
    return info.fields.length > 0 && info.fields[0].readonly
  }
  const field = firstField(info)
  return field !== null && (field.flags & FLAG_READONLY) !== 0
}

/**
 * `inner | null`, refused where `inner` has no null value to add: a `Result`,
 * which models absence itself, and a scalar. Shared with the maybe spelling
 * `Node | null | undefined` (WP32, `resolveMaybeAnnotation`).
 */
export const nullableOfChecked = (ctx: CheckContext, node: Node, inner: i32): i32 => {
  if (inner === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.isResult(inner)) {
    return ctx.errorType(
      node,
      "`Result<T, E> | null` is not supported: a `Result` already models absence through its error arm"
    )
  }
  // WP51 stage 2: a function reference's tag 0 names no function, so it is `null`.
  if (!ctx.table.isPointer(inner) && !ctx.table.isFnRef(inner)) {
    const spelled = ctx.table.typeName(inner)
    return ctx.errorType(
      node,
      `\`${spelled} | null\` is not supported: only class, interface, array, and string types can be nullable (a scalar has no null value)`
    )
  }
  return ctx.table.nullableOf(inner)
}

/**
 * Whether `name` is a type the language already spells for itself, and so may
 * not be taken by a `type` alias. A keyword like `string` is resolved from the
 * syntax, and `i32` or `Result` before any declared name is consulted, so an
 * alias under one of these names would simply never be looked at -- silently,
 * which is the part worth refusing. `integer` is on the list before it is a
 * type (ranged integers, WP31), so that it is never taken in the meantime.
 */
export const builtinTypeName = (name: string): boolean => {
  if (scalarNamed(name, NUMBER_MODE_I32) >= 0) {
    return true
  }
  if (typedArrayElement(name) >= 0) {
    return true
  }
  return (
    name === "any" ||
    name === "unknown" ||
    name === "undefined" ||
    name === "never" ||
    name === "Array" ||
    name === "ReadonlyArray" ||
    name === "Result" ||
    name === "HostHandle" ||
    name === CADDRESS_NAME ||
    name === "integer"
  )
}

/**
 * A class, interface or function named `integer`. An alias or an enum of that
 * name is refused by `builtinTypeName`; these three are refused here, because
 * `integer<0, 255>` would otherwise mean two things in a module that declared
 * one. The flag a previous rejected declaration left is cleared first, or
 * this refusal would be dropped with no word said.
 */
export const rejectRangedIntegerName = (ctx: CheckContext, nameNode: Node, what: string): boolean => {
  if (nameNode.text !== "integer") {
    return false
  }
  ctx.errored = false
  ctx.error(
    nameNode,
    `\`integer\` is reserved for ranged integers (\`integer<Lo, Hi>\`) and cannot be declared as ${what === "interface" ? "an" : "a"} ${what}`
  )
  return true
}

/** Whether a `type` alias takes type parameters (WP93 S1: only an alias of a function type may). */
export const isGenericAlias = (info: AliasInfo): boolean => info.decl.children.length > 2

/**
 * The check a generic alias gets where it is written, used or not: a second
 * `T` in its parameter list is NL2302, as on a generic function nothing
 * instantiates. Its right-hand side is resolved at each use, with its
 * parameters bound, as a generic function's body is.
 */
export const checkGenericAlias = (info: AliasInfo): void => {
  const list = info.decl.children[2]
  for (let i: i32 = 0; i < list.children.length; i++) {
    const param = list.children[i]
    for (let j: i32 = 0; j < i; j++) {
      if (list.children[j].text === param.text) {
        info.home.error(param, `Duplicate type parameter \`${param.text}\``)
        return
      }
    }
  }
}

/**
 * WP93 S1: `Derive<Todo, string>`, a generic alias with its type arguments
 * written. The arguments are resolved where they are written; the alias's
 * right-hand side is resolved in its own module with its parameters bound to
 * them, at each use, the way a generic class's field is. Nothing is cached:
 * the answer is an interned type, so two uses with the same arguments meet.
 */
const instantiateAlias = (ctx: CheckContext, info: AliasInfo, written: Node, at: Node): i32 => {
  const params = info.decl.children[2].children
  const count = written.kind === NodeKind.List ? written.children.length : 0
  if (count !== params.length) {
    let example = ""
    let i = 0
    while (i < params.length) {
      example = i === 0 ? "number" : `${example}, number`
      i = i + 1
    }
    return ctx.errorType(
      at,
      `\`${info.name}\` is generic: it must be written with its type arguments, e.g. \`${info.name}<${example}>\``
    )
  }
  const bindings = new StringMap()
  for (let k: i32 = 0; k < written.children.length && k < info.decl.children[2].children.length; k++) {
    const name = info.decl.children[2].children[k].text
    const arg = resolveType(written.children[k], ctx)
    if (arg === T_ERROR) {
      return T_ERROR
    }
    bindings.set(name, arg)
  }
  if (info.resolving) {
    info.home.error(info.decl, `Type alias \`${info.name}\` is defined in terms of itself`)
    return T_ERROR
  }
  const home = info.home
  const saved = home.typeBindings
  const before = home.numberSpellings
  home.typeBindings = bindings
  info.resolving = true
  const resolved = resolveType(info.decl.children[1], home)
  info.resolving = false
  home.typeBindings = saved
  if (home !== ctx && home.numberSpellings !== before) {
    ctx.numberSpellings = ctx.numberSpellings + 1
  }
  return resolved
}

/**
 * The type `info` names, resolved once. A second reference gets the memo, and
 * a reference reached from `info`'s own right-hand side is the cycle — caught
 * here rather than followed forever, the way `constants.ts` catches a constant
 * defined in terms of itself.
 *
 * A failed resolution clears the mark instead of memoising `T_ERROR`, so a
 * second use reports the same real error rather than a spurious cycle.
 */
export const aliasType = (info: AliasInfo): i32 => {
  if (info.resolving) {
    info.home.error(info.decl, `Type alias \`${info.name}\` is defined in terms of itself`)
    return T_ERROR
  }
  if (info.type >= 0) {
    return info.type
  }
  info.resolving = true
  const before = info.home.numberSpellings
  const resolved = resolveType(info.decl.children[1], info.home)
  info.resolving = false
  info.viaNumber = info.home.numberSpellings !== before
  if (resolved === T_ERROR) {
    return T_ERROR
  }
  info.type = resolved
  return resolved
}
