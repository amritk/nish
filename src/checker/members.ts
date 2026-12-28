// Members for stage1 (stage0's `src/checker/members.ts`, `classes.ts` and
// `nullable.ts`, docs/wp14-selfhost.md milestone S3, pass 2): property
// access, method calls, `new`, object literals and `super`.
//
// stage0 dispatches these through three tables keyed by the receiver's type
// kind, which each construct family registers into. D2 takes the central
// `switch` instead, so the dispatch is here and the families are helpers; the
// invariant the tables enforced by locality — that a family's property
// checker and its method checker agree about what it owns — is a thing to
// keep in mind rather than something the shape enforces.

import {
  isTemporalClassName,
  TEMPORAL_GLOBAL,
  temporalDotted,
  temporalMethodMessage,
  temporalNewInstantMessage,
  temporalOutsideMessage,
} from "../features/temporal/global"
import { checkOverloadCall } from "../features/compat/overloads"
import { dynFieldMessage } from "../features/dyn/messages"
import {
  ARRAY_LEVEL,
  checkArrayMethod,
  checkArrayProperty,
  checkCollectionForEach,
  checkNewArray,
  MAP_LEVEL,
  peelSpelling,
  typedArraySpelling,
} from "./arrays"
import {
  holderLiteralMessage,
  isSecretSource,
  isSecretTemplate,
  memberMessage as secretMemberMessage,
  newMessage as secretNewMessage,
  secretFieldOf,
} from "../features/secret/secret"
import { checkBuiltinArity, checkNamespaceProperty, dateRefusal } from "./builtins"
import { dateNewRefused, isBoundDate } from "../features/compat/date"
import { checkResultMethod, checkResultProperty } from "./result"
import { CheckContext } from "./context"
import { ErrorKind, errorTagMessage } from "../features/failure/failure"
import { Edit } from "../diagnostics/diagnostics"
import { internalErrorFor } from "../support/ice"
import { isOptionalChain, unwrapParens } from "../codegen/util"
import {
  checkGenericCall,
  instantiateWritten,
  isCollectionStruct,
  isMapOwner,
  isCollectionTemplate,
  refuseParameterMember,
} from "./generics"
import { assignInto, checkExpression, linkedParent, recordCoercion, templateFix } from "./expressions"
import {
  checkNewError,
  checkWrapCall,
  errorKind,
  errorLiteralMessage,
  isNewError,
  isNewFailure,
  isWrapCall,
  checkFailureQuery,
  isFailureQuery,
  newFailureMessage,
} from "../features/failure/failure"
import { recordUpdateFusion } from "../features/collections/fusion"
import { FLAG_OPTIONAL, Node, NodeKind } from "../syntax/nodes"
import { fitArguments } from "./declarations"
import {
  checkReferenceCall,
  methodReferenceMessage,
  nullableReference,
  opaqueReferenceMessage,
  refuseNullableCall,
} from "../features/fnrefs/fnrefs"
import { ParentTable } from "../syntax/parents"
import {
  channelCapacityMessage,
  isChannelClass,
  isChannelSend,
  isThreadsStruct,
  spawnFormFor,
} from "../features/parallel/parallel"
import { isRegionSource, isRegionTemplate } from "../features/region/check"
import { recordRegionCall, regionNewMessage } from "../features/region/rules"
import {
  EnumInfo,
  FieldInfo,
  FunctionSig,
  CheckedProgram,
  ROLE_CONSTRUCTOR,
  SpreadCopy,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  StructInfo,
} from "./program"
import { simdCompareMessage } from "../features/simd/simd"
import { builderNewMessage, hidesBuilderField } from "../features/builder/check"
import { refuseStorageLength } from "../features/module-storage/storage"
import { isCaseMethod, stringMethodLocal, stringMethodOfLocal } from "./std-modules"
import { Scope } from "./symbols"
import { isNumeric, T_BOOL, T_ERROR, T_I32, T_STRING, T_VOID, TypeTable } from "./types"

/**
 * Whether `receiver` is a value rather than a builtin namespace: `x.length`
 * is a member of `x`, `Math.floor` is not a member of anything. A module
 * constant is a value too, or `LIMIT.length` would be reported as an unknown
 * builtin.
 */
export const isValueReceiver = (ctx: CheckContext, receiver: Node, scope: Scope): boolean => {
  if (receiver.kind !== NodeKind.Ident) {
    return true
  }
  // A name a `nish:` import bound is a value too, and for the reason a module
  // constant is: `argv.length` is a member of the array `argv`, not a member of
  // a namespace called `argv`.
  return (
    scope.lookup(receiver.text) !== null ||
    ctx.capturesOuter(receiver.text) ||
    ctx.program.constant(receiver.text) !== null ||
    ctx.program.builtinImport(receiver.text) !== null
  )
}

/**
 * What to do about an un-narrowed nullable, phrased for what was written.
 * Narrowing is keyed by variable, so `if (n.parent !== null)` does not narrow
 * `n.parent`: a store through any alias would invalidate it, and the checker
 * runs before the effect facts that could rule that out. The fix is to bind
 * the field to a local, which is provably safe and one load instead of two,
 * so the message names that idiom with the reader's own expression.
 */
const nullableHint = (ctx: CheckContext, receiver: i32, receiverExpr: Node, name: string): string => {
  // In a `?.` chain the fix is another link, not a local: a local bound to
  // part of a chain would be a chain without its `??`.
  if (isOptionalChain(receiverExpr)) {
    return `a link of a \`?.\` chain that may be \`null\` needs a \`?.\` of its own: \`${ctx.textOf(receiverExpr)}?.${name}\``
  }
  const spelled = ctx.table.typeName(receiver)
  const narrows = `\`${spelled}\` to \`${ctx.table.typeName(ctx.table.stripNull(receiver))}\``
  if (receiverExpr.kind === NodeKind.Member || receiverExpr.kind === NodeKind.Index) {
    const text = ctx.textOf(receiverExpr)
    const local = receiverExpr.kind === NodeKind.Member ? receiverExpr.text : "value"
    return `only a local is narrowed, not a field or element, so bind it first: \`const ${local} = ${text}; if (${local} !== null) { ... }\` narrows ${narrows}`
  }
  return `check for null first: \`if (p !== null) { ... }\` narrows ${narrows}`
}

/**
 * `?.` on a receiver that cannot be `null`, which has nothing to skip, so the
 * `.` it means is what to write: refused as `??` on a value that cannot be
 * `null` is, rather than read as a no-op the reader would take for a test.
 */
export const neverNullMessage = (ctx: CheckContext, receiverExpr: Node): string =>
  `\`${ctx.textOf(receiverExpr)}\` is never \`null\` here, so \`?.\` has nothing to skip: write \`.\``

/**
 * The type a link reads `access` from, given its receiver's. A `?.` link's
 * receiver is a `T | null` read as its `T`, because Phase 0 admitted the link
 * only in a chain on the left of a `??`, and the emitter has branched to that
 * default by the time the link runs where the receiver is `null`
 * (`nodeNullTests`). Any other link reads the type as it is.
 */
const linkReceiver = (ctx: CheckContext, access: Node, receiverExpr: Node, receiver: i32): i32 => {
  if ((access.flags & FLAG_OPTIONAL) === 0) {
    return receiver
  }
  if (!ctx.table.isNullable(receiver)) {
    ctx.errorAtProperty(access, neverNullMessage(ctx, receiverExpr))
    return T_ERROR
  }
  // Recorded as the `T` the link reads, which is what the receiver is by the
  // time the link runs: the emitter finds a field or a method by it, and
  // tests the value for `null` before using it as one.
  const inner = ctx.table.stripNull(receiver)
  ctx.program.nodeTypes[receiverExpr.id] = inner
  return inner
}

/** `receiver.name` where `receiver` is a value, or a dotted builtin otherwise. */
export const checkMember = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const receiverExpr = expr.children[0]
  // WP27 S4.1: whether the caller admits this read of a nested layout field.
  const embedded = ctx.embeddedRead === expr.id
  ctx.embeddedRead = -1
  // WP66 S4: whether an index is about to read this member as its receiver.
  const indexed = ctx.program.indexReceiver === expr.id
  ctx.program.indexReceiver = -1
  if (!isValueReceiver(ctx, receiverExpr, scope)) {
    if ((expr.flags & FLAG_OPTIONAL) !== 0) {
      ctx.errorAtProperty(expr, neverNullMessage(ctx, receiverExpr))
      return T_ERROR
    }
    // `Kind.If` (WP23). An enum name is not a value, so it arrives here the
    // way `Math` does, and the member is folded to its integer on the spot:
    // the emitter reads `nodeEnumValues` and an enum emits no symbol at all.
    const declaredEnum = ctx.program.enumNamed(receiverExpr.text)
    if (declaredEnum !== null) {
      return checkEnumMember(ctx, expr, declaredEnum)
    }
    return checkNamespaceProperty(ctx, expr, receiverExpr.text, expr.text)
  }
  ctx.embeddedRead = unwrapParens(receiverExpr).id
  const receiver = linkReceiver(ctx, expr, receiverExpr, checkExpression(ctx, receiverExpr, scope, -1))
  ctx.embeddedRead = -1
  if (receiver === T_ERROR) {
    return T_ERROR
  }
  if (refuseSecretMember(ctx, receiver, expr)) {
    return T_ERROR
  }
  if (ctx.table.isNullable(receiver)) {
    // Against the property name, where stage0 puts it (`expr.name`).
    ctx.errorAtProperty(
      expr,
      `Cannot read property \`${expr.text}\` of \`${ctx.table.typeName(receiver)}\`; ${nullableHint(ctx, receiver, receiverExpr, expr.text)}`
    )
    return T_ERROR
  }
  if (refuseParameterMember(ctx, receiverExpr, receiver, expr, "read", false, scope)) {
    return T_ERROR // WP18 G6: a `T`'s members are its constraint's
  }
  if (receiver === T_STRING) {
    return checkStringProperty(ctx, expr, receiver)
  }
  if (ctx.table.isResult(receiver)) {
    return checkResultProperty(ctx, expr, receiver) // WP16
  }
  if (ctx.table.isArray(receiver)) {
    return checkArrayProperty(ctx, expr, receiver)
  }
  if (ctx.table.isStruct(receiver)) {
    return checkStructProperty(ctx, expr, receiver, embedded, indexed)
  }
  if (ctx.table.isUnion(receiver)) {
    return checkUnionTag(ctx, expr, receiver)
  }
  if (ctx.table.isFnRef(receiver)) {
    return ctx.errorType(expr, opaqueReferenceMessage(ctx.textOf(receiverExpr)))
  }
  if (ctx.table.isDyn(receiver)) {
    // WP60: only a `$dyn.` dispatcher reads the tag; a program calls the
    // interface's methods, which is all a `Dyn<I>` promises of its class.
    const current = ctx.current
    if (expr.text === "$tag" && current !== null && current.dynDispatcher) {
      return T_I32
    }
    ctx.errorAtProperty(expr, dynFieldMessage(ctx.table.typeName(receiver), expr.text))
    return T_ERROR
  }
  ctx.errorAtProperty(expr, `Unknown property \`${expr.text}\` on ${ctx.table.typeName(receiver)}`)
  return T_ERROR
}

