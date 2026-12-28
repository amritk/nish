/**
 * WP50 stage 3: module storage (`docs/wp50-wasm-host.md` §5, `docs/LANGUAGE.md`
 * → "Module storage").
 *
 * A top-level `const sim = new Array<Sim>(4)`, or a typed-array `new`, is the
 * one piece of state a module keeps between calls: a static array, emitted as
 * two globals (`src/codegen/emit.ts` → `emitStorage`) and zero-filled by the loader, so
 * no code runs to build it. That is what makes it safe to read from a page
 * through `layout` (`src/interop/dts.ts`) and what lets a module that keeps it
 * still have no top-level code.
 *
 * The rules are the ones that keep its bytes where a page can find them:
 *
 * - **its length is a compile-time constant**, so the layout is a literal;
 * - **its element is pointer-free** — a scalar, an enum or a range whose zero is
 *   a member, a `HostHandle`, or an interface no class implements whose fields
 *   are all of these — so the zero fill is a value of the type;
 * - **it never moves and never resizes**: no method runs on it and its length
 *   is never assigned;
 * - **its name is never a value**, so nothing aliases it — the one exception
 *   is an argument lent to a parameter declared with a typed-array name, which
 *   has no `push`, `pop` or `length =`, or to a host function's buffer window
 *   (`lendsStorage`) — and **a record
 *   element is a place, not a value**: `sim[i].x` reads and writes a field,
 *   `sim[i] = v` and `sim[i] = sim[j]` copy a whole element, and nothing binds,
 *   passes or returns one. Under `--emit-ts` the storage is one `ArrayBuffer`
 *   and `sim[i]` an object of accessors over it, so a binding that held one
 *   would alias the buffer where the native build holds a copy.
 */

import { parameterSpelling } from "../../checker/checker"
import { CheckContext } from "../../checker/context"
import { dottedName, isAssignmentOperator, storesInlineElements, unwrapParens } from "../../codegen/util"
import { FLAG_ASYNC, Node, NodeKind, unwrapGrouping } from "../../syntax/nodes"
import { isCollectionStruct } from "../../checker/generics"
import {
  CheckedProgram,
  ConstInfo,
  FunctionSig,
  Instantiation,
  STRUCT_CLASS,
  STRUCT_INTERFACE,
  StructInfo,
  elementStride,
  inlineElementStruct,
} from "../../checker/program"
import { isWithRecordTemplate } from "../shm-window/window"
import { rewrittenArrayMethod } from "../../checker/std-modules"
import { T_BOOL, T_STRING, T_U8, TypeTable, isHostWindow, isNumeric } from "../../checker/types"

/** The most elements one storage may hold. */
const STORAGE_MAX_LENGTH: i32 = 16777216

/**
 * The most bytes one storage may span: 16,777,216 elements of the widest
 * number fit, and a record wide enough to pass it would otherwise reach a
 * data section the linker cannot write (wasm's is 32-bit) instead of a
 * diagnostic.
 */
const STORAGE_MAX_BYTES: i32 = 268435456

/**
 * Whether `init`, a top-level `const`'s initialiser, is a storage `new`:
 * `new Array<T>(n)` or `new Float32Array(n)` and the other typed arrays.
 */
export const isStorageNew = (init: Node, typedElement: i32): boolean => {
  const expr = unwrapGrouping(init)
  if (expr.kind !== NodeKind.New || expr.children[0].kind !== NodeKind.Ident) {
    return false
  }
  return expr.children[0].text === "Array" || typedElement >= 0
}

/**
 * The storage `new` itself, past any parentheses but not past an `e!`, which
 * leaves the initialiser a constant for `fold` to refuse.
 */
export const storageNewNode = (init: Node): Node => unwrapGrouping(init)

/**
 * Check `info`'s element and the shape of its length, and answer the length
 * expression for `foldConstant` to fold, or null once something is reported. Runs from `foldConstants`, once
 * every module has its signatures, because whether an interface is a record
 * (`implemented`) is known only then. Reports against the declaring module.
 */
export const checkStorage = (ctx: CheckContext, info: ConstInfo): Node | null => {
  const expr = storageNewNode(info.decl.children[2])
  const elemNode = expr.children[1].children.length > 0 ? expr.children[1].children[0] : expr
  const name = info.name
  const elem = info.storageElem
  const spelled = ctx.table.typeName(elem)
  if (rootClass(info.scope, ctx.table, elem) !== null) {
    info.root = true
    if (info.exported) {
      storageReport(
        ctx,
        info,
        info.decl,
        `Root storage \`${name}\` cannot be exported: the runtime moves the objects its elements point to between calls, so a page has no layout it could read; export a function that reads it instead`
      )
      return null
    }
  } else if (!checkStorageElement(ctx, info, elemNode, elem, spelled)) {
    return null
  }
  const args = expr.children[2]
  if (args.children.length !== 1 || !storageLengthShaped(info, args.children[0])) {
    storageReport(
      ctx,
      info,
      args.children.length === 1 ? args.children[0] : expr,
      `Module storage \`${name}\` needs a length known at compile time: a literal, a module constant, or arithmetic over them, because the page reads its layout from the type`
    )
    return null
  }
  return args.children[0]
}

/**
 * The length has folded to `value`; `integer` is false when it folded to
 * something other than an integer. Range-check it and record it.
 */
