// Arrays for stage1 (stage0's `src/checker/arrays.ts`, docs/wp14-selfhost.md milestone
// S3, pass 2): literals, indexing, `length`, the six methods, `new Array<T>`
// and element assignment.

import {
  containerMessage as secretContainerMessage,
  indexMessage as secretIndexMessage,
  namesSecret,
} from "../features/secret/secret"
import { rejectStored } from "../features/dyn/refuse"
import { rejectForeignPointer, rejectLayoutElement, resolveType, typedArrayElement } from "./annotations"
import { checkBuiltinArity, isArgvExpression, requireStatementPosition } from "./builtins"
import { CheckContext } from "./context"
import {
  checkBitwiseAssignOperands,
  checkExpression,
  isBitwiseCompound,
  holdsMember,
  mixedMemberMessage,
  refuseNarrowingStore,
  unproven,
  WANT_INFERRED,
} from "./expressions"
import { isArrayWriteMethod, storesInlineElements, unwrapParens } from "../codegen/util"
import {
  checkGenericCallBound,
  genericCallSpelling,
  indexOfName,
  isCollectionStruct,
  isContextualLiteral,
  isMapOwner,
  REDUCE_ACCUMULATOR,
  reduceAccumulatorText,
} from "./generics"
import { checkIndexArgument, isGlobalMapType, mapReadSpelling, refuseIncludesFrom } from "./members"
import {
  FLAG_GATHERED,
  FLAG_OPTIONAL,
  FLAG_USING,
  isPatternReceiverName,
  Node,
  NodeKind,
} from "../syntax/nodes"
import { isResultConstructor } from "./result"
import { StringMap, StringSet } from "../support/map"
import { crossesByCopy, parallelRole } from "../features/parallel/parallel"
import {
  capturedReads,
  CheckedProgram,
  inlineElementStruct,
  Instantiation,
  PAR_FROM,
  PAR_MAP_NEW,
  PAR_SPAWN,
  StructInfo,
} from "./program"
import {
  arrayMethodLocal,
  arrayMethodOfLocal,
  arrayMethodTemplate,
  arrayMethodTemplateCount,
  collectionForEachLocal,
  ERROR_NEW_LOCAL,
  FAILURE_FIND_CAUSE_LOCAL,
  FAILURE_WITH_CONTEXT_LOCAL,
  FAILURE_WITH_TIME_LOCAL,
  FAILURE_WRAP_LOCAL,
  FIND_SCALAR,
  FOR_EACH_ELEMENT,
  FOR_EACH_ENTRY,
  FOR_EACH_VALUE,
  isSortModule,
  RESULT_CONTEXT_LOCAL,
  rewrittenArrayMethod,
  SORT_LOCAL,
} from "./std-modules"
import { zeroFilledReferenceMessage } from "../features/fnrefs/fnrefs"
import { Local, Scope, sourceLocal, STORAGE_PARAM } from "./symbols"
import { isNumeric, T_BOOL, T_ERROR, T_F64, T_I32, T_I64, T_STRING, T_VOID, TypeTable } from "./types"

/** The method set, in the order the "supported:" message lists them. */
const ARRAY_METHODS: string =
  "push, pop, indexOf, includes, join, set, fill, sort, map, filter, some, every, find, findIndex, forEach, reduce, slice"

/**
 * `[a, b]`. An empty literal takes its type from context, since there is
 * nothing to read. An element's proof does not become the element type
 * (#234): `[r]` inside `if (r.ok)` is a `Result<T, E>[]`, since anything
 * pushed later is checked against that type.
 */
export const checkArrayLiteral = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  if (expr.children.length === 0) {
    if (want < 0 || !ctx.table.isArray(want)) {
      return ctx.errorType(
        expr,
        "Empty array literal needs a type annotation, e.g. `const xs: number[] = []`"
      )
    }
    return want
  }
  // With no array type to read, the element type is inferred, which keeps an
  // enum member type as an unannotated `let` does: `[a]` is a `Kind.Array[]`.
  const hint = want >= 0 && ctx.table.isArray(want) ? ctx.table.refOf(want) : WANT_INFERRED
  let elem = -1
  // `nish:secret`: the first element that holds a `Secret`, refused after the
  // loop so the message is built once (an element outlives its function).
  let secretAt: Node | null = null
  let secretType = -1
  for (const element of expr.children) {
    const checked = unproven(ctx, checkExpression(ctx, element, scope, hint))
    // A smaller union enters the element union as the same pointer, as it
    // enters every other sink of that union (`unionWithin`).
    const type = hint >= 0 && ctx.table.unionWithin(checked, hint) ? hint : checked
    if (type === T_ERROR) {
      continue
    }
    if (type === T_VOID) {
      ctx.error(element, "Array elements cannot be void")
      continue
    }
    if (rejectStored(ctx, type, "an array element", element)) {
      continue
    }
    if (rejectLayoutElement(ctx, type, element)) {
      continue
    }
    if (ctx.table.holdsSecret(type)) {
      secretAt = element
      secretType = type
      break
    }
    if (elem < 0) {
      elem = type
    } else if (elem !== type && (holdsMember(ctx, elem) || holdsMember(ctx, type))) {
      ctx.error(
        element,
        mixedMemberMessage(ctx, "Array literal elements must all have the same type", elem, type)
      )
    } else if (elem !== type) {
      const a = ctx.table.typeName(elem)
      ctx.error(
        element,
        `Array literal elements must all have the same type, got ${a} and ${ctx.table.typeName(type)}`
      )
    }
  }
  if (secretAt !== null) {
    return ctx.errorType(secretAt, secretContainerMessage(`${ctx.table.typeName(secretType)}[]`))
  }
  if (elem >= 0 && (expr.flags & FLAG_GATHERED) !== 0 && refuseGatheredRecord(ctx, expr, elem)) {
    return T_ERROR
  }
  return elem < 0 ? T_ERROR : ctx.table.arrayOf(elem)
}

/**
 * A rest parameter's gathered arguments (`gatherRest` in
 * `src/checker/declarations.ts`) of an inline record type: the array copies each
 * record into its slot, so the callee's `cs[0].v = 1` would not reach the
 * caller's `p` as it does in TypeScript, and the call shows no `[...]` that
 * says so. A fresh object literal has no other name, so its copy is unseen.
 * `false` when nothing was refused.
 */
const refuseGatheredRecord = (ctx: CheckContext, expr: Node, elem: i32): boolean => {
  const record = inlineElementStruct(ctx.program, ctx.table, elem)
  if (record === null) {
    return false
  }
  for (const element of expr.children) {
    if (unwrapParens(element).kind !== NodeKind.Object) {
      ctx.error(
        element,
        `A rest parameter copies each \`${record.name}\` record it gathers, so a write through the copy would not reach this one as it does in TypeScript; take a \`${record.name}[]\` parameter and pass \`[...]\`, which copies the same way and says so`
      )
      return true
    }
  }
  return false
}

/** `a[i]`, which is also the target of `a[i] = v`. */
export const checkIndex = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const base = checkExpression(ctx, expr.children[0], scope, -1)
  if (base === T_ERROR) {
    return T_ERROR
  }
  // `nish:secret`: neither `key[0]` nor `table[key]` (the second asked by name, unchecked).
  if (ctx.table.isSecret(base) || namesSecret(ctx, expr.children[1], scope)) {
    return ctx.errorType(ctx.table.isSecret(base) ? expr.children[0] : expr.children[1], secretIndexMessage())
  }
  const array = optionalElementReceiver(ctx, expr, base)
  if (array === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.isNullable(array)) {
    return ctx.errorType(
      expr.children[0],
      `Cannot index \`${ctx.table.typeName(array)}\`; check for null first: \`if (a !== null) { ... }\``
    )
  }
  if (!ctx.table.isArray(array)) {
    return ctx.errorType(
      expr.children[0],
      `Cannot index a value of type ${ctx.table.typeName(array)} (only arrays can be indexed)`
    )
  }
  const index = checkExpression(ctx, expr.children[1], scope, ctx.numberType())
  if (index !== T_ERROR && !isNumeric(index)) {
    ctx.error(expr.children[1], `Array index must be a number, got ${ctx.table.typeName(index)}`)
  }
  return ctx.table.refOf(array)
}

/**
 * WP28 C1: the array a `?.[i]` link reads, given its receiver's type `base`.
 * Phase 0 admitted the link only under `optional-chaining`, before a chain's
 * last link, and the emitter has left the chain by the time the read runs
 * where the receiver is `null` (`nodeNullTests`), so the receiver is read as
 * its `T` and recorded as one, as a `?.b` link's is. A receiver that cannot be
 * `null` has nothing to skip, and is refused as a `?.b` on one is.
 */
const optionalElementReceiver = (ctx: CheckContext, expr: Node, base: i32): i32 => {
  if ((expr.flags & FLAG_OPTIONAL) === 0) {
    return base
  }
  const receiverExpr = expr.children[0]
  if (!ctx.table.isNullable(base)) {
    const written = `${ctx.textOf(receiverExpr)}[${ctx.textOf(expr.children[1])}]`
    return ctx.errorType(
      receiverExpr,
      `\`${ctx.textOf(receiverExpr)}\` is never \`null\` here, so \`?.\` has nothing to skip: write \`${written}\``
    )
  }
  const inner = ctx.table.stripNull(base)
  ctx.program.nodeTypes[receiverExpr.id] = inner
  return inner
}

/**
 * The one rule a `readonly T[]` adds: it is the same array, so every read still
 * works and no write does. The message names the fix rather than the rule,
 * because the caller is almost always holding a mutable array that widened on
 * the way in — the parameter's annotation is what has to change, not the call.
 */
export const readonlyWriteMessage = (ctx: CheckContext, receiver: i32, what: string): string => {
  const mutable = ctx.table.typeName(ctx.table.arrayOf(ctx.table.refOf(receiver)))
  return `Cannot ${what} ${ctx.table.typeName(receiver)} (declare it ${mutable} to write through it)`
}

/** `a[i] = v` and `a[i] op= v`. */
export const checkIndexAssignment = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  if (isArgvExpression(ctx, expr.children[0].children[0], scope)) {
    // At the `process.argv` itself, parentheses stepped through, where stage0
    // puts it (`checkProcessArgv` in stage0's `src/checker/io.ts`).
    return ctx.errorType(unwrapParens(expr.children[0].children[0]), "`process.argv` is read-only")
  }
  const elem = checkIndex(ctx, expr.children[0], scope)
  ctx.program.nodeTypes[expr.children[0].id] = elem
  const target = ctx.program.nodeTypes[expr.children[0].children[0].id]
  if (ctx.table.isReadonlyArray(target)) {
    return ctx.errorType(expr.children[0], readonlyWriteMessage(ctx, target, "assign to an element of"))
  }
  const op = expr.text
  const value = expr.children[1]
  // WP31 §7: `a[i] op= v` on a ranged element computes in `i32`, and the
  // result enters the range before the store (`rangedStoreOf`).
  const operand = op === "=" ? elem : ctx.table.baseOf(elem)
  const rhs = checkExpression(ctx, value, scope, operand)
  if (elem === T_ERROR || rhs === T_ERROR) {
    return T_ERROR
  }
  if (op === "=") {
    if (!ctx.table.assignable(rhs, elem)) {
      const base = ctx.program.nodeTypes[expr.children[0].children[0].id]
      const spelled = base < 0 ? ctx.table.typeName(ctx.table.arrayOf(elem)) : ctx.table.typeName(base)
      return ctx.errorType(value, `Cannot assign ${ctx.table.typeName(rhs)} to an element of ${spelled}`)
    }
    if (refuseNarrowingStore(ctx, value, elem, "The element")) {
      return T_ERROR
    }
    return elem
  }
  // `a[i] &= v` and the rest of the bitwise family: the element is the target,
  // so the operand rule is `&`'s and the words are a local's.
  if (isBitwiseCompound(op)) {
    return checkBitwiseAssignOperands(ctx, expr, operand, rhs) === T_ERROR ? T_ERROR : elem
  }
  if (!isNumeric(operand) || rhs !== operand) {
    const a = ctx.table.typeName(operand)
    return ctx.errorType(
      expr,
      // The token as it was written, `*=` and not `*`: stage0's element path
      // names the compound one (stage0's `src/checker/arrays.ts`), as its local and
      // field paths do (WP19 §A2).
      `Operator \`${op}\` requires two operands of the same numeric type, got ${a} and ${ctx.table.typeName(rhs)}`
    )
  }
  return elem
}

export const checkArrayProperty = (ctx: CheckContext, expr: Node, receiver: i32): i32 => {
  if (expr.text === "length") {
    return ctx.numberType()
  }
  ctx.errorAtProperty(expr, `Unknown property \`${expr.text}\` on ${ctx.table.typeName(receiver)}`)
  return T_ERROR
}

/**
 * WP33 R2: the typed-array name `expr` is spelled with, or `""`. The four
 * names are the same type as `T[]` (`typedArrayElement`), so the answer is
 * read from the program text rather than the type: `new Float64Array(n)`
 * itself, a binding whose `Local.typedArray` says so, a field declared with
 * the name, a call whose callee declares it as the return type or binds a
 * generic's `T` to it (`genericCallSpelling`), a value read out of a `Map`
 * of them (`mapReadSpelling`), either branch of a ternary or of `??`, or an
 * element of an array spelled `Float64Array[]`. A spelling ends in one
 * `[]` per array level around the name and one `<>` per `Map` whose values
 * carry it, innermost first, so `Float64Array[]` is an array whose elements
 * carry it and the array itself does not. TypeScript gives each of those
 * the typed array's type, or a union with it, and so no `push` or `pop`;
 * these are the receivers docs/LANGUAGE.md lists.
 */