/**
 * `shape.kind` on a union: its tag, the one member every variant keeps in the
 * same place. The read is the tag's enum, and the node remembers the union so
 * a comparison can tell which members it may hold.
 */
const checkUnionTag = (ctx: CheckContext, expr: Node, receiver: i32): i32 => {
  const tag = ctx.table.tagNameOf(receiver)
  if (expr.text !== tag) {
    ctx.errorAtProperty(expr, unionMemberMessage(ctx, expr.children[0], receiver, expr.text))
    return T_ERROR
  }
  ctx.program.memberSets[expr.id] = receiver
  return ctx.table.tagEnumOf(receiver)
}

/**
 * Every member of a union but its tag, read, written or called. A test of the
 * tag narrows a variable and nothing else, so a union reached through a
 * property path or an index keeps its tag alone however it was tested, which
 * TypeScript would narrow: that message says to copy it into a local.
 */
const unionMemberMessage = (ctx: CheckContext, receiverExpr: Node, union: i32, name: string): string => {
  const receiver = unwrapParens(receiverExpr)
  if (receiver.kind === NodeKind.Member || receiver.kind === NodeKind.Index) {
    return `\`${name}\` cannot be used on the union \`${ctx.table.typeName(union)}\` read through a property path: a test of the tag narrows a variable, not a path, so copy the union into a local first and test that`
  }
  return `\`${name}\` cannot be used on the union \`${ctx.table.typeName(union)}\`: a union has only its tag \`${ctx.table.tagNameOf(union)}\` until a test of the tag narrows it to one variant`
}

/** `Kind.If`: the member's integer, recorded for the emitter, and the enum's type (WP23). */
const checkEnumMember = (ctx: CheckContext, expr: Node, info: EnumInfo): i32 => {
  if (!info.hasMember(expr.text)) {
    ctx.errorAtProperty(expr, `Enum \`${info.name}\` has no member \`${expr.text}\``)
    return T_ERROR
  }
  ctx.program.nodeEnumValues[expr.id] = info.memberValue(expr.text)
  return info.type
}

/** How NL2401 names a `new Date(...)` the `date` feature does not take. */
const dateNewForm = (args: Node): string =>
  args.children.length > 1 ? "new Date(year, month, ...)" : "new Date(string)"

const checkStructProperty = (
  ctx: CheckContext,
  expr: Node,
  receiver: i32,
  embedded: boolean,
  indexed: boolean
): i32 => {
  const info = structOf(ctx, receiver)
  if (info === null) {
    return T_ERROR
  }
  if (refuseCollectionMember(ctx, info, expr, false)) {
    return T_ERROR // WP32: only the JavaScript members of a `Map` or `Set`
  }
  if (isBoundDate(info) && ctx.program.source.path !== info.origin.path) {
    // WP28 C-lib: Node's `Date` has no property but its methods.
    ctx.errorAtProperty(expr, dateRefusal(`Date.prototype.${expr.text}`))
    return T_ERROR
  }
  const field: FieldInfo | null = hidesBuilderField(ctx.program, info, expr.text)
    ? null
    : info.field(expr.text)
  if (field === null) {
    if (info.method(expr.text) !== null || info.methodTemplate(expr.text) !== null) {
      ctx.errorAtProperty(expr, methodReferenceMessage(ctx.textOf(expr)))
      return T_ERROR
    }
    if (ctx.table.isOpaque(info.type)) {
      ctx.errorAtProperty(expr, opaqueMemberMessage(ctx.table.typeName(info.type), expr.text))
      return T_ERROR
    }
    const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
    ctx.errorAtProperty(
      expr,
      `Unknown field \`${expr.text}\` on ${kind} \`${ctx.table.typeName(info.type)}\``
    )
    return T_ERROR
  }
  if (field.nested !== null && !embedded) {
    // WP27 S4.1: a nested layout is a struct inside its object, and its read
    // is that interior address, which must not outlive the object.
    ctx.errorAtProperty(
      expr,
      `\`${ctx.textOf(expr)}\` is a \`declare class\` embedded in its object: read or write its fields (\`${ctx.textOf(expr)}.<field>\`) or pass it to a \`declare function\`, but it cannot be held as a value`
    )
    return T_ERROR
  }
  if (field.cLength >= 0) {
    // WP66 S4: a fixed-length array is `[N x T]` inside its object, with no
    // array header, so it is only ever indexed: `checkIndex` reads it as a
    // `T[]` and the emitter addresses the element in place.
    if (!indexed) {
      ctx.errorAtProperty(expr, cArrayValueMessage(ctx.textOf(expr), field.cLength))
      return T_ERROR
    }
    return ctx.table.arrayOf(field.type)
  }
  return field.type
}

/**
 * WP66 S4: a fixed-length array field read other than by index. It is C's
 * `T h[N]` inside the struct, not an array object, so it has no `length`
 * and cannot be held, passed or copied as a value.
 */
const cArrayValueMessage = (text: string, length: i32): string =>
  `\`${text}\` is a fixed-length array of ${length} elements inside a \`declare class\`: read and write it by index (\`${text}[i]\`, i from 0 to ${length - 1}), but it cannot be held, passed or measured as a value`

/**
 * `nish:secret`: what a `Secret` holds is read, written and called on only by
 * `std/secret.ts`. Everywhere else a member of one is refused, at the member,
 * before any rule about the field it names.
 */
const refuseSecretMember = (ctx: CheckContext, receiver: i32, member: Node): boolean => {
  if (!ctx.table.isSecret(receiver) || isSecretSource(ctx.program)) {
    return false
  }
  ctx.errorAtProperty(member, secretMemberMessage(member.text))
  return true
}

/** The `StructInfo` behind a struct-typed value; the emitter relies on the same lookup. */
export const structOf = (ctx: CheckContext, type: i32): StructInfo | null => ctx.program.structByType(type)

/** Whether `type` (a `-1` for no type at all) is an instantiation of the global `Map`, not a class of that name. */
export const isGlobalMapType = (ctx: CheckContext, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  const info = structOf(ctx, ctx.table.stripNull(type))
  return info !== null && isMapOwner(info) && isCollectionStruct(info)
}

/**
 * `n.toString()` to `` `${n}` `` on a number or a boolean, where `tsc` prints
 * the same text both ways. With an argument there is none: a radix changes
 * the digits, and a template literal has no way to ask for one.
 */
const toStringFix = (ctx: CheckContext, call: Node, receiver: i32): Edit[] => {
  const access = call.children[0]
  const printable = isNumeric(receiver) || receiver === T_BOOL
  if (access.text !== "toString" || call.children[1].children.length > 0 || !printable) {
    const none: Edit[] = []
    return none
  }
  return templateFix(ctx, call, access.children[0])
}

/**
 * Make `method` callable from the module being checked (#442).
 *
 * A value of a class its module does not export still reaches other modules,
 * through an exported function's or method's signature (`reachableStructs`),
 * and the language lets them call its methods (docs/LANGUAGE.md, "Linkage").
 * Such a method would be `internal`, so a call from another module would name
 * a symbol nothing defines and fail at link. It becomes `hidden` instead, as a
 * private function an imported instantiation calls does (`exposeTo` in
 * `src/checker/generics.ts`): in the final link, and exported from nothing. The caller
 * already has its `declare`, because the class's layout reached it.
 */
const exposeMethod = (ctx: CheckContext, method: FunctionSig): void => {
  if (!method.exported && !method.definedIn(ctx.source)) {
    method.hidden = true
  }
}