export const acceptStorageLength = (
  ctx: CheckContext,
  info: ConstInfo,
  lengthNode: Node,
  integer: boolean,
  value: i64
): void => {
  if (!integer) {
    storageReport(
      ctx,
      info,
      lengthNode,
      `Module storage \`${info.name}\` needs a length known at compile time: a literal, a module constant, or arithmetic over them, because the page reads its layout from the type`
    )
    return
  }
  if (value < toI64(1) || value > toI64(STORAGE_MAX_LENGTH)) {
    storageReport(
      ctx,
      info,
      lengthNode,
      `Module storage \`${info.name}\` has length ${value}; a storage holds from 1 to ${STORAGE_MAX_LENGTH} elements`
    )
    return
  }
  const stride = elementStride(ctx.program, ctx.table, info.storageElem)
  if (value * toI64(stride) > toI64(STORAGE_MAX_BYTES)) {
    storageReport(
      ctx,
      info,
      lengthNode,
      `Module storage \`${info.name}\` has length ${value} of ${stride}-byte elements; a storage holds from 1 to ${STORAGE_MAX_LENGTH} elements and at most ${STORAGE_MAX_BYTES} bytes`
    )
    return
  }
  info.intValue = value
}

const storageReport = (ctx: CheckContext, info: ConstInfo, node: Node, message: string): void => {
  ctx.sink.report(info.origin, node.start, node.end, message)
}

/**
 * Whether a length expression has the shape a constant folds from. Anything
 * else is refused here with the storage's own message, before the folder would
 * refuse it with a module constant's.
 */
const storageLengthShaped = (info: ConstInfo, expr: Node): boolean => {
  switch (expr.kind) {
    case NodeKind.Number:
      return true
    case NodeKind.Paren:
    case NodeKind.Unary:
      return expr.children.length === 1 && storageLengthShaped(info, expr.children[0])
    case NodeKind.Binary:
      return storageLengthShaped(info, expr.children[0]) && storageLengthShaped(info, expr.children[1])
    case NodeKind.Ident: {
      const scope = info.scope
      const target: ConstInfo | null = scope?.constant(expr.text) ?? null
      return target !== null && !target.storage
    }
    case NodeKind.Call: {
      // `wrappingMul(A, B)` under `nish:unsafe` is the one call a constant
      // folds; whether it is that import is the folder's to judge.
      const callee = expr.children[0]
      return callee.kind === NodeKind.Ident && callee.text.startsWith("wrapping")
    }
    default:
      return false
  }
}

/** What a storage element's check found: nothing wrong, an element with no type, a zero that is no value, or a type storage cannot hold. */
enum StorageFault {
  None = 0,
  Silent = 1,
  Zero = 2,
  Hold = 3,
  Nested = 4,
}

/**
 * Whether `elem` is a type whose zero fill is one of its values and holds no
 * pointer; reports against `at`, spelling the element `spelled`, when not.
 */
const checkStorageElement = (
  ctx: CheckContext,
  info: ConstInfo,
  at: Node,
  elem: i32,
  spelled: string
): boolean => {
  const table = ctx.table
  const fault = storageElementFault(ctx, info, elem)
  if (fault === StorageFault.None) {
    return true
  }
  if (fault !== StorageFault.Hold) {
    return storageFaultReport(ctx, info, at, fault, spelled)
  }
  const scope = info.scope
  const record: StructInfo | null = scope === null ? null : storageRecord(scope, table, elem)
  if (record === null) {
    return storageFaultReport(ctx, info, at, fault, spelled)
  }
  let bad = -1
  let inner = StorageFault.None
  let k = 0
  while (bad < 0 && k < record.fields.length) {
    inner = storageElementFault(ctx, info, record.fields[k].type)
    if (inner !== StorageFault.None) {
      bad = k
    }
    k = k + 1
  }
  if (bad < 0) {
    return true
  }
  const field = record.fields[bad]
  // A field that is itself a record is a pointer to it, so it is refused as nested.
  const nested =
    inner === StorageFault.Hold && scope !== null && inlineElementStruct(scope, table, field.type) !== null
  const label = `${spelled}.${field.name} (${table.typeName(field.type)})`
  return storageFaultReport(ctx, info, at, nested ? StorageFault.Nested : inner, label)
}

/**
 * The interface `elem` names when storage may lay it inline: one no class
 * implements, and, for an instantiation (`Cell<i32>`), one whose template no
 * generic class implements either, since `implements Cell<T>` reaches an
 * instantiation only when the class is instantiated, after this check.
 */
const storageRecord = (program: CheckedProgram, table: TypeTable, elem: i32): StructInfo | null => {
  const info = inlineElementStruct(program, table, elem)
  if (info === null) {
    return null
  }
  const instance = info.instance
  return instance !== null && instance.template.implemented ? null : info
}

/**
 * Check `info`'s element again once every body and instantiation is checked:
 * an interface element that gained an implementer after `checkStorage`
 * accepted it would be laid out as a pointer per slot. Refused with the
 * message `checkStorage` gives an implemented interface.
 */
export const recheckStorage = (ctx: CheckContext, info: ConstInfo): void => {
  const scope = info.scope
  const elem = info.storageElem
  if (info.root) {
    checkRootClosure(ctx, info)
    return
  }
  if (scope === null || storageElementFault(ctx, info, elem) !== StorageFault.Hold) {
    return
  }
  if (storageRecord(scope, ctx.table, elem) !== null) {
    return
  }
  const expr = storageNewNode(info.decl.children[2])
  const at = expr.children[1].children.length > 0 ? expr.children[1].children[0] : expr
  storageFaultReport(ctx, info, at, StorageFault.Hold, ctx.table.typeName(elem))
}