export const typedArraySpelling = (ctx: CheckContext, expr: Node, scope: Scope): string => {
  const e = unwrapParens(expr)
  if (e.kind === NodeKind.New) {
    const callee = e.children[0]
    if (callee.kind !== NodeKind.Ident) {
      return ""
    }
    if (typedArrayElement(callee.text) >= 0) {
      return callee.text
    }
    return newMapSpelling(ctx, e)
  }
  if (e.kind === NodeKind.Ident) {
    const local = scope.lookup(e.text)
    return local === null ? "" : local.typedArray
  }
  if (e.kind === NodeKind.Member) {
    // A receiver with no recorded type (`Kind.A`, an enum) is not a struct.
    const holder = ctx.program.nodeTypes[e.children[0].id]
    if (holder < 0) {
      return ""
    }
    const owner = ctx.program.structByType(ctx.table.stripNull(holder))
    if (owner === null) {
      return ""
    }
    const field = owner.field(e.text)
    return field === null ? "" : field.spelling
  }
  if (e.kind === NodeKind.Call) {
    const read = mapReadSpelling(ctx, e, scope)
    if (read.length > 0) {
      return read
    }
    const callee = ctx.program.nodeCallees[e.id]
    if (callee === null) {
      return ""
    }
    return callee.returnSpelling.length > 0
      ? callee.returnSpelling
      : genericCallSpelling(ctx, e, callee, scope)
  }
  if (e.kind === NodeKind.Index) {
    return elementSpelling(typedArraySpelling(ctx, e.children[0], scope))
  }
  // `c ? t : xs` is `Float64Array | number[]` to TypeScript, which has no
  // `push` either, so one spelled branch is enough; `v ?? xs` is the same union.
  if (e.kind === NodeKind.Conditional || (e.kind === NodeKind.Binary && e.text === "??")) {
    const first = e.kind === NodeKind.Conditional ? 1 : 0
    return eitherSpelling(
      typedArraySpelling(ctx, e.children[first], scope),
      typedArraySpelling(ctx, e.children[first + 1], scope)
    )
  }
  // `[new Float64Array(n)]` is a `Float64Array[]` to TypeScript.
  if (e.kind === NodeKind.Array) {
    for (const item of e.children) {
      const spelled = typedArraySpelling(ctx, item, scope)
      if (spelled.length > 0) {
        return `${spelled}[]`
      }
    }
  }
  return ""
}

/** The suffix one array level adds to a spelling, and the one a `Map` whose values carry it adds. */
export const ARRAY_LEVEL: string = "[]"
export const MAP_LEVEL: string = "<>"

/** The spelling of an element of an array spelled `spelling`: one `[]` fewer, or `""`. */
export const elementSpelling = (spelling: string): string => peelSpelling(spelling, ARRAY_LEVEL)

/** `spelling` without its outermost level when that level is `level`, or `""`. */
export const peelSpelling = (spelling: string, level: string): string =>
  spelling.endsWith(level) ? spelling.slice(0, spelling.length - level.length) : ""

const eitherSpelling = (a: string, b: string): string => (a.length > 0 ? a : b)

/**
 * `new Map<string, Float64Array>()`: a `Map` whose values carry the name, as
 * the annotation `Map<string, Float64Array>` is (`spellAnnotation`).
 */
const newMapSpelling = (ctx: CheckContext, e: Node): string => {
  const typeArgs = e.children[1]
  if (typeArgs.children.length !== 2 || !isGlobalMapType(ctx, ctx.program.nodeTypes[e.id])) {
    return ""
  }
  const value = annotationSpelling(ctx, true, typeArgs.children[1])
  return value.length > 0 ? `${value}${MAP_LEVEL}` : ""
}

/**
 * WP33 R2: the typed-array name a type annotation spells, or `""`: the name
 * itself, in parentheses, as the one member of `| null`, or behind a `type`
 * alias, with a `[]` for each array level around it, `T[]` or `Array<T>`,
 * and a `<>` for each `Map<K, T>` (`typedArraySpelling`). `local` says the
 * annotation is written in the module being checked, whose names `ctx`
 * resolves; one read from another module's declaration is matched only by
 * the four names, since its aliases are that module's, which is why a
 * signature and a field keep the spelling their own module read
 * (`FunctionSig.returnSpelling`, `FieldInfo.spelling`).
 */
export const annotationSpelling = (ctx: CheckContext, local: boolean, node: Node): string =>
  spellAnnotation(ctx, local ? ctx.program : null, node, [], [])

/**
 * `annotationSpelling` with a generic's type parameters bound: `names[i]` is
 * spelled `spellings[i]`, which is `""` for a parameter bound to anything
 * else (`genericCallSpelling` in `src/checker/generics.ts`).
 */
export const spellAnnotation = (
  ctx: CheckContext,
  home: CheckedProgram | null,
  node: Node,
  names: string[],
  spellings: string[]
): string => {
  let program = home
  let at = node
  // An alias names another type, which may be an alias too; a cycle is
  // refused where aliases are resolved, and the bound stops this walk on one.
  let hops = 0
  const levels: string[] = []
  while (hops < 16) {
    const name = annotationName(at, levels)
    if (name === null) {
      return ""
    }
    const bound = indexOfName(names, name.text)
    if (bound >= 0 && bound < spellings.length) {
      return levelled(spellings[bound], levels)
    }
    if (typedArrayElement(name.text) >= 0) {
      return levelled(name.text, levels)
    }
    if (program === null || (program === ctx.program && ctx.typeBindings.has(name.text))) {
      return ""
    }
    const alias = program.alias(name.text)
    if (alias === null) {
      return ""
    }
    program = alias.home.program
    at = alias.decl.children[1]
    hops = hops + 1
  }
  return ""
}

/**
 * The bare name an annotation wraps — through parentheses, `readonly`, `| null`,
 * `T[]`, `Array<T>` and the value of `Map<K, T>` — or `null` for any other
 * shape. Each array or `Map` level passed is pushed onto `levels`, outermost
 * first. An alias is a bare name here; following it is the caller's.
 */
export const annotationName = (node: Node, levels: string[]): Node | null => {
  let at = node
  while (true) {
    if (at.kind === NodeKind.TypeParen || at.kind === NodeKind.TypeReadonly) {
      at = at.children[0]
    } else if (at.kind === NodeKind.TypeArray) {
      levels.push(ARRAY_LEVEL)
      at = at.children[0]
    } else if (at.kind === NodeKind.TypeUnion) {
      const members = at.children
      if (
        members.length !== 2 ||
        (members[0].kind === NodeKind.TypeNull) === (members[1].kind === NodeKind.TypeNull)
      ) {
        return null
      }
      at = members[0].kind === NodeKind.TypeNull ? members[1] : members[0]
    } else if (at.kind !== NodeKind.TypeRef) {
      return null
    } else {
      const args = at.children[0].children
      if (args.length === 0) {
        return at
      }
      if (at.text === "Array" && args.length === 1) {
        levels.push(ARRAY_LEVEL)
        at = args[0]
      } else if (at.text === "Map" && args.length === 2) {
        levels.push(MAP_LEVEL)
        at = args[1]
      } else {
        return null
      }
    }
  }
}

/** `name` inside `levels`, which run outermost first, so the spelling ends with the outermost; `""` stays `""`. */
const levelled = (name: string, levels: string[]): string => {
  if (name.length === 0) {
    return ""
  }
  const parts: string[] = [name]
  let i = levels.length - 1
  while (i >= 0 && i < levels.length) {
    parts.push(levels[i])
    i = i - 1
  }
  return parts.join("")
}

/**
 * `xs.sort(cmp)`: a call of `nish/sort`'s `sortWith(xs, cmp)`, which the
 * checker's `importSort` brings in under `SORT_LOCAL`. The call is rewritten
 * in place into that free call — the member access becomes the name, the
 * receiver the first argument — so every later pass and the emitter see an
 * ordinary instantiation of a template with a compile-time function parameter,
 * and a second check of the same node takes the plain call path. A sort
 * without a comparator would compare the elements as strings, as JavaScript
 * does, which is never what a typed array means, so it is refused.
 */
const checkSort = (ctx: CheckContext, call: Node, access: Node, args: Node, scope: Scope): i32 => {
  if (args.children.length !== 1) {
    // Two literal sentences, not one with the verb interpolated: each is the
    // registry fragment its code is keyed on (`src/diagnostics/codes.ts`).
    ctx.errorAtProperty(
      access,
      args.children.length === 0
        ? "`sort` needs a comparator: write `xs.sort((a, b) => a - b)`, a function answering a negative number, zero or a positive number (without one JavaScript compares the elements as strings)"
        : "`sort` takes one comparator: write `xs.sort((a, b) => a - b)`, a function answering a negative number, zero or a positive number (without one JavaScript compares the elements as strings)"
    )
    return T_ERROR
  }
  return checkAsTemplateCall(ctx, call, access, args, SORT_LOCAL, scope)
}

/**
 * `xs.m(args)` rewritten in place into the call `template(xs, args)` of the
 * template imported under `local`, and checked as one: `sort` and the `std/array` methods all take this path.
 * `preset`, where it is not empty, is a type parameter bound to `presetType` beforehand.
 */
const checkAsTemplateCall = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  local: string,
  scope: Scope,
  preset: string = "",
  presetType: i32 = -1
): i32 => {
  const template = ctx.template(local)
  if (template === null) {
    return ctx.errorType(
      call,
      `internal: the template \`${local}\` was not loaded for this \`${access.text}\` call`
    )
  }
  const name = new Node(NodeKind.Ident, access.start, access.end)
  name.id = access.id
  name.text = local
  const moved: Node[] = [access.children[0]]
  for (const arg of args.children) {
    moved.push(arg)
  }
  args.children = moved
  // The arguments now begin with the receiver, so their span does too:
  // `--emit-ts` writes a call back by splicing each changed child into its
  // parent's span, and a receiver outside that span could not be placed.
  args.start = access.children[0].start
  call.children[0] = name
  // The receiver and the arguments have a new parent, so the links are taken
  // again after checking: escape analysis reads from them where the receiver
  // goes, and most of these templates can hand it, or its elements, back.
  ctx.program.gathered = true
  return checkGenericCallBound(ctx, call, template, scope, preset, presetType)
}

/**
 * Undo `checkAsTemplateCall` on a `find` or a `reduce` in a generic body, which
 * is checked once per instantiation: the call is the method call it was
 * written as again, and is checked as one. The rest of the methods answer what
 * their template does, so the call they became is checked as it stands. These
 * two answer more: which template `find` calls, whether its element type and
 * its callback are allowed, and what type a literal start takes all depend on
 * the element type, which each instantiation binds anew.
 */
export const restoreArrayMethodCall = (ctx: CheckContext, call: Node): void => {
  const name = call.children[0]
  const method = name.kind === NodeKind.Ident ? arrayMethodOfLocal(name.text) : ""
  if (method !== "find" && method !== "reduce") {
    return
  }
  const args = call.children[1]
  const access = new Node(NodeKind.Member, name.start, name.end)
  access.id = name.id
  access.text = method
  access.children = [args.children[0]]
  const written: Node[] = []
  let i = 1
  while (i < args.children.length) {
    written.push(args.children[i])
    i = i + 1
  }
  args.children = written
  call.children[0] = access
  ctx.program.gathered = true
}

/**
 * How many parameters the callback `arg` is written with: an arrow's own, or
 * the named top-level function's. `-1` when it is neither, which leaves the
 * template's own refusal to say what is wrong with it.
 */
const callbackArity = (ctx: CheckContext, arg: Node, scope: Scope): i32 => {
  const written = unwrapParens(arg)
  if (written.kind === NodeKind.Arrow) {
    return written.children[1].children.length
  }
  if (written.kind !== NodeKind.Ident || scope.lookup(written.text) !== null) {
    return -1
  }
  const bound = ctx.functionBindings.get(written.text)
  const fn = bound ?? ctx.signature(written.text)
  return fn === null ? -1 : fn.writtenArity()
}

/**
 * `xs.map(f)`, `xs.filter(f)`, `xs.some(f)`, `xs.every(f)`, `xs.findIndex(f)`
 * and `xs.forEach(f)`: a call of `std/array.ts`'s template of that name, or of
 * its `<name>Indexed` twin when `f` takes the index too, so each callback is
 * an instantiation that calls it directly. JavaScript passes a third
 * argument, the array; Nish passes none, and a callback that asks for it is
 * refused, since the receiver is already in hand. `thisArg` is refused as a
 * second argument. `reduce` and `find` have rules of their own (`checkReduce`,
 * `checkFind`); `first` is the index of the method's template for a callback
 * without the index, which only `find` has more than one of.
 */
const checkCallbackMethod = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  first: i32,
  scope: Scope
): i32 => {
  const name = access.text
  if (!checkBuiltinArity(ctx, call, name, args, 1)) {
    return T_ERROR
  }
  const arity = callbackArity(ctx, args.children[0], scope)
  if (arity > 2) {
    ctx.error(
      args.children[0],
      `The callback of \`${name}\` takes ${arity} parameters, and Nish passes at most two, the element and its index: JavaScript's third, the array itself, is the receiver the call already names, so read that instead`
    )
    return T_ERROR
  }
  const pick: i32 = arity === 2 ? first + 1 : first
  return checkAsTemplateCall(
    ctx,
    call,
    access,
    args,
    arrayMethodLocal(arrayMethodTemplate(name, pick)),
    scope
  )
}

/**
 * Whether a value of `type` may lead to an array whose elements are `elem`
 * stored inline: it is one, or something it holds is. A type is listed here as
 * leading nowhere, or it counts as leading there: a function value holds what
 * it captured, a `Dyn` or an implemented interface may be any class, and a type
 * this module has no declaration of cannot be asked. `seen` ends the walk of a
 * record that holds its own kind.
 */
const leadsToInline = (ctx: CheckContext, type: i32, elem: string, seen: i32[]): boolean => {
  const table = ctx.table
  if (type < 0) {
    return true
  }
  if (seen.indexOf(type) >= 0) {
    return false
  }
  seen.push(type)
  if (type === T_STRING || table.scalarPayload(type) || table.isVector(type) || table.isMask(type)) {
    return false
  }
  if (table.isNullable(type)) {
    return leadsToInline(ctx, table.stripNull(type), elem, seen)
  }
  if (table.isArray(type)) {
    const held = inlineElementStruct(ctx.program, table, table.refOf(type))
    return (held !== null && held.symbol === elem) || leadsToInline(ctx, table.refOf(type), elem, seen)
  }
  if (table.isUnion(type)) {
    return table.variantsOf(type).some((variant) => leadsToInline(ctx, variant, elem, seen))
  }
  const info: StructInfo | null = table.isStruct(type) ? ctx.program.structByType(type) : null
  if (info === null || info.implemented) {
    return true
  }
  return info.fields.some((field) => leadsToInline(ctx, field.type, elem, seen))
}