/** `receiver.method(args)` where `receiver` is a value. */
export const checkMethodCall = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const access = expr.children[0]
  const receiverExpr = access.children[0]
  const receiver = linkReceiver(ctx, access, receiverExpr, checkExpression(ctx, receiverExpr, scope, -1))
  if (receiver === T_ERROR) {
    return T_ERROR
  }
  const args = expr.children[1]
  if (refuseSecretMember(ctx, receiver, access)) {
    return T_ERROR
  }
  if (ctx.table.isNullable(receiver)) {
    // Against the method name, where stage0 puts it (`access.name`).
    ctx.errorAtProperty(
      access,
      `Cannot call \`${access.text}\` on \`${ctx.table.typeName(receiver)}\`; ${nullableHint(ctx, receiver, receiverExpr, `${access.text}()`)}`
    )
    return T_ERROR
  }
  if (refuseParameterMember(ctx, receiverExpr, receiver, access, "call", true, scope)) {
    return T_ERROR
  }
  if (ctx.table.isUnion(receiver)) {
    ctx.errorAtProperty(access, unionMemberMessage(ctx, receiverExpr, receiver, access.text))
    return T_ERROR
  }
  if (isWrapCall(ctx, expr, receiver)) {
    return checkWrapCall(ctx, expr, scope) // WP67: `e.wrap(code, message)`
  }
  if (isFailureQuery(ctx, expr, receiver)) {
    return checkFailureQuery(ctx, expr, receiver, scope) // WP67 S2: `e.hasCode(code)`
  }
  if (receiver === T_STRING) {
    return checkStringMethod(ctx, expr, access, args, scope)
  }
  if (ctx.table.isResult(receiver)) {
    return checkResultMethod(ctx, expr, access, args, receiver, scope) // WP16
  }
  if (ctx.table.isArray(receiver)) {
    // Both compare each element with `===`, which a vector does not have.
    if (
      (access.text === "indexOf" || access.text === "includes") &&
      ctx.table.isVector(ctx.table.refOf(receiver))
    ) {
      ctx.errorAtProperty(
        access,
        simdCompareMessage(access.text, ctx.table.typeName(ctx.table.refOf(receiver)))
      )
      return T_ERROR
    }
    return checkArrayMethod(ctx, expr, access, args, receiver, scope)
  }
  if (ctx.table.isFnRef(receiver)) {
    return ctx.errorType(expr, opaqueReferenceMessage(ctx.textOf(receiverExpr)))
  }
  if (ctx.table.isDyn(receiver)) {
    const arm = ctx.current?.dynDispatcher ?? false
    return arm
      ? checkDynArm(ctx, expr, access, args, receiver, scope)
      : checkDynCall(ctx, expr, access, args, receiver, scope)
  }
  if (!ctx.table.isStruct(receiver)) {
    // Against the method name, as `errorAtProperty` reports it, so that the
    // fix can carry the whole call.
    const name = new Node(NodeKind.Ident, access.end - access.text.length, access.end)
    const fix = toStringFix(ctx, expr, receiver)
    // A number's `toString()` names the spelling its fix writes (#1632).
    const hint =
      fix.length > 0 && isNumeric(receiver)
        ? `; use a template literal: \`\${${ctx.textOf(unwrapParens(receiverExpr))}}\``
        : ""
    const message = `Unknown method \`${access.text}\` on ${ctx.table.typeName(receiver)}${hint}`
    ctx.errorFix(name, message, fix)
    return T_ERROR
  }
  const info = structOf(ctx, receiver)
  if (info === null) {
    return T_ERROR
  }
  if (isWalkIterable(ctx, info, expr, access)) {
    return checkWalkIterable(ctx, expr, info, access, args, scope)
  }
  if (access.text === "forEach" && isCollectionStruct(info) && !ctx.program.isCollections()) {
    return checkCollectionForEach(ctx, expr, access, args, isMapOwner(info), scope)
  }
  if (refuseCollectionMember(ctx, info, access, true)) {
    return T_ERROR // WP32: only the JavaScript members of a `Map` or `Set`
  }
  if (access.text === "get" && isCollectionStruct(info) && !ctx.program.isCollections()) {
    return checkMapGet(ctx, expr, info, args, scope)
  }
  const method = info.method(access.text) // own first, then the base chain: static dispatch
  if (method === null) {
    // WP18 G8: a generic method is a template on its receiver, and a call of
    // one is a call of a generic function whose first parameter is `this`.
    let template = info.methodTemplate(access.text)
    // WP29 P2: `spawn` without a destination is a method of its own.
    const form = template === null ? "" : spawnFormFor(template, args.children.length)
    if (form.length > 0) {
      template = info.methodTemplate(form)
    }
    if (template !== null) {
      const type = checkGenericCall(ctx, expr, template, scope)
      const instance = ctx.program.nodeCallees[expr.id]
      if (instance !== null) {
        exposeMethod(ctx, instance)
      }
      return type
    }
    // WP51: a field holding a function reference is called through it.
    const field = info.field(access.text)
    if (field !== null && ctx.table.isFnRef(field.type)) {
      const held = checkExpression(ctx, access, scope, -1)
      return held === T_ERROR ? T_ERROR : checkReferenceCall(ctx, expr, held, ctx.textOf(access), scope)
    }
    if (field !== null && nullableReference(ctx, field.type)) {
      return refuseNullableCall(ctx, access, ctx.textOf(access))
    }
    if (ctx.table.isOpaque(info.type)) {
      ctx.errorAtProperty(access, opaqueMemberMessage(ctx.table.typeName(info.type), access.text))
      return T_ERROR
    }
    if (isBoundDate(info)) {
      // WP28 C-lib: a local-time or formatting method JavaScript's `Date` has.
      ctx.errorAtProperty(access, dateRefusal(`Date.prototype.${access.text}`))
      return T_ERROR
    }
    if (info.signature(access.text) !== null) {
      // WP60: a plain `Shape` may hold any implementer, and nothing records
      // which; `<T extends Shape>` is one class's direct call per
      // instantiation, and a `Dyn<Shape>` carries the tag its call switches on.
      const iface = ctx.table.typeName(info.type)
      ctx.errorAtProperty(
        access,
        `\`${access.text}\` is called on a \`${iface}\`, which names no class: write \`<T extends ${iface}>\` to call it on one class at a time, or \`Dyn<${iface}>\` for any of them`
      )
      return T_ERROR
    }
    const hint = field !== null ? " (it is a field, not a method)" : ""
    const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
    ctx.errorAtProperty(
      access,
      `Unknown method \`${access.text}\` on ${kind} \`${ctx.table.typeName(info.type)}\`${hint}`
    )
    return T_ERROR
  }
  if (refuseTemporalBag(ctx, info, method, access.text, args)) {
    return T_ERROR
  }
  checkMethodArguments(ctx, expr, method, args, `${ctx.table.typeName(info.type)}.${access.text}`, scope)
  ctx.program.nodeCallees[expr.id] = method
  exposeMethod(ctx, method)
  if (isChannelSend(method)) {
    recordRegionCall(ctx.program.channelSends, expr, method) // `nish:region`: no handle crosses (`Compilation.checkRegions`)
  }
  if (access.text === "set" && isCollectionStruct(info)) {
    recordUpdateFusion(ctx, expr) // WP32 S5: one probe for `m.set(k, (m.get(k) ?? 0) + 1)`
  }
  return method.returnType
}

/**
 * WP32: `m.get(k)` on the global `Map`, which answers `V | undefined`, a maybe
 * (docs/wp32-map.md §3.2). It is not a method of `std/collections.ts`: a maybe
 * never crosses a call, so there is no `get` to call. It is one `probe`, whose
 * packed answer is its found bit, and a `valueAt` of the entry it found, run
 * only when it found one. The call is checked, and recorded, as a call of
 * `probe`, and its maybe type is what tells the whole-program facts and the
 * emitter that `probe`'s table's `valueAt` is called too (`valueReaderOf` in
 * `src/features/collections/emit.ts`), so both functions are copied into the module.
 */
const checkMapGet = (ctx: CheckContext, expr: Node, info: StructInfo, args: Node, scope: Scope): i32 => {
  const probe = info.method("probe")
  const read = info.method("valueAt")
  if (probe === null || read === null) {
    process.exit(internalErrorFor("checker: the global `Map` has no `probe` or `valueAt`", ctx.table.json))
  }
  checkMethodArguments(ctx, expr, probe, args, `${ctx.table.typeName(info.type)}.get`, scope)
  ctx.program.nodeCallees[expr.id] = probe
  return ctx.table.maybeOf(read.returnType)
}

/**
 * WP33 R2 (#347): the typed-array name a read out of the global `Map` gives,
 * or `""`. `m.get(k)` on a `Map<string, Float64Array>` is a
 * `Float64Array | undefined` to TypeScript, so the value it holds once
 * narrowed, or once `??` has given it a default, has no `push` or `pop`;
 * `m.values()` is answered as an array of the values, so that a `for...of`
 * over it gives its variable the element's spelling. A `Set` holds no
 * arrays, since an array is not a key, and a `Map`'s keys are not one either.
 */
export const mapReadSpelling = (ctx: CheckContext, call: Node, scope: Scope): string => {
  const access = unwrapParens(call.children[0])
  if (access.kind !== NodeKind.Member || (access.text !== "get" && access.text !== "values")) {
    return ""
  }
  if (!isGlobalMapType(ctx, ctx.program.nodeTypes[access.children[0].id])) {
    return ""
  }
  const value = peelSpelling(typedArraySpelling(ctx, access.children[0], scope), MAP_LEVEL)
  if (value.length === 0 || access.text === "get") {
    return value
  }
  return `${value}${ARRAY_LEVEL}`
}

/**
 * WP32: whether `call`, `recv.keys()` or `recv.values()` on the global `Map`
 * or `Set`, is the iterable of the `for...of` being checked, parentheses
 * aside: the one place an iterator may stand (docs/wp32-map.md §6.2).
 */
const isWalkIterable = (ctx: CheckContext, info: StructInfo, call: Node, access: Node): boolean => {
  const loop = ctx.forOfWalk
  if (loop === null || !isCollectionStruct(info) || ctx.program.isCollections()) {
    return false
  }
  if (access.text !== "keys" && access.text !== "values") {
    return false
  }
  return unwrapParens(loop.children[1]) === call
}

/**
 * WP32: the method a walk of the global `Map` or `Set` reads its loop
 * variable with: `valueAt` for a `Map`'s `values()`, and `keyAt` for its
 * `keys()` and for every walk of a `Set`, whose `keys` *is* `values` in
 * JavaScript (docs/wp32-map.md §6.3).
 */
export const walkReaderOf = (ctx: CheckContext, info: StructInfo, name: string): FunctionSig => {
  const read = info.method(isMapOwner(info) && name === "values" ? "valueAt" : "keyAt")
  if (read === null || info.method("walkOpen") === null) {
    process.exit(internalErrorFor("checker: the global `Map` or `Set` has no walk", ctx.table.json))
  }
  return read
}

/**
 * WP32: `for (const k of m.keys())`, and `values()`, and a `Set`'s two. The
 * call is checked, and recorded, as a call of the table's `walkOpen`, which
 * is what the loop does where it is entered, and the loop records the reader
 * its variable is read with (`walkReaderOf`), which is what gives the variable
 * its type. The call itself answers nothing: an iterator is not a value.
 */