// ---- Root storage (WP55) -------------------------------------------------------

/**
 * The class `C` when `elem` is `C | null` and the storage is root storage
 * (`docs/wp55-persistent-root.md` §3), or null. `C` alone, an interface and a
 * record stay module storage, refused by NL2686 as before.
 */
const rootClass = (program: CheckedProgram | null, table: TypeTable, elem: i32): StructInfo | null => {
  if (program === null || elem < 0 || !table.isNullable(elem)) {
    return null
  }
  const inner = table.stripNull(elem)
  if (!table.isStruct(inner)) {
    return null
  }
  const info = program.structByType(inner)
  return info !== null && info.kind === STRUCT_CLASS ? info : null
}

/**
 * Walk everything `info`'s class can reach — every field, array element,
 * nullable and union variant, transitively — and refuse the first type the
 * runtime cannot trace, naming the path to it (§3.1). Runs once every body
 * and instantiation is checked, so whether an interface is implemented is
 * final.
 */
const checkRootClosure = (ctx: CheckContext, info: ConstInfo): void => {
  const scope = info.scope
  if (scope === null) {
    return
  }
  const seen: boolean[] = []
  const elem = ctx.table.stripNull(info.storageElem)
  const fault = rootFault(ctx, scope, seen, elem, ctx.table.sourceNameOf(elem))
  if (fault === "" || fault === "!") {
    return
  }
  storageReport(
    ctx,
    info,
    info.decl,
    `Root storage \`${info.name}\` cannot keep ${fault}: the runtime moves what a root reaches between calls, so everything it reaches is a number, a \`boolean\`, an enum, a string, an array, a class or a discriminated union of classes — never a \`Map\`, a \`Set\`, an interface a class implements, a \`Region\`, a \`Secret\`, a \`CPtr\`, a handle class or a C struct layout`
  )
}

/**
 * The first untraceable type under `type`, reached by `path`, as
 * `path (type)`; `""` when everything is traceable, `"!"` when a type that
 * was already reported (a poisoned class) stops the walk silently.
 */
const rootFault = (
  ctx: CheckContext,
  scope: CheckedProgram,
  seen: boolean[],
  type: i32,
  path: string
): string => {
  const table = ctx.table
  if (type < 0) {
    return "!"
  }
  while (seen.length <= type) {
    seen.push(false)
  }
  if (seen[type]) {
    return ""
  }
  seen[type] = true
  if (
    isNumeric(type) ||
    type === T_BOOL ||
    type === T_STRING ||
    table.isEnum(type) ||
    table.isEnumMemberType(type) ||
    table.isRanged(type) ||
    table.isHostHandle(type) ||
    table.isFnRef(type) ||
    table.isVector(type)
  ) {
    return ""
  }
  if (table.isNullable(type)) {
    return rootFault(ctx, scope, seen, table.stripNull(type), path)
  }
  if (table.isArray(type)) {
    return rootFault(ctx, scope, seen, table.refOf(type), `${path}[]`)
  }
  if (table.isUnion(type)) {
    for (const variant of table.variantsOf(type)) {
      const fault = rootFault(ctx, scope, seen, variant, path)
      if (fault !== "") {
        return fault
      }
    }
    return ""
  }
  const spelled = `${path} (${table.typeName(type)})`
  if (!table.isStruct(type) || table.isSecret(type)) {
    return spelled
  }
  const struct = scope.structByType(type)
  if (struct === null) {
    return spelled
  }
  if (struct.poisoned) {
    return "!"
  }
  if (
    isCollectionStruct(struct) ||
    struct.handle ||
    struct.layout ||
    (struct.kind === STRUCT_INTERFACE && struct.implemented)
  ) {
    return spelled
  }
  for (const field of struct.fields) {
    const fault = rootFault(ctx, scope, seen, field.type, `${path}.${field.name}`)
    if (fault !== "") {
      return fault
    }
  }
  return ""
}

/** What is wrong with `elem` as a storage element or a record field, never looking inside a record. */
const storageElementFault = (ctx: CheckContext, info: ConstInfo, elem: i32): StorageFault => {
  const table = ctx.table
  if (elem < 0) {
    return StorageFault.Silent
  }
  if (isNumeric(elem) || elem === T_BOOL || table.isHostHandle(elem)) {
    return StorageFault.None
  }
  if (table.isEnum(elem) || table.isEnumMemberType(elem) || table.isRanged(elem)) {
    return storageZeroIsMember(ctx, info, elem) ? StorageFault.None : StorageFault.Zero
  }
  return StorageFault.Hold
}

/** Report `fault` for the element spelled `spelled`, and answer false. */
const storageFaultReport = (
  ctx: CheckContext,
  info: ConstInfo,
  at: Node,
  fault: StorageFault,
  spelled: string
): boolean => {
  if (fault === StorageFault.Zero) {
    storageReport(
      ctx,
      info,
      at,
      `Module storage \`${info.name}\` is zero-filled, and 0 is not a value of ${spelled}; give the type a zero member, or store the number and convert it where it is read`
    )
  } else if (fault === StorageFault.Nested) {
    storageReport(
      ctx,
      info,
      at,
      `Module storage \`${info.name}\` cannot hold ${spelled}: a record field that is itself a record is a pointer to it, and storage holds no pointer; spell the inner fields on the outer record`
    )
  } else if (fault === StorageFault.Hold) {
    storageReport(
      ctx,
      info,
      at,
      `Module storage \`${info.name}\` cannot hold ${spelled}: its bytes are zero-filled where a page can read them, so an element is a number, a \`boolean\`, an enum or range whose zero is a member, a \`HostHandle\`, or an interface no class implements whose fields are all of these — never a string, an array, a class, a \`Map\` or a \`| null\``
    )
  }
  return false
}