/** `leadsToInline` for what `node` answers. */
const holdsInline = (ctx: CheckContext, node: Node, elem: string): boolean => {
  const seen: i32[] = []
  return leadsToInline(ctx, ctx.program.nodeTypes[node.id], elem, seen)
}

/**
 * Whether `arg`, handed to a parameter of type `param` (`-1` for a builtin's),
 * gives the callee a way to write an array of `elem`. A function given to a
 * function parameter is recorded as `void`: an arrow written here is walked with
 * the body around it, and a named one captured nothing. A `readonly` parameter
 * is the promise not to write the array itself, and says nothing of what its
 * elements lead to.
 */
const handsInline = (ctx: CheckContext, arg: Node, param: i32, elem: string): boolean => {
  if (param >= 0 && ctx.table.isReadonlyArray(param)) {
    const seen: i32[] = []
    return leadsToInline(ctx, ctx.table.refOf(param), elem, seen)
  }
  return holdsInline(ctx, arg, elem)
}

/**
 * What the call or `new` at `call` may do to an array of `elem`, as a message
 * names it, or `""`. A callee that is handed nothing leading to such an array can
 * still name one held at module level: that is the limit the element-reference
 * rule has too (CG-15).
 */
const inlineCallWrite = (ctx: CheckContext, call: Node, elem: string): string => {
  const program = ctx.program
  const name = call.children[0]
  const args = call.kind === NodeKind.New ? call.children[2].children : call.children[1].children
  const callee = program.nodeCallees[call.id]
  // `xs.sort(cmp)` is a call of `sortWith(xs, cmp)` by now, so the message puts
  // back the method that was written.
  const method = name.kind === NodeKind.Ident ? arrayMethodOfLocal(name.text) : ""
  const spelled =
    method !== "" && args.length > 0 ? `${ctx.textOf(args[0])}.${method}(...)` : `${ctx.textOf(name)}(...)`
  if (call.kind === NodeKind.Call) {
    if (callee === null && program.nodeTypes[name.id] >= 0) {
      return `calls \`${spelled}\`, a function value or a closure, which may hold the array`
    }
    if (callee === null && name.kind === NodeKind.Member && program.nodeTypes[name.children[0].id] >= 0) {
      const receiver = name.children[0]
      if (inlineArrayElement(program, ctx.table, receiver) === elem) {
        return name.text === "indexOf" || name.text === "includes" ? "" : `calls \`${spelled}\``
      }
    }
    if (name.kind === NodeKind.Member) {
      const receiver = name.children[0]
      if (program.nodeTypes[receiver.id] >= 0 && holdsInline(ctx, receiver, elem)) {
        return `calls \`${spelled}\`, and \`${ctx.textOf(receiver)}\` may hold the array`
      }
    }
  }
  const offset = callee === null || callee.owner === null ? 0 : 1
  let i = 0
  while (i < args.length) {
    const arg = args[i]
    const at = i + offset
    const param: i32 = callee !== null && at < callee.paramTypes.length ? callee.paramTypes[at] : -1
    if (handsInline(ctx, arg, param, elem)) {
      return method !== ""
        ? `calls \`${spelled}\``
        : `calls \`${spelled}\` with \`${ctx.textOf(arg)}\`, which may be or hold the array`
    }
    i = i + 1
  }
  return ""
}

/**
 * What the body of a `find` callback does, anywhere in it, that may overwrite
 * or move the records of an array whose elements are `elem` stored inline, as a
 * message names it, or `""`. Arrays are compared by element type alone: the
 * callback may hold the same array under another name. No call node names what
 * the end of a `using` runs or how a `for...of` steps, and neither is the
 * program's own code: a class may not declare its own disposal.
 */
const inlineArrayWrite = (ctx: CheckContext, node: Node, elem: string): string => {
  for (const child of node.children) {
    const inside = inlineArrayWrite(ctx, child, elem)
    if (inside !== "") {
      return inside
    }
  }
  const program = ctx.program
  const stored = slotStoreArray(program, ctx.table, node)
  if (stored !== null && inlineArrayElement(program, ctx.table, stored) === elem) {
    return `stores into \`${rootText(program, ctx.table, stored)}\``
  }
  if (node.kind === NodeKind.Call || node.kind === NodeKind.New) {
    return inlineCallWrite(ctx, node, elem)
  }
  return ""
}

/**
 * Refuse the callback `arg` of a `find` over records stored inline when it may
 * write such an array, and answer whether it did. Only an arrow written in the
 * call can be read: a function passed by name, or handed to this one, may not
 * have been checked yet, and what it captured is not in sight here.
 */
const refuseInlineWrite = (ctx: CheckContext, arg: Node, elem: string): boolean => {
  const arrow = unwrapParens(arg)
  const written = arrow.kind === NodeKind.Arrow
  const write = written ? inlineArrayWrite(ctx, arrow, elem) : "is not an arrow function written in the call"
  if (write === "") {
    return false
  }
  const remedy = written ? "" : "write the arrow in the call, "
  ctx.error(
    arg,
    `The callback of \`find\` ${write}, and the array holds its records inline: \`find\` answers a reference to the element, which a write to the array would overwrite or move; ${remedy}use \`findIndex\`, or change the array after the call`
  )
  return true
}

/**
 * `xs.find(f)`: a call of one of `std/array.ts`'s four `find` templates, whose
 * answer is `T | undefined`, the maybe type `Map.get` answers (WP32), and which
 * is refused everywhere that one is. The template answers `T | null` for an
 * element held by reference and a `Result` for a scalar, and `emitMaybe`
 * (`src/features/collections/emit.ts`) reads either as the maybe.
 *
 * An element type that may be `null` has nothing left to say "missing" with,
 * and a `Result` or a vector travels as neither, so those are refused.
 *
 * Records stored inline are answered as a reference into the array, which the
 * element-reference rule follows after the call. During the call it cannot,
 * so a callback that may overwrite or move such an element is refused here.
 */
const checkFind = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const elem = ctx.table.refOf(receiver)
  const byReference = ctx.table.isPointer(elem)
  if (!byReference && !ctx.table.scalarPayload(elem)) {
    const spelled = ctx.table.typeName(elem)
    ctx.errorAtProperty(
      access,
      `\`find\` is not supported over an array of \`${spelled}\`: its answer is an element or \`undefined\`, and this element type leaves no way to tell the two apart; use \`findIndex\` and index the array, \`const i = xs.findIndex(f); if (i >= 0) { ... xs[i] ... }\``
    )
    return T_ERROR
  }
  const array = access.children[0]
  const got = checkCallbackMethod(ctx, call, access, args, byReference ? 0 : FIND_SCALAR, scope)
  if (got === T_ERROR) {
    return T_ERROR
  }
  const inline = inlineArrayElement(ctx.program, ctx.table, array)
  if (inline !== "" && refuseInlineWrite(ctx, args.children[1], inline)) {
    return T_ERROR
  }
  return ctx.table.maybeOf(elem)
}

/** What a first value of `reduce` that is an array or object literal is called, or `""`: neither has a type before a context gives it one. */
const builtInitialValue = (init: Node): string => {
  if (init.kind === NodeKind.Array) {
    return "an array"
  }
  if (init.kind === NodeKind.Object) {
    return "an object"
  }
  return ""
}

/**
 * `xs.reduce(f, init)`: a call of `std/array.ts`'s `reduce`, or of
 * `reduceIndexed` when `f` takes the index too. The accumulator has the type
 * of `init`, and `reduceAccumulatorText` refuses one that is not a number
 * or a boolean. A bare literal has no type of its own: it takes the element
 * type of an `f64`, `i32` or `i64` array, so `xs.reduce((a, x) => a + x, 0)`
 * is the sum of any of them, and the number mode's type over every other
 * array. A narrow or unsigned element type is not taken, since a sum in it
 * would wrap where Node's does not.
 *
 * `reduce` with no `init` is refused: JavaScript throws on an empty array
 * then, and nothing here could answer for it.
 */
const checkReduce = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  if (args.children.length === 1) {
    ctx.error(
      call,
      "`reduce` needs a second argument, the accumulator's first value: without one JavaScript starts from element 0 and throws on an empty array; pass the value an empty array should answer, `xs.reduce(f, 0)`"
    )
    return T_ERROR
  }
  if (!checkBuiltinArity(ctx, call, "reduce", args, 2)) {
    return T_ERROR
  }
  const arity = callbackArity(ctx, args.children[0], scope)
  if (arity > 3) {
    ctx.error(
      args.children[0],
      `The callback of \`reduce\` takes ${arity} parameters, and Nish passes at most three, the accumulator, the element and its index: JavaScript's fourth, the array itself, is the receiver the call already names, so read that instead`
    )
    return T_ERROR
  }
  const init = args.children[1]
  const built = builtInitialValue(unwrapParens(init))
  if (built.length > 0) {
    ctx.error(init, reduceAccumulatorText(built))
    return T_ERROR
  }
  const elem = ctx.table.refOf(receiver)
  const adopts =
    isContextualLiteral(unwrapParens(init)) && (elem === T_F64 || elem === T_I32 || elem === T_I64)
  const template = arrayMethodTemplate("reduce", arity === 3 ? 1 : 0)
  return checkAsTemplateCall(
    ctx,
    call,
    access,
    args,
    arrayMethodLocal(template),
    scope,
    adopts ? REDUCE_ACCUMULATOR : "",
    elem
  )
}

/**
 * `m.forEach(f)` on a `Map` and `s.forEach(f)` on a `Set`: a call of
 * `std/collections.ts`'s `forEachEntry` when a `Map`'s callback takes the key
 * too, `forEachValue` when it takes only the value, and `forEachElement` for a
 * `Set`, each the table walk a `for...of` makes, with the callback called
 * directly. JavaScript's later arguments are the key (a `Set` passes its
 * element twice) and then the receiver, which the call already names: a
 * callback that asks for more than Nish passes is refused.
 */
export const checkCollectionForEach = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  isMap: boolean,
  scope: Scope
): i32 => {
  if (!checkBuiltinArity(ctx, call, "forEach", args, 1)) {
    return T_ERROR
  }
  const arity = callbackArity(ctx, args.children[0], scope)
  if (arity > (isMap ? 2 : 1)) {
    ctx.error(
      args.children[0],
      isMap
        ? `The callback of \`forEach\` on a \`Map\` takes ${arity} parameters, and Nish passes at most two, the value and its key: JavaScript's third, the map itself, is the receiver the call already names, so read that instead`
        : `The callback of \`forEach\` on a \`Set\` takes ${arity} parameters, and Nish passes one, the element: JavaScript passes it again as the second, and the set itself as the third, which is the receiver the call already names`
    )
    return T_ERROR
  }
  let template = FOR_EACH_ELEMENT
  if (isMap) {
    template = arity === 2 ? FOR_EACH_ENTRY : FOR_EACH_VALUE
  }
  return checkAsTemplateCall(ctx, call, access, args, collectionForEachLocal(template), scope)
}

/**
 * `xs.slice()`, `xs.slice(start)` and `xs.slice(start, end)`: a copy, by
 * `std/array.ts`'s template for that many arguments, with string `slice`'s
 * rule: a range outside `0 <= start <= end <= xs.length` panics.
 */
const checkArraySlice = (ctx: CheckContext, call: Node, access: Node, args: Node, scope: Scope): i32 => {
  const count = args.children.length
  if (count > 2) {
    ctx.error(call, `\`slice\` on an array expects 0 to 2 arguments, got ${count}`)
    return T_ERROR
  }
  return checkAsTemplateCall(
    ctx,
    call,
    access,
    args,
    arrayMethodLocal(arrayMethodTemplate("slice", count)),
    scope
  )
}