const checkWalkIterable = (
  ctx: CheckContext,
  call: Node,
  info: StructInfo,
  access: Node,
  args: Node,
  scope: Scope
): i32 => {
  const loop = ctx.forOfWalk
  const open = info.method("walkOpen")
  if (loop === null || open === null) {
    process.exit(internalErrorFor("checker: a walk with no `for...of` or no `walkOpen`", ctx.table.json))
  }
  checkMethodArguments(ctx, call, open, args, `${ctx.table.typeName(info.type)}.${access.text}`, scope)
  ctx.program.nodeCallees[call.id] = open
  ctx.program.nodeCallees[loop.id] = walkReaderOf(ctx, info, access.text)
  return T_VOID
}

/**
 * WP60: `d.m(args)` on a `Dyn<I>`, checked against `I`'s signature of `m`.
 * The call keeps its shape: the dispatcher pass (`src/features/dyn/dispatch.ts`)
 * later points its callee at the `$dyn.` dispatcher, whose first parameter is
 * the receiver as a method's `this` is, so every analysis reads it as a call.
 */
const checkDynCall = (
  ctx: CheckContext,
  expr: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const iface = ctx.table.dynInterface(receiver)
  const info = structOf(ctx, iface)
  const sig = info?.signature(access.text) ?? null
  if (sig === null) {
    ctx.errorAtProperty(access, `Unknown method \`${access.text}\` on ${ctx.table.typeName(receiver)}`)
    return T_ERROR
  }
  checkMethodArguments(ctx, expr, sig, args, `${ctx.table.typeName(receiver)}.${access.text}`, scope)
  // An instantiation's body is checked once per instance, each into its own
  // table, so the call is recorded with the table its dispatcher goes in.
  const tables = ctx.program.dynCallTables
  let k = 0
  while (k < ctx.program.dynCalls.length && k < tables.length) {
    if (ctx.program.dynCalls[k] === expr && tables[k] === ctx.program.nodeCallees) {
      return sig.returnType
    }
    k = k + 1
  }
  ctx.program.dynCalls.push(expr)
  tables.push(ctx.program.nodeCallees)
  ctx.program.dynCallTypes.push(receiver)
  return sig.returnType
}

/**
 * WP60: `this.$m<k>(args)` in a `$dyn.` dispatcher's arm, a direct call of the
 * member `refMembers[k]`. The tag the switch read says which class the value
 * holds, so the receiver narrows to it. It is a method call, so every analysis
 * numbers its receiver and its arguments as it does any other method's.
 */
const checkDynArm = (
  ctx: CheckContext,
  expr: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const members = ctx.current?.refMembers ?? []
  let k = 0
  for (const member of members) {
    if (access.text === `$m${k}`) {
      recordCoercion(ctx, access.children[0], receiver, member.paramTypes[0])
      checkMethodArguments(ctx, expr, member, args, member.name, scope)
      ctx.program.nodeCallees[expr.id] = member
      return member.returnType
    }
    k = k + 1
  }
  process.exit(internalErrorFor(`checker: no member \`${access.text}\` in a dispatcher`, ctx.table.json))
}

/**
 * `args` against `callee`'s parameters after `this`. Each argument takes its
 * parameter's type as context, as a function's does (`checkCall`), so a
 * numeric literal takes the parameter's width and is refused only when it
 * does not fit it; a rest parameter's gathered arguments take its element
 * type.
 */
const checkMethodArguments = (
  ctx: CheckContext,
  call: Node,
  callee: FunctionSig,
  args: Node,
  what: string,
  scope: Scope
): void => {
  if (!fitArguments(ctx, call, args, callee, 1, what)) {
    return
  }
  const gotTypes: i32[] = []
  let i = 0
  while (i < args.children.length) {
    const arg = args.children[i]
    const want = callee.paramTypes[i + 1]
    const got = checkExpression(ctx, arg, scope, want)
    gotTypes.push(got)
    if (got !== T_ERROR && !ctx.table.assignable(got, want)) {
      const spelled = ctx.table.typeName(want)
      ctx.error(arg, `Argument ${i + 1} of \`${what}\`: expected ${spelled}, got ${ctx.table.typeName(got)}`)
    }
    i = i + 1
  }
  checkOverloadCall(ctx, call, callee, gotTypes, 1, what)
}

/**
 * Refuses member `member` of the opaque `declare class` `name` (WP66 S3): C
 * keeps its fields, so it has none here to read, write or call.
 */
const opaqueMemberMessage = (name: string, member: string): string =>
  `\`${name}\` is an opaque \`declare class\`, so it has no member \`${member}\`: C keeps its fields, and only a \`declare function\` can read or change them`

/**
 * WP64 S2: a method of a class the global `Temporal` binds, given what
 * Node's Temporal takes and the subset does not: an options bag past the
 * arguments it has (`t.toString({ smallestUnit: "minute" })`), or a property bag
 * or a string where it takes a `Temporal.Duration` (`d.add({ days: 1 })`,
 * `d.add("P1D")`). Refused with
 * the spelling the subset has, before the argument check says something vaguer.
 * The test is the class, not the spelling that reached it: once a program
 * uses the global, a value of the same class from a plain
 * `import { PlainDate } from "nish/temporal"` gets this message too, and
 * only a program that never names the global keeps the plain arity error.
 */
const refuseTemporalBag = (
  ctx: CheckContext,
  info: StructInfo,
  method: FunctionSig,
  name: string,
  args: Node
): boolean => {
  const bound = ctx.program.struct(`${TEMPORAL_GLOBAL}.${info.name}`)
  if (bound === null || bound !== info) {
    return false
  }
  const params = method.paramTypes.length - 1
  let i = 0
  while (i < args.children.length) {
    const arg = args.children[i]
    let what = ""
    if (i >= params) {
      what = "an extra argument"
    } else if (arg.kind === NodeKind.Object && !isOptionsBag(ctx, method.paramTypes[i + 1])) {
      what = "an object"
    } else if (arg.kind === NodeKind.String && method.paramTypes[i + 1] !== T_STRING) {
      what = "a string"
    }
    if (what !== "") {
      ctx.error(arg, temporalMethodMessage(name, what))
      return true
    }
    i = i + 1
  }
  return false
}

/**
 * WP64 S4: whether a Temporal method's parameter is an options bag, a class
 * of `?` fields with defaults (`DifferenceOptions`) that an object literal
 * fills, rather than a class such as `Temporal.Duration` that a property bag
 * stands in for.
 */
const isOptionsBag = (ctx: CheckContext, param: i32): boolean => {
  const info = ctx.program.structByType(ctx.table.stripNull(param))
  if (info === null || info.fields.length === 0) {
    return false
  }
  for (const field of info.fields) {
    if (!field.optional) {
      return false
    }
  }
  return true
}

/**
 * WP64 S2: the class `new Temporal.PlainDate(...)` names, under the dotted
 * spelling `importTemporal` bound it as; "" when the callee is not a member
 * chain of the global `Temporal`, and "-" when it is one this version refuses,
 * which has been reported.
 */
const temporalClassOf = (ctx: CheckContext, expr: Node, scope: Scope): string => {
  const dotted = temporalDotted(expr.children[0])
  if (dotted === "" || scope.lookup(TEMPORAL_GLOBAL) !== null) {
    return ""
  }
  if (dotted === "Temporal.Instant") {
    ctx.error(expr, temporalNewInstantMessage())
    return "-"
  }
  if (!isTemporalClassName(dotted) || ctx.program.struct(dotted) === null) {
    ctx.error(expr.children[0], temporalOutsideMessage(dotted))
    return "-"
  }
  return dotted
}