/** Whether 0 is a value of the enum, member type or range `elem`. */
const storageZeroIsMember = (ctx: CheckContext, info: ConstInfo, elem: i32): boolean => {
  const table = ctx.table
  if (table.isRanged(elem)) {
    return table.rangeLo(elem) <= 0 && table.rangeHi(elem) >= 0
  }
  if (table.isEnumMemberType(elem)) {
    return table.memberValue(elem) === 0
  }
  const scope = info.scope
  if (scope === null) {
    return false
  }
  for (const e of scope.enumList) {
    if (e.type === elem) {
      for (const value of e.memberValues) {
        if (value === 0) {
          return true
        }
      }
      return false
    }
  }
  return false
}

// ---- Uses --------------------------------------------------------------------------

/** The storage `expr` names, or null: a bare identifier bound to module storage. */
const storageNamed = (ctx: CheckContext, expr: Node): ConstInfo | null => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return null
  }
  const constant = ctx.program.nodeConstants[e.id]
  return constant !== null && constant.storage ? constant : null
}

/** The storage `expr` is an element of (`sim[i]`), or null. */
const storageElementOf = (ctx: CheckContext, expr: Node): ConstInfo | null => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Index) {
    return null
  }
  return storageNamed(ctx, e.children[0])
}

/** Whether `info`'s element is a record (an inline interface) rather than a scalar. */
const storageHoldsRecords = (ctx: CheckContext, info: ConstInfo): boolean =>
  ctx.table.isStruct(info.storageElem)

/**
 * The use rules, over one function body (or the entry's top-level code). Each
 * refusal is reported once, at the use; the walk goes on, so every bad use of
 * the body is reported in one run.
 */
export const checkStorageUses = (ctx: CheckContext, node: Node): void => {
  switch (node.kind) {
    case NodeKind.Ident: {
      const info = storageNamed(ctx, node)
      if (info !== null) {
        ctx.error(
          node,
          `Module storage \`${info.name}\` is a place, not a value: index it (\`${info.name}[i]\`) or read \`${info.name}.length\`, lend it only to a parameter declared \`u8[]\`, \`Int32Array\`, \`Float32Array\`, \`Float64Array\` or \`BigInt64Array\` or to a host function's buffer window, and never alias, return or store the array itself`
        )
      }
      return
    }
    case NodeKind.Index: {
      const info = storageNamed(ctx, node.children[0])
      if (info === null) {
        break
      }
      checkStorageUses(ctx, node.children[1])
      if (storageHoldsRecords(ctx, info)) {
        refuseElementValue(ctx, info, node)
      }
      return
    }
    case NodeKind.Member: {
      const info = storageNamed(ctx, node.children[0])
      if (info !== null) {
        if (node.text !== "length") {
          refuseMethod(ctx, info, node, node.text)
        }
        return
      }
      if (storageElementOf(ctx, node.children[0]) !== null) {
        // `sim[i].x`: a field of a place, read or written.
        checkStorageUses(ctx, unwrapParens(node.children[0]).children[1])
        return
      }
      break
    }
    case NodeKind.Call: {
      checkStorageCall(ctx, node)
      return
    }
    case NodeKind.Binary: {
      if (isAssignmentOperator(node.text)) {
        checkStorageAssignment(ctx, node)
        return
      }
      break
    }
    case NodeKind.ForOf: {
      const info = storageNamed(ctx, node.children[1])
      if (info !== null && storageHoldsRecords(ctx, info)) {
        ctx.error(
          node.children[1],
          `\`for (const p of ${info.name})\` would bind an element of module storage \`${info.name}\`, which is a place, not a value: loop over the index and use \`${info.name}[i].field\``
        )
        checkStorageUses(ctx, node.children[0])
        checkStorageUses(ctx, node.children[2])
        return
      }
      if (info !== null) {
        checkStorageUses(ctx, node.children[0])
        checkStorageUses(ctx, node.children[2])
        return
      }
      break
    }
    default:
      break
  }
  for (const child of node.children) {
    checkStorageUses(ctx, child)
  }
}

/**
 * Refuse `S.length = n` on module storage with its own message, ahead of the
 * array rule that would point at `push`, which storage refuses too. Called by
 * the assignment check once it has typed the receiver; true when it reported.
 */
export const refuseStorageLength = (ctx: CheckContext, target: Node): boolean => {
  const info = storageNamed(ctx, target.children[0])
  if (info === null) {
    return false
  }
  refuseMethod(ctx, info, target, "length =")
  return true
}

const refuseElementValue = (ctx: CheckContext, info: ConstInfo, node: Node): void => {
  ctx.error(
    node,
    `An element of module storage \`${info.name}\` is a place, not a value: read and write its fields (\`${info.name}[i].x\`) or copy a whole element with \`${info.name}[i] = ${info.name}[j]\`, and never bind, return or store \`${info.name}[i]\` itself`
  )
}

const refuseMethod = (ctx: CheckContext, info: ConstInfo, node: Node, method: string): void => {
  ctx.error(
    node,
    `Module storage \`${info.name}\` has a fixed length and a fixed place, so \`${info.name}.${method}\` is not available: index it, and keep a count beside it for the slots in use`
  )
}