/** `a.push(v)`, `a.pop()`, `a.indexOf(v)`, `a.includes(v)`, `a.join(sep)`, `a.set(b, at)`, `a.fill(v, from, to)`. */
export const checkArrayMethod = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const name = access.text
  if (
    (name === "push" || name === "pop" || name === "sort") &&
    isArgvExpression(ctx, access.children[0], scope)
  ) {
    return ctx.errorType(unwrapParens(access.children[0]), "`process.argv` is read-only")
  }
  if ((isArrayWriteMethod(name) || name === "sort") && ctx.table.isReadonlyArray(receiver)) {
    return ctx.errorType(call, readonlyWriteMessage(ctx, receiver, `\`${name}\` through`))
  }
  if (name === "sort") {
    return checkSort(ctx, call, access, args, scope)
  }
  if (name === "slice") {
    return checkArraySlice(ctx, call, access, args, scope)
  }
  if (name === "reduce") {
    return checkReduce(ctx, call, access, args, receiver, scope)
  }
  if (name === "find") {
    return checkFind(ctx, call, access, args, receiver, scope)
  }
  if (arrayMethodTemplateCount(name) > 0) {
    return checkCallbackMethod(ctx, call, access, args, 0, scope)
  }
  if (name === "reduceRight" || name === "findLast" || name === "findLastIndex") {
    ctx.errorAtProperty(
      access,
      `\`${name}\` walks the array from its last element, and no array method of Nish does: write the loop that counts down, \`for (let i = xs.length - 1; i >= 0; i--) { ... xs[i] ... }\``
    )
    return T_ERROR
  }
  // The array builders stay loops: each would hand back an array nobody sees
  // allocated, and the `push` loop the message writes builds the same one.
  if (name === "concat") {
    ctx.errorAtProperty(
      access,
      "`concat` would build a new array out of two on every call, and no array method of Nish does: push each element onto a copy, `const out = xs.slice(); for (const y of ys) { out.push(y) }`"
    )
    return T_ERROR
  }
  if (name === "flat" || name === "flatMap") {
    const loop =
      name === "flat"
        ? "for (const row of rows) { for (const x of row) { out.push(x) } }"
        : "for (const x of xs) { for (const y of f(x)) { out.push(y) } }"
    ctx.errorAtProperty(
      access,
      `\`${name}\` would build a new array out of nested ones, and no array method of Nish does: push each element, \`${loop}\``
    )
    return T_ERROR
  }
  if (name === "push" || name === "pop") {
    const alias = typedArraySpelling(ctx, access.children[0], scope)
    if (typedArrayElement(alias) >= 0) {
      ctx.errorAtProperty(
        access,
        `\`${name}\` is not a method of \`${alias}\`, whose length is fixed: declare it \`${ctx.table.typeName(receiver)}\` to push and pop`
      )
      return T_ERROR
    }
  }
  const elem = ctx.table.refOf(receiver)
  const spelled = ctx.table.typeName(receiver)
  // `xs.push(3)`, `xs.indexOf(3)` and `xs.includes(3)` give a bare literal the
  // element type — but only when the receiver is a plain identifier. stage0
  // reaches that rule through `calleeName`, which names `xs.push` and gives up
  // on `b.xs.push` (its receiver is not an identifier), so `b.xs.push(0)` in
  // f64 mode is an f64 pushed onto an `i32[]` there and was accepted here
  // (`reject_push_field_literal`, WP19 §A3).
  // A ranged element is the exception (WP31 §6): the range is a sink the
  // pushed value enters, not a width, so it reaches the argument whatever the
  // receiver is spelled like. An enum member type is one too (`isEntered`).
  const elemContext = access.children[0].kind === NodeKind.Ident || ctx.table.isEntered(elem) ? elem : -1
  if (name === "push") {
    if (!checkBuiltinArity(ctx, call, "push", args, 1)) {
      return ctx.numberType()
    }
    const got = checkExpression(ctx, args.children[0], scope, elemContext)
    if (got !== T_ERROR && !ctx.table.assignable(got, elem)) {
      ctx.error(args.children[0], `Cannot push ${ctx.table.typeName(got)} onto ${spelled}`)
    }
    return ctx.numberType()
  }
  if (name === "pop") {
    // There is no `undefined`, so an empty array panics rather than adding
    // a second return type; the check is the one `a[i]` already pays for.
    checkBuiltinArity(ctx, call, "pop", args, 0)
    return elem
  }
  if (name === "includes" && args.children.length === 2) {
    return refuseIncludesFrom(
      ctx,
      args.children[1],
      "compare each element in a loop that starts there, `for (let i = from; i < xs.length; i++)`"
    )
  }
  if (name === "indexOf" || name === "includes") {
    const answer = name === "includes" ? T_BOOL : ctx.numberType()
    if (!checkBuiltinArity(ctx, call, name, args, 1)) {
      return answer
    }
    // Both only compare, so a ranged element is looked for as its base:
    // asking for a value outside the range finds nothing, and is not an entry.
    const probe = ctx.table.baseOf(elem)
    const got = checkExpression(
      ctx,
      args.children[0],
      scope,
      access.children[0].kind === NodeKind.Ident ? probe : -1
    )
    if (got !== T_ERROR && !ctx.table.assignable(got, probe)) {
      const want = ctx.table.typeName(elem)
      ctx.error(
        args.children[0],
        `\`${name}\` expects ${want} (the element type of ${spelled}), got ${ctx.table.typeName(got)}`
      )
    }
    return answer
  }
  if (name === "join") {
    // `string[]` only: that is the shape that joins in one pass over the
    // lengths and one memcpy per part. Converting elements would allocate per
    // element, which is the quadratic shape `join` exists to avoid.
    if (elem !== T_STRING) {
      ctx.errorAtProperty(
        access,
        `\`join\` requires string[], got ${spelled} (build the parts with template literals first)`
      )
      return T_ERROR
    }
    if (args.children.length > 1) {
      ctx.error(call, `\`join\` expects 0 or 1 arguments, got ${args.children.length}`)
    } else if (args.children.length === 1) {
      const got = checkExpression(ctx, args.children[0], scope, T_STRING)
      if (got !== T_ERROR && got !== T_STRING) {
        ctx.error(args.children[0], `\`join\` expects string, got ${ctx.table.typeName(got)}`)
      }
    }
    return T_STRING
  }
  if (name === "set" || name === "fill") {
    return checkBulkMethod(ctx, call, access, args, receiver, scope)
  }
  ctx.errorAtProperty(access, `Unknown method \`${name}\` on ${spelled} (supported: ${ARRAY_METHODS})`)
  return T_ERROR
}

/**
 * WP34 N2: `dst.set(src, offset)` and `a.fill(value, start, end)`, the two
 * bulk writes, with `TypedArray.prototype`'s meaning. Both are admitted on an
 * array of numbers only — a `u8[]` packet above all, but any width, and a
 * ranged integer too — because an element there is a fixed-size value, so the
 * lowering is one `memmove`, `memcpy` or `memset` of bytes. A string, a class
 * or a record element is a pointer or a struct, where a byte copy would share
 * or tear what the language says is copied whole.
 *
 * Both are statements: `set` answers `undefined` in
 * JavaScript, and `fill` answers its receiver, which a program already holds,
 * so refusing the value keeps the two readings identical at no cost.
 */
const checkBulkMethod = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const name = access.text
  const elem = ctx.table.refOf(receiver)
  const spelled = ctx.table.typeName(receiver)
  requireStatementPosition(ctx, call, name)
  if (!isNumeric(ctx.table.baseOf(elem))) {
    ctx.errorAtProperty(
      access,
      `\`${name}\` copies bytes, so it needs an array whose elements are numbers (\`u8[]\`, \`i32[]\`, \`f64[]\`, ...), got ${spelled}`
    )
    return T_VOID
  }
  const count = args.children.length
  if (name === "set") {
    if (count < 1 || count > 2) {
      ctx.error(call, `\`set\` expects 1 or 2 arguments, got ${count}`)
      return T_VOID
    }
    const source = args.children[0]
    const got = checkExpression(ctx, source, scope, ctx.table.arrayOf(elem))
    // The source is read, so a `readonly` array may be one; its elements must
    // be the receiver's own type, which is what makes the copy one `memmove`
    // with no conversion and a ranged source already in the receiver's range.
    if (got !== T_ERROR && (!ctx.table.isArray(got) || ctx.table.refOf(got) !== elem)) {
      ctx.error(
        source,
        `\`set\` copies from an array of the receiver's element type, so it expects ${ctx.table.typeName(ctx.table.arrayOf(elem))}, got ${ctx.table.typeName(got)}`
      )
    }
    if (count === 2) {
      checkIndexArgument(ctx, args.children[1], scope, "set")
    }
    ctx.program.nodeDisjointCopy[call.id] = disjointCopy(ctx, access.children[0], source)
    return T_VOID
  }
  if (count < 1 || count > 3) {
    ctx.error(call, `\`fill\` expects 1 to 3 arguments, got ${count}`)
    return T_VOID
  }
  // The value enters every slot, so it is checked the way `push` checks what
  // it stores: a bare literal takes the element type, and a ranged element is
  // a sink its value enters once, before the fill (WP31 §6).
  const value = args.children[0]
  const got = checkExpression(ctx, value, scope, elem)
  if (got !== T_ERROR && !ctx.table.assignable(got, elem)) {
    const want = ctx.table.typeName(elem)
    ctx.error(
      value,
      `\`fill\` expects ${want} (the element type of ${spelled}), got ${ctx.table.typeName(got)}`
    )
  }
  let i = 1
  while (i < count) {
    checkIndexArgument(ctx, args.children[i], scope, "fill")
    i = i + 1
  }
  return T_VOID
}

/**
 * WP34 N2: whether the two arrays of `dst.set(src)` are proven to own
 * different element buffers, which is what lets the copy be a `memcpy`.
 *
 * Two shapes prove it, and nothing else is trusted. An operand that is itself
 * an array literal or a `new` allocates its buffer during the call, so no
 * other array can reach it yet. And two different `const` locals that were
 * each initialised with a fresh allocation (`Local.fresh`) each own the only
 * binding of their buffer: an alias of either would be a second name, and a
 * second name is never fresh. A parameter, a field, a `let` and the same local
 * on both sides are all "not proven", which is a `memmove` and never wrong.
 */
const disjointCopy = (ctx: CheckContext, receiver: Node, source: Node): boolean => {
  if (isFreshArrayExpression(receiver) || isFreshArrayExpression(source)) {
    return true
  }
  const to = freshLocal(ctx, receiver)
  const from = freshLocal(ctx, source)
  return to !== null && from !== null && to !== from
}

/** An array literal or a `new`, whose buffer is allocated where it is written. */
export const isFreshArrayExpression = (expr: Node): boolean => {
  const e = unwrapParens(expr)
  return e.kind === NodeKind.Array || e.kind === NodeKind.New
}

/** The `const` local `expr` names when that local holds a fresh allocation, else `null`. */
const freshLocal = (ctx: CheckContext, expr: Node): Local | null => {
  const e = unwrapParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return null
  }
  const local = ctx.program.nodeLocals[e.id]
  return local !== null && local.fresh ? local : null
}

/**
 * `new Array<T>(n)` and the typed-array aliases. Answers -1 when `name` is
 * not an array constructor, so `checkNew` can fall through to the classes.
 */
export const checkNewArray = (ctx: CheckContext, expr: Node, name: string, scope: Scope): i32 => {
  const typeArgs = expr.children[1]
  const args = expr.children[2]
  let elem = -1
  if (name === "Array") {
    if (typeArgs.children.length !== 1) {
      return ctx.errorType(expr, "`new Array` needs exactly one type argument, e.g. `new Array<number>(n)`")
    }
    elem = resolveType(typeArgs.children[0], ctx)
    if (rejectForeignPointer(ctx, elem, "an array element", typeArgs.children[0])) {
      return T_ERROR
    }
    if (rejectStored(ctx, elem, "an array element", typeArgs.children[0])) {
      return T_ERROR
    }
    if (rejectLayoutElement(ctx, elem, typeArgs.children[0])) {
      return T_ERROR
    }
    if (ctx.table.holdsSecret(elem)) {
      return ctx.errorType(typeArgs.children[0], secretContainerMessage(`${ctx.table.typeName(elem)}[]`))
    }
  } else {
    const alias = typedArrayElement(name)
    if (alias < 0) {
      return -1
    }
    if (typeArgs.children.length > 0) {
      const spelled = ctx.table.typeName(alias)
      return ctx.errorType(
        expr,
        `\`new ${name}\` takes no type argument (it is \`new Array<${spelled}>(n)\`)`
      )
    }
    elem = alias
  }
  if (elem === T_VOID) {
    return ctx.errorType(expr, "Array elements cannot be void")
  }
  if (args.children.length === 1 && isSortScratch(ctx)) {
    return checkArrayLength(ctx, args, scope, elem)
  }
  // Zero-filling is a valid value for scalars and for `T | null` — a zero
  // pointer *is* `null` — but a zeroed plain string or array would be a null
  // value the language has no way to represent or to check for.
  if (ctx.table.isPointer(elem) && !fillsEverySlot(ctx, elem)) {
    const spelled = ctx.table.typeName(elem)
    return ctx.errorType(
      expr,
      `\`new Array<${spelled}>(n)\` would zero-fill with null ${spelled} values; build it with \`[]\` and \`push\` instead`
    )
  }
  // WP31: a zero is a value of a range only when the range holds it, and a
  // zero-filled `integer<1, 9>[]` would hold values its type says it cannot.
  if (ctx.table.isRanged(elem) && (ctx.table.rangeLo(elem) > 0 || ctx.table.rangeHi(elem) < 0)) {
    const spelled = ctx.table.typeName(elem)
    return ctx.errorType(
      expr,
      `\`new Array<${spelled}>(n)\` would zero-fill with 0, which is outside the range; build it with \`[]\` and \`push\` instead`
    )
  }
  // A member type holds one value, so a zero is one of its values only when
  // the member is 0: a zero-filled `Kind.Array[]` would hold `Kind.Scalar`.
  if (ctx.table.isEnumMemberType(elem) && ctx.table.memberValue(elem) !== 0) {
    const spelled = ctx.table.typeName(elem)
    return ctx.errorType(
      expr,
      `\`new Array<${spelled}>(n)\` would zero-fill with 0, which is not the member \`${spelled}\`; build it with \`[]\` and \`push\` instead`
    )
  }
  // WP51 §2.1: a function reference is a tag in [1, |F(S)|], so zero is no
  // function's, and a call through a zero-filled slot would reach none.
  if (ctx.table.isFnRef(elem)) {
    return ctx.errorType(expr, zeroFilledReferenceMessage(ctx.table.typeName(elem)))
  }
  if (args.children.length !== 1) {
    return ctx.errorType(
      expr,
      `\`new Array<T>(n)\` expects exactly 1 argument (the length), got ${args.children.length}`
    )
  }
  return checkArrayLength(ctx, args, scope, elem)
}

/** The length argument of `new Array<elem>(n)`, and the array type it makes. */
const checkArrayLength = (ctx: CheckContext, args: Node, scope: Scope, elem: i32): i32 => {
  const length = checkExpression(ctx, args.children[0], scope, ctx.numberType())
  if (length !== T_ERROR && !isNumeric(length)) {
    ctx.error(args.children[0], `Array length must be a number, got ${ctx.table.typeName(length)}`)
  }
  return ctx.table.arrayOf(elem)
}

/**
 * Whether this is `sortWith`'s scratch (`std/sort.ts`), the one
 * `new Array<T>(n)` let zero-fill any `T`: the copy right after it writes every
 * slot before one is read, and the array never leaves the function, so no
 * zeroed string, array, range or member is ever seen.
 */
const isSortScratch = (ctx: CheckContext): boolean => isSortInstance(ctx.currentInstance)

/**
 * Whether `instance` is one of `std/sort.ts`'s `sortWith`, whose one
 * `new Array<T>(n)` is a scratch every slot of which is written before one is
 * read. The checker lets it hold any `T`, and the emitters need not zero it.
 */
export const isSortInstance = (instance: Instantiation | null): boolean => {
  if (instance === null) {
    return false
  }
  const template = instance.template
  return (
    template !== null &&
    template.owner === null &&
    template.sourceName === "sortWith" &&
    isSortModule(template.home.program.packageName, template.home.program.source.path)
  )
}

// ---- WP15 §2a: element references ------------------------------------------------