/** `new C(...)`, `new Array<T>(n)`, `new Int32Array(n)`. */
export const checkNew = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const callee = expr.children[0]
  const temporal = callee.kind === NodeKind.Member ? temporalClassOf(ctx, expr, scope) : ""
  if (callee.kind !== NodeKind.Ident && temporal === "") {
    return ctx.errorType(callee, "`new` requires a class name")
  }
  if (temporal === "-") {
    return T_ERROR
  }
  const name = temporal !== "" ? temporal : callee.text
  const args = expr.children[2]
  if (isNewError(ctx, expr)) {
    return checkNewError(ctx, expr, scope) // WP67
  }
  if (isNewFailure(ctx, expr, scope)) {
    return ctx.errorType(callee, newFailureMessage())
  }
  const arrayType = checkNewArray(ctx, expr, name, scope)
  if (arrayType !== -1) {
    return arrayType
  }
  // WP18 G5: `new Box<i32>(7)` writes its type arguments out, because `new` is
  // one of the two positions a one-token parser reads a type-argument list in
  // and a constructor's own arguments need not mention every parameter.
  const template = ctx.program.structTemplate(name)
  let info: StructInfo | null = null
  if (template !== null) {
    // WP32: `const m: Map<string, i32> = new Map()` takes them from the
    // annotation, as `tsc` does; anywhere else they are written out.
    let written = expr.children[1]
    if (written.children.length === 0 && isCollectionTemplate(template)) {
      const fromAnnotation = ctx.program.newTypeArgumentsOf(expr)
      if (fromAnnotation !== null) {
        written = fromAnnotation
      }
    }
    info = instantiateWritten(ctx, template, written, callee)
    if (info === null) {
      return T_ERROR
    }
    if (isSecretTemplate(template) && !isSecretSource(ctx.program)) {
      return ctx.errorType(expr, secretNewMessage())
    }
    if (isRegionTemplate(template) && !isRegionSource(ctx.program)) {
      return ctx.errorType(expr, regionNewMessage())
    }
  } else {
    info = ctx.program.struct(name)
  }
  if (info === null) {
    // WP34 N3: the one `new` a TypeScript reader reaches for most, named by
    // its rule rather than as a class this program forgot to declare.
    if (name === "Date") {
      // WP28 C-lib: the `date` feature takes `new Date()` and `new Date(ms)`.
      if (dateNewRefused(args) && args.children.length > 0) {
        return ctx.errorType(expr, dateRefusal(dateNewForm(args)))
      }
      ctx.errorFeature(expr, dateRefusal("new Date()"), "date")
      return T_ERROR
    }
    return ctx.errorType(callee, `Unknown class \`${name}\``)
  }
  if (info.builder && !ctx.program.isBuilderLibrary()) {
    return ctx.errorType(expr, builderNewMessage())
  }
  if (isBoundDate(info) && dateNewRefused(args)) {
    return ctx.errorType(expr, dateRefusal(dateNewForm(args)))
  }
  // WP66 S3: C makes an opaque class's values; there is nothing here to build.
  if (ctx.table.isOpaque(info.type)) {
    return ctx.errorType(
      expr,
      `Cannot \`new\` \`${name}\`: an opaque \`declare class\` has no layout to build, so only a \`declare function\` that returns one can make it`
    )
  }
  if (info.kind !== STRUCT_CLASS) {
    return ctx.errorType(expr, `Cannot \`new\` interface \`${name}\`; use an object literal: \`{ ... }\``)
  }
  // The parser reads `new Box<number>()`'s type arguments because `new
  // Array<T>(n)` needs them; a class that is *not* generic has none to take.
  if (template === null && expr.children[1].children.length > 0) {
    return ctx.errorType(
      expr.children[1].children[0],
      `\`${name}\` is not generic, so \`new ${name}\` takes no type arguments`
    )
  }
  // An instantiation is named the way it was written, `new Box<i32>`, as its
  // methods are (`Box<i32>.set`); a plain class's display name is its own.
  const label = `new ${template !== null ? ctx.table.typeName(info.type) : name}`
  // WP32: a `Map` or `Set` starts empty; `tsc` takes an iterable of entries
  // here, and a class of this language has one constructor and no optional
  // parameter to spell that with.
  if (template !== null && isCollectionTemplate(template) && args.children.length > 0) {
    return ctx.errorType(
      expr,
      `\`${label}\` takes no arguments in this version: a \`Map\` or \`Set\` starts empty, so create it with \`${label}()\` and \`set\` or \`add\` each entry in a loop`
    )
  }
  // WP29 P3, C3: a channel is unbounded, so there is no capacity to give it.
  if (args.children.length > 0 && isChannelClass(info)) {
    return ctx.errorType(expr, channelCapacityMessage(label))
  }
  const ctor = info.ctor
  if (ctor !== null) {
    checkMethodArguments(ctx, expr, ctor, args, label, scope)
    ctx.program.nodeCallees[expr.id] = ctor
  } else if (args.children.length > 0) {
    ctx.error(
      expr,
      `\`${label}\` expects 0 argument(s) (the class has no constructor), got ${args.children.length}`
    )
  }
  return info.type
}

/**
 * Whether a field's declared type may serve as `value`'s contextual type in
 * an object literal's property value, a position stage0's *object-literal*
 * walk names and its numeric and array walks do not.
 *
 * stage0 answers the question with three separate walks up the parent chain
 * and stage1 threads one `want` down, so where they part has to be written
 * here. `contextualType` in stage0's `src/checker/classes.ts` names the
 * position, which is why an object literal or a `null` there does get the
 * declared type; the numeric walk (`contextType` in stage0's
 * `src/checker/math.ts`, the enumerated table in `docs/LANGUAGE.md`) and the
 * array one (`contextualType` in stage0's `src/checker/arrays.ts`) do not, so a
 * numeric literal there takes the mode's default and `[]` there has no element
 * type at all and is refused (`reject_struct_field_u8`,
 * `reject_struct_field_empty_array`, `reject_struct_field_f64`). A method's
 * or constructor's argument is not one of these: it takes its parameter's type
 * whatever it is (`checkMethodArguments`).
 *
 * Parentheses, a leading minus and both arms of a ternary are transparent in
 * stage0's walks, so they are transparent here too: `{ code: c ? 1 : 2 }` gets
 * no more context than `{ code: 1 }` does.
 */
const takesDeclaredContext = (value: Node): boolean => {
  if (value.kind === NodeKind.Paren) {
    return takesDeclaredContext(value.children[0])
  }
  if (value.kind === NodeKind.Conditional) {
    return takesDeclaredContext(value.children[1]) && takesDeclaredContext(value.children[2])
  }
  if (value.kind === NodeKind.Unary) {
    return takesDeclaredContext(value.children[0])
  }
  return value.kind !== NodeKind.Number && value.kind !== NodeKind.Array
}

/** Whether `info` declares a method, generic or not: a constructor is not one. */
const hasMethods = (info: StructInfo): boolean =>
  info.methodSigs.length > 0 || info.methodTemplateList.length > 0

/**
 * `name`, a class's or interface's name in a message, as this module writes
 * it: under the local name when an `as` renamed the import
 * (`import { Point as P }`), unchanged otherwise. Code a message suggests uses
 * it, because `Point` may be unbound here, or another class. An import the
 * compiler added, as `Temporal.PlainDate` is, has no specifier of its own
 * (`node` is `decl`) and is not a rename.
 */
const localTypeName = (ctx: CheckContext, info: StructInfo, name: string): string => {
  const instance = info.instance
  for (const imp of ctx.program.imports) {
    if (imp.localName === imp.importedName || imp.node === imp.decl) {
      continue
    }
    const struct = imp.struct
    if (struct !== null && struct === info) {
      return imp.localName
    }
    const template = imp.structTemplate
    if (template !== null && instance !== null && template === instance.template) {
      return imp.localName + name.slice(name.indexOf("<"))
    }
  }
  return name
}

/** NL2556: an object literal typed as a class with methods; `written` is `localTypeName`. */
const classLiteralMessage = (name: string, written: string): string =>
  `\`${name}\` has methods, so it is made only by \`new\`: an object literal would be a plain object under Node, ` +
  `with none of the methods the class is used through. Write \`new ${written}(...)\``

/**
 * NL2556's words for an interface that declares methods (WP60), naming the
 * first class in the program that implements it, or "a class" when none does.
 */
const interfaceLiteralMessage = (ctx: CheckContext, info: StructInfo): string => {
  const name = ctx.table.typeName(info.type)
  let found: StructInfo | null = null
  for (const cls of ctx.program.structList) {
    if (cls.kind === STRUCT_CLASS && cls.implementsInfos.indexOf(info) >= 0) {
      found = cls
      break
    }
  }
  // Built after the loop, which can then release what each pass allocates.
  const maker =
    found === null
      ? "a class"
      : `\`new ${localTypeName(ctx, found, ctx.table.typeName(found.type))}(...)\` for a class`
  return (
    `\`${name}\` declares methods, so a \`${name}\` is made only by \`new\` of a class that implements it: ` +
    `an object literal would be a plain object under Node, with none of the methods. Write ${maker} that \`implements ${localTypeName(ctx, info, name)}\``
  )
}

/** Whether an object literal has a `...s` among its properties. */
export const hasSpread = (expr: Node): boolean => {
  for (const prop of expr.children) {
    if (prop.kind === NodeKind.Spread) {
      return true
    }
  }
  return false
}

/** Whether `name` is one of `names`. */
const namedIn = (names: string[], name: string): boolean => {
  for (const each of names) {
    if (each === name) {
      return true
    }
  }
  return false
}

/** Whether an entry of literal `expr` after entry `entry` sets key `name` by name. */
const setByNameAfter = (expr: Node, entry: Node, name: string): boolean => {
  let after = false
  for (const prop of expr.children) {
    if (after && prop.kind === NodeKind.Property && prop.text === name) {
      return true
    }
    if (prop.id === entry.id) {
      after = true
    }
  }
  return false
}

/**
 * The struct a `...s` in a literal for `info` copies from, or `null` once it
 * is reported. A spread is lowered to one load and one store per field, so
 * what it copies has to be the source's declared fields, each the type the
 * target declares it unless an entry of `literal` after the spread sets it
 * by name, and nothing Node would copy besides: every refusal
 * below is a value whose spread under Node copies a different set of fields,
 * or a field the native copy would have to convert.
 */
const checkSpreadSource = (
  ctx: CheckContext,
  spread: Node,
  info: StructInfo,
  literal: Node,
  scope: Scope
): StructInfo | null => {
  const value = spread.children[0]
  const got = checkExpression(ctx, value, scope, -1)
  if (got === T_ERROR) {
    return null
  }
  if (ctx.table.isNullable(got)) {
    const target = ctx.table.typeName(info.type)
    const spelled = ctx.table.typeName(got)
    ctx.error(
      value,
      `Spread of \`${spelled}\` into \`${target}\` may spread \`null\`, which under Node copies no field at all: ` +
        "narrow it first, taking a member into a local to do so (`const s = o.f; if (s !== null) { ... { ...s } ... }`)"
    )
    return null
  }
  if (ctx.table.isUnion(got)) {
    const target = ctx.table.typeName(info.type)
    const spelled = ctx.table.typeName(got)
    ctx.error(
      value,
      `Spread of the union \`${spelled}\` into \`${target}\`: which fields a spread copies depends on the variant ` +
        "it holds at run time, so narrow it to one variant first, or set the fields by name"
    )
    return null
  }
  let source: StructInfo | null = null
  if (ctx.table.isStruct(got)) {
    source = structOf(ctx, got)
  }
  if (
    source === null ||
    isCollectionStruct(source) ||
    isThreadsStruct(source) ||
    isBoundDate(source) ||
    source.builder ||
    ctx.table.secretInner(got) >= 0
  ) {
    const target = ctx.table.typeName(info.type)
    const spelled = ctx.table.typeName(got)
    ctx.error(
      value,
      `Spread of \`${spelled}\` into \`${target}\`: only a value of a class or interface the program declares has fields ` +
        "an object spread copies one by one, so set each field by name"
    )
    return null
  }
  // WP27 S4.1: a nested layout is a struct inside its object, which the copy
  // would read as the pointer a class field holds.
  // The field is found first and the refusal's words built after the loop.
  let embedded: FieldInfo | null = null
  if (source.layout) {
    for (const field of source.fields) {
      if (field.nested !== null || field.cLength >= 0) {
        embedded = field
        break
      }
    }
  }
  if (embedded !== null) {
    const head = `Spread of \`${ctx.table.typeName(got)}\` into \`${ctx.table.typeName(info.type)}\`: field \`${embedded.name}\``
    ctx.error(
      value,
      embedded.cLength >= 0
        ? `${head} is a fixed-length array embedded in its object, which a spread cannot copy, so set each element by index`
        : `${head} is a \`declare class\` embedded in its object, which a spread cannot copy, so set each field by name`
    )
    return null
  }
  // Find the first field the copy cannot make, allocating nothing per pass;
  // the refusal's words are built once, after the loop.
  let bad: FieldInfo | null = null
  let badInto: FieldInfo | null = null
  for (const field of source.fields) {
    const into = info.field(field.name)
    // A field an entry after the spread sets by name is never copied, so its
    // type here is the later entry's to give, as TypeScript reads it.
    if (into === null || (into.type !== field.type && !setByNameAfter(literal, spread, field.name))) {
      bad = field
      badInto = into
      break
    }
  }
  if (bad === null) {
    return source
  }
  reportSpreadField(ctx, value, source, info, got, bad, badInto)
  return null
}