const checkStorageCall = (ctx: CheckContext, call: Node): void => {
  const callee = call.children[0]
  const args = call.children[1]
  const withRecord = withRecordInstance(ctx, call)
  if (withRecord !== null) {
    checkWithRecordReader(ctx, withRecord, args)
  }
  let pushesCopy = false
  const method =
    callee.kind === NodeKind.Ident && args.children.length > 0 ? rewrittenArrayMethod(callee.text) : ""
  if (method !== "") {
    // `xs.sort(cmp)`, `xs.map(f)` and the rest were rewritten to a std
    // template called on `xs` (`arrays.ts`).
    const sorted = storageNamed(ctx, args.children[0])
    if (sorted !== null) {
      refuseMethod(ctx, sorted, callee, method)
      return
    }
  }
  if (callee.kind === NodeKind.Member) {
    const info = storageNamed(ctx, callee.children[0])
    if (info !== null) {
      refuseMethod(ctx, info, callee, callee.text)
      for (const arg of args.children) {
        checkStorageUses(ctx, arg)
      }
      return
    }
    // `out.push(sim[i])` onto an array of inline records copies the element.
    pushesCopy = callee.text === "push" && storesInlineElements(ctx.program, ctx.table, callee.children[0])
  }
  checkStorageUses(ctx, callee)
  for (let i = 0; i < args.children.length; i++) {
    const arg = args.children[i]
    if (lendsStorage(ctx, call, i, arg)) {
      continue
    }
    const info = storageElementOf(ctx, arg)
    if (info !== null && storageHoldsRecords(ctx, info)) {
      checkStorageUses(ctx, unwrapParens(arg).children[1])
      if (!pushesCopy) {
        ctx.error(
          arg,
          `An element of module storage \`${info.name}\` cannot be passed as an argument: it is a place, not a value; pass the index, or the fields the callee needs`
        )
      }
      continue
    }
    checkStorageUses(ctx, arg)
  }
}

/** The instance of `nish/sqlite`'s `Cursor.withRecord` `call` is bound to, or null. */
const withRecordInstance = (ctx: CheckContext, call: Node): Instantiation | null => {
  const sig = ctx.program.nodeCallees[call.id]
  if (sig === null) {
    return null
  }
  const instance = sig.instance
  if (instance === null) {
    return null
  }
  const template = instance.template
  return template !== null && isWithRecordTemplate(template) ? instance : null
}

/** NL2842, for the view a reader is lent, which `what` names. */
const recordViewMessage = (what: string): string =>
  `The record view ${what} is lent only while the reader runs: \`withRecord\` empties it when the reader returns, so the reader, an arrow written in place or a top-level function named by reference, and each function or method it lends the view on to, only indexes it, reads its \`length\`, loops over it, calls a method that reads it, copies it (\`slice\`, \`String.fromBytes\`) or lends it on the same way — never binds, returns, stores or captures it in a nested arrow, passes it elsewhere, or is \`async\`; copy the bytes it needs with \`slice\`, or use \`Cursor.record\``

/**
 * The view `Cursor.withRecord` lends its reader is the row's record in place,
 * emptied when the reader returns, so the reader may only read it there
 * (`lentViewStays`). The reader is `args`'s one argument: an arrow written in
 * place (a local function reference was written as one), checked through its
 * body, or a top-level function named by reference, checked through its
 * parameter as a function the view is lent on to. Any other value (a
 * parameter, a field, a call's answer) has a body the checker cannot see from
 * here, so it is refused: a generic wrapper that forwards its own `fn` would
 * otherwise hand `withRecord` a reader no check ever reached.
 */
const checkWithRecordReader = (ctx: CheckContext, instance: Instantiation, args: Node): void => {
  if (args.children.length !== 1) {
    return
  }
  const reader = unwrapParens(args.children[0])
  if (reader.kind === NodeKind.Arrow) {
    if (reader.children[1].children.length !== 1) {
      return
    }
    const param = reader.children[1].children[0]
    const name = param.children[0].text
    if (!lentViewStays(ctx, reader, name)) {
      ctx.error(param, recordViewMessage(`\`${name}\``))
    }
    return
  }
  // The function the call bound `withRecord`'s `fn` to, never a lookup by
  // name: a local reference spelled like a top-level function is passed as an
  // arrow that calls it, and a forwarded parameter as the caller's arrow.
  const template = instance.template
  let bound: FunctionSig | null = null
  if (template !== null && template.decl.children[1].children.length === 1) {
    bound = instance.functionBindings.get(template.decl.children[1].children[0].children[0].text)
  }
  if (bound === null || bound.decl.kind !== NodeKind.FunctionDecl || bound.paramNames.length !== 1) {
    const shown = reader.kind === NodeKind.Ident ? reader.text : dottedName(reader)
    ctx.error(reader, recordViewMessage(shown !== "" ? `passed to \`${shown}\`` : "passed to this reader"))
    return
  }
  const queue = new LendQueue(true)
  queue.add(bound, bound.paramNames[0])
  if (!lentQueueStays(ctx, queue)) {
    ctx.error(reader, recordViewMessage(`\`${bound.paramNames[0]}\` of \`${bound.sourceName}\``))
  }
}