// The rule that makes contiguous storage safe: an element reference may not be
// held across a mutation of the array it came from (stage0's `src/checker/arrays.ts`,
// where the whole argument is written out).
//
// An array of classes is one block of objects, so `ps[i]` hands out a pointer
// *into* that block. `push` may move the block and `pop` hands the slot back to
// the next `push`, so a reference taken beforehand names memory that is no
// longer the element. The analysis is a source-order walk of one body with a
// loop pre-scanned, because a mutation at the bottom of a loop reaches a
// reference taken at the top on the next pass.

/** The array root a reference or a mutation names; the empty string when it cannot be named. */
const UNNAMED: string = ""

/** The expression an array is read from, and the names it goes by. */
class ArraySource {
  expr: Node
  /** The element class: arrays of two classes are never one, however little is known of their names. */
  elem: string
  /** `expr` as it is spelled, or `UNNAMED`. */
  root: string
  /** The places `expr` may read, looked up once: a reference is asked about at every mutation after it. */
  places: ArrayPlace[] | null

  constructor(expr: Node, elem: string) {
    this.expr = expr
    this.elem = elem
    this.root = referenceRoot(expr)
    this.places = null
  }
}

/** One array a call may change the length of, named for the message. */
class Mutation {
  array: ArraySource
  what: string

  constructor(array: ArraySource, what: string) {
    this.array = array
    this.what = what
  }
}

/** A live element reference: the local naming it, the array it points into, what invalidated it. */
class ElementRef {
  local: Local
  array: ArraySource
  arrayText: string
  /** The mutation that may have moved the storage, or the empty string while the reference is good. */
  invalidatedBy: string
  /**
   * A whole-slot store into the array since the reference was last read, or
   * `null`. Only an observing walk sets it (`slotOverwrites`): the store is
   * legal, and what it records is a difference from TypeScript, not an error.
   */
  overwrittenBy: Node | null
  /**
   * The reference points at a slot still inside the array: `a[i]` or a
   * `for ... of` variable. `a.pop()` hands out the slot it dropped, which no
   * in-bounds store can reach, so a store never overwrites what it reads.
   */
  inBounds: boolean

  constructor(local: Local, array: ArraySource, arrayText: string) {
    this.local = local
    this.array = array
    this.arrayText = arrayText
    this.invalidatedBy = ""
    this.overwrittenBy = null
    this.inBounds = true
  }

  /** Whether a change to `root`'s `elem` slots may reach this reference. */
  reachedBy(root: string, elem: string): boolean {
    const array = this.array
    return array.elem === elem && (root === UNNAMED || array.root === UNNAMED || array.root === root)
  }
}

/**
 * NL8004's fact: `store` (`ps[i] = q`) wrote a whole slot of the array the
 * element reference `reference` points into while it was live, and `read` is
 * the first use of `reference` after it. Natively `reference` then reads what
 * the store wrote, because it points at the slot; under TypeScript it still
 * holds the object the slot held before.
 */
export class SlotOverwrite {
  store: Node
  reference: Local
  read: Node

  constructor(store: Node, reference: Local, read: Node) {
    this.store = store
    this.reference = reference
    this.read = read
  }
}

/**
 * `xs`, `this.bodies`, `a.b.c` — how two references are told apart. A
 * pattern's hidden receiver holds a value no path names, `getItems(o)`, so
 * its reads are rooted where the hand-written `getItems(o)[0]` is: nowhere.
 */
export const referenceRoot = (expr: Node): string => {
  const inner = unwrapParens(expr)
  if (inner.kind === NodeKind.Ident) {
    return isPatternReceiverName(inner.text) ? UNNAMED : inner.text
  }
  if (inner.kind === NodeKind.This) {
    return "this"
  }
  if (inner.kind === NodeKind.Member) {
    const base = referenceRoot(inner.children[0])
    return base === UNNAMED ? UNNAMED : `${base}.${inner.text}`
  }
  return UNNAMED
}

/**
 * The class `expr`'s slots hold inline, or the empty string when `expr` is not
 * an array that stores its elements by value. The *symbol* is what two arrays are
 * compared by when one of them cannot be named: element types are exact here,
 * so a `FunctionSig[]` and an `ImportBinding[]` are never the same array.
 */
export const inlineArrayElement = (program: CheckedProgram, table: TypeTable, expr: Node): string => {
  const type = program.nodeTypes[expr.id]
  if (type < 0 || !table.isArray(type)) {
    return ""
  }
  const info = inlineElementStruct(program, table, table.refOf(type))
  return info === null ? "" : info.symbol
}

/** How the root is spelled in a message; an unnameable receiver borrows the type's name. */
const rootText = (program: CheckedProgram, table: TypeTable, expr: Node): string => {
  const root = referenceRoot(expr)
  if (root !== UNNAMED) {
    return root
  }
  const type = program.nodeTypes[expr.id]
  return type < 0 ? "the array" : table.typeName(type)
}

/**
 * Whether `call` is an `xs.find(f)` the checker has made a call of its
 * template: the array is the first argument, and the answer is one of its
 * elements.
 */
export const isFindCall = (call: Node): boolean =>
  call.kind === NodeKind.Call &&
  call.children[0].kind === NodeKind.Ident &&
  arrayMethodOfLocal(call.children[0].text) === "find"

/** The array `expr` reads an element of (`a[i]`, `a.pop()`, `a.find(f)`), or `null`. */
const elementSource = (program: CheckedProgram, table: TypeTable, expr: Node): Node | null => {
  const inner = unwrapParens(expr)
  if (inner.kind === NodeKind.Index && inlineArrayElement(program, table, inner.children[0]) !== "") {
    return inner.children[0]
  }
  if (
    inner.kind === NodeKind.Call &&
    inner.children[0].kind === NodeKind.Member &&
    inner.children[0].text === "pop"
  ) {
    const receiver = inner.children[0].children[0]
    if (inlineArrayElement(program, table, receiver) !== "") {
      return receiver
    }
  }
  if (isFindCall(inner) && inlineArrayElement(program, table, inner.children[1].children[0]) !== "") {
    return inner.children[1].children[0]
  }
  return null
}

/**
 * Every array the value of `expr` may be an element of: `elementSource`'s one,
 * or those of either side of a `m ?? p`, which is how a `find` is written where
 * a value is wanted.
 */
const elementSources = (program: CheckedProgram, table: TypeTable, expr: Node, out: Node[]): void => {
  const inner = unwrapParens(expr)
  if (inner.kind === NodeKind.Binary && inner.text === "??") {
    elementSources(program, table, inner.children[0], out)
    elementSources(program, table, inner.children[1], out)
    return
  }
  const source = elementSource(program, table, inner)
  if (source !== null) {
    out.push(source)
  }
}

/**
 * Every inline-element array this call may grow or shorten: the receiver of a
 * `push` / `pop`, and every mutable array argument of a user call or a `new`,
 * since the callee is free to push through it. A `readonly T[]` parameter is exactly the
 * promise that it does not, and is skipped.
 */
const collectMutations = (program: CheckedProgram, table: TypeTable, call: Node, out: Mutation[]): void => {
  if (call.children[0].kind === NodeKind.Member) {
    const method = call.children[0].text
    const receiver = call.children[0].children[0]
    const elem = inlineArrayElement(program, table, receiver)
    if ((method === "push" || method === "pop") && elem !== "") {
      const args = method === "push" ? "..." : ""
      out.push(
        new Mutation(
          new ArraySource(receiver, elem),
          `${rootText(program, table, receiver)}.${method}(${args})`
        )
      )
    }
  }
  const callee = program.nodeCallees[call.id]
  if (callee === null) {
    return
  }
  const offset = callee.owner === null ? 0 : 1
  const args = call.kind === NodeKind.New ? call.children[2] : call.children[1]
  let i = 0
  while (i < args.children.length) {
    const arg = args.children[i]
    const elem = inlineArrayElement(program, table, arg)
    const at = i + offset
    if (elem !== "" && at < callee.paramTypes.length && !table.isReadonlyArray(callee.paramTypes[at])) {
      out.push(new Mutation(new ArraySource(arg, elem), `${callee.sourceName}(...)`))
    }
    i = i + 1
  }
}

/**
 * One place a body reads an array or an object from: a local, `this`, a field
 * of another place, or any slot of one. Places a binding or an assignment may
 * have given the same value are joined into one class, which `joined` leads to.
 */
class ArrayPlace {
  /** The local a name is bound to: two that share a spelling are not one place. */
  local: Local | null
  /** The name, the field read, or `SLOT_STEP`. */
  step: string
  joined: ArrayPlace | null
  /** The first place read from this class, kept on the place that stands for it. */
  parts: ArrayPlace | null
  /** The next place in the same list: another part of one class, or another local of one name. */
  next: ArrayPlace | null

  constructor(local: Local | null, step: string, next: ArrayPlace | null) {
    this.local = local
    this.step = step
    this.joined = null
    this.parts = null
    this.next = next
  }
}

/** The step of `a[i]`: every slot is one place, since what `i` and `j` hold is not known. */
const SLOT_STEP: string = "[]"

/** Before an element class, the place every parameter of that element type is joined with; no name has a space. */
const PARAMETER_STEP: string = "a parameter of "

/** Before a node's id, the place the new value it makes is; no name has a space. */
const MADE_STEP: string = "a value made at "

/** The keys of a `Map`, a place of its own beside `SLOT_STEP`, its values; no field has a space. */
const KEYS_STEP: string = "its keys"

/** The global `Map` or `Set` whose method `call` calls, or `null` when it calls neither's. */
const collectionOf = (program: CheckedProgram, call: Node): StructInfo | null => {
  const callee = program.nodeCallees[call.id]
  const owner: StructInfo | null = callee?.owner ?? null
  if (owner === null || !isCollectionStruct(owner) || call.children[0].kind !== NodeKind.Member) {
    return null
  }
  return owner
}

/**
 * The template name the checker gave `call` when it rewrote a built-in method
 * into a call of a `std/` function, its receiver then the first argument, or
 * the name the call was written with. `""` for a call through a member.
 */
const calledName = (call: Node): string => {
  const callee = call.children[0]
  return callee.kind === NodeKind.Ident ? callee.text : ""
}

/** The array method `call` was rewritten from, or `""`. */
const arrayMethodOf = (call: Node): string => {
  const name = calledName(call)
  return name === "" ? "" : rewrittenArrayMethod(name)
}

/** Whether `call` is an `r.context(...)`, whose six templates share the start of their names. */
const addsContext = (call: Node): boolean => calledName(call).startsWith(RESULT_CONTEXT_LOCAL)

/** Whether `call` is the built-in `Ok(...)` or `Err(...)`, not a program's function of the name. */
const makesResult = (program: CheckedProgram, call: Node): boolean =>
  isResultConstructor(calledName(call)) && program.nodeCallees[call.id] === null

/** The argument of `call` that is the cause of the error it makes, or -1 when it makes none with one. */
const causeArgument = (call: Node): i32 => {
  const name = calledName(call)
  if (name === FAILURE_WRAP_LOCAL) {
    return 0
  }
  return name === ERROR_NEW_LOCAL ? 1 : -1
}

/** Whether `call` is a built-in one that answers a new value holding what it was given. */
const makesHolder = (program: CheckedProgram, call: Node): boolean => {
  const method = arrayMethodOf(call)
  if (method === "slice" || method === "filter" || method === "map") {
    return true
  }
  return addsContext(call) || causeArgument(call) >= 0 || makesResult(program, call)
}

/** The place that stands for `path`'s class. The way there is shortened, so a long chain of names is walked once. */
const classOf = (path: ArrayPlace): ArrayPlace => {
  let top = path
  let up = top.joined
  while (up !== null) {
    top = up
    up = top.joined
  }
  let at = path
  let next = at.joined
  while (next !== null) {
    at.joined = top
    at = next
    next = at.joined
  }
  return top
}

const sameName = (a: Local | null, b: Local | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return a === b
}

/** The fields and slots still to read from a place, the nearest to it first. */
class PathSteps {
  step: string
  next: PathSteps | null

  constructor(step: string, next: PathSteps | null) {
    this.step = step
    this.next = next
  }
}

/** Whether one of `paths` is in the class of `path`. */
const holdsClassOf = (paths: ArrayPlace[], path: ArrayPlace): boolean => {
  const top = classOf(path)
  return paths.some((other) => classOf(other) === top)
}

/** The place in the list `first` starts that is `local`'s, or reads `step` when there is none. */
const placeIn = (first: ArrayPlace | null, local: Local | null, step: string): ArrayPlace | null => {
  let path = first
  while (path !== null) {
    if (path.step === step && sameName(path.local, local)) {
      return path
    }
    path = path.next
  }
  return null
}

/**
 * Which of a body's places may hold one array. A join counts for the whole
 * body, wherever it stands: a loop runs a later binding before an earlier use,
 * so the order is not asked. A literal and every built-in that keeps or answers
 * what it was given are followed (`addCallPaths`, `joinCall`). A function or a
 * constructor called by its name, and a method of any class but `Map` and
 * `Set`, are not: what one stores or answers joins nothing
 * (docs/security/codegen.md).
 */
class ArrayNames {
  program: CheckedProgram
  table: TypeTable
  /** A name's entry in `named`, the list of the places so spelled. */
  byName: StringMap
  named: ArrayPlace[]
  /** The callback parameters a built-in passes something known (`passTo`). */
  passed: Local[]
  /** Set by `addPaths` when it meets a value it finds no place for. */
  missed: boolean
  /** Whether `collect` is inside an arrow the body holds. */
  inArrow: boolean

  constructor(program: CheckedProgram, table: TypeTable) {
    this.program = program
    this.table = table
    this.byName = new StringMap()
    this.named = []
    this.passed = []
    this.missed = false
    this.inArrow = false
  }

  /** The class of `local`, or of the name `name` when no local stands for it. */
  namePlace(local: Local | null, name: string): ArrayPlace {
    const at = this.byName.get(name, -1)
    const first: ArrayPlace | null = at >= 0 && at < this.named.length ? this.named[at] : null
    const found = placeIn(first, local, name)
    if (found !== null) {
      return classOf(found)
    }
    const made = new ArrayPlace(local, name, null)
    if (first === null) {
      this.byName.set(name, this.named.length)
      this.named.push(made)
    } else {
      made.next = first.next
      first.next = made
    }
    return made
  }