/**
 * The refusal of field `field` of `source`, which a spread of `value` (of
 * type `got`) into `info` cannot copy: `into`, the target's field of its
 * name, is missing or of another type.
 */
const reportSpreadField = (
  ctx: CheckContext,
  value: Node,
  source: StructInfo,
  info: StructInfo,
  got: i32,
  field: FieldInfo,
  into: FieldInfo | null
): void => {
  const target = ctx.table.typeName(info.type)
  const spelled = ctx.table.typeName(got)
  if (into === null && source.kind === STRUCT_CLASS) {
    ctx.error(
      value,
      `Spread of the \`${spelled}\` instance into \`${target}\` copies its field \`${field.name}\`, which \`${target}\` ` +
        "does not declare: Node copies every own field of an instance and none of its methods, so a class " +
        "instance is spread only into a type that declares each of its fields; otherwise set the fields by name"
    )
    return
  }
  if (into === null) {
    ctx.error(
      value,
      `Spread of \`${spelled}\` into \`${target}\` copies field \`${field.name}\`, which \`${target}\` does not ` +
        "declare, and Node would carry it on the object anyway: spread a value whose every field the target " +
        "declares, or set the fields by name"
    )
    return
  }
  ctx.error(
    value,
    `Field \`${field.name}\` spread from \`${spelled}\` is \`${ctx.table.typeName(field.type)}\`, but \`${target}\` ` +
      `declares it \`${ctx.table.typeName(into.type)}\`: a spread copies each field as it is, so the two types ` +
      `must be the same; set it by name (\`${field.name}: s.${field.name}\`)`
  )
}

/**
 * Record what each spread of a checked literal copies: walking the entries
 * from the last, a spread stores the fields of its source that no entry
 * after it sets, since the later entry wins.
 */
const recordSpreadCopies = (ctx: CheckContext, expr: Node, into: i32, sources: StructInfo[]): void => {
  const later: string[] = []
  let next = sources.length - 1
  let i = expr.children.length - 1
  while (i >= 0) {
    const prop = expr.children[i]
    if (prop.kind === NodeKind.Property) {
      later.push(prop.text)
    } else if (prop.kind === NodeKind.Spread && next >= 0 && next < sources.length) {
      const source = sources[next]
      next = next - 1
      const fields: string[] = []
      for (const field of source.fields) {
        if (!namedIn(later, field.name)) {
          fields.push(field.name)
        }
      }
      for (const name of fields) {
        later.push(name)
      }
      const copy = new SpreadCopy(prop, ctx.source, source.type, into, fields)
      ctx.program.nodeSpreadCopies[prop.id] = copy
      ctx.program.spreadCopies.push(copy)
    }
    i = i - 1
  }
}

/**
 * The refusal of entry `entry`, which sets field `name` by name before a
 * spread of a `source` that always sets it (TypeScript's TS2783).
 */
const reportOverwritten = (ctx: CheckContext, entry: Node, name: string, source: i32): void => {
  ctx.error(
    entry,
    `Field \`${name}\` is set by name and then always overwritten by the spread of ` +
      `\`${ctx.table.typeName(source)}\` after it, which TypeScript refuses (TS2783): ` +
      "set it after the spread, or leave it out"
  )
}

/** `{ x: 1, y: 2 }` and `{ ...s, x: 1 }`, which need a contextual class or interface type. */
export const checkObjectLiteral = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  if (want < 0 || !ctx.table.isStruct(ctx.table.stripNull(want))) {
    if (hasSpread(expr)) {
      return ctx.errorType(
        expr,
        "An object literal with a spread needs a contextual class or interface type, whose layout the spread's " +
          "fields are copied into: annotate the variable (`const p: P = { ...s, x: 1 }`)"
      )
    }
    return ctx.errorType(
      expr,
      "Object literal needs a contextual class or interface type (annotate the variable: `const p: P = { ... }`)"
    )
  }
  const target = ctx.table.stripNull(want)
  const info = structOf(ctx, target)
  if (info === null) {
    return T_ERROR
  }
  // `nish:secret`: a holder's `Secret` field is set by its constructor alone.
  if (secretFieldOf(ctx.table, info) !== null) {
    return ctx.errorType(expr, holderLiteralMessage(info.name))
  }
  // WP27 S4.1: a layout class is built zero-filled by `new` and filled by C.
  if (info.layout) {
    return ctx.errorType(
      expr,
      `\`declare class ${info.name}\` is built with \`new ${info.name}()\`, which zero-fills it: an object literal cannot lay out a C struct`
    )
  }
  // WP67: an error is built by its constructor, `new Error` or a `Failure`
  // factory; under Node a literal would be no `Error` at all.
  if (errorKind(ctx, target) === ErrorKind.Object) {
    return ctx.errorType(expr, errorLiteralMessage(ctx.table.typeName(target)))
  }
  // WP56: neither a literal nor `new` records a builder on its thread's stack.
  if (info.builder) {
    return ctx.errorType(expr, builderNewMessage())
  }
  // Native lowering would give a literal the class's layout and its methods,
  // but under Node it is a plain object and a call on it throws (#656). The
  // `nish/threads` classes keep their own refusal, NL2515, from the scope pass.
  if (info.kind === STRUCT_CLASS && hasMethods(info) && !isThreadsStruct(info)) {
    const name = ctx.table.plainTypeName(info.type)
    return ctx.errorType(expr, classLiteralMessage(name, localTypeName(ctx, info, name)))
  }
  // WP60: an interface that declares methods is made only by `new` of a class
  // that implements it, for the reason above: a literal has no methods to run.
  if (info.kind === STRUCT_INTERFACE && info.signatures.length > 0) {
    return ctx.errorType(expr, interfaceLiteralMessage(ctx, info))
  }
  // `seen` is the fields set by name, `named` their nodes, and `spread` the
  // fields a spread sets; `sources` is each spread's struct, in order.
  const seen: string[] = []
  const named: Node[] = []
  const spread: string[] = []
  const sources: StructInfo[] = []
  let spreadFailed = false
  for (const prop of expr.children) {
    if (prop.kind === NodeKind.Spread) {
      const source = checkSpreadSource(ctx, prop, info, expr, scope)
      if (source === null) {
        spreadFailed = true
        continue
      }
      for (const field of source.fields) {
        let k = 0
        while (k < seen.length && k < named.length) {
          // TS2783: a field set by name before a spread that always sets it.
          if (seen[k] === field.name) {
            reportOverwritten(ctx, named[k], field.name, source.type)
            spreadFailed = true
          }
          k = k + 1
        }
        spread.push(field.name)
      }
      sources.push(source)
      continue
    }
    if (prop.kind !== NodeKind.Property) {
      continue
    }
    const field = info.field(prop.text)
    if (field === null) {
      ctx.error(prop, `\`${ctx.table.typeName(info.type)}\` has no field \`${prop.text}\``)
      continue
    }
    let duplicate = false
    for (const name of seen) {
      if (name === prop.text) {
        duplicate = true
      }
    }
    if (duplicate) {
      ctx.error(prop, `Field \`${prop.text}\` is set twice in the object literal`)
      continue
    }
    seen.push(prop.text)
    named.push(prop)
    const value = prop.children[0]
    // A ranged field is the exception (WP31 §6): the range is a sink the value
    // enters, not a width a literal might take, so it always reaches the value,
    // and so is an enum member type's (`isEntered`).
    const context = takesDeclaredContext(value) || ctx.table.isEntered(field.type) ? field.type : -1
    const got = checkExpression(ctx, value, scope, context)
    if (got !== T_ERROR && !ctx.table.assignable(got, field.type)) {
      const spelled = ctx.table.typeName(field.type)
      ctx.error(
        value,
        `Field \`${prop.text}\` of \`${ctx.table.typeName(info.type)}\` expects a value of type ${spelled}, got ${ctx.table.typeName(got)}`
      )
    }
  }
  if (spreadFailed) {
    return target
  }
  for (const field of info.fields) {
    // A class's `f?: T = lit` may be left out: the literal stores the
    // default (`emitObjectLiteral`). Every other field is set, as TypeScript
    // has it.
    if (!field.optional && !namedIn(seen, field.name) && !namedIn(spread, field.name)) {
      ctx.error(
        expr,
        `Object literal for \`${ctx.table.typeName(info.type)}\` is missing field \`${field.name}\``
      )
      return target
    }
  }
  recordSpreadCopies(ctx, expr, info.type, sources)
  return target
}