/**
 * Whether argument `i`, `arg`, lends scalar module storage to a parameter
 * that cannot move it: one declared with a typed-array name (`Int32Array`,
 * `Float32Array`, ...) that the callee only reads and writes in place
 * (`lentParamStays`), or a host function's buffer window, which the page
 * reads in place. Either reaches the static elements through the storage's
 * own header, so the storage still never moves; a record element stays a
 * place and is never lent. A typed-array parameter the callee lets go is
 * refused here, at the argument, and answers true so the use is reported once.
 */
const lendsStorage = (ctx: CheckContext, call: Node, i: i32, arg: Node): boolean => {
  const callee = call.children[0]
  const info = storageNamed(ctx, unwrapParens(arg))
  if (info === null || storageHoldsRecords(ctx, info) || callee.kind !== NodeKind.Ident) {
    return false
  }
  // The function the checker bound this call to, never a lookup by name: a
  // parameter, local or function value spelled like a declared function shadows
  // it, and a call through a value is no lend (`nodeCallees` holds no sig).
  const sig = ctx.program.nodeCallees[call.id]
  if (sig === null || i >= sig.paramNames.length) {
    return false
  }
  const origin = sig.origin
  if (origin !== null && origin.host) {
    return isHostWindow(ctx.table, sig.paramTypes[i])
  }
  if (!lendableParameter(ctx, sig, i)) {
    return false
  }
  const name = sig.paramNames[i]
  if (!lentParamStays(ctx, sig, name)) {
    ctx.error(
      arg,
      `Module storage \`${info.name}\` cannot be lent to \`${callee.text}\`, which lets its parameter \`${name}\` go further than indexing: storage keeps its length, so a callee it is lent to only indexes the parameter, reads its \`length\`, loops over it, calls a method that reads it, or lends it on the same way — never passes it elsewhere, binds, returns or stores it, where it could be spelled \`T[]\` and resized`
    )
  }
  return true
}

/**
 * Whether parameter `at` of `sig` can take lent storage at all: one spelled
 * with a typed-array name, or a byte array (`u8[]`, `readonly u8[]`), which
 * has no such name (`Uint8Array` is not spelled) and which `nish/host/text`
 * writes through. Neither may be resized, rebound or let go:
 * `lentParamStays` judges the body, and refuses `length =` for the byte array
 * no spelling stops.
 */
const lendableParameter = (ctx: CheckContext, sig: FunctionSig, at: i32): boolean => {
  const type = sig.paramTypes[at]
  if (ctx.table.isArray(type) && ctx.table.refOf(type) === T_U8) {
    return true
  }
  return parameterSpelling(ctx, sig, sig.paramNames[at]) !== ""
}

/** How many parameters `lentParamStays` follows a lent array through before it gives up. */
const LEND_DEPTH: i32 = 8

/**
 * The parameters a lent array reaches, in the order `lentParamStays` judges
 * them: a lend on to a function of the same module appends its parameter
 * rather than recursing into it, so the walk is one loop with no cycle through
 * the call graph, and a parameter already listed is not listed again.
 */
class LendQueue {
  sigs: FunctionSig[]
  names: string[]
  /**
   * Whether the array is a `withRecord` view (`lentViewStays`), which a method
   * may take too and which no function it reaches may capture or answer later.
   */
  view: boolean

  constructor(view: boolean) {
    this.sigs = []
    this.names = []
    this.view = view
  }

  /** Appends `name` of `sig` unless it is listed already. */
  add(sig: FunctionSig, name: string): void {
    let k = 0
    while (k < this.sigs.length && k < this.names.length) {
      if (this.sigs[k] === sig && this.names[k] === name) {
        return
      }
      k = k + 1
    }
    this.sigs.push(sig)
    this.names.push(name)
  }
}

/**
 * Whether `method` of a typed array answers something other than the array
 * itself, so calling it on a lent parameter lets nothing escape.
 */
const lendSafeMethod = (method: string): boolean =>
  method === "at" ||
  method === "every" ||
  method === "filter" ||
  method === "find" ||
  method === "findIndex" ||
  method === "forEach" ||
  method === "includes" ||
  method === "indexOf" ||
  method === "join" ||
  method === "lastIndexOf" ||
  method === "map" ||
  method === "reduce" ||
  method === "slice" ||
  method === "some"

/** Whether `method` works in place and answers the array itself, safe only where that answer is dropped. */
const lendInPlaceMethod = (method: string): boolean =>
  method === "copyWithin" || method === "fill" || method === "reverse" || method === "sort"

/**
 * Whether `sig`'s body uses its parameter `name` only in place, and so does
 * every parameter of the same module it lends the array on to: a typed-array
 * spelling forbids `push`, `pop` and `length =` on that binding, but the value
 * can still flow to a `T[]` binding (an argument, a `const`, a return), whose
 * spelling allows them and would resize module storage through its static
 * header (WP50 §5.1). A name the body shadows is judged by every use of it,
 * which refuses more than it must and never less.
 */
const lentParamStays = (ctx: CheckContext, sig: FunctionSig, name: string): boolean => {
  const queue = new LendQueue(false)
  queue.add(sig, name)
  return lentQueueStays(ctx, queue)
}