  localPlace(local: Local): ArrayPlace {
    const outer = local.captureOf ?? local
    return this.namePlace(outer, outer.name)
  }

  /** The class of what `step` reads from `base`. */
  partOf(base: ArrayPlace, step: string): ArrayPlace {
    const from = classOf(base)
    const found = placeIn(from.parts, null, step)
    if (found !== null) {
      return classOf(found)
    }
    const made = new ArrayPlace(null, step, from.parts)
    from.parts = made
    return made
  }

  /**
   * The places `expr` may read: one for each arm of a `c ? a : b` or an
   * `a ?? b`, and none for a constant or a call `addCallPaths` does not follow.
   * It joins nothing, so what a reference is refused for does not depend on
   * what was asked before it.
   */
  pathsOf(expr: Node): ArrayPlace[] {
    const out: ArrayPlace[] = []
    this.addPaths(expr, null, out)
    return out
  }

  /** Each place `expr` may read, with the steps of `rest` then read from it. */
  addPaths(expr: Node, rest: PathSteps | null, out: ArrayPlace[]): void {
    const inner = unwrapParens(expr)
    if (inner.kind === NodeKind.Ident) {
      const local = this.program.nodeLocals[inner.id]
      const place = local === null ? this.namePlace(null, inner.text) : this.localPlace(local)
      out.push(this.readThrough(place, rest))
    } else if (inner.kind === NodeKind.This) {
      out.push(this.readThrough(this.namePlace(null, "this"), rest))
    } else if (inner.kind === NodeKind.Member || inner.kind === NodeKind.Index) {
      const step = inner.kind === NodeKind.Member ? inner.text : SLOT_STEP
      this.addPaths(inner.children[0], new PathSteps(step, rest), out)
    } else if (inner.kind === NodeKind.Conditional) {
      this.addPaths(inner.children[1], rest, out)
      this.addPaths(inner.children[2], rest, out)
    } else if (inner.kind === NodeKind.Binary) {
      if (inner.text === "??") {
        this.addPaths(inner.children[0], rest, out)
      }
      if (inner.text === "??" || inner.text === "=") {
        this.addPaths(inner.children[1], rest, out)
      }
    } else if (inner.kind === NodeKind.Call) {
      const before = out.length
      this.addCallPaths(inner, rest, out)
      if (out.length === before) {
        this.missed = true
      }
    } else if (
      inner.kind === NodeKind.New ||
      inner.kind === NodeKind.Object ||
      inner.kind === NodeKind.Array
    ) {
      out.push(this.readThrough(this.madePlace(inner), rest))
    } else {
      this.missed = true
    }
  }

  /** The places a built-in's answer may be: what it was called on, a part of that, or a new value (`joinCall`). */
  addCallPaths(call: Node, rest: PathSteps | null, out: ArrayPlace[]): void {
    const callee = call.children[0]
    const args = call.children[1].children
    if (makesHolder(this.program, call)) {
      out.push(this.readThrough(this.madePlace(call), rest))
      return
    }
    const name = calledName(call)
    if (
      args.length > 0 &&
      (name === SORT_LOCAL ||
        name === FAILURE_FIND_CAUSE_LOCAL ||
        name === FAILURE_WITH_CONTEXT_LOCAL ||
        name === FAILURE_WITH_TIME_LOCAL ||
        this.program.nodeBuiltins[call.id] === "async.lend")
    ) {
      this.addPaths(args[0], rest, out)
      return
    }
    if (isFindCall(call)) {
      // The answer is an element, so a field of it is that element's field.
      this.addPaths(args[0], new PathSteps(SLOT_STEP, rest), out)
      return
    }
    if (callee.kind !== NodeKind.Member) {
      return
    }
    const receiver = callee.children[0]
    const type = this.program.nodeTypes[receiver.id]
    const read = type < 0 ? type : this.table.stripAbsent(type)
    if (read < 0) {
      return
    }
    const method = callee.text
    if (this.table.isResult(read)) {
      if (method === "orReturn" || method === "expect" || method === "unwrapOr") {
        this.addPaths(receiver, new PathSteps("value", rest), out)
        if (method === "unwrapOr" && args.length > 0) {
          this.addPaths(args[0], rest, out)
        }
      }
      return
    }
    const owner = collectionOf(this.program, call)
    if (owner === null) {
      if (method === "pop" && this.table.isArray(read)) {
        this.addPaths(receiver, new PathSteps(SLOT_STEP, rest), out)
      }
    } else if (method === "get") {
      this.addPaths(receiver, new PathSteps(SLOT_STEP, rest), out)
    } else if (method === "keys" && isMapOwner(owner)) {
      this.addPaths(receiver, new PathSteps(KEYS_STEP, rest), out)
    } else if (method === "set" || method === "add" || method === "values" || method === "keys") {
      this.addPaths(receiver, rest, out)
    }
  }

  /** The new value a literal, a `new` or a call `makesHolder` names makes. */
  madePlace(node: Node): ArrayPlace {
    return this.namePlace(null, `${MADE_STEP}${node.id}`)
  }

  readThrough(base: ArrayPlace, steps: PathSteps | null): ArrayPlace {
    let place = base
    let left = steps
    while (left !== null) {
      place = this.partOf(place, left.step)
      left = left.next
    }
    return place
  }

  /** Make two places one class, and then each pair of places read from them alike. */
  join(a: ArrayPlace, b: ArrayPlace): void {
    const into = classOf(a)
    const from = classOf(b)
    if (into === from) {
      return
    }
    from.joined = into
    let part = from.parts
    from.parts = null
    while (part !== null) {
      const next = part.next
      // A part can be the class itself (`n = n.next`), so joining two may move `into`.
      const top = classOf(into)
      const alike = placeIn(top.parts, null, part.step)
      if (alike === null) {
        part.next = top.parts
        top.parts = part
      } else {
        this.join(alike, part)
      }
      part = next
    }
  }

  /** Whether a value of `type` can be an array, or lead to one. */
  mayHoldArray(type: i32): boolean {
    return type >= 0 && this.table.isPointerValue(type) && this.table.stripAbsent(type) !== T_STRING
  }

  /** Join `target` with every place `value` may read. */
  give(target: ArrayPlace, value: Node): void {
    for (const path of this.pathsOf(value)) {
      this.join(target, path)
    }
  }

  /**
   * Join a parameter with every other whose elements are its own: a caller may
   * pass one array for both. One that is an array of arrays is joined by its slots.
   * A callback's is not when `passTo` knows all it may be: no caller chooses it.
   * Nor is a captured name when the body is the arrow's own: the walk over the
   * function around it reads this body too, and knows what each name may be.
   */
  joinParameter(name: Node): void {
    const bound = this.program.nodeLocals[name.id]
    if (bound !== null && bound.captureOf !== null && !this.inArrow) {
      return
    }
    const local = sourceLocal(bound)
    const read = this.program.nodeTypes[name.id]
    if (local === null || local.storage !== STORAGE_PARAM || read < 0) {
      return
    }
    if (this.passed.some((known) => known === local)) {
      return
    }
    let type = this.table.stripNull(read)
    let place = this.localPlace(local)
    while (this.table.isArray(type)) {
      const element = this.table.refOf(type)
      const record = inlineElementStruct(this.program, this.table, element)
      if (record !== null) {
        this.join(place, this.namePlace(null, `${PARAMETER_STEP}${record.symbol}`))
        return
      }
      type = this.table.stripNull(element)
      place = this.partOf(place, SLOT_STEP)
    }
  }

  /** Join what `steps` reads from each place `holder` may be with what `value` puts there. */
  store(holder: Node, steps: PathSteps, value: Node): void {
    if (!this.mayHoldArray(this.program.nodeTypes[value.id])) {
      return
    }
    for (const base of this.pathsOf(holder)) {
      this.give(this.readThrough(base, steps), value)
    }
  }

  /** Join the part `step` of the new value `made` makes with what `value` puts there. */
  storeMade(made: Node, step: string, value: Node): void {
    if (this.mayHoldArray(this.program.nodeTypes[value.id])) {
      this.give(this.partOf(this.madePlace(made), step), value)
    }
  }

  /** Join `target` with what `steps` reads from each place `from` may be. */
  giveRead(target: ArrayPlace, from: Node, steps: PathSteps): void {
    const read: ArrayPlace[] = []
    this.addPaths(from, steps, read)
    for (const path of read) {
      this.join(target, path)
    }
  }

  /**
   * Join parameter `at` of the callback `arrow` with what a built-in passes for
   * it, `steps` read from `from`. A parameter has a local only where it is read,
   * so its body is searched for the name.
   */
  passTo(arrow: Node, at: i32, from: Node, steps: PathSteps): void {
    if (arrow.kind !== NodeKind.Arrow || at >= arrow.children[1].children.length) {
      return
    }
    const local = this.parameterRead(arrow.children[3], arrow.children[1].children[at].children[0].text)
    if (local === null || !this.mayHoldArray(local.type)) {
      return
    }
    this.missed = false
    this.giveRead(this.localPlace(local), from, steps)
    if (!this.missed) {
      this.passed.push(local)
    }
  }

  /** The arrow's parameter `name`, from where `node` reads it, or `null` when nothing does. */
  parameterRead(node: Node, name: string): Local | null {
    if (node.kind === NodeKind.Ident && node.text === name) {
      const local = sourceLocal(this.program.nodeLocals[node.id])
      if (local !== null && local.storage === STORAGE_PARAM) {
        return local
      }
    }
    if (node.kind === NodeKind.Arrow && node.children[1].children.some((p) => p.children[0].text === name)) {
      return null
    }
    for (const child of node.children) {
      const found = this.parameterRead(child, name)
      if (found !== null) {
        return found
      }
    }
    return null
  }

  /** Join the slots of the array the `map` call `made` makes with what its callback answers. */
  storeAnswers(made: Node, body: Node): void {
    if (body.kind === NodeKind.Return) {
      if (body.children.length > 0) {
        this.storeMade(made, SLOT_STEP, body.children[0])
      }
    } else if (body.kind !== NodeKind.Arrow) {
      for (const child of body.children) {
        this.storeAnswers(made, child)
      }
    }
  }

  /** Join what an array's method, or a `forEach`, passes its callback and copies into its answer. */
  joinArrayMethod(call: Node, method: string): void {
    const args = call.children[1].children
    const slot = new PathSteps(SLOT_STEP, null)
    if (method === "slice" || method === "filter") {
      this.giveRead(this.partOf(this.madePlace(call), SLOT_STEP), args[0], slot)
    }
    if (args.length < 2) {
      return
    }
    const callback = unwrapParens(args[1])
    if (callback.kind !== NodeKind.Arrow) {
      return
    }
    // The callback of `reduce` takes the accumulator, never an array, before the element.
    this.passTo(callback, method === "reduce" ? 1 : 0, args[0], slot)
    if (method === "sort") {
      this.passTo(callback, 1, args[0], slot)
    } else if (calledName(call) === collectionForEachLocal(FOR_EACH_ENTRY)) {
      this.passTo(callback, 1, args[0], new PathSteps(KEYS_STEP, slot))
    } else if (method === "map") {
      const body = callback.children[3]
      if (body.kind === NodeKind.Block) {
        this.storeAnswers(call, body)
      } else {
        this.storeMade(call, SLOT_STEP, body)
      }
    }
  }

  /** Join what a built-in call stores in its receiver, or copies out of it. */
  joinCall(call: Node): void {
    const args = call.children[1].children
    if (call.children[0].kind !== NodeKind.Member) {
      if (args.length > 0) {
        this.joinNamedCall(call, args)
      }
      return
    }
    const receiver = call.children[0].children[0]
    const method = call.children[0].text
    const type = this.program.nodeTypes[receiver.id]
    const slot = new PathSteps(SLOT_STEP, null)
    const owner = collectionOf(this.program, call)
    if (owner !== null) {
      if (method === "add" && args.length > 0) {
        this.store(receiver, slot, args[0])
      } else if (method === "set" && args.length > 1) {
        this.store(receiver, new PathSteps(KEYS_STEP, slot), args[0])
        this.store(receiver, slot, args[1])
      }
    } else if (method === "push" && type >= 0 && this.table.isArray(this.table.stripAbsent(type))) {
      for (const arg of args) {
        this.store(receiver, slot, arg)
      }
    }
  }

  /** The same for a call that is spelled, or that the checker rewrote, as one of a name. */
  joinNamedCall(call: Node, args: Node[]): void {
    const cause = causeArgument(call)
    if (cause >= 0) {
      if (cause < args.length) {
        this.storeMade(call, "cause", args[cause])
      }
    } else if (makesResult(this.program, call)) {
      this.storeMade(call, calledName(call) === "Ok" ? "value" : "error", args[0])
    } else if (addsContext(call)) {
      const made = this.madePlace(call)
      this.giveRead(this.partOf(made, "value"), args[0], new PathSteps("value", null))
      this.giveRead(this.partOf(this.partOf(made, "error"), "cause"), args[0], new PathSteps("error", null))
    } else if (calledName(call) === FAILURE_FIND_CAUSE_LOCAL) {
      // The answer is any link of the chain, so an error and its cause are one place.
      for (const link of this.pathsOf(args[0])) {
        this.join(link, this.partOf(link, "cause"))
      }
    } else {
      const method = calledName(call) === SORT_LOCAL ? "sort" : arrayMethodOf(call)
      if (method !== "") {
        this.joinArrayMethod(call, method)
      }
    }
  }

  /** Join each field or element of a literal with what is written, or spread, there. */
  joinLiteral(literal: Node): void {
    for (const part of literal.children) {
      if (literal.kind === NodeKind.Array) {
        this.storeMade(literal, SLOT_STEP, part)
      } else if (part.kind === NodeKind.Property) {
        this.storeMade(literal, part.text, part.children[0])
      } else if (part.kind === NodeKind.Spread) {
        const copy = this.program.nodeSpreadCopies[part.id]
        if (copy !== null) {
          for (const field of copy.fields) {
            this.giveRead(
              this.partOf(this.madePlace(literal), field),
              part.children[0],
              new PathSteps(field, null)
            )
          }
        }
      }
    }
  }