/** `recv.f = v` and `recv.f op= v` where `recv` is a struct value. */
export const checkMemberAssignment = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const target = expr.children[0]
  const receiverExpr = target.children[0]
  if (!isValueReceiver(ctx, receiverExpr, scope)) {
    return ctx.errorType(target, `Cannot assign to \`${ctx.textOf(target)}\``)
  }
  ctx.embeddedRead = unwrapParens(receiverExpr).id
  const receiver = checkExpression(ctx, receiverExpr, scope, -1)
  ctx.embeddedRead = -1
  if (receiver === T_ERROR) {
    return T_ERROR
  }
  if (refuseParameterMember(ctx, receiverExpr, receiver, target, "assign to", false, scope)) {
    return T_ERROR
  }
  if (refuseSecretMember(ctx, receiver, target)) {
    return T_ERROR
  }
  if (ctx.table.isUnion(receiver)) {
    // tsc writes a union's member at the intersection of its variants'
    // types, which for a tag is \`never\`.
    return ctx.errorType(
      target,
      `Cannot assign to \`${target.text}\` through the union \`${ctx.table.typeName(receiver)}\`: a union is read-only, so assign to the variant itself`
    )
  }
  if (ctx.table.isArray(receiver) && target.text === "length") {
    if (refuseStorageLength(ctx, target)) {
      return T_ERROR
    }
    return ctx.errorType(
      target,
      `Cannot assign to \`length\` of ${ctx.table.typeName(receiver)} (array length is read-only; use \`push\`)`
    )
  }
  if (ctx.table.isResult(receiver)) {
    return ctx.errorType(
      target,
      `Cannot assign to \`${target.text}\` of ${ctx.table.typeName(receiver)}: a \`Result\` is immutable once built (return a new \`Ok(...)\` or \`Err(...)\` instead)`
    )
  }
  if (!ctx.table.isStruct(receiver)) {
    return ctx.errorType(
      target,
      `Cannot assign to property \`${target.text}\` of ${ctx.table.typeName(receiver)}`
    )
  }
  const info = structOf(ctx, receiver)
  if (info === null) {
    return T_ERROR
  }
  if (target.text === "size" && isCollectionStruct(info) && !ctx.program.isCollections()) {
    return ctx.errorType(
      target,
      `\`size\` of \`${ctx.table.typeName(info.type)}\` is read-only: it counts the entries, and \`set\`, \`add\`, \`delete\` and \`clear\` are what change it`
    )
  }
  if (refuseCollectionMember(ctx, info, target, false)) {
    return T_ERROR
  }
  if (isBoundDate(info) && ctx.program.source.path !== info.origin.path) {
    ctx.errorAtProperty(target, dateRefusal(`Date.prototype.${target.text}`))
    return T_ERROR
  }
  const field: FieldInfo | null = hidesBuilderField(ctx.program, info, target.text)
    ? null
    : info.field(target.text)
  if (field === null) {
    if (ctx.table.isOpaque(info.type)) {
      ctx.errorAtProperty(target, opaqueMemberMessage(ctx.table.typeName(info.type), target.text))
      return T_ERROR
    }
    const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
    ctx.errorAtProperty(
      target,
      `Unknown field \`${target.text}\` on ${kind} \`${ctx.table.typeName(info.type)}\``
    )
    return T_ERROR
  }
  if (field.nested !== null) {
    // WP27 S4.1: the nested struct is part of its object, and is changed
    // field by field, as C changes it without a struct assignment.
    return ctx.errorType(
      target,
      `Cannot assign to \`${ctx.textOf(target)}\`: a \`declare class\` embedded in its object is written field by field`
    )
  }
  if (field.cLength >= 0) {
    // WP66 S4: C has no array assignment either; the elements are written one by one.
    return ctx.errorType(
      target,
      `Cannot assign to \`${ctx.textOf(target)}\`: a fixed-length array inside a \`declare class\` is written element by element (\`${ctx.textOf(target)}[i] = ...\`)`
    )
  }
  if (field.errorClass !== null) {
    const init = field.initializer
    return ctx.errorType(
      target,
      errorTagMessage(ctx.table.typeName(info.type), init !== null ? init.text : "")
    )
  }
  if (field.readonly && !assignableReadonly(ctx, info, target, receiverExpr, expr.text)) {
    const where = info.kind === STRUCT_CLASS ? " outside its constructor" : ""
    return ctx.errorType(
      target,
      `Cannot assign to readonly field \`${field.name}\` of \`${ctx.table.typeName(info.type)}\`${where}`
    )
  }
  return assignInto(ctx, expr, scope, null, field.type, field.name, "field")
}

/**
 * WP32: a member of the global `Map` or `Set` that a program may not name, in
 * a module other than `std/collections.ts` (docs/wp32-map.md §4.2, §7).
 * Answers true when it reported one. What a program sees is JavaScript's
 * surface less what Nish refuses: `keys()` and `values()` are iterators,
 * legal only as the iterable of a `for...of` (`checkWalkIterable`), and there
 * is no `entries`, as `forEach` walks keys with values. A call of `get` is not
 * a method of the class at all (`checkMapGet`), and neither is one of `forEach`
 * (`checkCollectionForEach`). Every other member is the table's own and
 * is refused as if it did not exist, which under `tsc` it does not.
 */
const refuseCollectionMember = (ctx: CheckContext, info: StructInfo, at: Node, call: boolean): boolean => {
  if (!isCollectionStruct(info) || ctx.program.isCollections()) {
    return false
  }
  const name = at.text
  const isMap = isMapOwner(info)
  if (name === "size" || name === "has" || name === "delete" || name === "clear") {
    return false
  }
  if ((isMap && name === "set") || (!isMap && name === "add")) {
    return false
  }
  const shown = ctx.table.typeName(info.type)
  if ((isMap && name === "get") || name === "forEach") {
    if (call) {
      return false // `checkMapGet`, `checkCollectionForEach`
    }
    // Not a method of the class, so the ordinary path would not know to say so.
    ctx.errorAtProperty(at, `Unknown field \`${name}\` on class \`${shown}\` (it is a method; call it)`)
    return true
  }
  if (name === "keys" || name === "values") {
    const spelled = call ? `${name}()` : name
    ctx.errorAtProperty(at, `\`${spelled}\` of \`${shown}\`${iteratorPlaceReason(ctx, at, call)}`)
    return true
  }
  if (name === "entries") {
    // The walk to use instead: a `Set`'s callback takes the element alone.
    const walk = isMap
      ? "`forEach((value, key) => ...)` visits each key with its value"
      : "`for...of` walks a `Set`'s elements"
    ctx.errorAtProperty(
      at,
      `\`entries\` is not available on \`${shown}\`: a \`Map\` or \`Set\` has no \`entries\`; ${walk}`
    )
    return true
  }
  ctx.errorAtProperty(
    at,
    `Unknown member \`${name}\` on \`${shown}\`: a \`Map\` has size, get, set, has, delete, clear and forEach, and a \`Set\` has size, add, has, delete, clear and forEach`
  )
  return true
}

/**
 * What an iterator refusal says after `keys()` or `values()` of the type:
 * where the call stands, parentheses aside, and what to write instead. The
 * checker keeps no parent links, so they are built here, on a program that is
 * already refused, as `refuseMaybe` in `src/checker/expressions.ts` builds them. An
 * uncalled `m.keys` stands nowhere an iterator could, and gets the general
 * reason.
 */
const iteratorPlaceReason = (ctx: CheckContext, access: Node, call: boolean): string => {
  if (!call) {
    return ITERATOR_ELSEWHERE
  }
  const parents = new ParentTable(ctx.program.file, ctx.program.nodeTypes.length)
  const callNode = linkedParent(parents, access)
  if (callNode === null) {
    return ITERATOR_ELSEWHERE
  }
  let node: Node = callNode
  let parent = linkedParent(parents, node)
  while (parent !== null && parent.kind === NodeKind.Paren) {
    node = parent
    parent = linkedParent(parents, node)
  }
  if (parent === null) {
    return ITERATOR_ELSEWHERE
  }
  if (parent.kind === NodeKind.VarDecl && parent.children[2] === node) {
    return ITERATOR_STORED
  }
  if (parent.kind === NodeKind.Binary && parent.text === "=" && parent.children[1] === node) {
    return ITERATOR_STORED
  }
  if (parent.kind === NodeKind.List) {
    const owner = linkedParent(parents, parent)
    const isArguments =
      owner !== null &&
      ((owner.kind === NodeKind.Call && owner.children[1] === parent) ||
        (owner.kind === NodeKind.New && owner.children[2] === parent))
    return isArguments ? ITERATOR_ARGUMENT : ITERATOR_ELSEWHERE
  }
  if (parent.kind === NodeKind.Return) {
    return ITERATOR_RETURNED
  }
  if (
    (parent.kind === NodeKind.Arrow || parent.kind === NodeKind.FunctionDecl) &&
    parent.children[3] === node
  ) {
    return ITERATOR_RETURNED // a concise body is its `return`
  }
  return ITERATOR_ELSEWHERE
}

// The reasons, one per place and one diagnostic code each (NL2358, NL2372-NL2374).
const ITERATOR_STORED: string =
  " cannot be stored: an iterator is not a value in this version, so a `Map` or `Set` is walked where it is, as the iterable of a `for...of`"
const ITERATOR_ARGUMENT: string =
  " cannot be passed as an argument: an iterator is not a value in this version, so pass the `Map` or `Set` itself and walk it in the callee with a `for...of`"
const ITERATOR_RETURNED: string =
  " cannot be returned: an iterator is not a value in this version, so return the `Map` or `Set` itself and walk it with a `for...of` where it is used"
const ITERATOR_ELSEWHERE: string =
  " can only be the iterable of a `for...of`, which walks the entries in insertion order: an iterator is not a value in this version"

/**
 * A `readonly` field may only be assigned by the constructor of the class that
 * declares it, through `this`, with a plain `=`.
 */
const assignableReadonly = (
  ctx: CheckContext,
  info: StructInfo,
  target: Node,
  receiverExpr: Node,
  op: string
): boolean => {
  const current = ctx.current
  if (current === null || current.role !== ROLE_CONSTRUCTOR || op !== "=") {
    return false
  }
  if (receiverExpr.kind !== NodeKind.This) {
    return false
  }
  if (info.field(target.text) === null) {
    return false
  }
  const owner = current.owner
  return owner !== null && owner === info
}