/** Whether every parameter `queue` lists, and each it lends on to, keeps the array in place. */
const lentQueueStays = (ctx: CheckContext, queue: LendQueue): boolean => {
  let k = 0
  while (k < queue.sigs.length && k < queue.names.length) {
    const next = queue.sigs[k]
    const decl = next.decl
    const kind = decl.kind
    const home = homeContext(ctx, next)
    const shaped = kind === NodeKind.FunctionDecl || (queue.view && kind === NodeKind.Method)
    if (k >= LEND_DEPTH || home === null || !shaped || decl.children.length < 4) {
      return false
    }
    const name = queue.names[k]
    const body = decl.children[3]
    if (queue.view && ((decl.flags & FLAG_ASYNC) !== 0 || capturedByArrow(body, name))) {
      return false
    }
    if (!lentUsesStay(ctx, home, decl, name, body, null, null, null, queue)) {
      return false
    }
    k = k + 1
  }
  return true
}

/**
 * Whether the reader `arrow` passed to `nish/sqlite`'s `Cursor.withRecord`
 * keeps the view it is lent, its parameter `name`, in place, by the rules a
 * lent typed-array parameter keeps (`lentParamStays`), and further: neither
 * it nor a function it lends the view on to is `async` or mentions the view
 * in a nested arrow, since the view is emptied, and its bytes may move, once
 * the reader returns. A method of the reader's module may take the view on.
 */
const lentViewStays = (ctx: CheckContext, arrow: Node, name: string): boolean => {
  const body = arrow.children[3]
  if ((arrow.flags & FLAG_ASYNC) !== 0 || capturedByArrow(body, name)) {
    return false
  }
  const queue = new LendQueue(true)
  return lentUsesStay(ctx, ctx, arrow, name, body, null, null, null, queue) && lentQueueStays(ctx, queue)
}

/** Whether `name` is mentioned inside an arrow nested in `node`, a function's body. */
const capturedByArrow = (node: Node, name: string): boolean => {
  if (node.kind === NodeKind.Arrow) {
    return lendNameMentioned(node, name, null)
  }
  for (const child of node.children) {
    if (capturedByArrow(child, name)) {
      return true
    }
  }
  return false
}

/**
 * `lentParamStays` over `node`, whose three nearest ancestors are `parent`,
 * `grand` and `great` (null past the body): a use is judged by those alone.
 */
const lentUsesStay = (
  ctx: CheckContext,
  home: CheckContext,
  decl: Node,
  name: string,
  node: Node,
  parent: Node | null,
  grand: Node | null,
  great: Node | null,
  queue: LendQueue
): boolean => {
  if (node.kind === NodeKind.Ident && node.text === name) {
    return lentUseStays(ctx, home, decl, node, parent, grand, great, queue)
  }
  for (const child of node.children) {
    if (!lentUsesStay(ctx, home, decl, name, child, node, parent, grand, queue)) {
      return false
    }
  }
  return true
}

/** Whether one reference to a lent parameter, under `parent`, `grand` and `great`, keeps it in place. */
const lentUseStays = (
  ctx: CheckContext,
  home: CheckContext,
  decl: Node,
  use: Node,
  parent: Node | null,
  grand: Node | null,
  great: Node | null,
  queue: LendQueue
): boolean => {
  if (parent === null) {
    return false
  }
  if (parent.kind === NodeKind.Index) {
    return parent.children[0] === use
  }
  if (parent.kind === NodeKind.ForOf) {
    return parent.children[1] === use
  }
  if (parent.kind === NodeKind.Member) {
    if (parent.children[0] !== use) {
      return false
    }
    if (parent.text === "length") {
      // Read, never written: `xs.length = n` and `xs.length++` resize an
      // array parameter that no typed-array name stops.
      return !lengthWritten(parent, grand)
    }
    if (lendSafeMethod(parent.text)) {
      return true
    }
    // `xs.fill(0);` as a statement: its answer, the array itself, is dropped.
    return (
      lendInPlaceMethod(parent.text) &&
      grand !== null &&
      grand.kind === NodeKind.Call &&
      grand.children[0] === parent &&
      great !== null &&
      great.kind === NodeKind.ExprStmt
    )
  }
  if (
    parent.kind === NodeKind.List &&
    grand !== null &&
    grand.kind === NodeKind.Call &&
    grand.children[1] === parent
  ) {
    // `xs.slice(0, 2)` or `xs.sort(cmp)` in a body checked before this lend
    // was rewritten in place to a std template called on `xs` (`arrays.ts`):
    // judged as the method it was written as, so declaration order is moot.
    const callee = grand.children[0]
    const method =
      callee.kind === NodeKind.Ident && parent.children[0] === use ? rewrittenArrayMethod(callee.text) : ""
    if (method !== "") {
      return (
        lendSafeMethod(method) ||
        (lendInPlaceMethod(method) && great !== null && great.kind === NodeKind.ExprStmt)
      )
    }
    // `String.fromBytes(xs, start, end)` copies the bytes into a new string.
    return copiesBytes(grand, parent, use) || lentOnStays(ctx, home, decl, grand, use, queue)
  }
  return false
}

/**
 * Whether a view passed to a method, `rec.decode(view)`, may stay in place: the
 * method the checker bound the call to in `home`, a declared method of a class
 * (never an interface's, which any implementer answers), with the view at a
 * byte-array parameter, joins `queue`. A call `home` has not bound yet, in a
 * body it has not checked, is refused, which refuses more than it must and
 * never less.
 */
const lentToMethodStays = (home: CheckContext, call: Node, use: Node, queue: LendQueue): boolean => {
  const next = home.program.nodeCallees[call.id]
  const arg = call.children[1].children.indexOf(use)
  if (next === null || next.owner === null || next.decl.kind !== NodeKind.Method || arg < 0) {
    return false
  }
  // A method's signature lists its receiver first, as `this`.
  const at = next.paramNames.length > 0 && next.paramNames[0] === "this" ? arg + 1 : arg
  if (at >= next.paramNames.length || !lendableParameter(home, next, at)) {
    return false
  }
  queue.add(next, next.paramNames[at])
  return true
}