  /** Join what every binding, assignment, stored element and parameter under `node` gives a second name. */
  collect(node: Node): void {
    if (node.kind === NodeKind.VarDecl) {
      const local = this.program.nodeLocals[node.id]
      if (local !== null && this.mayHoldArray(local.type)) {
        this.give(this.localPlace(local), node.children[2])
      }
    } else if (node.kind === NodeKind.Binary && node.text === "=") {
      // The value's type, since a target that is a name has none recorded.
      if (this.mayHoldArray(this.program.nodeTypes[node.children[1].id])) {
        for (const target of this.pathsOf(node.children[0])) {
          this.give(target, node.children[1])
        }
      }
    } else if (node.kind === NodeKind.ForOf && node.children[0].kind === NodeKind.Var) {
      const local = this.program.nodeLocals[node.children[0].children[0].children[0].id]
      if (local !== null && this.mayHoldArray(local.type)) {
        this.giveRead(this.localPlace(local), node.children[1], new PathSteps(SLOT_STEP, null))
      }
    } else if (node.kind === NodeKind.Call) {
      this.joinCall(node)
    } else if (node.kind === NodeKind.Object || node.kind === NodeKind.Array) {
      this.joinLiteral(node)
    } else if (node.kind === NodeKind.Ident) {
      this.joinParameter(node)
    }
    const around = this.inArrow
    this.inArrow = around || node.kind === NodeKind.Arrow
    for (const child of node.children) {
      this.collect(child)
    }
    this.inArrow = around
  }
}

/** Whether a binary operator writes its left operand: `=` and every `op=`. */
const writesLeft = (op: string): boolean => {
  if (op === "=") {
    return true
  }
  if (op.length < 2 || !op.endsWith("=")) {
    return false
  }
  return op !== "===" && op !== "!==" && op !== "==" && op !== "!=" && op !== "<=" && op !== ">="
}

/**
 * The operands `node` evaluates left to right and uses only once all of them
 * have run: a call's or a `new`'s arguments, an object literal's values and an
 * array literal's elements. Empty for every other node.
 */
const orderedOperands = (node: Node): Node[] => {
  const out: Node[] = []
  if (node.kind === NodeKind.Call) {
    for (const arg of node.children[1].children) {
      out.push(arg)
    }
  } else if (node.kind === NodeKind.New) {
    for (const arg of node.children[2].children) {
      out.push(arg)
    }
  } else if (node.kind === NodeKind.Array) {
    for (const element of node.children) {
      out.push(element)
    }
  } else if (node.kind === NodeKind.Object) {
    for (const property of node.children) {
      if (property.children.length > 0) {
        out.push(property.children[0])
      }
    }
  }
  return out
}

/**
 * The array a whole-slot store writes into — `ps` of `ps[i] = q` when `ps`
 * stores its elements inline — or `null`. A field store `ps[i].x = 1` is not
 * one: it writes into the element a reference points at, in both readings.
 */
export const slotStoreArray = (program: CheckedProgram, table: TypeTable, node: Node): Node | null => {
  if (node.kind !== NodeKind.Binary || node.text !== "=") {
    return null
  }
  const target = unwrapParens(node.children[0])
  if (target.kind !== NodeKind.Index || !storesInlineElements(program, table, target.children[0])) {
    return null
  }
  return target.children[0]
}

/**
 * The walk's state, a class because Nish-0 has no closures (as `PerfWalk` is).
 *
 * It runs in one of two modes. The checker's (`ctx` set) reports a reference
 * used after a mutation that may have moved it. The observing one (`ctx`
 * `null`, `overwrites` set) runs over a body that has already checked, for the
 * portability pass, and records every `SlotOverwrite` instead; the references
 * it tracks, and when each one dies, are the same in both.
 */
class RefWalk {
  program: CheckedProgram
  table: TypeTable
  ctx: CheckContext | null
  live: ElementRef[]
  /**
   * Every local declared in the blocks still open, innermost last. A block that
   * ends keeps a reference it bound by assignment to a local declared outside
   * it (`if (c) { q = p }`), because `q` outlives the block.
   */
  declared: Local[]
  /**
   * The assignment that is the statement being walked, directly inside a
   * block, and the length of `live` when that block opened. Only such an
   * assignment surely runs after what the block bound before it, so only it
   * replaces what its local held.
   */
  statement: Node | null
  statementBlock: i32
  /** One report per body: `ctx.error` suppresses the rest anyway, and stage0 stops here too. */
  reported: boolean
  /** What an observing walk has found; `null` in the checker's, which skips that work. */
  overwrites: SlotOverwrite[] | null
  /**
   * The observing walk's `aliasedRecordElements`: a store into an array of one
   * of these elements is taken to reach every reference of that element type,
   * whatever the array is called. Empty in the checker's walk, whose rule this
   * must not widen.
   */
  aliased: StringSet
  /**
   * WP29 P2: each name a scope's task was handed, as its argument or as a
   * capture of its arrow, beside the scope it was filed on. The task reads it
   * when the scope joins, at the end of the block that declared the scope, so
   * it is read again there (`readHeld`): a `push` between the `spawn` and the
   * join may have moved the element it refers to.
   */
  held: Node[]
  heldScopes: Local[]
  /** The body walked, which `names` is read from. */
  body: Node
  /** Built by the first question a spelling does not settle; most bodies ask none. */
  names: ArrayNames | null

  constructor(
    program: CheckedProgram,
    table: TypeTable,
    body: Node,
    ctx: CheckContext | null,
    overwrites: SlotOverwrite[] | null,
    aliased: StringSet
  ) {
    this.program = program
    this.table = table
    this.ctx = ctx
    this.live = []
    this.declared = []
    this.statement = null
    this.statementBlock = 0
    this.reported = false
    this.overwrites = overwrites
    this.aliased = aliased
    this.held = []
    this.heldScopes = []
    this.body = body
    this.names = null
  }

  arrayNames(): ArrayNames {
    const built = this.names
    if (built !== null) {
      return built
    }
    const names = new ArrayNames(this.program, this.table)
    names.collect(this.body)
    this.names = names
    return names
  }

  /** The array `expr` reads, with the class of its elements. */
  sourceOf(expr: Node): ArraySource {
    return new ArraySource(expr, inlineArrayElement(this.program, this.table, expr))
  }

  placesOf(array: ArraySource): ArrayPlace[] {
    const known = array.places
    if (known !== null) {
      return known
    }
    const places = this.arrayNames().pathsOf(array.expr)
    array.places = places
    return places
  }

  /**
   * Whether `a` and `b` may be one array: spelled alike, or two names the body
   * may have given one value.
   */
  sameArray(a: ArraySource, b: ArraySource): boolean {
    if (a.elem !== b.elem) {
      return false
    }
    if (a.root !== UNNAMED && a.root === b.root) {
      return true
    }
    const right = this.placesOf(b)
    return this.placesOf(a).some((left) => holdsClassOf(right, left))
  }

  /**
   * What, anywhere inside `node`, may grow or shorten `array` -- a call's or a
   * `new`'s text, as `collectMutations` names it -- or `""` when nothing does.
   */
  mutationOf(node: Node, array: ArraySource): string {
    if (node.kind === NodeKind.Call || node.kind === NodeKind.New) {
      const found: Mutation[] = []
      collectMutations(this.program, this.table, node, found)
      for (const m of found) {
        if (this.sameArray(m.array, array)) {
          return m.what
        }
      }
    }
    for (const child of node.children) {
      const what = this.mutationOf(child, array)
      if (what !== "") {
        return what
      }
    }
    return ""
  }

  /** A `spawn` at `node`: hold every name its task reads until its scope joins. */
  holdTaskInputs(node: Node): void {
    const callee = this.program.nodeCallees[node.id]
    const instance: Instantiation | null = callee?.instance ?? null
    const member = node.children[0]
    if (instance === null || instance.parallel !== PAR_SPAWN || member.kind !== NodeKind.Member) {
      return
    }
    const receiver = unwrapParens(member.children[0])
    const scope: Local | null =
      receiver.kind === NodeKind.Ident ? sourceLocal(this.program.nodeLocals[receiver.id]) : null
    if (scope === null) {
      return
    }
    const args = node.children[1].children
    const names: Node[] = []
    let k = 0
    while (k < args.length) {
      const arg = args[k]
      if (arg.kind === NodeKind.Arrow) {
        capturedReads(this.program, arg, names)
      } else if (k === 1) {
        namesUnder(arg, names)
      }
      k = k + 1
    }
    for (const name of names) {
      this.held.push(name)
      this.heldScopes.push(scope)
    }
  }

  /** The end of `block`: every held name of a scope it declared is read by that scope's join, here. */
  readHeld(block: Node): void {
    const keptNames: Node[] = []
    const keptScopes: Local[] = []
    let i = 0
    while (i < this.held.length && i < this.heldScopes.length) {
      const name = this.held[i]
      const scope = this.heldScopes[i]
      if (declaresUsing(this.program, block, scope)) {
        this.visitIdentifier(name)
      } else {
        keptNames.push(name)
        keptScopes.push(scope)
      }
      i = i + 1
    }
    this.held = keptNames
    this.heldScopes = keptScopes
  }

  report(node: Node, message: string): void {
    const ctx = this.ctx
    if (ctx !== null) {
      ctx.error(node, message)
    }
    this.reported = true
  }

  /**
   * A block has ended: forget every reference bound since `depth` to a local
   * declared since `declaredDepth`. One bound to a local declared outside the
   * block, by an assignment inside it, stays live.
   */
  dropTo(depth: i32, declaredDepth: i32): void {
    const kept: ElementRef[] = []
    let i = depth
    while (i < this.live.length) {
      if (!this.declaredSince(this.live[i].local, declaredDepth)) {
        kept.push(this.live[i])
      }
      i = i + 1
    }
    this.keepFrom(depth, kept)
    while (this.declared.length > declaredDepth) {
      this.declared.pop()
    }
  }

  /** Replace every reference from `depth` on with `kept`. */
  keepFrom(depth: i32, kept: ElementRef[]): void {
    while (this.live.length > depth) {
      this.live.pop()
    }
    for (const ref of kept) {
      this.live.push(ref)
    }
  }

  /** Whether `local` was declared in a block opened at `declaredDepth` or inside it. */
  declaredSince(local: Local, declaredDepth: i32): boolean {
    let i = declaredDepth
    while (i < this.declared.length) {
      if (this.declared[i] === local) {
        return true
      }
      i = i + 1
    }
    return false
  }

  /** Whether the mutation may move or reuse the slot `ref` points at. */
  movedBy(ref: ElementRef, m: Mutation): boolean {
    return ref.reachedBy(m.array.root, m.array.elem) || this.sameArray(ref.array, m.array)
  }

  /** Mark every live reference the mutation may have invalidated. */
  invalidate(m: Mutation): void {
    let i = 0
    while (i < this.live.length) {
      const ref = this.live[i]
      if (ref.invalidatedBy === "" && this.movedBy(ref, m)) {
        this.live[i].invalidatedBy = m.what
      }
      i = i + 1
    }
  }

  /**
   * When `node` is a whole-slot store and this walk observes, mark every live
   * reference it may have overwritten. Which slot is not asked: `ps[i] = q` and
   * `r = ps[j]` are taken to meet whatever `i` and `j` are, the conservative
   * answer.
   */
  overwrite(node: Node): void {
    if (this.overwrites === null) {
      return
    }
    const array = slotStoreArray(this.program, this.table, node)
    if (array === null) {
      return
    }
    const elem = inlineArrayElement(this.program, this.table, array)
    const root = this.aliased.has(elem) ? UNNAMED : referenceRoot(array)
    let i = 0
    while (i < this.live.length) {
      const ref = this.live[i]
      if (ref.inBounds && ref.overwrittenBy === null && ref.reachedBy(root, elem)) {
        this.live[i].overwrittenBy = node
      }
      i = i + 1
    }
  }

  /**
   * The pre-scan of a loop: every mutation anywhere inside `node` into `out`,
   * and every whole-slot store marked as it is found.
   */
  mutationsWithin(node: Node, out: Mutation[]): void {
    if (node.kind === NodeKind.Call) {
      collectMutations(this.program, this.table, node, out)
    }
    this.overwrite(node)
    for (const child of node.children) {
      this.mutationsWithin(child, out)
    }
  }

  visit(node: Node): void {
    if (node.kind === NodeKind.Ident) {
      this.visitIdentifier(node)
      return
    }
    if (node.kind === NodeKind.Block || node.kind === NodeKind.Case || node.kind === NodeKind.Default) {
      const depth = this.live.length
      const declaredDepth = this.declared.length
      for (const child of node.children) {
        const expression = child.kind === NodeKind.ExprStmt ? unwrapParens(child.children[0]) : child
        this.statement = expression.kind === NodeKind.Binary && expression.text === "=" ? expression : null
        this.statementBlock = depth
        this.visit(child)
      }
      this.statement = null
      if (this.held.length > 0) {
        this.readHeld(node)
      }
      this.dropTo(depth, declaredDepth)
      return
    }
    if (
      node.kind === NodeKind.For ||
      node.kind === NodeKind.ForOf ||
      node.kind === NodeKind.While ||
      node.kind === NodeKind.Do
    ) {
      this.visitLoop(node)
      return
    }
    this.checkOperandOrder(node)
    this.checkFieldStore(node)
    if (node.kind === NodeKind.Call) {
      this.visitCall(node)
      return
    }
    if (node.kind === NodeKind.VarDecl) {
      this.visitDeclaration(node)
      return
    }
    this.visitChildren(node)
    // The store happens after both sides are evaluated, so a reference read
    // on its right-hand side is read before it is overwritten.
    this.overwrite(node)
    if (node.kind === NodeKind.Binary && node.text === "=") {
      this.visitAssignment(node)
    }
  }

  /**
   * An operand that reads an inline element (`ps[0]`, `ps.pop()`) is that
   * element's address, held unnamed until the call or literal uses it; an
   * operand after it that may push to or pop from the same array can move or
   * reuse that storage first (`f(ps[0], grow(ps))`). The checker's walk only;
   * the observing one has nothing to record here.
   */
  checkOperandOrder(node: Node): void {
    if (this.ctx === null || this.reported) {
      return
    }
    const operands = orderedOperands(node)
    let i = 0
    while (i < operands.length) {
      const operand = operands[i]
      i = i + 1
      const sources: Node[] = []
      elementSources(this.program, this.table, operand, sources)
      for (const source of sources) {
        const what = this.firstMutation(operands, i, this.sourceOf(source))
        if (what !== "") {
          this.reportOperand(operand, source, what)
          return
        }
      }
    }
  }