// ---- String members -----------------------------------------------------------------
//
// stage0's `src/checker/strings.ts` registers these in the member dispatch tables; with
// the central `switch` of D2 they sit beside the other receiver kinds. Every
// index is a **byte** offset, matching `.length`: a lexer walks bytes, and a
// code-point index would need a decode per access.

const STRING_METHODS: string =
  "charCodeAt, substring, slice, indexOf, includes, startsWith, endsWith, toUpperCase, toLowerCase"

const checkStringProperty = (ctx: CheckContext, expr: Node, receiver: i32): i32 => {
  if (expr.text === "length") {
    return ctx.numberType()
  }
  ctx.errorAtProperty(expr, `Unknown property \`${expr.text}\` on ${ctx.table.typeName(receiver)}`)
  return T_ERROR
}

export const checkIndexArgument = (ctx: CheckContext, arg: Node, scope: Scope, name: string): void => {
  const type = checkExpression(ctx, arg, scope, ctx.numberType())
  if (type !== T_ERROR && !isNumeric(type)) {
    ctx.error(arg, `\`${name}\` expects a number index, got ${ctx.table.typeName(type)}`)
  }
}

const checkStringArgument = (ctx: CheckContext, arg: Node, scope: Scope, name: string): void => {
  const type = checkExpression(ctx, arg, scope, T_STRING)
  if (type !== T_ERROR && type !== T_STRING) {
    // The wording `checkArgumentType` uses in `src/builtins.ts`, and stage0's
    // in stage0's `src/checker/builtins.ts`: one run for the code registry to derive a
    // rule from, and one sentence for a reader to recognise.
    ctx.error(arg, `\`${name}\` expects an argument of type string, got ${ctx.table.typeName(type)}`)
  }
}

/** The largest answer of `s.charCodeAt(i)`: a byte. */
const CHAR_CODE_TOP: i32 = 255

/**
 * The largest answer of a `Math` bit count, which src/checker/builtins.ts types as
 * `integer<0, top>`: 32 for `clz32`, `ctz32` and `popcount32`, which count the
 * bits of an `i32` or a `u32`; 64 for `clz64`, `ctz64` and `popcount64`, which
 * count those of an `i64` or a `u64`; -1 for any other member.
 *
 * @param member The member's name after `Math.`.
 * @returns The answer's top, or -1.
 */
export const bitCountTop = (member: string): i32 => {
  if (member === "clz32" || member === "ctz32" || member === "popcount32") {
    return 32
  }
  if (member === "clz64" || member === "ctz64" || member === "popcount64") {
    return 64
  }
  return -1
}

/**
 * The top of the range `[0, top]` a builtin call's answer is documented to
 * land in, or -1 for any other call. `s.charCodeAt(i)` answers the byte at `i`
 * (a `zext` of the `i8` it loads), `[0, 255]`, as "String methods" in
 * docs/LANGUAGE.md states and `String.fromCharCode`, its inverse on `c & 0xFF`,
 * relies on; `Math.clz32(x)` and the other bit counts count bits, `[0, 32]`
 * or `[0, 64]` (`bitCountTop`), and are typed `integer<0, top>` for it in
 * src/checker/builtins.ts. `charCodeAt` is not typed
 * `rangedOf(0, 255)` the same way: a ranged type reads as `i32`, which would
 * change its documented `number` result under the default number mode, so its
 * range lives only here. An operand is recorded as the
 * base it is read as (`readAsBase` in src/checker/expressions.ts), so the panic prover
 * reads the range here rather than through the node's type. A user function or
 * method of either name is not this, which `nodeCallees` and the receiver's
 * type say.
 */
export const builtinAnswerTop = (program: CheckedProgram, table: TypeTable, call: Node): i32 => {
  if (call.kind !== NodeKind.Call || program.nodeCallees[call.id] !== null) {
    return -1
  }
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Member || call.children[1].children.length !== 1) {
    return -1
  }
  const receiver = callee.children[0]
  const type = program.nodeTypes[receiver.id]
  if (callee.text === "charCodeAt" && type >= 0 && table.baseOf(type) === T_STRING) {
    return CHAR_CODE_TOP
  }
  const isMath = receiver.kind === NodeKind.Ident && receiver.text === "Math" && type < 0
  return isMath ? bitCountTop(callee.text) : -1
}

/**
 * `includes(x, from)`, on an array or a string: refused at `from`, because
 * `s.indexOf(sub, from) >= 0` already asks it of a string, from a byte offset,
 * and a loop from `from` asks it of an array. `instead` is that spelling.
 */
export const refuseIncludesFrom = (ctx: CheckContext, from: Node, instead: string): i32 =>
  ctx.errorType(from, `\`includes\` takes what to look for and no index to start from: ${instead}`)

/**
 * `s.toUpperCase()` or `s.toLowerCase()`, rewritten in place into the call of
 * the `nish/case` function `importCaseMethods` imported for it, with the
 * receiver as its argument. From here on it is an ordinary call: every walk
 * that asks whether a call allocates, retains its argument or can answer it
 * (as this one does where no byte changes) reads the function's own body.
 */
const checkCaseMethod = (ctx: CheckContext, call: Node, access: Node, args: Node): i32 => {
  if (!checkBuiltinArity(ctx, call, access.text, args, 0)) {
    return T_STRING
  }
  const local = stringMethodLocal(access.text)
  const sig = ctx.signature(local)
  if (sig === null) {
    return ctx.errorType(call, `internal: \`nish/case\` was not loaded for this \`${access.text}\` call`)
  }
  for (const imp of ctx.program.imports) {
    if (imp.localName === local) {
      imp.called = true
    }
  }
  const name = new Node(NodeKind.Ident, access.start, access.end)
  name.id = access.id
  name.text = local
  args.children = [access.children[0]]
  // The list now holds the receiver alone and spans it, so that `--emit-ts`
  // splices a rewritten receiver into the call and keeps the written `.name()`.
  args.start = access.children[0].start
  args.end = access.children[0].end
  call.children[0] = name
  // `s?.toUpperCase()`: the call is the chain's link once the member is gone.
  call.flags = call.flags | (access.flags & FLAG_OPTIONAL)
  ctx.program.gathered = true
  ctx.program.nodeCallees[call.id] = sig
  return T_STRING
}

/**
 * Undo `checkCaseMethod` in a generic body, which is checked once per
 * instantiation: `x.toUpperCase()` is a string's method for one type argument
 * and a class's own for another.
 */
export const restoreCaseMethodCall = (ctx: CheckContext, call: Node): void => {
  const name = call.children[0]
  const method = name.kind === NodeKind.Ident ? stringMethodOfLocal(name.text) : ""
  if (method === "") {
    return
  }
  const access = new Node(NodeKind.Member, name.start, name.end)
  access.id = name.id
  access.text = method
  access.flags = call.flags & FLAG_OPTIONAL
  access.children = [call.children[1].children[0]]
  const none: Node[] = []
  const args = call.children[1]
  args.children = none
  // The parser gives an empty list no span (`closeList`).
  args.start = 0
  args.end = 0
  call.children[0] = access
  call.flags = call.flags & ~FLAG_OPTIONAL
  const unbound: FunctionSig | null = null
  ctx.program.nodeCallees[call.id] = unbound
  ctx.program.gathered = true
}

const checkStringMethod = (ctx: CheckContext, call: Node, access: Node, args: Node, scope: Scope): i32 => {
  const name = access.text
  const count = args.children.length
  if (name === "charCodeAt") {
    if (checkBuiltinArity(ctx, call, "charCodeAt", args, 1)) {
      checkIndexArgument(ctx, args.children[0], scope, "charCodeAt")
    }
    return ctx.numberType()
  }
  if (name === "substring") {
    if (count === 0 || count > 2) {
      return ctx.errorType(call, `\`substring\` expects 1 or 2 arguments, got ${count}`)
    }
    for (const arg of args.children) {
      checkIndexArgument(ctx, arg, scope, "substring")
    }
    return T_STRING
  }
  if (name === "slice") {
    if (count === 0 || count > 2) {
      return ctx.errorType(call, `\`slice\` expects 1 or 2 arguments, got ${count}`)
    }
    for (const arg of args.children) {
      checkIndexArgument(ctx, arg, scope, "slice")
    }
    return T_STRING
  }
  if (name === "indexOf") {
    // The optional second argument is where the search starts, clamped into
    // `[0, s.length]` by the emitter as JavaScript does (`emitStringIndexOf`).
    if (count === 0 || count > 2) {
      return ctx.errorType(call, `\`indexOf\` expects 1 or 2 arguments, got ${count}`)
    }
    checkStringArgument(ctx, args.children[0], scope, "indexOf")
    if (count === 2) {
      checkIndexArgument(ctx, args.children[1], scope, "indexOf")
    }
    return ctx.numberType()
  }
  if (name === "includes" && count === 2) {
    return refuseIncludesFrom(
      ctx,
      args.children[1],
      "write `s.indexOf(sub, from) >= 0`, where `from` is a byte offset"
    )
  }
  if (name === "includes" || name === "startsWith" || name === "endsWith") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkStringArgument(ctx, args.children[0], scope, name)
    }
    return T_BOOL
  }
  if (isCaseMethod(name)) {
    return checkCaseMethod(ctx, call, access, args)
  }
  if (name === "toLocaleUpperCase" || name === "toLocaleLowerCase") {
    const plain = name === "toLocaleUpperCase" ? "toUpperCase" : "toLowerCase"
    ctx.errorAtProperty(
      access,
      `Unknown method \`${name}\` on string: Nish has no locale data (write \`${plain}()\`, which maps every string the same way in every locale)`
    )
    return T_ERROR
  }
  ctx.errorAtProperty(access, `Unknown method \`${name}\` on string (supported: ${STRING_METHODS})`)
  return T_ERROR
}