/** Whether `member`, a `.length` under `grand`, is the target of an assignment or `++`/`--`. */
const lengthWritten = (member: Node, grand: Node | null): boolean => {
  if (grand === null) {
    return false
  }
  if (grand.kind === NodeKind.Binary) {
    return isAssignmentOperator(grand.text) && grand.children[0] === member
  }
  return grand.kind === NodeKind.Unary && (grand.text === "++" || grand.text === "--")
}

/** Whether `use` is the bytes argument, in `args`, of `call`, a `String.fromBytes`. */
const copiesBytes = (call: Node, args: Node, use: Node): boolean =>
  dottedName(call.children[0]) === "String.fromBytes" && args.children.length > 0 && args.children[0] === use

/**
 * Whether `decl`, a function, mentions `name` anywhere but as the callee of a
 * direct call or as its own name: a parameter, a local, a binding pattern or a
 * value use of it. Such a name may stand for something other than the module's
 * function of that name, so a call through it is never judged a lend; this
 * refuses more than it must and never less.
 */
const lendCalleeShadowed = (decl: Node, name: string): boolean => {
  for (let k = 1; k < decl.children.length; k++) {
    if (lendNameMentioned(decl.children[k], name, null)) {
      return true
    }
  }
  return false
}

/** `lendCalleeShadowed` below `decl`'s name: `node`, whose parent is `parent`. */
const lendNameMentioned = (node: Node, name: string, parent: Node | null): boolean => {
  if (node.kind === NodeKind.Ident && node.text === name) {
    return parent === null || parent.kind !== NodeKind.Call || parent.children[0] !== node
  }
  if (node.text === name && node.kind !== NodeKind.Call && node.kind !== NodeKind.Member) {
    return true
  }
  for (const child of node.children) {
    if (lendNameMentioned(child, name, node)) {
      return true
    }
  }
  return false
}

/** The context of the module that defines `sig`, or `null`. */
const homeContext = (ctx: CheckContext, sig: FunctionSig): CheckContext | null => {
  if (sig.definedIn(ctx.source)) {
    return ctx
  }
  for (const peer of ctx.peers) {
    if (sig.definedIn(peer.source)) {
      return peer
    }
  }
  return null
}

/**
 * Whether a lent parameter passed on as an argument of `call` may stay in
 * place: to a host function's buffer window, or to a typed-array parameter of
 * another function, which joins `queue` to be judged in turn. `call` sits in
 * `sig`'s body, so its callee is resolved in the scope of `sig`'s module,
 * which a std function lending on (`ringSize` to `ringCapacity`) needs.
 */
const lentOnStays = (
  ctx: CheckContext,
  home: CheckContext,
  decl: Node,
  call: Node,
  use: Node,
  queue: LendQueue
): boolean => {
  const callee = call.children[0]
  if (queue.view && callee.kind === NodeKind.Member) {
    return lentToMethodStays(home, call, use, queue)
  }
  if (callee.kind !== NodeKind.Ident || lendCalleeShadowed(decl, callee.text)) {
    return false
  }
  // Resolved by name in `sig`'s module, whose body may not be checked yet; a
  // name `sig` binds itself (a parameter, a local, a function value) was
  // refused just above, so the name can only reach a declared function.
  // A function the `optional-params` feature put wrappers in front of may be
  // reached through one whose default reads the buffer (`src/features/compat/defaults.ts`).
  const next = home.signature(callee.text)
  if (next === null || home.defaultImpls.indexOf(next.decl) >= 0) {
    return false
  }
  const at = call.children[1].children.indexOf(use)
  if (at < 0 || at >= next.paramNames.length) {
    return false
  }
  const origin = next.origin
  if (origin !== null && origin.host) {
    return isHostWindow(ctx.table, next.paramTypes[at])
  }
  if (!lendableParameter(ctx, next, at)) {
    return false
  }
  queue.add(next, next.paramNames[at])
  return true
}

const checkStorageAssignment = (ctx: CheckContext, node: Node): void => {
  const lhs = unwrapParens(node.children[0])
  const rhs = node.children[1]
  if (lhs.kind === NodeKind.Member && lhs.text === "length") {
    const info = storageNamed(ctx, lhs.children[0])
    if (info !== null) {
      // `refuseStorageLength` reported it while the assignment was checked.
      checkStorageUses(ctx, rhs)
      return
    }
  }
  const target = storageElementOf(ctx, lhs)
  const inlineTarget =
    lhs.kind === NodeKind.Index && storesInlineElements(ctx.program, ctx.table, lhs.children[0])
  if (target !== null) {
    // `sim[i] = v`, `sim[i] = sim[j]` or `sim[i] += 1`: the target is a place.
    checkStorageUses(ctx, lhs.children[1])
  } else {
    checkStorageUses(ctx, lhs)
  }
  const source = storageElementOf(ctx, rhs)
  if (
    source !== null &&
    storageHoldsRecords(ctx, source) &&
    node.text === "=" &&
    (target !== null || inlineTarget)
  ) {
    // A whole-element copy into storage or into another array of inline records.
    checkStorageUses(ctx, unwrapParens(rhs).children[1])
    return
  }
  checkStorageUses(ctx, rhs)
}