  /** What the first of `operands` from `from` on does that may move `array`'s storage, or "". */
  firstMutation(operands: Node[], from: i32, array: ArraySource): string {
    let i = from
    while (i < operands.length) {
      const what = this.mutationOf(operands[i], array)
      if (what !== "") {
        return what
      }
      i = i + 1
    }
    return ""
  }

  reportOperand(operand: Node, source: Node, what: string): void {
    this.report(
      operand,
      `\`${what}\` runs after this reads an element of \`${rootText(this.program, this.table, source)}\`, and the push may move that storage first; copy the fields you need into locals before pushing`
    )
  }

  /**
   * `ps[i].x = v` and `ps[i].x op= v` name their element before the right
   * side runs, as JavaScript does. A right side that pushes to or pops from
   * `ps` can take that element out of the array or put another in its slot,
   * and JavaScript's store then lands in the object it took out; the slot it
   * writes here holds whatever is there now. The emitter keeps a store it
   * cannot see this for in bounds (`emitStoreReceiver`, CG-14); one it can see
   * is refused.
   */
  checkFieldStore(node: Node): void {
    if (this.ctx === null || this.reported || node.kind !== NodeKind.Binary || !writesLeft(node.text)) {
      return
    }
    const target = unwrapParens(node.children[0])
    if (target.kind !== NodeKind.Member) {
      return
    }
    const sources: Node[] = []
    elementSources(this.program, this.table, target.children[0], sources)
    let what = ""
    let moved: Node | null = null
    for (const source of sources) {
      if (moved === null) {
        what = this.mutationOf(node.children[1], this.sourceOf(source))
        if (what !== "") {
          moved = source
        }
      }
    }
    if (moved !== null) {
      this.report(
        target,
        `\`${what}\` runs after this names an element of \`${rootText(this.program, this.table, moved)}\`, and may move that element or put another in its slot before the store; compute the right side into a local first`
      )
    }
  }

  visitChildren(node: Node): void {
    for (const child of node.children) {
      this.visit(child)
    }
  }

  visitIdentifier(node: Node): void {
    // A data-parallel arrow's capture is read here, as the local it was made
    // from: the call that runs the body is where the reference is used (WP29).
    const local = sourceLocal(this.program.nodeLocals[node.id])
    const overwrites = this.overwrites
    if (local === null || (this.reported && overwrites === null)) {
      return
    }
    let i = 0
    while (i < this.live.length) {
      const ref = this.live[i]
      if (ref.local !== local) {
        i = i + 1
        continue
      }
      const store = ref.overwrittenBy
      if (store !== null && overwrites !== null) {
        overwrites.push(new SlotOverwrite(store, local, node))
        this.live[i].overwrittenBy = null
      }
      if (ref.invalidatedBy !== "" && !this.reported) {
        this.report(
          node,
          `\`${this.program.localText(ref.local)}\` refers to an element of \`${ref.arrayText}\`, and \`${ref.invalidatedBy}\` may move or reuse that storage; index \`${ref.arrayText}\` again afterwards rather than holding the element across it`
        )
        return
      }
      i = i + 1
    }
  }

  visitLoop(node: Node): void {
    // Source order is not execution order here: a mutation at the bottom of the
    // body reaches a reference taken at the top on the next pass.
    const found: Mutation[] = []
    this.mutationsWithin(node, found)
    for (const m of found) {
      this.invalidate(m)
    }
    const depth = this.live.length
    const declaredDepth = this.declared.length
    // `for (const p of ps)` binds an element reference too. It is re-derived
    // from the header at the top of every pass, so it starts each iteration
    // valid and is only invalidated by a mutation inside the body.
    if (node.kind === NodeKind.ForOf) {
      const iterable = node.children[1]
      const elem = inlineArrayElement(this.program, this.table, iterable)
      const decl = node.children[0].children[0].children[0]
      const local = this.program.nodeLocals[decl.id]
      if (local !== null) {
        this.declared.push(local)
      }
      if (elem !== "" && local !== null) {
        this.live.push(
          new ElementRef(local, new ArraySource(iterable, elem), rootText(this.program, this.table, iterable))
        )
      }
    }
    this.visitChildren(node)
    this.dropTo(depth, declaredDepth)
  }

  visitCall(node: Node): void {
    this.visitChildren(node)
    this.holdTaskInputs(node)
    const found: Mutation[] = []
    collectMutations(this.program, this.table, node, found)
    for (const m of found) {
      // `xs.push(xs[0])`: the argument is read before `nish_array_grow` runs,
      // and the copy into the new slot reads it after.
      if (!this.reported) {
        for (const arg of node.children[1].children) {
          const sources: Node[] = []
          elementSources(this.program, this.table, arg, sources)
          for (const source of sources) {
            if (!this.reported && this.sameArray(this.sourceOf(source), m.array)) {
              this.report(
                arg,
                `\`${m.what}\` reads an element of \`${rootText(this.program, this.table, source)}\`, and the push may move that storage first; copy the fields you need into locals before pushing`
              )
            }
          }
        }
      }
      this.invalidate(m)
    }
  }

  visitDeclaration(node: Node): void {
    this.visitChildren(node)
    const local = this.program.nodeLocals[node.id]
    if (local === null) {
      return
    }
    this.declared.push(local)
    const initializer = node.children[2]
    if (initializer.kind !== NodeKind.Empty) {
      this.bind(local, initializer, this.live.length)
    }
  }

  /**
   * `q = p`: the local now holds whatever element `p` refers to, as a
   * declaration would, and no longer what it held before if that was bound in
   * this same block. One bound in an enclosing block stays, since the block
   * holding the assignment may not have run.
   */
  visitAssignment(node: Node): void {
    const target = unwrapParens(node.children[0])
    const local: Local | null = target.kind === NodeKind.Ident ? this.program.nodeLocals[target.id] : null
    if (local !== null) {
      const statement = this.statement
      const replaceFrom = statement !== null && statement === node ? this.statementBlock : this.live.length
      this.bind(local, node.children[1], replaceFrom)
    }
  }

  /**
   * Make `local` a live reference to every element `value` may evaluate to,
   * in place of the references it was bound to since `replaceFrom`.
   */
  bind(local: Local, value: Node, replaceFrom: i32): void {
    const found: ElementRef[] = []
    this.referencesOf(local, value, found)
    const kept: ElementRef[] = []
    let i = replaceFrom
    while (i < this.live.length) {
      if (this.live[i].local !== local) {
        kept.push(this.live[i])
      }
      i = i + 1
    }
    for (const ref of found) {
      kept.push(ref)
    }
    this.keepFrom(replaceFrom, kept)
  }

  /**
   * Every element reference `value` may evaluate to, bound to `local`: an
   * element read (`ps[0]`, `ps.pop()`, `ps.find(f)`), and the references it carries on from
   * another local (#646): a `const q = p` alias and so a chain of them, and
   * either side of a `c ? p : p2` or a `m ?? p`. Any other call's result is not one: a
   * helper given the reference may as well return a copy (`clone(ps[0])`).
   */
  referencesOf(local: Local, value: Node, out: ElementRef[]): void {
    const inner = unwrapParens(value)
    const source = elementSource(this.program, this.table, inner)
    if (source !== null) {
      const elem = inlineArrayElement(this.program, this.table, source)
      if (elem !== "") {
        const ref = new ElementRef(
          local,
          new ArraySource(source, elem),
          rootText(this.program, this.table, source)
        )
        ref.inBounds = inner.kind === NodeKind.Index || isFindCall(inner)
        out.push(ref)
      }
      return
    }
    if (inner.kind === NodeKind.Ident) {
      this.aliasesOf(local, sourceLocal(this.program.nodeLocals[inner.id]), out)
      return
    }
    if (inner.kind === NodeKind.Conditional) {
      this.referencesOf(local, inner.children[1], out)
      this.referencesOf(local, inner.children[2], out)
      return
    }
    if (inner.kind === NodeKind.Binary && inner.text === "??") {
      this.referencesOf(local, inner.children[0], out)
      this.referencesOf(local, inner.children[1], out)
    }
  }

  /** A copy, bound to `local`, of every live reference `from` holds, invalidation and all. */
  aliasesOf(local: Local, from: Local | null, out: ElementRef[]): void {
    if (from === null) {
      return
    }
    for (const ref of this.live) {
      if (ref.local === from) {
        const alias = new ElementRef(local, ref.array, ref.arrayText)
        alias.invalidatedBy = ref.invalidatedBy
        alias.inBounds = ref.inBounds
        out.push(alias)
      }
    }
  }
}

/** Every identifier under `node`, outside an arrow, in source order. */
const namesUnder = (node: Node, out: Node[]): void => {
  if (node.kind === NodeKind.Arrow) {
    return
  }
  if (node.kind === NodeKind.Ident) {
    out.push(node)
  }
  for (const child of node.children) {
    namesUnder(child, out)
  }
}

/** Whether `block` has a `using` statement that declares `scope`. */
const declaresUsing = (program: CheckedProgram, block: Node, scope: Local): boolean => {
  for (const stmt of block.children) {
    if (stmt.kind === NodeKind.Var && (stmt.flags & FLAG_USING) !== 0) {
      for (const decl of stmt.children[0].children) {
        const local = program.nodeLocals[decl.id]
        if (local !== null && local === scope) {
          return true
        }
      }
    }
  }
  return false
}

/**
 * WP15 §2a. Reported after the body has checked, like the performance
 * warnings, so every type and binding the walk reads is already recorded.
 */
export const checkElementReferences = (ctx: CheckContext, body: Node): void => {
  const walk = new RefWalk(ctx.program, ctx.table, body, ctx, null, new StringSet())
  walk.visit(body)
}

/**
 * The same walk over a body that has checked cleanly, recording what it saw
 * rather than reporting: every whole-slot store that overwrote an element a
 * live reference then read (NL8004, `src/portability/records.ts`). `program`
 * carries the body's own side tables, as the portability pass installs them,
 * and `aliased` is the body's `aliasedRecordElements`.
 */
export const slotOverwrites = (
  program: CheckedProgram,
  table: TypeTable,
  body: Node,
  aliased: StringSet
): SlotOverwrite[] => {
  const found: SlotOverwrite[] = []
  const walk = new RefWalk(program, table, body, null, found, aliased)
  walk.visit(body)
  return found
}

/** Whether `value` makes an array no other name can hold yet: a literal or a `new`. */
const isNewArrayValue = (value: Node): boolean => {
  const inner = unwrapParens(value)
  return inner.kind === NodeKind.Array || inner.kind === NodeKind.New
}

/**
 * Whether a use of the record array `node` under `parent` leaves it under its
 * own name: indexed, a member read through it (`length`, `push`), iterated,
 * handed to a call, or assigned a fresh array. Anything else — an initializer,
 * the value of an assignment, a return, a field of a literal — puts the same
 * array under a second name.
 */
const keepsItsName = (parent: Node, node: Node): boolean => {
  const first = unwrapParens(parent.children[0]) === node
  if (parent.kind === NodeKind.Index || parent.kind === NodeKind.Member) {
    return first
  }
  if (parent.kind === NodeKind.ForOf) {
    return unwrapParens(parent.children[1]) === node
  }
  if (parent.kind === NodeKind.Binary && parent.text === "=" && first) {
    return isNewArrayValue(parent.children[1])
  }
  return parent.kind === NodeKind.List
}

const collectAliased = (
  program: CheckedProgram,
  table: TypeTable,
  node: Node,
  parent: Node,
  out: StringSet
): void => {
  // An arrow argument's body is a function of its own, walked with its own
  // tables; what it aliases is its business, not the enclosing body's —
  // unless it captures this body's locals (WP29), when a second name it puts
  // a captured array under is read where the call runs it.
  if (node.kind === NodeKind.Arrow) {
    const reads: Node[] = []
    capturedReads(program, node, reads)
    if (reads.length === 0) {
      return
    }
  }
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.Member) {
    const elem = inlineArrayElement(program, table, node)
    if (elem !== "" && !keepsItsName(parent, node)) {
      out.add(elem)
    }
  }
  if (node.kind === NodeKind.VarDecl) {
    const local = program.nodeLocals[node.id]
    const initializer = node.children[2]
    if (local !== null && initializer.kind !== NodeKind.Empty && !isNewArrayValue(initializer)) {
      const elem = inlineArrayElement(program, table, initializer)
      if (elem !== "") {
        out.add(elem)
      }
    }
  }
  // A parenthesised use is judged by what is around the parentheses.
  const next = node.kind === NodeKind.Paren ? parent : node
  for (const child of node.children) {
    collectAliased(program, table, child, next, out)
  }
}

/**
 * The element types of the record arrays a body puts under more than one name
 * (`const qs = ps`, `qs = ps`, `this.f = ps`, `return ps`, a binding from a
 * call). Arrays are references, so after that a write through one name is a
 * write through the other, and a rule that tells arrays apart by their
 * spelling would miss it. The portability rows match an array of these
 * elements by its element type instead, the answer an unnameable array
 * already gets. An array handed to a call that keeps it is not seen here.
 */
export const aliasedRecordElements = (program: CheckedProgram, table: TypeTable, body: Node): StringSet => {
  const out = new StringSet()
  for (const child of body.children) {
    collectAliased(program, table, child, body, out)
  }
  return out
}

/**
 * `parallelMap`'s and `parallelFrom`'s own `new Array<U>(n)` (`std/threads.ts`)
 * for a `U` that crosses threads by copy (`crossesByCopy`): the region after it
 * writes every slot before the array is answered, and a panic ends the
 * process, so no zeroed string or array is ever read. Nothing else is let
 * past the refusal.
 */
const fillsEverySlot = (ctx: CheckContext, elem: i32): boolean => {
  const instance = ctx.currentInstance
  if (instance === null || !crossesByCopy(ctx.table, elem)) {
    return false
  }
  const template = instance.template
  if (template === null) {
    return false
  }
  const role = parallelRole(template)
  return role === PAR_MAP_NEW || role === PAR_FROM
}
