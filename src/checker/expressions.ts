// Expression checking for stage1 (stage0's `src/checker/expressions.ts`,
// docs/wp14-selfhost.md milestone S3, pass 2).
//
// **One central `switch`, not a dispatch table.** That is decision D2 of §3a,
// taken with its cost known: stage0's `src/checker/arrays.ts` adds `for...of` by
// writing one line into a table and touching no other file, and here
// `checkExpression` must name every construct. The reasons it still wins are
// that a `switch` on a node kind lowers to an LLVM `switch` and therefore a
// jump table, and that a table of function values needs function pointers,
// which the language does not have.
//
// **The contextual type is threaded down, not walked up.** stage0 asks
// `expr.parent` what type a bare literal should take; the tree here has no
// parent pointers, so every checker takes a `want` — the type this expression
// is being checked *into*, or -1 for none. It is a hint and never a coercion:
// the result is still checked against what the sink expects.

import { defaultTarget } from "../features/compat/defaults"
import { checkOverloadCall } from "../features/compat/overloads"
import {
  conditionMessage as secretConditionMessage,
  equalityMessage as secretEqualityMessage,
  refuseSecretArguments,
  templateMessage as secretTemplateMessage,
} from "../features/secret/secret"
import { LANGUAGE } from "../driver/branding"
import { Edit } from "../diagnostics/diagnostics"
import {
  caseValue,
  hasExponent,
  isFractional,
  numericLiteralValue,
  parseIntegerLiteral,
  TWO_53,
  UNPROVED_BANG,
  wideLiteralFits,
} from "./constants"
import { nullableOfChecked, resolveType } from "./annotations"
import {
  captureOuter,
  checkGenericCall,
  outerFunctionMessage,
  reduceStartHint,
  refuseOnce,
  regionOuterFunction,
  thisCaptureMessageFor,
  uncapturedWriteMessage,
} from "./generics"
import {
  asyncBuiltinOf,
  AWAIT_CALL_MESSAGE,
  checkAsyncBuiltin,
  checkAwait,
  promiseMethodMessage,
  refuseUnawaitedCall,
  waitOutcomeConditionMessage,
} from "../features/async/check"
import { CheckContext } from "./context"
import {
  CAPTURE_CALL,
  CAPTURE_PARALLEL,
  CAPTURE_TASK,
  CAPTURE_VALUE,
  callCaptureWriteMessage,
  captureWriteMessage,
  captureWriteRemedy,
  taskCaptureWriteMessage,
  valueCaptureWriteMessage,
} from "../features/parallel/parallel"
import { checkArrayLiteral, checkIndex, checkIndexAssignment, restoreArrayMethodCall } from "./arrays"
import { checkNestedLoan } from "./c-layout"
import {
  checkBuiltinCall,
  checkBuiltinFunction,
  checkBuiltinFunctionNamed,
  checkImportedDottedBuiltin,
  checkNamespaceProperty,
  cryptoRefusal,
  dateRefusal,
  isBuiltinFunction,
  removedFileBuiltin,
} from "./builtins"
import { BuiltinExport, isSimdExport, isSimdOp, netOption } from "./nish-modules"
import { checkResultConstructor, isResultConstructor, narrowResultTest } from "./result"
import {
  checkMember,
  checkMemberAssignment,
  checkMethodCall,
  checkNew,
  checkObjectLiteral,
  isValueReceiver,
  neverNullMessage,
  restoreCaseMethodCall,
  structOf,
} from "./members"
import {
  FLAG_ACCESSOR,
  FLAG_ANGLE,
  FLAG_CONST,
  FLAG_DEFINITE,
  FLAG_OBJECT_SPREAD,
  FLAG_OPTIONAL,
  FLAG_POSTFIX,
  FLAG_SATISFIES,
  FLAG_SCRIPT,
  FLAG_SPREAD_ARGUMENT,
  Node,
  NodeKind,
} from "../syntax/nodes"
import { fitArguments } from "./declarations"
import {
  checkReferenceCall,
  functionReference,
  nullableReference,
  opaqueReferenceMessage,
  outerReference,
  refuseNullableCall,
  checkValueArrow,
  checkCallbackArgument,
} from "../features/fnrefs/fnrefs"
import { isLoopKind } from "../analysis/escape"
import { ParentTable } from "../syntax/parents"
import { cArrayField, isOptionalChain, isStore, unwrapParens } from "../codegen/util"
import {
  TEMPORAL_GLOBAL,
  temporalDotted,
  temporalFromMessage,
  temporalOutsideMessage,
} from "../features/temporal/global"
import {
  CGlobalInfo,
  CGlobalWrite,
  CheckedProgram,
  FieldInfo,
  FunctionSig,
  STRUCT_INTERFACE,
  StructInfo,
  TemplateInfo,
} from "./program"
import { coercesTo } from "./structs"
import { dynFromOther, dynFromPlain, dynNotImplemented } from "../features/dyn/messages"
import { isUndefined, isUndefinedType, undefinedForbidden } from "./validator"
import { checkVariadicArguments } from "./variadic"
import { simdCompareMessage, simdImportMessage } from "../features/simd/simd"
import {
  checkFailureStatic,
  checkErrorRender,
  checkFindCause,
  isErrorRender,
  isFailureStatic,
  isFindCause,
  isRetargetable,
  retargetFailure,
} from "../features/failure/failure"
import { Local, NARROWED_NONE, STORAGE_LOCAL, STORAGE_PARAM, Scope, sourceLocal } from "./symbols"
import {
  intBits,
  isFloat,
  isInteger,
  isNarrowSigned,
  isNumeric,
  isUnsigned,
  T_BOOL,
  T_ERROR,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_U64,
  T_VOID,
  R_UNKNOWN,
} from "./types"

/**
 * The message for a name nothing binds. A variable of the entry module's
 * top-level code is a local of the `main` `src/checker/script.ts` builds, so a function
 * that names one is told why it cannot see it, and `Temporal` alone, which is
 * bound only as the head of a dotted name, is told which names it binds.
 */
const unknownIdentifier = (ctx: CheckContext, name: string): string => {
  const current = ctx.current
  if (current !== null && (current.decl.flags & FLAG_SCRIPT) === 0 && ctx.program.scriptLocals.has(name)) {
    return `\`${name}\` is a variable of the entry module's top-level code, which runs as \`main\`, so a function cannot read it; pass it as a parameter, or declare it as an annotated module \`const\` above the code`
  }
  if (name === TEMPORAL_GLOBAL) {
    return temporalOutsideMessage(name)
  }
  return `Unknown identifier \`${name}\``
}

/**
 * WP33 R1: one node of the pass 1 sweep (`refuseUnsupportedForms`), refusing
 * the expressions the parser reads for the checker: those the language has no
 * lowering for, each with the rule's own message. None needs a type, which is
 * why they are refused in pass 1 rather than here in pass 2, where a template
 * nothing instantiates would never be looked at.
 */
export const refuseExpressionForm = (ctx: CheckContext, node: Node): void => {
  switch (node.kind) {
    case NodeKind.Binary:
      if (node.text === "**") {
        ctx.error(node, "Unsupported binary operator `**`")
      } else if (node.text === "**=") {
        ctx.error(node, "Unsupported assignment operator `**=`")
      }
      break
    case NodeKind.Array:
      for (const element of node.children) {
        if (element.kind === NodeKind.Empty) {
          ctx.error(node, "Holes in array literals are not supported")
          return
        }
      }
      break
    case NodeKind.Spread:
      if ((node.flags & FLAG_OBJECT_SPREAD) !== 0) {
        // An object literal's entry: `checkObjectLiteral` says what it may spread.
        break
      }
      if ((node.flags & FLAG_SPREAD_ARGUMENT) !== 0) {
        ctx.error(
          node,
          "Spread arguments are not supported: pass the array itself to a parameter of array type, or write each argument"
        )
      } else {
        ctx.error(node, "Spread in array literals is not supported")
      }
      break
    case NodeKind.New:
      // WP64 S2: `new Temporal.PlainTime(...)` is refused by `checkNew`, naming `Temporal.PlainTime.of`.
      if (node.children[0].kind !== NodeKind.Ident && temporalDotted(node.children[0]) === "") {
        ctx.error(node.children[0], "`new` requires a class name")
      }
      break
    case NodeKind.Property:
      refusePropertyForm(ctx, node)
      break
    case NodeKind.As:
      // Named by TypeScript's `SyntaxKind`, as every Phase 1 gap is.
      if ((node.flags & FLAG_SATISFIES) !== 0) {
        ctx.error(node, "Unsupported expression in Phase 1: SatisfiesExpression")
      } else if ((node.flags & FLAG_ANGLE) !== 0) {
        ctx.error(node, "Unsupported expression in Phase 1: TypeAssertionExpression")
      } else {
        ctx.error(node, "Unsupported expression in Phase 1: AsExpression")
      }
      break
    default:
      break
  }
}

/**
 * An object literal's member that is not `key: value` or `{ key }`: a method
 * or an accessor, named by TypeScript's `SyntaxKind` (NL2258), and a key
 * written as a string or a number (NL2223), which is the property's second
 * child. An accessor's span opens at its `get` or `set`.
 */
const refusePropertyForm = (ctx: CheckContext, node: Node): void => {
  const value = node.children[0]
  if (value.kind === NodeKind.Method) {
    let kind = "MethodDeclaration"
    if ((value.flags & FLAG_ACCESSOR) !== 0) {
      kind = ctx.textOf(value).startsWith("get") ? "GetAccessor" : "SetAccessor"
    }
    ctx.error(node, `Unsupported object literal member: ${kind} (only \`key: value\`)`)
  } else if (node.children.length > 1) {
    ctx.error(node.children[1], "Object literal keys must be plain identifiers")
  }
}

/**
 * The type an expression has, recorded on the node for the emitter to read.
 *
 * A class value sitting where an interface it implements is expected is
 * *coerced* here: the node records the target type, and the
 * original goes in `nodeCoercions` so the emitter knows to insert the one
 * `bitcast`. Doing it in this one place is what stage0's `coerceToContext`
 * does from the checker core, and it is why no individual checker has to
 * know about upcasts.
 */
export const checkExpression = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  // Refused already: stage0 unwound out of this statement at the first
  // diagnostic and never checked the rest of the expression either
  // (`context.ts`, `errored`). `T_ERROR` is what every caller here already
  // handles, and it does not report a second time.
  if (ctx.errored) {
    return T_ERROR
  }
  // WP32: a maybe (`V | undefined`, what `m.get(k)` answers) is checked into
  // one of three places, which say so by the `want` they pass: `WANT_MAYBE`,
  // or the maybe type itself for a `const` annotated with it. Parentheses pass
  // the welcome on; nothing else does, so everywhere else it is refused here,
  // once, however the value is used.
  const welcome = want === WANT_MAYBE || ctx.table.isMaybe(want)
  // WP31 §6 and §7: a ranged `want` is a sink the value enters, and a ranged
  // value keeps its range only where nothing computes with it — an
  // unannotated `const`, which is one of the maybe's places, and a generic
  // argument, which says so with `WANT_RANGE`. Everywhere else an operator or
  // a sink of another type reads it as its base, `i32`.
  const entry = ctx.table.isRanged(want) ? want : -1
  const keepsRange = welcome || want === WANT_RANGE || entry >= 0
  let inner = welcome && expr.kind !== NodeKind.Paren ? -1 : want
  if (
    expr.kind === NodeKind.Conditional &&
    (want === WANT_MAYBE || want === WANT_RANGE || want === WANT_INFERRED)
  ) {
    inner = WANT_INFERRED
  } else if ((want === WANT_RANGE || want === WANT_INFERRED) && expr.kind !== NodeKind.Paren) {
    inner = -1
  } else if (entry >= 0 && !takesRangeContext(expr)) {
    inner = -1
  }
  ctx.program.memberSets[expr.id] = -1
  const computed = computeType(ctx, expr, scope, inner)
  if (expr.kind === NodeKind.Member || expr.kind === NodeKind.Index) {
    const path = pathVariable(ctx, expr, scope, computed, false)
    const held = path === null ? -1 : scope.heldBy(path)
    if (namesMembers(held)) {
      ctx.program.memberSets[expr.id] = held
    }
  }
  if (refuseInferredTag(ctx, expr, want)) {
    return T_ERROR
  }
  if (expr.kind === NodeKind.Conditional && ctx.program.memberSets[expr.id] === -1) {
    joinArmMembers(ctx, expr)
  }
  if (ctx.table.isMaybe(computed) && !welcome && expr.kind !== NodeKind.Paren) {
    ctx.program.nodeTypes[expr.id] = T_ERROR
    return refuseMaybe(ctx, expr, computed)
  }
  // An entry: an `i32`, or a value of another range, stored where this range
  // is wanted. The node records the range and `nodeCoercions` the source, the
  // way a class standing for an interface does, and the emitter checks the
  // value there (`emitRangeEntry`). A value already of this range, a literal
  // included, is recorded as it is and costs nothing.
  if (recordRangeEntry(ctx, expr, computed, entry)) {
    return entry
  }
  if (ctx.table.isEnumMemberType(want)) {
    return enterMember(ctx, expr, computed, want)
  }
  const keepsMember = want === WANT_INFERRED && ctx.table.isEnumMemberType(computed)
  const type = readAsBase(ctx, computed, keepsRange || keepsMember)
  if (type !== computed && ctx.table.isEnumMemberType(computed)) {
    ctx.program.memberSets[expr.id] = computed
  }
  if (recordCoercion(ctx, expr, type, want)) {
    return ctx.program.nodeTypes[expr.id]
  }
  ctx.program.nodeTypes[expr.id] = type
  return type
}

/**
 * Whether `node`, of type `from`, converts to `want` without a written
 * conversion (`coercesTo`): a class to an interface it implements, a variant
 * to its union. The conversion is recorded on the node, which the emitter
 * reads as one pointer recast. `checkExpression` calls it when the sink is
 * known first; a generic argument, checked before its type arguments were
 * inferred, calls it once they are, as `recordRangeEntry` does for a range.
 */
export const recordCoercion = (ctx: CheckContext, node: Node, from: i32, want: i32): boolean => {
  if (!coercesTo(ctx, from, want)) {
    return ctx.table.hasDyn && refuseDynConversion(ctx, node, from, want)
  }
  if (ctx.table.hasDyn) {
    recordDynConversion(ctx, node, from, want)
  }
  // A nullable variant stays nullable as its union; everything else that
  // converts is a non-null struct, and lands on the non-null target.
  ctx.program.nodeCoercions[node.id] = from
  ctx.program.nodeTypes[node.id] = from === ctx.table.stripNull(from) ? ctx.table.stripNull(want) : want
  return true
}

/**
 * Records `node` as a conversion of class `from` when `want` is a `Dyn<I>`:
 * the tag is the class's place in the interface's member list (WP60 §3.2).
 */
const recordDynConversion = (ctx: CheckContext, node: Node, from: i32, want: i32): void => {
  if (!ctx.table.isDyn(want)) {
    return
  }
  const iface = ctx.table.dynInterface(want)
  ctx.table.addDynMember(iface, from)
  ctx.program.dynConversions.push(node)
  ctx.program.dynConversionClasses.push(from)
  ctx.program.dynConversionIfaces.push(iface)
}

/**
 * Reports a struct that cannot become `want`, when that is a `Dyn<I>`: a class that does
 * not declare `implements I`, or a plain interface value, which names no
 * class to tag. Answers whether it reported, so the caller's general
 * mismatch is not reported over it.
 */
const refuseDynConversion = (ctx: CheckContext, node: Node, from: i32, want: i32): boolean => {
  if (!ctx.table.isDyn(want)) {
    return false
  }
  const iface = ctx.table.typeName(ctx.table.dynInterface(want))
  if (ctx.table.isDyn(from) && ctx.table.dynInterface(from) !== ctx.table.dynInterface(want)) {
    // `Dyn<J>` to `Dyn<I>`: the tag indexes `J`'s member list, which names
    // no class `I`'s dispatchers know.
    ctx.error(node, dynFromOther(ctx.table.typeName(from), iface))
    ctx.program.nodeTypes[node.id] = want
    return true
  }
  const source: StructInfo | null = ctx.table.isStruct(from) ? ctx.program.structByType(from) : null
  if (source === null) {
    return false
  }
  const shown = ctx.table.typeName(from)
  ctx.error(
    node,
    source.kind === STRUCT_INTERFACE ? dynFromPlain(shown, iface) : dynNotImplemented(shown, iface)
  )
  ctx.program.nodeTypes[node.id] = want
  return true
}

/**
 * The `want` of a place that keeps a value's range (WP31 §7): an argument whose
 * type argument is being inferred, so `identity(r)` binds `T` to `r`'s range.
 * Below every type id and apart from -1 and `WANT_MAYBE`, so every checker
 * that reads `want < 0` as "no contextual type" reads it the same way.
 */
export const WANT_RANGE: i32 = -3

/**
 * The `want` of an unannotated `let`'s initialiser. A range is read as its
 * base there, as everywhere a value may change, but an enum member type is
 * kept: TypeScript widens only a fresh literal, so `let w = acc` is a
 * `Kind.Array` when `acc` is one, and `w` may go back into a `Kind.Array`
 * slot. The member's constant, `Kind.Array` itself, is still the enum `Kind`.
 */
export const WANT_INFERRED: i32 = -4

/**
 * The expressions a ranged `want` reaches, because they spell a value rather
 * than compute one: a literal, which is checked against the range, and the
 * parentheses and the ternary arms that pass it on. Every other expression is
 * checked with no context, and its value enters the range with a check.
 */
const takesRangeContext = (expr: Node): boolean =>
  expr.kind === NodeKind.Number ||
  expr.kind === NodeKind.Paren ||
  expr.kind === NodeKind.Conditional ||
  (expr.kind === NodeKind.Unary && expr.text === "-" && expr.children[0].kind === NodeKind.Number)

/**
 * An entry recorded after the value was checked, for a sink whose type was not
 * known then: a generic argument, checked before its type arguments were
 * inferred (WP31 §6). Answers whether `node` now enters `to`, which is what
 * `checkExpression` records itself when the sink is known first.
 */
export const recordRangeEntry = (ctx: CheckContext, node: Node, from: i32, to: i32): boolean => {
  if (!ctx.table.isRanged(to) || from === to || (from !== T_I32 && !ctx.table.isRanged(from))) {
    return false
  }
  ctx.program.nodeCoercions[node.id] = from
  ctx.program.nodeTypes[node.id] = to
  return true
}

/**
 * `recordRangeEntry`'s counterpart for a sink of an enum member type: whether
 * `node` is that member's own constant, which is then recorded as the member
 * type, as `enterMember` records it when the sink is known first.
 */
export const recordMemberEntry = (ctx: CheckContext, node: Node, from: i32, to: i32): boolean => {
  if (!ctx.table.isEnumMemberType(to) || !isMemberConstant(ctx, node, from, to)) {
    return false
  }
  ctx.program.nodeTypes[node.id] = to
  return true
}

/**
 * Whether `expr`, of type `computed`, is the constant of the member type
 * `member`, parenthesised or not: `(Kind.Array)` is the constant too.
 */
const isMemberConstant = (ctx: CheckContext, expr: Node, computed: i32, member: i32): boolean => {
  const bare = unwrapParens(expr)
  return (
    computed === ctx.table.refOf(member) &&
    ctx.program.isEnumMember(ctx.table, bare) &&
    ctx.program.nodeEnumValues[bare.id] === ctx.table.memberValue(member)
  )
}

/**
 * A value checked into a slot of an enum member type, `Kind.Array`, which
 * holds that one member: a value already of the member type, or the member's
 * own constant, which is then recorded as the member type. The constant is
 * still the enum's integer to the emitter (`isEnumMember`), so the IR is the
 * enum's. Anything else, the enum's other members and an enum value that is
 * not a constant among them, is refused here, once, for every kind of slot, a
 * generic call's argument included.
 */
export const enterMember = (ctx: CheckContext, expr: Node, computed: i32, member: i32): i32 => {
  ctx.program.nodeTypes[expr.id] = computed
  if (computed === T_ERROR || computed === member) {
    return computed
  }
  if (isMemberConstant(ctx, expr, computed, member)) {
    ctx.program.nodeTypes[expr.id] = member
    return member
  }
  const constant = ctx.program.isEnumMember(ctx.table, expr)
  const got = constant
    ? `\`${ctx.table.typeName(computed)}.${expr.text}\``
    : `a value of type \`${ctx.table.typeName(computed)}\``
  ctx.program.nodeTypes[expr.id] = T_ERROR
  return ctx.errorType(expr, memberSlotMessage(ctx, member, got))
}

/** NL2519, for a slot of the member type `member` given `got`, already spelled. */
export const memberSlotMessage = (ctx: CheckContext, member: i32, got: string): string => {
  const spelled = ctx.table.typeName(member)
  return `Type \`${spelled}\` holds only the member \`${spelled}\`, got ${got}`
}

/**
 * A union's tag, or an enum variable a test narrowed to some of its members,
 * read where its type would be inferred: TypeScript gives it the union of
 * those members, `Kind.Circle | Kind.Square`, which Nish has no type for, and
 * reading it as the whole enum would accept a later comparison TypeScript
 * refuses.
 */
const refuseInferredTag = (ctx: CheckContext, expr: Node, want: i32): boolean => {
  const set = ctx.program.memberSets[expr.id]
  const union = ctx.table.isUnion(set)
  if (
    (!union && set >= MEMBERS_NONE) ||
    (want !== WANT_MAYBE && want !== WANT_RANGE && want !== WANT_INFERRED)
  ) {
    return false
  }
  const members = memberSetOf(ctx, expr)
  const kind = ctx.table.typeName(ctx.table.enumBase(members[0]))
  const what = union ? "The tag `" : "The enum variable `"
  ctx.program.nodeTypes[expr.id] = T_ERROR
  ctx.error(
    expr,
    `${what}${ctx.textOf(expr)}\` cannot give a type to what it initialises: TypeScript would infer \`${memberSetName(ctx, members)}\`, a type this version does not have, so annotate it as \`${kind}\``
  )
  return true
}

/**
 * What an enum variable holds once tests excluded every member (`Scope.hold`),
 * which TypeScript types `never` and compares with anything. Not a set any
 * read records, so `memberSetOf` reads it as unknown.
 */
const MEMBERS_NONE: i32 = -2

/** Whether `set`, as `memberSets` and `Scope.hold` record one, names members. */
const namesMembers = (set: i32): boolean => set >= 0 || set < MEMBERS_NONE

/** `members`, two or more of one enum, as an id `memberSets` can record (`CheckedProgram.memberLists`). */
const memberListId = (ctx: CheckContext, members: i32[]): i32 => {
  const program = ctx.program
  program.memberLists.push(members)
  program.memberListDrops.push(-1)
  program.memberListBases.push(-1)
  program.memberListEnums.push(-1)
  program.memberListSizes.push(members.length)
  return MEMBERS_NONE - program.memberLists.length
}

/**
 * The list `set` leaves once `member` is excluded, `size` members of
 * `enumType`, kept as that exclusion (`CheckedProgram.memberListDrops`):
 * `set` is -1 or a list of `enumType`'s members only, and holds `member`.
 */
const dropMember = (ctx: CheckContext, enumType: i32, set: i32, member: i32, size: i32): i32 => {
  const program = ctx.program
  const unbuilt: i32[] = []
  program.memberLists.push(unbuilt)
  program.memberListDrops.push(member)
  program.memberListBases.push(set)
  program.memberListEnums.push(enumType)
  program.memberListSizes.push(size)
  return MEMBERS_NONE - program.memberLists.length
}

/** `values[at]`, or -1 past either end. */
const intAt = (values: i32[], at: i32): i32 => (at >= 0 && at < values.length ? values[at] : -1)

/** The index in `memberLists` of the list id `set`. */
const listIndex = (set: i32): i32 => MEMBERS_NONE - 1 - set

/** The list `memberLists` holds at `at`, empty past its end or while it is an unbuilt exclusion. */
const listAt = (program: CheckedProgram, at: i32): i32[] => {
  const none: i32[] = []
  return at >= 0 && at < program.memberLists.length ? program.memberLists[at] : none
}

/**
 * Whether the set `set` is -1, every member of `enumType`, or an exclusion
 * from it (`dropMember`), which `setHas` answers without building it. A list
 * built whole is not: a ternary's arms can name one member twice.
 */
const listOfEnum = (ctx: CheckContext, enumType: i32, set: i32): boolean => {
  if (set === -1) {
    return true
  }
  if (set >= MEMBERS_NONE) {
    return false
  }
  const at = listIndex(set)
  return intAt(ctx.program.memberListDrops, at) >= 0 && intAt(ctx.program.memberListEnums, at) === enumType
}

/** How many members `set`, -1 or a list `listOfEnum` accepts, holds. */
const setSize = (ctx: CheckContext, enumType: i32, set: i32): i32 =>
  set === -1 ? enumMembersOf(ctx, enumType).length : intAt(ctx.program.memberListSizes, listIndex(set))

/**
 * Whether `set`, -1 or a list `listOfEnum` accepts for `enumType`, holds
 * `member`, one of `enumType`'s: members are interned by enum and value, so
 * every member is in -1's list, and an exclusion holds what its base does
 * but the member it excluded.
 */
const setHas = (ctx: CheckContext, set: i32, member: i32): boolean => {
  const program = ctx.program
  let at = set
  while (at < MEMBERS_NONE) {
    const index = listIndex(at)
    const drop = intAt(program.memberListDrops, index)
    if (drop < 0) {
      return listAt(program, index).indexOf(member) >= 0
    }
    if (drop === member) {
      return false
    }
    at = intAt(program.memberListBases, index)
  }
  return at === -1
}

/**
 * Build the members of the exclusion at `index` in `memberLists`: those of
 * the first set down its chain that is built — a list, or every member of its
 * enum — less each member the chain excluded, in that set's order.
 */
const buildExclusion = (ctx: CheckContext, index: i32): i32[] => {
  const program = ctx.program
  program.memberStamp = program.memberStamp + 1
  const stamp = program.memberStamp
  let at = index
  let base: i32[] = []
  let found = false
  while (!found) {
    const drop = intAt(program.memberListDrops, at)
    const built = listAt(program, at)
    if (drop < 0 || built.length > 0) {
      base = built
      found = true
    } else {
      markMember(program.memberMarks, drop, stamp)
      const next = intAt(program.memberListBases, at)
      if (next >= MEMBERS_NONE) {
        base = enumMembersOf(ctx, intAt(program.memberListEnums, index))
        found = true
      }
      at = listIndex(next)
    }
  }
  const members: i32[] = []
  for (const member of base) {
    if (!isMarked(program.memberMarks, member, stamp)) {
      members.push(member)
    }
  }
  if (index >= 0 && index < program.memberLists.length) {
    program.memberLists[index] = members
  }
  return members
}

/**
 * The enum members `node` can hold, as member types, where they are known to
 * be fewer than its enum's: a member constant, a read of a member type, a
 * union's tag, or an enum variable a test narrowed. Empty for any other node.
 */
export const memberSetOf = (ctx: CheckContext, node: Node): i32[] => {
  const bare = unwrapParens(node)
  const members: i32[] = []
  if (ctx.program.isEnumMember(ctx.table, bare)) {
    members.push(memberConstantType(ctx, bare))
    return members
  }
  return membersOfSet(ctx, ctx.program.memberSets[bare.id])
}

/** The member type of the member constant `bare`, `Kind.A`. */
const memberConstantType = (ctx: CheckContext, bare: Node): i32 => {
  const read = ctx.program.nodeTypes[bare.id]
  const value = ctx.program.nodeEnumValues[bare.id]
  // A read still typed as its member is that member's type, which
  // `enumMemberOf` would answer: one per enum and value.
  const known = ctx.table.isEnumMemberType(read) && ctx.table.memberValue(read) === value
  return known ? read : ctx.table.enumMemberOf(ctx.table.enumBase(read), value, bare.text)
}

/**
 * Whether `memberSetOf` of `left` and of `right` are disjoint
 * (`membersDisjoint`), answered without building an exclusion's list when
 * one side is a member of the enum the other excludes from.
 */
const setsDisjoint = (ctx: CheckContext, left: Node, right: Node): boolean => {
  const a = unwrapParens(left)
  const b = unwrapParens(right)
  // Each member constant's type is made here, left first, even when the
  // answer is known without it: the first request for a value names its
  // type, which an enum with two members of one value shows.
  const aConstant = a.kind === NodeKind.Member && ctx.program.isEnumMember(ctx.table, a)
  const bConstant = b.kind === NodeKind.Member && ctx.program.isEnumMember(ctx.table, b)
  const aMember = aConstant ? memberConstantType(ctx, a) : -1
  const bMember = bConstant ? memberConstantType(ctx, b) : -1
  // A side that is no member constant and whose read recorded no set names no
  // members, which no comparison is refused for: most reads, enum or not.
  const aSet = ctx.program.memberSets[a.id]
  if (!aConstant && !namesMembers(aSet)) {
    return false
  }
  const bSet = ctx.program.memberSets[b.id]
  if (!bConstant && !namesMembers(bSet)) {
    return false
  }
  if (aConstant !== bConstant) {
    const set = aConstant ? bSet : aSet
    const member = aConstant ? aMember : bMember
    const enumType = intAt(ctx.program.memberListEnums, listIndex(set))
    if (set < MEMBERS_NONE && enumType >= 0 && ctx.table.isMemberOf(member, enumType)) {
      return !setHas(ctx, set, member)
    }
  }
  return membersDisjoint(ctx, memberSetOf(ctx, a), memberSetOf(ctx, b))
}

/** The members a `memberSets` id names: a list, a member type, a union's tags, or none. */
export const membersOfSet = (ctx: CheckContext, set: i32): i32[] => {
  if (set < MEMBERS_NONE) {
    const index = listIndex(set)
    const built = listAt(ctx.program, index)
    return built.length === 0 && intAt(ctx.program.memberListDrops, index) >= 0
      ? buildExclusion(ctx, index)
      : built
  }
  const members: i32[] = []
  if (ctx.table.isEnumMemberType(set)) {
    members.push(set)
  } else if (ctx.table.isUnion(set)) {
    for (const tag of ctx.table.tagsOf(set)) {
      members.push(tag)
    }
  }
  return members
}

/**
 * A ternary holds what either arm holds, as TypeScript joins them, so a local
 * that `c ? Kind.A : Kind.B` initialises or is assigned holds one of the two
 * and a later comparison with `Kind.C` is refused. Recorded after the ternary's
 * own read was checked, so an unannotated `const` it initialises is the enum
 * holding those members rather than a refused `Kind.A | Kind.B`.
 */
const joinArmMembers = (ctx: CheckContext, expr: Node): void => {
  const whenTrue = memberSetOf(ctx, expr.children[1])
  const whenFalse = memberSetOf(ctx, expr.children[2])
  if (
    whenTrue.length === 0 ||
    whenFalse.length === 0 ||
    ctx.table.enumBase(whenTrue[0]) !== ctx.table.enumBase(whenFalse[0])
  ) {
    return
  }
  const joined: i32[] = []
  for (const member of whenTrue) {
    joined.push(member)
  }
  for (const member of whenFalse) {
    let seen = false
    for (const had of joined) {
      if (ctx.table.memberValue(had) === ctx.table.memberValue(member)) {
        seen = true
      }
    }
    if (!seen) {
      joined.push(member)
    }
  }
  ctx.program.memberSets[expr.id] = joined.length === 1 ? joined[0] : memberListId(ctx, joined)
}

/**
 * The members `node` can hold as one id, the way `memberSets` records them:
 * a member type, a union whose tag it reads, or -1 when they are not known.
 */
const memberSetId = (ctx: CheckContext, node: Node): i32 => {
  const members = memberSetOf(ctx, node)
  if (members.length === 1) {
    return members[0]
  }
  return members.length === 0 ? -1 : ctx.program.memberSets[unwrapParens(node).id]
}

/**
 * Record what the enum variable `local` holds once `value` is stored in it,
 * when its members are known (`Scope.hold`). The caller has dropped what it
 * held before.
 */
export const holdMembers = (ctx: CheckContext, scope: Scope, local: Local, value: Node): void => {
  if (!ctx.table.isEnum(local.type)) {
    return
  }
  const set = memberSetId(ctx, value)
  if (namesMembers(set)) {
    scope.hold(local, set)
  }
}

/**
 * The `=` expression `expr` holds what its value does, as TypeScript types
 * it: `k = j = Kind.B` stores `Kind.B` in `k` as in `j`.
 */
const carryMembers = (ctx: CheckContext, expr: Node): void => {
  const set = memberSetId(ctx, expr.children[1])
  if (namesMembers(set)) {
    ctx.program.memberSets[expr.id] = set
  }
}

/**
 * Whether two member sets are both known and share no value, which
 * TypeScript refuses in a comparison (TS2367) and a `case` label (TS2678).
 */
export const membersDisjoint = (ctx: CheckContext, left: i32[], right: i32[]): boolean => {
  if (left.length === 0 || right.length === 0) {
    return false
  }
  for (const a of left) {
    for (const b of right) {
      if (ctx.table.memberValue(a) === ctx.table.memberValue(b)) {
        return false
      }
    }
  }
  return true
}

/** A member set as TypeScript spells it: `Kind.Circle | Kind.Square`. */
export const memberSetName = (ctx: CheckContext, members: i32[]): string => {
  const names: string[] = []
  for (const member of members) {
    names.push(ctx.table.typeName(member))
  }
  return names.join(" | ")
}

/**
 * The variants of `union` that `node` may be to TypeScript, which types a
 * value before it converts: `new Circle()` is a `Circle`, a ternary is its
 * arms, `??` both its operands, `null` none, and a value of the whole union
 * `union` itself. Read after `node` was checked.
 */
const variantsGiven = (ctx: CheckContext, node: Node, union: i32, out: i32[]): void => {
  if (node.kind === NodeKind.Paren) {
    variantsGiven(ctx, node.children[0], union, out)
    return
  }
  if (node.kind === NodeKind.Conditional) {
    variantsGiven(ctx, node.children[1], union, out)
    variantsGiven(ctx, node.children[2], union, out)
    return
  }
  if (node.kind === NodeKind.Binary && node.text === "??") {
    variantsGiven(ctx, node.children[0], union, out)
    variantsGiven(ctx, node.children[1], union, out)
    return
  }
  const from = ctx.program.nodeCoercions[node.id]
  const type = ctx.table.stripNull(from >= 0 ? from : ctx.program.nodeTypes[node.id])
  if (type === union) {
    // The whole union, given as itself rather than as each of its variants:
    // a store of one costs nothing per variant.
    out.push(union)
  } else if (ctx.table.isUnion(type)) {
    for (const variant of ctx.table.variantsOf(type)) {
      out.push(variant)
    }
  } else if (ctx.table.hasVariant(union, type)) {
    out.push(type)
  }
}

/**
 * Where `variant` sits in `variants`, a union's ascending variants, or -1: a
 * binary search, as `TypeTable.hasVariant` is.
 */
const variantPlace = (variants: i32[], variant: i32): i32 => {
  let lo = 0
  let hi = variants.length
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1)
    // Never taken, since `lo <= mid < hi <= variants.length`; it proves the
    // read below in range for the bounds pass, as in `hasVariant`.
    if (mid < 0 || mid >= variants.length) {
      return -1
    }
    const at = variants[mid]
    if (at === variant) {
      return mid
    }
    if (at < variant) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return -1
}

/**
 * Refuses `value` stored where `slot`, a union, is declared, when it is some
 * of the variants and not all: TypeScript narrows the place to what it was
 * given, and reads every later comparison against that, which Nish does not
 * track yet (docs/LANGUAGE.md, Discriminated unions). `null` alone is the
 * nullable rule's to answer. True once it has reported.
 */
export const refuseNarrowingStore = (ctx: CheckContext, value: Node, slot: i32, place: string): boolean => {
  const union = ctx.table.stripNull(slot)
  if (!ctx.table.isUnion(union)) {
    return false
  }
  const given: i32[] = []
  variantsGiven(ctx, value, union, given)
  if (given.length === 0 || given.indexOf(union) >= 0) {
    return false
  }
  // Mark each variant given by its place in the union's ascending variants,
  // so a store of the whole union costs a search per variant, not a scan.
  const variants = ctx.table.variantsOf(union)
  const covered: boolean[] = []
  while (covered.length < variants.length) {
    covered.push(false)
  }
  for (const each of given) {
    const at = variantPlace(variants, each)
    if (at >= 0 && at < covered.length) {
      covered[at] = true
    }
  }
  if (covered.indexOf(false) < 0) {
    return false
  }
  const named: string[] = []
  for (const each of given) {
    const name = ctx.table.typeName(each)
    if (named.indexOf(name) < 0) {
      named.push(name)
    }
  }
  const shown = named.join(" | ")
  ctx.error(
    value,
    `${place} is \`${ctx.table.typeName(union)}\` and is given a \`${shown}\`: TypeScript narrows it to \`${shown}\` ` +
      "from here on, which this version does not track, so declare it as that type or give it a value of the whole union"
  )
  return true
}

/**
 * A ranged type read as its base, `i32`, and an enum member type as its enum,
 * unless the place keeps the range.
 */
const readAsBase = (ctx: CheckContext, type: i32, keepsRange: boolean): i32 =>
  keepsRange ? type : ctx.table.baseOf(type)

/**
 * `e!`, TypeScript's non-null assertion, accepted only where Nish's own type
 * for `e` is already never null: a `.` read of a class's optional field with a
 * default (`unit?: string = "day"`), which every object literal that leaves
 * it out stores. TypeScript types that read as `T | undefined`, so a program
 * meant to typecheck there too writes `options.unit!`; here it changes
 * nothing, and the emitter reads straight through the `Paren` it is. Anything
 * else is refused, since a `!` the checker does not prove would be a
 * promise it never checks.
 */
const checkProvedNonNull = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  const type = checkExpression(ctx, expr.children[0], scope, want)
  if (type === T_ERROR) {
    return type
  }
  const read = unwrapParens(expr.children[0])
  // `isOptionalChain`, not the read's own flag: `o?.inner.unit` is
  // `undefined` when `o` is null, whichever link wrote the `?.`.
  if (read.kind === NodeKind.Member && !isOptionalChain(read)) {
    // Only a class field can be `optional` (`src/checker/structs.ts`).
    const info = ctx.program.structByType(ctx.program.nodeTypes[read.children[0].id])
    const field: FieldInfo | null = info?.field(read.text) ?? null
    if (field !== null && field.optional && !ctx.table.isNullable(field.type)) {
      return type
    }
  }
  return ctx.errorType(expr, UNPROVED_BANG)
}

const computeType = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  switch (expr.kind) {
    case NodeKind.Paren:
      if ((expr.flags & FLAG_DEFINITE) !== 0) {
        return checkProvedNonNull(ctx, expr, scope, want)
      }
      return checkExpression(ctx, expr.children[0], scope, want)
    case NodeKind.Number:
      return checkNumericLiteral(ctx, expr, want, false, expr)
    case NodeKind.Bigint:
      return ctx.errorType(
        expr,
        "`bigint` literals are forbidden in " + LANGUAGE + " (use number, i32, or f64)"
      )
    case NodeKind.String:
      return T_STRING
    case NodeKind.Template:
      return checkTemplate(ctx, expr, scope)
    case NodeKind.True:
      return T_BOOL
    case NodeKind.False:
      return T_BOOL
    case NodeKind.Null:
      return checkNull(ctx, expr, want)
    case NodeKind.Ident:
      return checkIdentifier(ctx, expr, scope)
    case NodeKind.This:
      return checkThis(ctx, expr, scope)
    case NodeKind.Unary:
      return checkUnary(ctx, expr, scope, want)
    case NodeKind.Binary:
      return checkBinary(ctx, expr, scope, want)
    case NodeKind.Conditional:
      return checkConditional(ctx, expr, scope, want)
    case NodeKind.Call:
      return checkCall(ctx, expr, scope, want)
    case NodeKind.New:
      return checkNew(ctx, expr, scope)
    case NodeKind.Member:
      return checkMember(ctx, expr, scope)
    case NodeKind.Index:
      return checkElement(ctx, expr, scope)
    case NodeKind.Array:
      // `[]` and `{ ... }` are typed by their context alone, so a context that
      // was refused (`y = []` after `let y = <refused>`) repeats the refusal.
      if (want === T_ERROR && expr.children.length === 0) {
        return T_ERROR
      }
      return checkArrayLiteral(ctx, expr, scope, want)
    case NodeKind.Object:
      if (want === T_ERROR) {
        return T_ERROR
      }
      return checkObjectLiteral(ctx, expr, scope, want)
    case NodeKind.Arrow:
      // WP29: an arrow given for a function-typed parameter of a template
      // is resolved by `checkGenericCall` without coming here; anywhere else
      // it is a function reference (WP51 stage 3).
      return checkValueArrow(ctx, expr, scope, want)
    case NodeKind.Super:
      // WP25. Every spelling of `super` lands here -- `super(...)` and
      // `super.m()` are routed through the callee and the receiver -- so the
      // rule is stated once, on the `super` token, as stage0 states it.
      return ctx.errorType(
        expr,
        "`super` is not supported: Nish has no inheritance, so a class has no base class to reach"
      )
    default:
      return ctx.errorType(expr, `Unsupported expression \`${ctx.textOf(expr)}\``)
  }
}

/**
 * A numeric literal takes its type from context: `let x: i64 = 5` is an `i64`
 * five and `Math.sqrt(2)` an `f64` two. Without a context it is `number`,
 * which is `i32` unless `--number-mode f64`.
 */
export const checkNumericLiteral = (
  ctx: CheckContext,
  expr: Node,
  want: i32,
  negated: boolean,
  at: Node
): i32 => {
  if (ctx.table.isRanged(want)) {
    return checkRangedLiteral(ctx, expr, want, negated, at)
  }
  // The literal `0` is the handle that names nothing (WP50 S2): what a field
  // starts as before the page has given one out, and what `h !== 0` asks about.
  if (ctx.table.isHostHandle(want) && !negated && expr.text === "0") {
    return want
  }
  const type = want >= 0 && isNumeric(want) ? want : ctx.numberType()
  if (isFloat(type)) {
    return type
  }
  const text = expr.text
  if (isFractional(text)) {
    // The wording says where the integer type came from: an explicit context
    // names it, and otherwise it is the number mode.
    const where =
      want >= 0 && isNumeric(want)
        ? `where ${ctx.table.typeName(want)} is expected`
        : "in i32 number mode (use --number-mode f64)"
    return ctx.errorType(expr, `Non-integer literal \`${text}\` ${where}`)
  }
  if (type === T_I32 && !fitsInI32(text, negated)) {
    return ctx.errorType(expr, `Literal \`${text}\` does not fit in i32`)
  }
  const wide = type === T_I64 || type === T_U64
  if (!wide && !isUnsigned(type) && !isNarrowSigned(type)) {
    return type
  }
  const spelled = ctx.table.typeName(type)
  if (isUnsigned(type) && negated) {
    return ctx.errorType(
      at,
      `Negative literal \`-${text}\` where ${spelled} is expected (${spelled} is unsigned)`
    )
  }
  if (wide && !hasExponent(text)) {
    // Read from the digits, so a literal past 2^53 is the integer written.
    return wideLiteralFits(text, type, negated)
      ? type
      : ctx.errorType(expr, `Literal \`${text}\` does not fit in ${spelled}`)
  }
  // An exponent is read as a double, and past 2^53 that double is already
  // the one it rounded to, whatever the digits say, so the range check
  // below would be answering a question about a different number. Digits
  // past 2^53 with no exponent are past every narrower width, which the
  // check after this one says in its own words.
  if (hasExponent(text) && numericLiteralValue(text) > TWO_53) {
    return ctx.errorType(
      expr,
      `Literal \`${text}\` exceeds 2^53 and cannot be written exactly (the parser already rounded it); compute the ${spelled} value instead`
    )
  }
  // 2^bits - 1 as an f64, exact for every width below u64 (whose only
  // literals here are exponents, at most 2^53 by now).
  if (isUnsigned(type) && numericLiteralValue(text) > Math.pow(2.0, toF64(intBits(type))) - 1.0) {
    return ctx.errorType(expr, `Literal \`${text}\` does not fit in ${spelled}`)
  }
  // `i8` and `i16`: 2^(bits - 1) is the minimum's magnitude, which only a
  // minus may write, as `-2147483648` is at `i32`.
  if (
    isNarrowSigned(type) &&
    numericLiteralValue(text) > Math.pow(2.0, toF64(intBits(type) - 1)) - (negated ? 0.0 : 1.0)
  ) {
    return ctx.errorType(expr, `Literal \`${text}\` does not fit in ${spelled}`)
  }
  return type
}

/**
 * A literal where a range is wanted (WP31 §6): it takes the range as its type
 * and costs nothing when it lies inside, and is a compile error when it does
 * not, in the voice of ``Literal `256` does not fit in u8``. It is an `i32`
 * literal first, so a fraction or a value past `i32` is refused in the words
 * those already have.
 */
const checkRangedLiteral = (ctx: CheckContext, expr: Node, want: i32, negated: boolean, at: Node): i32 => {
  const text = expr.text
  if (isFractional(text)) {
    return ctx.errorType(
      expr,
      `Non-integer literal \`${text}\` where ${ctx.table.typeName(want)} is expected`
    )
  }
  if (!fitsInI32(text, negated)) {
    return ctx.errorType(expr, `Literal \`${text}\` does not fit in i32`)
  }
  const magnitude = parseIntegerLiteral(text)
  const value = negated ? -magnitude : magnitude
  if (value < toI64(ctx.table.rangeLo(want)) || value > toI64(ctx.table.rangeHi(want))) {
    const spelled = negated ? `-${text}` : text
    return ctx.errorType(at, `Literal \`${spelled}\` is outside the range of ${ctx.table.typeName(want)}`)
  }
  return want
}

/** `-2147483648` parses as minus applied to 2147483648; that exact form is allowed. */
export const fitsInI32 = (text: string, negated: boolean): boolean => {
  const limit: f64 = negated ? 2147483648.0 : 2147483647.0
  return numericLiteralValue(text) <= limit
}

/** A function reference in a template hole has no text to give. */
const refuseReferenceHole = (ctx: CheckContext, part: Node): void => {
  ctx.error(part, opaqueReferenceMessage(ctx.textOf(part)))
}

const checkTemplate = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  for (const part of expr.children) {
    if (part.kind === NodeKind.TemplateText) {
      continue
    }
    const hole = checkExpression(ctx, part, scope, -1)
    if (hole === T_ERROR) {
      continue
    }
    if (ctx.table.isSecret(hole)) {
      ctx.error(part, secretTemplateMessage())
      continue
    }
    if (ctx.table.isFnRef(ctx.table.stripNull(hole))) {
      refuseReferenceHole(ctx, part)
      continue
    }
    const enumText = stringEnumMismatch(ctx, T_STRING, hole, part)
    if (enumText !== null) {
      ctx.error(part, enumText)
      continue
    }
    if (!isNumeric(hole) && hole !== T_BOOL && hole !== T_STRING) {
      const spelled = ctx.table.typeName(hole)
      ctx.error(part, `Template literal hole must be string, number, or boolean, got ${spelled}`)
    }
  }
  return T_STRING
}

const checkNull = (ctx: CheckContext, expr: Node, want: i32): i32 => {
  // A context that was refused: its refusal is the one diagnostic.
  if (want === T_ERROR) {
    return T_ERROR
  }
  if (want < 0) {
    return ctx.errorType(
      expr,
      "`null` needs a contextual `T | null` type (annotate the variable, e.g. `let p: P | null = null`)"
    )
  }
  if (ctx.table.isNullable(want)) {
    return want
  }
  // A pointer slot that is not nullable: the fix is the annotation, and the
  // message names the type the reader already wrote.
  if (ctx.table.isPointer(want)) {
    const spelled = ctx.table.typeName(want)
    return ctx.errorType(expr, `\`null\` is not a ${spelled}; declare the type as \`${spelled} | null\``)
  }
  return ctx.errorType(
    expr,
    "`null` needs a contextual `T | null` type (annotate the variable, e.g. `let p: P | null = null`)"
  )
}

/**
 * `type` with no proof: a `Result` read in the unknown state, and any other
 * type unchanged (#234). A proof is visible only to a proof consumer, which is
 * the receiver of `.ok`, `.value`, `.error` or a `Result` method, or a
 * narrowing test. Where a type is instead *inferred* from a value (a
 * `let`/`const` initialiser, a ternary, an array literal's elements), the
 * narrowed state would outlive the test that proved it. The comparison
 * `assignable` makes ignores the state, so a later write of any other
 * `Result` into that type would keep the claim. An argument, a `return` and a
 * store are checked against a declared type, which never carries a proof.
 */
export const unproven = (ctx: CheckContext, type: i32): i32 => ctx.table.withState(type, R_UNKNOWN)

/**
 * NL2803: a name of an `x?: T` parameter (WP28 C1, `optional-params`) read
 * anywhere but as the left operand of `??`. A call that leaves the argument
 * out passes `null` here and `undefined` in TypeScript, and `x ?? d` is the
 * one read that gives both the same value; `true` when it reported.
 */
const refuseOptionalRead = (ctx: CheckContext, expr: Node, local: Local | null): boolean => {
  if (local === null || ctx.optionalLocals.indexOf(local) < 0) {
    return false
  }
  const read = ctx.optionalRead
  if (read !== null && read === expr) {
    return false
  }
  ctx.error(
    expr,
    `Optional parameter \`${expr.text}\` can only be read as the left operand of \`??\`: a call that leaves it out passes \`undefined\` in TypeScript and \`null\` here, and \`${expr.text} ?? <default>\` is the one read that gives both the same value`
  )
  return true
}

const checkIdentifier = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const local = scope.lookup(expr.text)
  if (local !== null) {
    ctx.program.nodeLocals[expr.id] = local
    if (refuseOptionalRead(ctx, expr, sourceLocal(local))) {
      return T_ERROR
    }
    if (scope.exhausted(local)) {
      return ctx.errorType(expr, exhaustedMessage(expr.text))
    }
    const held = scope.heldBy(local)
    if (namesMembers(held)) {
      ctx.program.memberSets[expr.id] = held
    }
    return scope.typeOf(local) // the declared type, or the narrowed one inside `if (p !== null)`
  }
  // WP29: inside an arrow argument, a name of the function around it — which
  // would shadow a module constant there — is a capture the arrow cannot make.
  if (ctx.capturesOuter(expr.text)) {
    const captured = captureOuter(ctx, expr, expr.text)
    if (captured === null) {
      return T_ERROR
    }
    ctx.program.nodeLocals[expr.id] = captured
    if (refuseOptionalRead(ctx, expr, sourceLocal(captured))) {
      return T_ERROR
    }
    // A `const` holds at the call what it held when it was declared.
    const outer = captured.captureOf
    const held = outer === null ? -1 : ctx.arrowOuterScopes[0].heldBy(outer)
    if (namesMembers(held)) {
      ctx.program.memberSets[expr.id] = held
    }
    return captured.type
  }
  // WP29: a compile-time function parameter names a callee, not a value.
  if (ctx.functionBindings.get(expr.text) !== null) {
    refuseOnce(
      ctx,
      expr,
      `\`${expr.text}\` is a function parameter and can only be called or passed on as a function argument: it ` +
        "names the callee each call is compiled for, not a value, so it cannot be stored, returned, compared or put in an array"
    )
    return T_ERROR
  }
  // A local shadows a module constant, as it would in TypeScript, so the
  // constant table is consulted only after the scope chain.
  const constant = ctx.program.constant(expr.text)
  if (constant !== null) {
    ctx.program.nodeConstants[expr.id] = constant
    return constant.type
  }
  const cGlobal = ctx.program.cGlobal(expr.text)
  if (cGlobal !== null) {
    ctx.program.bindCGlobal(expr.id, cGlobal)
    return cGlobal.type
  }
  // WP51: a top-level function named as a value is a reference to it.
  const reference = functionReference(ctx, expr)
  if (reference >= 0) {
    return reference
  }
  // A `nish:` import of a property builtin (`argv`, `platform`) is read as a
  // value rather than called, so it lands here, and after the scope chain for
  // the reason a module constant is: a local of the same name shadows it.
  const imported = ctx.program.builtinImport(expr.text)
  if (imported !== null) {
    if (!imported.isProperty) {
      return ctx.errorType(expr, `\`${expr.text}\` is a builtin function and can only be called`)
    }
    ctx.program.nodeBuiltins[expr.id] = imported.canonical
    return checkNamespaceProperty(ctx, expr, imported.namespace, imported.member)
  }
  // The global spelling of a `nish:net` socket option id, as every `nish:`
  // export is a global too.
  if (netOption(expr.text) > 0) {
    ctx.program.nodeBuiltins[expr.id] = expr.text
    return T_I32
  }
  // WP34 N3: `Date` and `crypto` are namespaces, reached only through their
  // one member each; as a value either is named by its rule.
  if (expr.text === "Date" || expr.text === "crypto") {
    return ctx.errorType(expr, expr.text === "Date" ? dateRefusal("Date") : cryptoRefusal("crypto"))
  }
  return ctx.errorType(expr, unknownIdentifier(ctx, expr.text))
}

/** WP29: whether `local` is a capture the arrow being checked has already made (`captureOuter`). */
const isCapture = (ctx: CheckContext, local: Local | null): boolean => {
  const fn = ctx.current
  if (fn === null || local === null || !fn.lifted || local.storage !== STORAGE_PARAM) {
    return false
  }
  let k = fn.writtenArity()
  while (k < fn.paramNames.length) {
    if (fn.paramNames[k] === local.name) {
      return true
    }
    k = k + 1
  }
  return false
}

/**
 * WP29: an assignment, inside an arrow argument, to a name of the function the
 * arrow is written in. An arrow reads such a name as a capture and is told,
 * by its mode, why it cannot write one; an arrow given to `expose` or
 * `exposeWith` is told it captures nothing.
 */
const refuseOuterWrite = (ctx: CheckContext, target: Node): i32 => {
  const mode = ctx.arrowMode()
  const arrow = ctx.current
  let message = uncapturedWriteMessage(ctx, target.text)
  if (mode === CAPTURE_TASK) {
    message = taskCaptureWriteMessage(target.text)
  } else if (mode === CAPTURE_PARALLEL) {
    message = captureWriteMessage(target.text, captureWriteRemedy(ctx.program, target))
  } else if (mode === CAPTURE_CALL) {
    message = callCaptureWriteMessage(target.text, arrow !== null && arrow.forEachCallback)
  } else if (mode === CAPTURE_VALUE) {
    message = valueCaptureWriteMessage(target.text)
  }
  refuseOnce(ctx, target, message)
  return T_ERROR
}

const checkThis = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const self = scope.lookup("this")
  if (self === null && ctx.capturesOuter("this")) {
    // WP29: an arrow argument has no `this`, and is told what it may read instead.
    refuseOnce(ctx, expr, thisCaptureMessageFor(ctx.arrowMode()))
    return T_ERROR
  }
  if (self === null) {
    return ctx.errorType(expr, "`this` is only valid inside a method or constructor")
  }
  ctx.program.nodeLocals[expr.id] = self
  return self.type
}

// ---- Operators ---------------------------------------------------------------------

const checkUnary = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  const op = expr.text
  const operand = expr.children[0]
  if (op === "++" || op === "--") {
    return isDropped(ctx, expr) ? checkIncrement(ctx, expr, scope) : refuseStoredValue(ctx, expr)
  }
  if (op === "await") {
    return checkAwait(ctx, expr, scope) // WP49
  }
  if (op === "-" && operand.kind === NodeKind.Number) {
    // The negation is part of the literal, which is what makes `-2147483648`
    // spell `INT_MIN` rather than overflowing the positive half.
    // `at` is the whole `-1`: stage0 hands the literal's *parent* to the
    // refusal so the caret covers the sign (`contextualLiteralType` in
    // stage0's `src/checker/math.ts`), and the digits alone start a column late.
    const type = checkNumericLiteral(ctx, operand, want, true, expr)
    ctx.program.nodeTypes[operand.id] = type
    return type
  }
  const type = checkExpression(ctx, operand, scope, want)
  if (type === T_ERROR) {
    return T_ERROR
  }
  if (op === "-") {
    if (!isNumeric(type)) {
      return ctx.errorType(expr, `Unsupported unary operator \`-\` on ${ctx.table.typeName(type)}`)
    }
    return type
  }
  if (op === "!") {
    if (ctx.table.isWaitOutcome(type)) {
      return ctx.errorType(expr, waitOutcomeConditionMessage())
    }
    if (type !== T_BOOL) {
      ctx.errorFix(
        expr,
        `Unsupported unary operator \`!\` on ${ctx.table.typeName(type)}`,
        negationFix(ctx, expr, operand, type)
      )
      return T_ERROR
    }
    return T_BOOL
  }
  if (op === "~") {
    if (!isInteger(type)) {
      // With the same hint the binary operators carry: an `f64` here is
      // usually the mode's `number` rather than a deliberate annotation
      // (`checkBitwiseNot` in stage0's `src/checker/bitwise.ts`).
      return ctx.errorType(
        expr,
        `Operator \`~\` requires an integer operand, got ${ctx.table.typeName(type)}${f64Hint(ctx, type, type)}`
      )
    }
    return type
  }
  if (op === "+") {
    return ctx.errorType(expr, "Unary `+` is forbidden; it converts, and " + LANGUAGE + " has no conversions")
  }
  return ctx.errorType(expr, `Unsupported unary operator \`${op}\``)
}

/**
 * Bind the assignment target `target` to `info`, the C variable it names
 * (WP99 S8), and record the write, which a build with threads refuses. `false`
 * for a `declare const` and for an import, which TypeScript makes read-only
 * (TS2632); both are refused here.
 */
const writeCGlobal = (ctx: CheckContext, target: Node, info: CGlobalInfo): boolean => {
  if (info.address) {
    ctx.error(
      target,
      `Cannot assign to \`${target.text}\` because it is a \`CAddress\`, the address of a C array, and C assigns no array: \`writeCBytes\` writes the bytes of one C left writable`
    )
    return false
  }
  if (!info.mutable) {
    ctx.error(
      target,
      `Cannot assign to \`${target.text}\` because it is a \`declare const\`: a C variable this program writes is declared with \`declare let\``
    )
    return false
  }
  if (info.origin !== ctx.source) {
    ctx.error(
      target,
      `Cannot assign to \`${target.text}\` because it is imported from \`${info.origin.path}\`: only the module that declares a C variable writes it, so export a function there that does`
    )
    return false
  }
  ctx.program.bindCGlobal(target.id, info)
  ctx.program.cGlobalWrites.push(new CGlobalWrite(info, ctx.source, target))
  return true
}

/** `++x`, `x--`: an assignment in disguise, so the target's rules apply. */
const checkIncrement = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const target = expr.children[0]
  // The target is resolved before the operand is checked, as stage0's
  // `resolveMutableTarget` does, so `p.f++` is refused for being a field
  // rather than for whatever type the field turns out to have.
  if (target.kind !== NodeKind.Ident) {
    return ctx.errorType(target, "Only simple variables can be assigned")
  }
  // The read below would tell a region arrow to do this outside, where a
  // function parameter cannot be assigned either.
  if (scope.lookup(target.text) === null && regionOuterFunction(ctx, target.text) !== null) {
    return refuseOuterWrite(ctx, target)
  }
  // WP31: the target keeps its range on its node, which is how the emitter
  // knows the stored value enters it again (`rangedStoreOf`); the arithmetic
  // is its base's.
  const type = ctx.table.baseOf(checkExpression(ctx, target, scope, WANT_RANGE))
  if (type === T_ERROR) {
    return T_ERROR
  }
  if (!isNumeric(type)) {
    return ctx.errorType(
      expr,
      `Operator \`${expr.text}\` requires a numeric variable, got ${ctx.table.typeName(type)}`
    )
  }
  if (target.kind === NodeKind.Ident) {
    const local = scope.lookup(target.text)
    if ((local === null && ctx.capturesOuter(target.text)) || isCapture(ctx, local)) {
      return refuseOuterWrite(ctx, target)
    }
    if (local === null) {
      if (ctx.program.constant(target.text) !== null) {
        return ctx.errorType(target, `Cannot assign to \`${target.text}\` because it is a module constant`)
      }
      const info = ctx.program.cGlobal(target.text)
      return info !== null && writeCGlobal(ctx, target, info) ? type : T_ERROR
    }
    if (!local.mutable) {
      const what = local.storage === STORAGE_PARAM ? "parameter" : "const"
      return ctx.errorType(target, `Cannot assign to \`${local.name}\` because it is a ${what}`)
    }
    scope.clearNarrowing(local)
    clearPaths(ctx, target, scope)
  }
  return type
}

/**
 * Whether an operator writes to its left operand. The parser has its own
 * `isAssignment` over *token kinds*; this one reads the operator text a
 * `NodeKind.Binary` node carries, which is what the checker has.
 */
export const writesLeft = (op: string): boolean =>
  op === "=" || (op.length > 1 && op.endsWith("=") && !yieldsBool(op))

/**
 * Operators that answer a boolean whatever their operands are. Their result
 * type says nothing about the operands, so a literal on one side takes its
 * width from the other rather than from the context: `kind === 3` folds with
 * `kind` an `i64`, and `x < 1.0` makes `1.0` an `f64`.
 */
const yieldsBool = (op: string): boolean =>
  op === "===" ||
  op === "!==" ||
  op === "==" ||
  op === "!=" ||
  op === "<" ||
  op === "<=" ||
  op === ">" ||
  op === ">="

/** The compound assignments whose operator is bitwise rather than arithmetic. */
export const isBitwiseCompound = (op: string): boolean =>
  op === "&=" || op === "|=" || op === "^=" || op === "<<=" || op === ">>=" || op === ">>>="

/**
 * `x &= e`, `p.f |= e`, `a[i] ^= e`: the operand rule of `&` applied to
 * whatever the target denotes, with the refusal naming the compound token that
 * was written rather than the operator it decomposes into. The three targets
 * call this with the type of the local, the field or the element, so they are
 * accepted and refused in exactly the same words.
 */
export const checkBitwiseAssignOperands = (ctx: CheckContext, expr: Node, target: i32, rhs: i32): i32 => {
  const op = expr.text
  if (target === T_ERROR || rhs === T_ERROR) {
    return T_ERROR
  }
  if (target === T_BOOL || rhs === T_BOOL) {
    return ctx.errorType(expr, `Operator \`${op}\` is not available on boolean${booleanAlternative(op)}`)
  }
  if (!isInteger(target) || rhs !== target) {
    const a = ctx.table.typeName(target)
    const b = ctx.table.typeName(rhs)
    return ctx.errorType(
      expr,
      `Operator \`${op}\` requires two operands of the same integer type, got ${a} and ${b}${f64Hint(ctx, target, rhs)}`
    )
  }
  return target
}

const checkBinary = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  const op = expr.text
  if (op === "==" || op === "!=") {
    return ctx.errorType(expr, "Loose equality is forbidden; use === / !==")
  }
  if (writesLeft(op)) {
    return isDropped(ctx, expr) || isPattern(expr)
      ? checkAssignment(ctx, expr, scope)
      : refuseStoredValue(ctx, expr)
  }
  if (op === "&&" || op === "||") {
    return checkLogical(ctx, expr, scope)
  }
  if (op === "??") {
    return checkCoalesce(ctx, expr, scope)
  }
  if (
    (op === "===" || op === "!==") &&
    (isUndefinedValue(expr.children[0], scope) || isUndefinedValue(expr.children[1], scope))
  ) {
    return checkUndefinedTest(ctx, expr, scope)
  }
  // WP18 §2a: `identity<i32>(7)` is `(identity < i32) > (7)` to a parser with
  // one token of lookahead, which is exactly why type arguments are not written
  // at a call site. The shape is recognised here so the message names the rule
  // instead of leaving "Unknown identifier `identity`" behind, and it points at
  // the type argument, where stage0's points.
  if (op === "<") {
    const template = callSiteTemplate(ctx, expr.children[0], scope)
    if (template !== null) {
      ctx.errorFix(
        expr.children[1],
        `Type arguments are not written at a call site in ${LANGUAGE}: \`${template.typeParams[0]}\` is inferred ` +
          `from the arguments, so write \`${ctx.textOf(expr.children[0])}(...)\``,
        typeArgumentFix(ctx, expr, template, scope)
      )
      return T_ERROR
    }
    // WP27 S4.2: `readStruct<Stat>(p)` is the same shape, and its type
    // argument comes from the context, as `Ok(v)`'s does.
    const left = expr.children[0]
    if (left.kind === NodeKind.Ident && scope.lookup(left.text) === null) {
      const imported = ctx.program.builtinImport(left.text)
      if (imported !== null && imported.canonical === "readStruct") {
        ctx.error(
          expr.children[1],
          `Type arguments are not written at a call site in ${LANGUAGE}: \`readStruct\` copies into the ` +
            "`declare class` its context names, so write `const s: Stat = readStruct(p)`"
        )
        return T_ERROR
      }
    }
  }
  return checkOperator(ctx, expr, op, expr.children[0], expr.children[1], scope, want)
}

/**
 * Delete the `<W>` of `f<W>(x)`, where `less` is the `f < W` the parser read
 * it as, inside `(f < W) > (x)`. Deleting it is only what the author meant
 * when inference gives `T` the `W` they wrote, and that is proved here rather
 * than hoped for: `T` has one parameter of its own, annotated `T` and nothing
 * else, and the one argument is a local declared `W` or a literal whose type
 * is `W`. `identity<f64>(7)` gets no fix, since `identity(7)` is an `i32` call.
 */
const typeArgumentFix = (ctx: CheckContext, less: Node, template: TemplateInfo, scope: Scope): Edit[] => {
  const edits: Edit[] = []
  const written = less.children[1]
  const call = linkedParent(new ParentTable(ctx.program.file, ctx.program.nodeTypes.length), less)
  if (
    call === null ||
    call.kind !== NodeKind.Binary ||
    call.text !== ">" ||
    call.children[0] !== less ||
    call.children[1].kind !== NodeKind.Paren ||
    written.kind !== NodeKind.Ident ||
    !takesTypeParamOnce(template) ||
    !inferredAs(ctx, call.children[1].children[0], written.text, scope)
  ) {
    return edits
  }
  const open = ctx.operatorStart(less)
  const close = ctx.operatorStart(call)
  if (open >= 0 && close >= 0) {
    edits.push(ctx.edit(open, close + 1, ""))
  }
  return edits
}

/** Whether `template` has one type parameter and one parameter, annotated as that type parameter, bare. */
const takesTypeParamOnce = (template: TemplateInfo): boolean => {
  const params = template.decl.children[1].children
  if (template.typeParams.length !== 1 || params.length !== 1) {
    return false
  }
  const annotation = params[0].children[1]
  return (
    annotation.kind === NodeKind.TypeRef &&
    annotation.text === template.typeParams[0] &&
    annotation.children[0].children.length === 0
  )
}

/**
 * Whether `arg` is something inference types as the type named `name`, which
 * `typeUnchecked` says without checking it. An integer literal is `number`,
 * which is `i32` or `f64` as the compilation lowers it.
 */
const inferredAs = (ctx: CheckContext, arg: Node, name: string, scope: Scope): boolean => {
  const type = typeUnchecked(ctx, arg, scope)
  // A class or interface by type: another module's may share its name, and
  // `typeName` then adds the file to the one this module does not declare.
  const struct = ctx.program.struct(name)
  if (struct !== null) {
    return type === struct.type
  }
  const wanted = name === "number" ? ctx.table.typeName(ctx.numberType()) : name
  return type >= 0 && ctx.table.typeName(type) === wanted
}

/**
 * The type of `expr` where it can be read off without checking it, or -1: a
 * local's declared (or narrowed) type, an integer literal's `number`, a
 * string literal and `true` / `false`. The sites that ask have refused the
 * expression around `expr` and never checked `expr` itself, and checking it
 * now could report a second diagnostic on a statement that already has one.
 */
const typeUnchecked = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  if (expr.kind === NodeKind.Ident) {
    const local = scope.lookup(expr.text)
    return local === null ? -1 : scope.typeOf(local)
  }
  if (expr.kind === NodeKind.Number) {
    return isFractional(expr.text) ? -1 : ctx.numberType()
  }
  if (expr.kind === NodeKind.String) {
    return T_STRING
  }
  return expr.kind === NodeKind.True || expr.kind === NodeKind.False ? T_BOOL : -1
}

/**
 * The generic template `left` names when `left < ...` is really a call with
 * its type arguments written out: a generic function, or since WP18 G8 a
 * generic method through a path of names (`h.pick<i32>(x)`,
 * `this.h.pick<i32>(x)`). The receiver's type is read off declarations rather
 * than checked, because `checkOperator` checks it next and this runs on every
 * `<` whose left side is a member, most of which are `this.count < n`.
 */
const callSiteTemplate = (ctx: CheckContext, left: Node, scope: Scope): TemplateInfo | null => {
  if (left.kind === NodeKind.Ident) {
    return ctx.template(left.text)
  }
  if (left.kind !== NodeKind.Member) {
    return null
  }
  const info = pathStruct(ctx, left.children[0], scope)
  return info === null ? null : info.methodTemplate(left.text)
}

/**
 * The class a path of names — a local, `this`, and fields read through them —
 * has as its declared type, or `null` for anything else. Nothing is checked or
 * recorded, which is what lets `callSiteTemplate` ask before the checker does.
 */
const pathStruct = (ctx: CheckContext, path: Node, scope: Scope): StructInfo | null => {
  let type = -1
  if (path.kind === NodeKind.Ident) {
    const local = scope.lookup(path.text)
    if (local !== null) {
      type = local.type
    }
  } else if (path.kind === NodeKind.This) {
    const current = ctx.current
    const owner: StructInfo | null = current?.owner ?? null
    if (owner !== null) {
      type = owner.type
    }
  } else if (path.kind === NodeKind.Member) {
    const holder = pathStruct(ctx, path.children[0], scope)
    const field: FieldInfo | null = holder?.field(path.text) ?? null
    if (field !== null) {
      type = field.type
    }
  }
  return type >= 0 && ctx.table.isStruct(type) ? structOf(ctx, type) : null
}

/**
 * The type a bare numeric literal takes inside `a op b`: the *other operand's*,
 * whenever that is a numeric type, and only otherwise whatever the surrounding
 * context asked for.
 *
 * The sibling wins over a float context: in f64 mode
 * `toF64((ij * (ij + 1)) / 2 + i + 1)` types the `1` from `ij: i32` and stays
 * integer arithmetic, where taking the `f64` the call wants would make every
 * `+` in it mix widths (bench/spectral.ts).
 */
const literalHint = (other: i32, fallback: i32): i32 => (isNumeric(other) ? other : fallback)

/**
 * Whether this operand *is* the numeric literal, for the rule above.
 *
 * `docs/LANGUAGE.md` says it in four words — "`-5` and `(5)` count as the
 * literal" — so `-1 / z` and `(1) / z` with `z: f64` are the same shape as
 * `1 / z` and the literal takes `f64` from the sibling. Testing
 * `kind === NodeKind.Number` instead read the sign and the parentheses as
 * expressions in their own right, which sent the pair down the branch below
 * and refused every program that wrote a signed literal on the *left* of an
 * operator whose other side was wider than the mode's default: `-1 / z`,
 * `-1 * big`, `-1 === z`, `-1 < z` (WP19 §A5, the sixth entry).
 *
 * Only unary minus and parentheses unwrap, which is the same list `peekable`
 * walks and the same list stage0's `contextType` climbs out of
 * (stage0's `src/checker/math.ts`): `!1` and `~1` are operators applied to a literal
 * rather than spellings of one.
 */
export const literalOperand = (node: Node): boolean => {
  if (node.kind === NodeKind.Paren) {
    return literalOperand(node.children[0])
  }
  if (node.kind === NodeKind.Unary) {
    return node.text === "-" && literalOperand(node.children[0])
  }
  return node.kind === NodeKind.Number
}

/**
 * Whether this node's type is known before it is checked — which is what
 * decides whether a bare literal on the *other* side may take an integer type
 * from it (a float type it takes from any shape, `checkOperator`).
 *
 * `docs/LANGUAGE.md` spells the list out: "an already-checked left operand, a
 * variable, a field or element of one of those, a call to a user function
 * or to `toI32`/`toI64`/…, or a method call". A sub-expression that is none of
 * those gives an integer to no literal, so the literal stays at the mode's
 * default: `0xc0 | (cp >> 6)` in f64 mode is an f64 meeting an i32 and is
 * refused, however obvious the shift's type looks (`src/syntax/lexer.ts` under
 * `--number-mode f64`, WP19 §A3).
 */
const peekable = (node: Node): boolean => {
  if (node.kind === NodeKind.Paren) {
    return peekable(node.children[0])
  }
  if (node.kind === NodeKind.Unary) {
    return node.text === "-" && peekable(node.children[0])
  }
  // A call is peekable when its callee is a plain name (a signature or a
  // conversion builtin) or a member (a method, `this.rng.f64()`): either way
  // the callee's declared return type is the call's.
  if (node.kind === NodeKind.Call) {
    const callee = node.children[0].kind
    return callee === NodeKind.Ident || callee === NodeKind.Member
  }
  return node.kind === NodeKind.Ident || node.kind === NodeKind.Member || node.kind === NodeKind.Index
}

const isArithmeticOperator = (op: string): boolean =>
  op === "+" || op === "-" || op === "*" || op === "/" || op === "%"

/**
 * Whether this node is arithmetic on number literals alone (`0.1 + 0.2`,
 * `-(1 + 2) / 4`): no operand gives it a type, so a float binding's is the
 * only one it can take. It instantiates nothing, so an operand that is one can be
 * checked after its sibling without moving what the program emits.
 */
export const literalArithmetic = (node: Node): boolean => {
  if (node.kind === NodeKind.Paren) {
    return literalArithmetic(node.children[0])
  }
  if (node.kind === NodeKind.Unary) {
    return node.text === "-" && literalArithmetic(node.children[0])
  }
  if (node.kind === NodeKind.Binary) {
    return (
      isArithmeticOperator(node.text) &&
      literalArithmetic(node.children[0]) &&
      literalArithmetic(node.children[1])
    )
  }
  return node.kind === NodeKind.Number
}

/** `a op b` for every operator that reads both sides and writes neither. */
const checkOperator = (
  ctx: CheckContext,
  expr: Node,
  op: string,
  leftNode: Node,
  rightNode: Node,
  scope: Scope,
  want: i32
): i32 => {
  // A bare literal takes its width from the other side, which is what makes
  // `kind === 3` work when `kind` is an `i64`. An integer context around the
  // operator does not reach an operand: threading an integer `want` in made
  // stage1 compile `const b: u8 = 1 + 2`, a sum of two `i32` literals no
  // annotation reaches (`reject_bin_operand_context`). A float one does, but
  // only into arithmetic on literals alone, where no operand gives a type:
  // `const f: f64 = 0.1 + 0.2` is float arithmetic (`docs/LANGUAGE.md`,
  // "Numeric literals"), and `toF64(100 + i * 10)` stays `i32` arithmetic.
  // The sibling still propagates: whichever side is checked first is what
  // the other is checked against.
  const floatWant = isFloat(want) && literalArithmetic(expr) ? want : -1
  let left = T_ERROR
  let right = T_ERROR
  if (literalOperand(leftNode) && !literalOperand(rightNode)) {
    right = checkExpression(ctx, rightNode, scope, floatWant)
    // A float sibling gives the literal its type whatever its shape
    // (`6.28 * this.rng.f64()`, `500 + 9000 * u`, `1 + (2 * 3)` in a float
    // binding). Otherwise the sibling must be a shape whose type is known
    // before it is checked (`peekable`); any other leaves this literal at the
    // mode's default.
    left = checkExpression(
      ctx,
      leftNode,
      scope,
      isFloat(right) || peekable(rightNode) ? literalHint(right, right) : -1
    )
  } else {
    left = checkExpression(ctx, leftNode, scope, floatWant)
    // The left type is what the right side is checked against, literal or not:
    // it is the sibling for a literal and the contextual type `x === null`
    // needs for the `null`.
    right = checkExpression(
      ctx,
      rightNode,
      scope,
      rightNode.kind === NodeKind.Number ? literalHint(left, left) : left
    )
  }
  if (left === T_ERROR || right === T_ERROR) {
    return T_ERROR
  }
  // The operands' names are built only for a refusal: a union's name is as
  // long as its variant list, and a `!== null` on one is checked per case.
  if (op === "+") {
    if (left === T_STRING && right === T_STRING) {
      return T_STRING
    }
    if (!isNumeric(left) || left !== right) {
      const hint =
        left === T_STRING || right === T_STRING
          ? " (no implicit string conversion; use a template literal)"
          : reduceStartHint(ctx, left, right)
      return ctx.errorType(
        expr,
        `Operator \`+\` requires two operands of the same numeric type or two strings, got ${ctx.table.typeName(left)} and ${ctx.table.typeName(right)}${hint}`
      )
    }
    return left
  }
  if (op === "===" || op === "!==") {
    return checkEquality(ctx, expr, op, left, right, leftNode, rightNode)
  }
  if (op === "<" || op === "<=" || op === ">" || op === ">=") {
    if (left === right && (ctx.table.isVector(left) || ctx.table.isMask(left))) {
      return ctx.errorType(expr, simdCompareMessage(op, ctx.table.typeName(left)))
    }
    if (left !== right || !isNumeric(left)) {
      return ctx.errorType(
        expr,
        `Operator \`${op}\` requires two numeric operands, got ${ctx.table.typeName(left)} and ${ctx.table.typeName(right)}`
      )
    }
    return T_BOOL
  }
  if (isShift(op) || op === "&" || op === "|" || op === "^") {
    if (left === T_BOOL || right === T_BOOL) {
      return ctx.errorType(expr, `Operator \`${op}\` is not available on boolean${booleanAlternative(op)}`)
    }
    if (!isInteger(left) || left !== right) {
      return ctx.errorType(
        expr,
        `Operator \`${op}\` requires two operands of the same integer type, got ${ctx.table.typeName(left)} and ${ctx.table.typeName(right)}${f64Hint(ctx, left, right)}`
      )
    }
    return left
  }
  if (op === "-" || op === "*" || op === "/" || op === "%") {
    if (!isNumeric(left) || left !== right) {
      return ctx.errorType(
        expr,
        `Operator \`${op}\` requires two operands of the same numeric type, got ${ctx.table.typeName(left)} and ${ctx.table.typeName(right)}`
      )
    }
    return left
  }
  return ctx.errorType(expr, `Unsupported binary operator \`${op}\``)
}

/** The operator that *is* defined on booleans, named in the refusal. */
const booleanAlternative = (op: string): string => {
  if (op === "&" || op === "&=") {
    return " (use `&&`)"
  }
  if (op === "|" || op === "|=") {
    return " (use `||`)"
  }
  if (op === "^" || op === "^=") {
    return " (use `!==`)"
  }
  return ""
}

/**
 * An `f64` reaching a bit operator is usually plain `number` under
 * `--number-mode f64` rather than a deliberate annotation, so say so: the fix
 * is `toI32(x)`, not a different operator.
 */
const f64Hint = (ctx: CheckContext, left: i32, right: i32): string => {
  const fromMode = ctx.numberType() === T_F64 && (left === T_F64 || right === T_F64)
  return fromMode ? " (`number` is f64 under --number-mode f64; convert with toI32/toI64)" : ""
}

const isShift = (op: string): boolean => op === "<<" || op === ">>" || op === ">>>"

/**
 * `===` and `!==`: numbers and booleans by value, strings by content, classes,
 * interfaces and arrays by identity. A nullable may only be compared with
 * `null`, which the narrowing rules depend on.
 */
const checkEquality = (
  ctx: CheckContext,
  expr: Node,
  op: string,
  left: i32,
  right: i32,
  leftNode: Node,
  rightNode: Node
): i32 => {
  // `nish:secret`: a `Secret` against a value answers a question about the key.
  const secretLeft = ctx.table.isSecret(left)
  const secretRight = ctx.table.isSecret(right)
  if (secretLeft !== secretRight && leftNode.kind !== NodeKind.Null && rightNode.kind !== NodeKind.Null) {
    return ctx.errorType(expr, secretEqualityMessage())
  }
  // Names are built only for a refusal: a union's name is as long as its
  // variant list, and each `case` of a switch on one is compared here.
  if (left !== right || left === T_VOID) {
    const a = ctx.table.typeName(left)
    const b = ctx.table.typeName(right)
    if (ctx.table.isNullable(left) || ctx.table.isNullable(right)) {
      return ctx.errorType(
        expr,
        `Cannot compare ${a} with ${b} using \`${op}\`; check the nullable side against \`null\` first, then compare the narrowed values`
      )
    }
    const enumText = stringEnumComparison(ctx, op, left, right, leftNode, rightNode)
    if (enumText !== null) {
      return ctx.errorType(expr, enumText)
    }
    return ctx.errorType(expr, `Operator \`${op}\` requires two operands of the same type, got ${a} and ${b}`)
  }
  if (ctx.table.isVector(left) || ctx.table.isMask(left)) {
    return ctx.errorType(expr, simdCompareMessage(op, ctx.table.typeName(left)))
  }
  if (setsDisjoint(ctx, leftNode, rightNode)) {
    const leftSet = memberSetOf(ctx, leftNode)
    const rightSet = memberSetOf(ctx, rightNode)
    return ctx.errorType(
      expr,
      `This \`${op}\` is always ${op === "===" ? "false" : "true"}: \`${ctx.textOf(leftNode)}\` is \`${memberSetName(ctx, leftSet)}\` and \`${ctx.textOf(rightNode)}\` is \`${memberSetName(ctx, rightSet)}\`, which share no member`
    )
  }
  // Two `T | null` values: neither is narrowed, so a pointer compare would
  // answer a question about identity that the reader did not ask.
  if (ctx.table.isNullable(left) && leftNode.kind !== NodeKind.Null && rightNode.kind !== NodeKind.Null) {
    return ctx.errorType(
      expr,
      `Cannot compare two \`${ctx.table.typeName(left)}\` values; compare each with \`null\` and then compare the narrowed values`
    )
  }
  if (ctx.table.isFnRef(left) && leftNode.kind !== NodeKind.Null && rightNode.kind !== NodeKind.Null) {
    ctx.program.referenceCompares.push(expr)
    ctx.program.referenceCompareTypes.push(left)
  }
  return T_BOOL
}

const checkLogical = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const left = checkExpression(ctx, expr.children[0], scope, T_BOOL)
  // The right operand is checked where the left one has already decided: in
  // `p !== null && p.value`, `p` is narrowed for the right-hand side.
  const guarded = scope.child()
  narrow(ctx, expr.children[0], guarded, expr.text === "&&")
  const right = checkExpression(ctx, expr.children[1], guarded, T_BOOL)
  if (left === T_ERROR || right === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.isWaitOutcome(left) || ctx.table.isWaitOutcome(right)) {
    return ctx.errorType(expr, waitOutcomeConditionMessage())
  }
  if (left !== T_BOOL || right !== T_BOOL) {
    const a = ctx.table.typeName(left)
    const b = ctx.table.typeName(right)
    ctx.errorFix(
      expr,
      `Operator \`${expr.text}\` requires boolean operands, got ${a} and ${b}`,
      logicalFix(ctx, expr, left, right)
    )
    return T_ERROR
  }
  return T_BOOL
}

/**
 * The comparison that makes each non-boolean operand of `&&` or `||` the test
 * `tsc` reads, as `truthinessFix` writes it for a condition. Under `tsc` the
 * operator answers one of its operands rather than a boolean, so the rewrite
 * keeps the meaning only where that answer is read for whether it is truthy:
 * the whole, through parentheses, `!` and other `&&` and `||`, is a condition
 * or `!`'s operand (`readForTruthiness`). Anywhere else, and when either
 * operand has no such comparison, there is no fix.
 */
const logicalFix = (ctx: CheckContext, expr: Node, left: i32, right: i32): Edit[] => {
  const none: Edit[] = []
  const edits: Edit[] = []
  if (
    !pushOperandFix(ctx, edits, expr.children[0], left) ||
    !pushOperandFix(ctx, edits, expr.children[1], right)
  ) {
    return none
  }
  const parents = new ParentTable(ctx.program.file, ctx.program.nodeTypes.length)
  return readForTruthiness(parents, expr) ? edits : none
}

/**
 * Add to `edits` what makes `operand`, of `type`, a boolean test, and answer
 * whether it could: a boolean needs nothing, and a type `truthinessFix` has
 * no comparison for cannot be made one.
 */
const pushOperandFix = (ctx: CheckContext, edits: Edit[], operand: Node, type: i32): boolean => {
  if (type === T_BOOL) {
    return true
  }
  const fix = truthinessFix(ctx, operand, type)
  for (const edit of fix) {
    edits.push(edit)
  }
  return fix.length > 0
}

/**
 * Whether the value of `expr` is read only for whether it is truthy: it is a
 * condition, or `!`'s operand, directly or through parentheses and the
 * operands of `&&` and `||`, which pass their operand's truthiness through.
 */
const readForTruthiness = (parents: ParentTable, expr: Node): boolean => {
  let node = expr
  let parent = linkedParent(parents, node)
  while (parent !== null && (parent.kind === NodeKind.Paren || isLogical(parent))) {
    node = parent
    parent = linkedParent(parents, node)
  }
  if (parent === null) {
    return false
  }
  if (parent.kind === NodeKind.Unary) {
    return parent.text === "!"
  }
  if (parent.kind === NodeKind.If || parent.kind === NodeKind.While || parent.kind === NodeKind.Conditional) {
    return parent.children[0] === node
  }
  return (parent.kind === NodeKind.Do || parent.kind === NodeKind.For) && parent.children[1] === node
}

/** Whether `node` is `&&` or `||`. */
const isLogical = (node: Node): boolean =>
  node.kind === NodeKind.Binary && (node.text === "&&" || node.text === "||")

/**
 * `!x` rewritten as the comparison `truthinessFix` would test `x` with, turned
 * round: `x === 0`, `x === null`, `x.length === 0`. `!` reads truthiness
 * wherever it stands, so the rewrite keeps the meaning everywhere; only its
 * precedence differs, and the result is parenthesised unless its parent binds
 * looser than `===` (`equalityStandsBare`). A type with no such comparison has
 * no fix, as it has none in a condition.
 */
const negationFix = (ctx: CheckContext, expr: Node, operand: Node, type: i32): Edit[] => {
  const none: Edit[] = []
  const suffix = truthinessSuffix(ctx, type, "===")
  if (suffix.length === 0) {
    return none
  }
  const outer = !equalityStandsBare(new ParentTable(ctx.program.file, ctx.program.nodeTypes.length), expr)
  const inner = !operandStandsBare(operand, type)
  const edits: Edit[] = []
  edits.push(ctx.edit(expr.start, operand.start, (outer ? "(" : "") + (inner ? "(" : "")))
  edits.push(ctx.edit(operand.end, operand.end, (inner ? ")" : "") + suffix + (outer ? ")" : "")))
  return edits
}

/**
 * Whether an `===` written in `expr`'s place is still the whole of what its
 * parent reads: the parent is no operator at all (a statement, an argument, a
 * condition, an initialiser, parentheses), a conditional, or one of the
 * binary operators that bind looser than equality and read a boolean —
 * `&&`, `||`, `??` and an assignment.
 */
const equalityStandsBare = (parents: ParentTable, expr: Node): boolean => {
  const parent = linkedParent(parents, expr)
  if (parent === null) {
    return false
  }
  if (parent.kind === NodeKind.Binary) {
    return isLogical(parent) || parent.text === "??" || writesLeft(parent.text)
  }
  return (
    parent.kind !== NodeKind.Unary &&
    parent.kind !== NodeKind.Member &&
    parent.kind !== NodeKind.Index &&
    parent.kind !== NodeKind.Call &&
    parent.kind !== NodeKind.New &&
    parent.kind !== NodeKind.As &&
    parent.kind !== NodeKind.Spread
  )
}

const checkConditional = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  checkCondition(ctx, expr.children[0], scope)
  const thenScope = scope.child()
  narrow(ctx, expr.children[0], thenScope, true)
  const elseScope = scope.child()
  narrow(ctx, expr.children[0], elseScope, false)
  // An arm's proof is not the ternary's (#234): `c ? r : q` is a `Result`
  // whatever `r` was narrowed to, because the other arm may be `q`.
  const whenTrue = unproven(ctx, checkExpression(ctx, expr.children[1], thenScope, want))
  const whenFalse = unproven(ctx, checkExpression(ctx, expr.children[2], elseScope, want))
  if (whenTrue === T_ERROR || whenFalse === T_ERROR) {
    return T_ERROR
  }
  if (whenTrue === whenFalse) {
    return ternaryResult(ctx, expr, whenTrue)
  }
  // `c ? p : null` is `T | null`, which is the one place the arms may differ.
  if (ctx.table.isEnumMemberType(whenTrue) || ctx.table.isEnumMemberType(whenFalse)) {
    return ctx.errorType(expr, ternaryMembersMessage(ctx, whenTrue, whenFalse))
  }
  if (ctx.table.assignable(whenFalse, whenTrue)) {
    return ternaryResult(ctx, expr, whenTrue)
  }
  if (ctx.table.assignable(whenTrue, whenFalse)) {
    return ternaryResult(ctx, expr, whenFalse)
  }
  if (holdsMember(ctx, whenTrue) || holdsMember(ctx, whenFalse)) {
    return ctx.errorType(expr, ternaryMembersMessage(ctx, whenTrue, whenFalse))
  }
  const a = ctx.table.typeName(whenTrue)
  const b = ctx.table.typeName(whenFalse)
  return ctx.errorType(expr, `Ternary branches must have the same type, got ${a} and ${b}`)
}

/**
 * Two arms, or two array elements, that differ where one is an enum member
 * type or an array of one. TypeScript gives them a union, or keeps the member, or widens to the
 * enum, by rules that turn on whether a constant is fresh, so the language
 * asks for the type instead: `let x: Kind = c ? a : b`.
 */
export const mixedMemberMessage = (ctx: CheckContext, lead: string, a: i32, b: i32): string => {
  const enumType = holdsMember(ctx, a) ? widenMember(ctx, a) : widenMember(ctx, b)
  const spelled = `got ${ctx.table.typeName(a)} and ${ctx.table.typeName(b)}`
  return `${lead}, ${spelled}: an enum member type is not widened to its enum, so annotate the type it holds, e.g. \`${ctx.table.typeName(enumType)}\``
}

/** Whether `type` is an enum member type, or an array of one at any depth. */
export const holdsMember = (ctx: CheckContext, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  if (ctx.table.isArray(type)) {
    return holdsMember(ctx, ctx.table.refOf(type))
  }
  return ctx.table.isEnumMemberType(type)
}

/** `type` with its enum member type read as the enum: `Kind.Array[][]` is `Kind[][]`. */
const widenMember = (ctx: CheckContext, type: i32): i32 => {
  if (ctx.table.isArray(type)) {
    return ctx.table.arrayOf(widenMember(ctx, ctx.table.refOf(type)))
  }
  return ctx.table.isEnumMemberType(type) ? ctx.table.baseOf(type) : type
}

const ternaryMembersMessage = (ctx: CheckContext, a: i32, b: i32): string =>
  mixedMemberMessage(ctx, "Ternary branches must have the same type", a, b)

/**
 * The ternary's type, refused when it is `void`. A ternary is an expression and
 * its value is what it is for; two `void` arms agree about a type that cannot
 * be the value of anything, so the arms are where the mistake is. stage0 says
 * this at the same point and stage1 said nothing, so the two reported different
 * first diagnostics for one program (`tests/cases/reject_cf_ternary_void`).
 */
const ternaryResult = (ctx: CheckContext, expr: Node, type: i32): i32 => {
  if (type === T_VOID) {
    return ctx.errorType(expr, "Ternary branches cannot be void")
  }
  return type
}

/** A condition is a boolean: the language has no truthiness. */
export const checkCondition = (ctx: CheckContext, expr: Node, scope: Scope): void => {
  const type = checkExpression(ctx, expr, scope, T_BOOL)
  if (type !== T_ERROR && ctx.table.isSecret(type)) {
    ctx.error(expr, secretConditionMessage())
    return
  }
  if (ctx.table.isWaitOutcome(type)) {
    ctx.error(expr, waitOutcomeConditionMessage())
    return
  }
  if (type !== T_BOOL && type !== T_ERROR) {
    ctx.errorFix(
      expr,
      `Condition must be boolean, got ${ctx.table.typeName(type)} (${LANGUAGE} has no truthiness)`,
      truthinessFix(ctx, expr, type)
    )
  }
}

/**
 * The comparison that says what a truthiness test of `type` meant, only where
 * it says exactly that under `tsc` too: an integer is truthy when it is not
 * `0`, a class or an array behind `| null` when it is not `null` (an object is
 * always truthy), and a string when it is not empty. A float has none, because
 * `NaN` is falsy and `NaN !== 0` is true; nor does `string | null`, where `""`
 * and `null` are both falsy and the reader has to say which one was meant.
 */
const truthinessFix = (ctx: CheckContext, expr: Node, type: i32): Edit[] => {
  const suffix = truthinessSuffix(ctx, type, "!==")
  if (suffix.length === 0) {
    const none: Edit[] = []
    return none
  }
  return appendFix(ctx, expr, operandStandsBare(expr, type), suffix)
}

/**
 * What a truthiness test of a `type` is compared with, under `op` (`!==` for
 * truthy, `===` for falsy), or `""` where there is no comparison that is the
 * test `tsc` reads: ` !== 0`, ` !== null` or `.length !== 0`.
 */
const truthinessSuffix = (ctx: CheckContext, type: i32, op: string): string => {
  if (isInteger(type)) {
    return ` ${op} 0`
  }
  const inner = ctx.table.stripNull(type)
  if (ctx.table.isNullable(type) && (ctx.table.isStruct(inner) || ctx.table.isArray(inner))) {
    return ` ${op} null`
  }
  if (type === T_STRING) {
    return `.length ${op} 0`
  }
  return ""
}

/** Whether `truthinessSuffix`'s text, written after `expr`, applies to the whole of it. */
const operandStandsBare = (expr: Node, type: i32): boolean =>
  type === T_STRING ? isMemberReceiver(expr) : bindsTighterThanEquality(expr)

/**
 * Edits that put `suffix` after `expr`, parenthesising `expr` first unless
 * `bare` says the suffix already binds to the whole of it. Two insertions
 * rather than one replacement, so a fix inside `expr` never overlaps this one.
 */
const appendFix = (ctx: CheckContext, expr: Node, bare: boolean, suffix: string): Edit[] => {
  const edits: Edit[] = []
  if (bare) {
    edits.push(ctx.edit(expr.end, expr.end, suffix))
  } else {
    edits.push(ctx.edit(expr.start, expr.start, "("))
    edits.push(ctx.edit(expr.end, expr.end, `)${suffix}`))
  }
  return edits
}

/**
 * Whether `expr`, as written, stays the whole left operand of an `===` or
 * `!==` written after it: a primary, a unary, or a binary whose operator binds
 * tighter than equality (arithmetic, a shift, a relation). Anything else —
 * `a & b`, `a ?? b`, an assignment, a conditional — is parenthesised.
 */
const bindsTighterThanEquality = (expr: Node): boolean => {
  if (
    expr.kind === NodeKind.Unary ||
    expr.kind === NodeKind.Number ||
    expr.kind === NodeKind.New ||
    expr.kind === NodeKind.Array
  ) {
    return true
  }
  if (expr.kind !== NodeKind.Binary) {
    return isMemberReceiver(expr)
  }
  const op = expr.text
  return (
    op === "+" ||
    op === "-" ||
    op === "*" ||
    op === "/" ||
    op === "%" ||
    op === "**" ||
    op === "<<" ||
    op === ">>" ||
    op === ">>>" ||
    op === "<" ||
    op === ">" ||
    op === "<=" ||
    op === ">="
  )
}

/** Whether `.name` written after `expr` reads a member of the whole of it. */
const isMemberReceiver = (expr: Node): boolean =>
  expr.kind === NodeKind.Ident ||
  expr.kind === NodeKind.This ||
  expr.kind === NodeKind.Call ||
  expr.kind === NodeKind.Member ||
  expr.kind === NodeKind.Index ||
  expr.kind === NodeKind.Paren ||
  expr.kind === NodeKind.String ||
  expr.kind === NodeKind.Template

// ---- Narrowing ---------------------------------------------------------------------

/**
 * Apply what `cond` proves to `scope`, for the region where it holds.
 *
 * Only a *variable* narrows — a local, a parameter or `this` — never a
 * property path: `if (n.next !== null) n.next.v` is rejected because a sound
 * rule would have to invalidate on every call, and the checker runs before
 * the effect facts that could prove a callee harmless. The idiom
 * `const next = n.next; if (next !== null)` is one line and one load.
 */
export const narrow = (ctx: CheckContext, cond: Node, scope: Scope, whenTrue: boolean): void => {
  switch (cond.kind) {
    case NodeKind.Paren:
      narrow(ctx, cond.children[0], scope, whenTrue)
      return
    case NodeKind.Unary:
      if (cond.text === "!") {
        narrow(ctx, cond.children[0], scope, !whenTrue)
      }
      return
    case NodeKind.Binary:
      narrowBinary(ctx, cond, scope, whenTrue)
      return
    default:
      // WP16: `r.ok`, `r.isOk()` and `r.isErr()` prove the same one bit, and
      // compose with `!`, `&&` and `||` through the cases above.
      narrowResultTest(cond, scope, ctx.table, whenTrue)
      return
  }
}

const narrowBinary = (ctx: CheckContext, cond: Node, scope: Scope, whenTrue: boolean): void => {
  const op = cond.text
  if ((op === "&&" && whenTrue) || (op === "||" && !whenTrue)) {
    narrow(ctx, cond.children[0], scope, whenTrue)
    // The right operand runs after the left one's test, so a variable it
    // assigns no longer holds the value the test proved something about
    // (#235): `p !== null && g((p = null) === null) && p.v`. This is the
    // statement rule `assignInto` applies, for the operands after it.
    clearNarrowingsAssignedIn(ctx, cond.children[1], scope)
    narrow(ctx, cond.children[1], scope, whenTrue)
    return
  }
  if (op === "&&" || op === "||") {
    narrowEither(ctx, cond, scope, whenTrue)
    return
  }
  if (op !== "===" && op !== "!==") {
    return
  }
  // WP32: `a !== undefined` narrows a maybe `const` to `V` by the same rules,
  // with `undefined` in place of `null` (docs/wp32-map.md §3.2).
  const left = cond.children[0]
  const right = cond.children[1]
  const rightAbsent = right.kind === NodeKind.Null || isUndefinedValue(right, scope)
  const leftAbsent = left.kind === NodeKind.Null || isUndefinedValue(left, scope)
  if (!rightAbsent && !leftAbsent) {
    narrowTag(ctx, cond, scope, whenTrue)
    return
  }
  const variable = rightAbsent ? left : right
  if (variable.kind !== NodeKind.Ident) {
    return
  }
  const local = scope.lookup(variable.text)
  if (local === null) {
    return
  }
  const declared = scope.typeOf(local)
  const byUndefined = (rightAbsent ? right : left).kind !== NodeKind.Null
  let present = -1
  if (byUndefined && ctx.table.isMaybe(declared)) {
    present = ctx.table.refOf(declared)
  } else if (!byUndefined && ctx.table.isNullable(declared)) {
    present = ctx.table.stripNull(declared)
  }
  if (present < 0) {
    return
  }
  // `p !== null` narrows where it holds; `p === null` narrows where it does not.
  const narrows = op === "!==" ? whenTrue : !whenTrue
  if (narrows) {
    scope.narrow(local, present)
  }
}

/**
 * `s.kind === Kind.Circle`, either way round, and `!==`: a test of a union
 * variable's tag against one member narrows the variable to the variants
 * that carry it where the test holds, and to the rest where it does not, as
 * TypeScript does. Against a value that may be one of several members, an
 * enum variable `k` holding `Kind.A | Kind.B`, only the side where they are
 * equal narrows: there the tag is one of `k`'s members, and where they differ
 * it may still be any. Narrowed to one variant, `s` is that class, and `s.kind`
 * is its one member, so a later comparison the first one decided is the
 * disjoint comparison `checkEquality` already refuses.
 */
const narrowTag = (ctx: CheckContext, cond: Node, scope: Scope, whenTrue: boolean): void => {
  const leftTag = tagVariable(ctx, cond.children[0], scope)
  const local = leftTag ?? tagVariable(ctx, cond.children[1], scope)
  if (local === null) {
    narrowEnumTest(ctx, cond, scope, whenTrue)
    return
  }
  const other = leftTag !== null ? cond.children[1] : cond.children[0]
  const members = memberSetOf(ctx, other)
  const keep = cond.text === "===" ? whenTrue : !whenTrue
  if (members.length === 1 || (members.length > 1 && keep)) {
    narrowToTags(ctx, scope, local, members, keep)
  }
}

/**
 * `k === Kind.A`, either way round, and `!==`, where `k` is an enum variable:
 * the test narrows the members `k` can hold where it holds and where it does
 * not, as TypeScript does, so a later comparison the first one decided is the
 * disjoint comparison `checkEquality` refuses.
 */
const narrowEnumTest = (ctx: CheckContext, cond: Node, scope: Scope, whenTrue: boolean): void => {
  const leftVar = enumVariable(ctx, cond.children[0], scope)
  const local = leftVar ?? enumVariable(ctx, cond.children[1], scope)
  if (local === null) {
    return
  }
  const members = memberSetOf(ctx, leftVar !== null ? cond.children[1] : cond.children[0])
  const keep = cond.text === "===" ? whenTrue : !whenTrue
  if (members.length === 1 || (members.length > 1 && keep)) {
    narrowHeld(ctx, scope, local, members, keep)
  }
}

/** The local or parameter `node` names when it is declared as an enum, or `null`. */
export const enumVariable = (ctx: CheckContext, node: Node, scope: Scope): Local | null => {
  const read = unwrapParens(node)
  if (read.kind !== NodeKind.Ident) {
    // A path stands for a variable of its own, which starts out holding what
    // the read does: a union's tag, the tags of the union's variants.
    const path = pathVariable(ctx, read, scope, ctx.program.nodeTypes[read.id], true)
    const set = ctx.program.memberSets[read.id]
    if (path !== null && scope.heldBy(path) === -1 && namesMembers(set)) {
      scope.hold(path, set)
    }
    return path
  }
  const local = scope.lookup(read.text)
  return local !== null && ctx.table.isEnum(local.type) ? local : null
}

/**
 * The key of the property path `node` reads, from the variable it starts at:
 * `@.s.kind` for `h.s.kind`, `@[0].kind` for `xs[0].kind`, `@` for the
 * variable itself. `""` when `node` is no such path: an optional chain, an
 * index `indexKey` keys nothing, a call.
 */
const pathKey = (ctx: CheckContext, node: Node, scope: Scope): string => {
  const read = unwrapParens(node)
  if (read.kind === NodeKind.Ident || read.kind === NodeKind.This) {
    return "@"
  }
  if ((read.flags & FLAG_OPTIONAL) !== 0) {
    return ""
  }
  let base = ""
  if (read.kind === NodeKind.Member) {
    base = pathKey(ctx, read.children[0], scope)
    return base === "" ? "" : `${base}.${read.text}`
  }
  if (read.kind !== NodeKind.Index) {
    return ""
  }
  const index = indexKey(ctx, read.children[1], scope)
  if (index === "") {
    return ""
  }
  base = pathKey(ctx, read.children[0], scope)
  return base === "" ? "" : `${base}[${index}]`
}

/**
 * What the index `index` of a property path is keyed as, as TypeScript keys
 * an element access it narrows: a number literal as its value, so `xs[0x1]`
 * is `xs[1]`, and a name as the variable it denotes when that variable holds
 * one value while it is in scope (`Local.pathIndex`) — the number a `const`
 * is initialised with, so `xs[i]` is `xs[0]` after `const i = 0`, and for a
 * parameter, any other `const` or a `let` its block never assigns, the
 * variable itself. A module constant is keyed the same way: by the number it
 * is initialised with, so `xs[IDX]` is `xs[0]` after `const IDX: i32 = 0`,
 * and otherwise by the constant itself. `""` for anything else: a `let` that
 * is assigned, a name in parentheses, any other expression.
 */
const indexKey = (ctx: CheckContext, index: Node, scope: Scope): string => {
  if (index.kind === NodeKind.Number) {
    return numberKey(index.text)
  }
  if (index.kind !== NodeKind.Ident) {
    return ""
  }
  const local = sourceLocal(scope.lookup(index.text))
  if (local === null) {
    const constant = ctx.program.constant(index.text)
    if (constant === null) {
      return ""
    }
    const literal = numberLiteralName(constant.decl.children[2])
    return literal !== "" ? literal : `#${constant.name}@${constant.origin.path}`
  }
  if (local.pathIndex === "" && !local.mutable) {
    giveIndexKey(ctx, local)
  }
  return local.pathIndex
}

/**
 * The name TypeScript gives the literal type of the initialiser `node` when
 * it keys an index by a `const` holding it: a number, signed or in
 * parentheses, as its value, so `-1` is `"-1"` and `-0` is `"0"`, and a
 * `const` whose own type is such a literal (`Local.literalKey`) as that
 * literal. `""` for anything else.
 */
export const literalIndexName = (node: Node, scope: Scope): string => {
  const read = unwrapParens(node)
  if (read.kind !== NodeKind.Ident) {
    return numberLiteralName(read)
  }
  const local = sourceLocal(scope.lookup(read.text))
  return local === null ? "" : local.literalKey
}

/** `literalIndexName` for a number literal, alone or under a unary `-` or `+`; `""` for anything else. */
const numberLiteralName = (node: Node): string => {
  const read = unwrapParens(node)
  if (read.kind === NodeKind.Number) {
    return numberKey(read.text)
  }
  if (
    read.kind !== NodeKind.Unary ||
    (read.text !== "-" && read.text !== "+") ||
    read.children[0].kind !== NodeKind.Number
  ) {
    return ""
  }
  const value = numberKey(read.children[0].text)
  return read.text === "+" || value === "0" ? value : `-${value}`
}

/** A number literal's text as an index key: an integer as its value, so `0x1`, `1` and `1e0` are one key. */
const numberKey = (text: string): string => (text.indexOf(".") >= 0 ? text : `${parseIntegerLiteral(text)}`)

/** Key every index through `local` by the variable itself (`Local.pathIndex`). */
export const giveIndexKey = (ctx: CheckContext, local: Local): void => {
  local.pathIndex = `$${ctx.pathIndexCount}`
  ctx.pathIndexCount = ctx.pathIndexCount + 1
}

/**
 * Whether anything in `node` assigns or steps the variable `name` denotes
 * where `node` stands, a closure's body included: a block, a `for` head or a
 * function that declares `name` again holds another variable, and is passed
 * over.
 */
export const assignsVariable = (node: Node, name: string): boolean => {
  let target: Node | null = null
  if (node.kind === NodeKind.Binary && writesLeft(node.text)) {
    target = unwrapParens(node.children[0])
  } else if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    target = unwrapParens(node.children[0])
  }
  if (target !== null && target.kind === NodeKind.Ident && target.text === name) {
    return true
  }
  for (const child of node.children) {
    if (bindsName(child, name)) {
      return false
    }
  }
  for (const child of node.children) {
    if (assignsVariable(child, name)) {
      return true
    }
  }
  return false
}

/** Whether `node` declares `name`: a parameter, a declarator, or a `let`, `const` or parameter list holding one. */
const bindsName = (node: Node, name: string): boolean => {
  if (node.kind === NodeKind.Param || node.kind === NodeKind.VarDecl) {
    return node.children[0].kind === NodeKind.Ident && node.children[0].text === name
  }
  if (node.kind === NodeKind.Var) {
    return bindsName(node.children[0], name)
  }
  if (node.kind !== NodeKind.List) {
    return false
  }
  for (const child of node.children) {
    if ((child.kind === NodeKind.Param || child.kind === NodeKind.VarDecl) && bindsName(child, name)) {
      return true
    }
  }
  return false
}

/** The variable a property path starts at: a local, a parameter, `this` as `ctx.thisRoot`, or `null`. */
const pathRoot = (ctx: CheckContext, node: Node, scope: Scope): Local | null => {
  let read = unwrapParens(node)
  while (read.kind === NodeKind.Member || read.kind === NodeKind.Index) {
    read = unwrapParens(read.children[0])
  }
  if (read.kind === NodeKind.This) {
    return ctx.thisRoot
  }
  return read.kind === NodeKind.Ident ? scope.lookup(read.text) : null
}

/**
 * Whether `node` is a chain of property reads, none optional, from a name or
 * `this`: `h.s.kind`. Its `pathKey` is `@` and the names, so two such chains
 * from one root are one path when their names match (`samePlainPath`).
 */
const plainPath = (node: Node): boolean => {
  let read = unwrapParens(node)
  while (read.kind === NodeKind.Member && (read.flags & FLAG_OPTIONAL) === 0) {
    read = unwrapParens(read.children[0])
  }
  return read.kind === NodeKind.Ident || read.kind === NodeKind.This
}

/** Whether the plain path `read` (`plainPath`) and the path `other` read the same names in turn. */
const samePlainPath = (read: Node, other: Node): boolean => {
  let a = unwrapParens(read)
  let b = unwrapParens(other)
  while (a.kind === NodeKind.Member) {
    if (b.kind !== NodeKind.Member || (b.flags & FLAG_OPTIONAL) !== 0 || a.text !== b.text) {
      return false
    }
    a = unwrapParens(a.children[0])
    b = unwrapParens(b.children[0])
  }
  return b.kind === NodeKind.Ident || b.kind === NodeKind.This
}

/**
 * The variable the property path `node` stands for when it reads an enum —
 * `h.k`, `this.k`, `h.s.kind`, `xs[0].kind` — made on its first test
 * (`create`), so that a test narrows the members the path holds as it does a
 * local's, and a later comparison the first one decided is refused, as
 * TypeScript refuses it (TS2367). An assignment to the path, to a path it
 * extends or to the variable it starts at drops what it held (`clearPaths`);
 * a call does not, as in TypeScript. `null` for anything else.
 */
export const pathVariable = (
  ctx: CheckContext,
  node: Node,
  scope: Scope,
  type: i32,
  create: boolean
): Local | null => {
  const read = unwrapParens(node)
  if (read.kind !== NodeKind.Member && read.kind !== NodeKind.Index) {
    return null
  }
  // A member constant, `Kind.A`, reads no variable: its receiver names an enum.
  if (!ctx.table.isEnum(type) || ctx.program.isEnumMember(ctx.table, read)) {
    return null
  }
  // A lookup that would make nothing answers null unless a path from this
  // root was made: most reads, which no test before them named.
  if (!create && ctx.pathLocals.length === 0) {
    return null
  }
  const root = pathRoot(ctx, read, scope)
  if (root === null) {
    return null
  }
  if (!create) {
    let at = 0
    while (at < ctx.pathRoots.length && ctx.pathRoots[at] !== root) {
      at = at + 1
    }
    if (at === ctx.pathRoots.length) {
      return null
    }
  }
  // A chain of plain property reads, the common `h.kind`, is matched node to
  // node, so its key is spelled once, when its variable is made.
  const plain = plainPath(read)
  let key = ""
  if (!plain) {
    key = pathKey(ctx, read, scope)
    if (key === "") {
      return null
    }
  }
  let i = 0
  while (i < ctx.pathLocals.length) {
    if (
      ctx.pathRoots[i] === root &&
      ctx.pathLocals[i].type === type &&
      (plain ? samePlainPath(read, ctx.pathNodes[i]) : ctx.pathKeys[i] === key)
    ) {
      return ctx.pathLocals[i]
    }
    i = i + 1
  }
  if (!create) {
    return null
  }
  if (plain) {
    key = pathKey(ctx, read, scope)
  }
  const local = new Local(key, type, true, STORAGE_LOCAL)
  ctx.pathLocals.push(local)
  ctx.pathRoots.push(root)
  ctx.pathKeys.push(key)
  ctx.pathNodes.push(read)
  return local
}

/**
 * Drop what every path through `target` held: `target` was assigned, so a
 * path it is, a path that extends it, and — for a variable — every path that
 * starts at it no longer holds what a test proved. A target that is no path
 * clears every path from its variable.
 */
const clearPaths = (ctx: CheckContext, target: Node, scope: Scope): void => {
  const covered: Local[] = []
  pathsCovered(ctx, target, scope, covered)
  for (const path of covered) {
    scope.clearNarrowing(path)
  }
}

/** What follows a path's own key in one through it: a field's `.` or an index's `[`. */
const CHAR_DOT: i32 = 46
const CHAR_OPEN_BRACKET: i32 = 91

/** Whether a store to the path keyed `prefix` overwrites the one keyed `key`: itself, or a path through it. */
const keyCovers = (prefix: string, key: string): boolean => {
  if (prefix === "@" || key === prefix) {
    return true
  }
  const end = prefix.length
  if (end >= key.length || !key.startsWith(prefix)) {
    return false
  }
  const next = key.charCodeAt(end)
  return next === CHAR_DOT || next === CHAR_OPEN_BRACKET
}

/**
 * Append to `into` every path a store to `target` overwrites: the path itself,
 * any path through it, and, for a store to the root, every path from that
 * root, and for a store to a variable an index is keyed by, every path
 * through that index. A store through an index `indexKey` keys nothing,
 * `xs[j] = v`, overwrites no path, as in TypeScript.
 */
export const pathsCovered = (ctx: CheckContext, target: Node, scope: Scope, into: Local[]): void => {
  const root = pathRoot(ctx, target, scope)
  if (root === null) {
    return
  }
  const prefix = pathKey(ctx, target, scope)
  if (prefix === "") {
    return
  }
  const through = throughKey(target, root)
  let i = 0
  while (i < ctx.pathLocals.length) {
    if (coversPath(ctx, root, prefix, through, i)) {
      addLocals(into, [ctx.pathLocals[i]])
    }
    i = i + 1
  }
}

/** How a path's key spells an index by the variable `target` stores to, `root`; `""` when no key does. */
const throughKey = (target: Node, root: Local): string =>
  unwrapParens(target).kind === NodeKind.Ident && root.pathIndex.startsWith("$") ? `[${root.pathIndex}]` : ""

/** Whether a store to the path keyed `prefix` from `root` overwrites path `i`, or moves the index `through` in it. */
const coversPath = (ctx: CheckContext, root: Local, prefix: string, through: string, i: i32): boolean =>
  i >= 0 &&
  i < ctx.pathKeys.length &&
  i < ctx.pathRoots.length &&
  ((ctx.pathRoots[i] === root && keyCovers(prefix, ctx.pathKeys[i])) ||
    (through !== "" && ctx.pathKeys[i].indexOf(through) >= 0))

/** Whether path `i` is one `pathsCovered` lists for a store to `target`. */
const storeCovers = (ctx: CheckContext, target: Node, scope: Scope, i: i32): boolean => {
  const root = pathRoot(ctx, target, scope)
  if (root === null) {
    return false
  }
  const prefix = pathKey(ctx, target, scope)
  return prefix !== "" && coversPath(ctx, root, prefix, throughKey(target, root), i)
}

/**
 * Every member of the enum `enumType` as member types, one per value; none
 * when this module cannot name it. Built once per enum
 * (`CheckedProgram.enumMemberLists`), so the list is shared: read it, never
 * change it.
 */
export const enumMembersOf = (ctx: CheckContext, enumType: i32): i32[] => {
  const program = ctx.program
  if (enumType === program.lastListEnum) {
    return program.enumMemberLists[program.lastListAt]
  }
  const at = program.enumMemberTypes.indexOf(enumType)
  if (at >= 0) {
    program.lastListEnum = enumType
    program.lastListAt = at
    return program.enumMemberLists[at]
  }
  const members: i32[] = []
  for (const info of ctx.program.enumList) {
    if (info.type === enumType && members.length === 0) {
      // A value the table looks up by value alone is one id whatever the
      // name, and the first member with it names it, so ids are kept the
      // first time they are marked; any other value is matched by value.
      program.memberStamp = program.memberStamp + 1
      const stamp = program.memberStamp
      const seen: i32[] = []
      let i = 0
      while (i < info.memberValues.length && i < info.memberNames.length) {
        const value = info.memberValues[i]
        if (ctx.table.internsByValue(value)) {
          const member = ctx.table.enumMemberOf(info.type, value, info.memberNames[i])
          if (!isMarked(program.memberMarks, member, stamp)) {
            markMember(program.memberMarks, member, stamp)
            members.push(member)
          }
        } else if (seen.indexOf(value) < 0) {
          seen.push(value)
          members.push(ctx.table.enumMemberOf(info.type, value, info.memberNameOf(value)))
        }
        i = i + 1
      }
    }
  }
  if (members.length > 0) {
    ctx.program.enumMemberTypes.push(enumType)
    ctx.program.enumMemberLists.push(members)
  }
  return members
}

/**
 * Mark the members `first` and `second` name and give the stamp that marks
 * them, which `memberMarks` then answers for a member of `current` in one
 * read; 0 when a member of any of the three is not one of `enumType`'s.
 * Member types are interned by enum and value, so among one enum's members
 * the same id is the same value; a member of another enum, which only a
 * refused comparison or store brings, is matched by value (`namedBy`).
 */
const stampMembers = (ctx: CheckContext, enumType: i32, current: i32[], first: i32[], second: i32[]): i32 => {
  const program = ctx.program
  const marks = program.memberMarks
  if (
    !allMembersOf(ctx, current, enumType) ||
    !allMembersOf(ctx, first, enumType) ||
    !allMembersOf(ctx, second, enumType)
  ) {
    return 0
  }
  program.memberStamp = program.memberStamp + 1
  const stamp = program.memberStamp
  for (const member of first) {
    markMember(marks, member, stamp)
  }
  for (const member of second) {
    markMember(marks, member, stamp)
  }
  return stamp
}

/** Whether every type in `members` is a member of the enum `enumType`. */
const allMembersOf = (ctx: CheckContext, members: i32[], enumType: i32): boolean => {
  for (const member of members) {
    if (!ctx.table.isMemberOf(member, enumType)) {
      return false
    }
  }
  return true
}

/** Mark `member` with `stamp`. */
const markMember = (marks: i32[], member: i32, stamp: i32): void => {
  while (marks.length <= member) {
    marks.push(0)
  }
  marks[member] = stamp
}

/** Whether `stampMembers` marked `member` with `stamp`. */
const isMarked = (marks: i32[], member: i32, stamp: i32): boolean =>
  member >= 0 && member < marks.length && marks[member] === stamp

/** Whether `first` or `second` names the value `member` holds, compared value by value. */
const namedBy = (ctx: CheckContext, member: i32, first: i32[], second: i32[]): boolean => {
  const value = ctx.table.memberValue(member)
  for (const other of first) {
    if (ctx.table.memberValue(other) === value) {
      return true
    }
  }
  for (const other of second) {
    if (ctx.table.memberValue(other) === value) {
      return true
    }
  }
  return false
}

/**
 * What the enum variable `local` holds once narrowed from `current`, what it
 * holds, to the members `first` or `second` names (`keep`), or to those
 * neither does: a `Scope.hold` set, or -1 when that leaves it as it was.
 * Counted before any list is built, so a test that leaves `local` as it was
 * allocates nothing.
 */
const keptSet = (
  ctx: CheckContext,
  local: Local,
  current: i32[],
  first: i32[],
  second: i32[],
  keep: boolean
): i32 => {
  const stamp = stampMembers(ctx, local.type, current, first, second)
  const marks = ctx.program.memberMarks
  let count = 0
  for (const member of current) {
    if ((stamp > 0 ? isMarked(marks, member, stamp) : namedBy(ctx, member, first, second)) === keep) {
      count = count + 1
    }
  }
  if (current.length === 0 || count === current.length) {
    return -1
  }
  const kept: i32[] = []
  for (const member of current) {
    if ((stamp > 0 ? isMarked(marks, member, stamp) : namedBy(ctx, member, first, second)) === keep) {
      kept.push(member)
    }
  }
  return keptId(ctx, kept)
}

/**
 * `keptOne` where `current` is a set `listOfEnum` accepts, read and narrowed
 * without building its list: a member excluded is an exclusion
 * (`dropMember`), which the list it stands for is built from only when read.
 */
const keptFrom = (ctx: CheckContext, enumType: i32, current: i32, member: i32, keep: boolean): i32 => {
  const has = setHas(ctx, current, member)
  const size = setSize(ctx, enumType, current)
  if (keep) {
    if (!has) {
      return size === 0 ? -1 : MEMBERS_NONE
    }
    return size === 1 ? -1 : member
  }
  if (!has) {
    return -1
  }
  if (size === 1) {
    return MEMBERS_NONE
  }
  if (size === 2) {
    const both = heldList(ctx, enumType, current)
    return intAt(both, 0) === member ? intAt(both, 1) : intAt(both, 0)
  }
  return dropMember(ctx, enumType, current, member, size - 1)
}

/**
 * Whether `keptJoin` takes `set` as an operand: every member of `enumType`,
 * none, one of them, or an exclusion from them (`listOfEnum`).
 */
const joinOperand = (ctx: CheckContext, enumType: i32, set: i32): boolean =>
  set === MEMBERS_NONE ||
  listOfEnum(ctx, enumType, set) ||
  (set >= 0 && ctx.table.isEnumMemberType(set) && ctx.table.isMemberOf(set, enumType))

/** The members the exclusion `set` leaves out of every member of its enum, down its chain. */
const excludedBy = (ctx: CheckContext, set: i32): i32[] => {
  const members: i32[] = []
  let at = set
  while (at < MEMBERS_NONE) {
    const index = listIndex(at)
    members.push(intAt(ctx.program.memberListDrops, index))
    at = intAt(ctx.program.memberListBases, index)
  }
  return members
}

/**
 * `keptSet` keeping the members of `current` that `first` or `second` names,
 * where all three are sets `joinOperand` takes, without building a list:
 * what is left is `current` less the members neither names, and only an
 * exclusion among the two leaves more than two of them out.
 */
const keptJoin = (ctx: CheckContext, enumType: i32, current: i32, first: i32, second: i32): i32 => {
  if (first === -1 || second === -1) {
    return -1
  }
  const size = setSize(ctx, enumType, current)
  const named: i32[] = []
  if (first >= 0) {
    named.push(first)
  }
  if (second >= 0 && second !== first) {
    named.push(second)
  }
  if (first >= MEMBERS_NONE && second >= MEMBERS_NONE) {
    const kept: i32[] = []
    for (const member of named) {
      if (setHas(ctx, current, member)) {
        kept.push(member)
      }
    }
    if (kept.length === size) {
      return -1
    }
    // In `current`'s order, which is the enum's.
    const order = enumMembersOf(ctx, enumType)
    if (kept.length === 2 && order.indexOf(intAt(kept, 0)) > order.indexOf(intAt(kept, 1))) {
      const swapped: i32[] = [intAt(kept, 1), intAt(kept, 0)]
      return keptId(ctx, swapped)
    }
    return keptId(ctx, kept)
  }
  const exclusion = first < MEMBERS_NONE ? first : second
  const other = first < MEMBERS_NONE ? second : first
  const dropped: i32[] = []
  for (const member of excludedBy(ctx, exclusion)) {
    if (
      named.indexOf(member) < 0 &&
      !(other < MEMBERS_NONE && setHas(ctx, other, member)) &&
      setHas(ctx, current, member)
    ) {
      dropped.push(member)
    }
  }
  if (dropped.length === 0) {
    return -1
  }
  if (dropped.length === size) {
    return MEMBERS_NONE
  }
  let set = current
  let left = size
  for (const member of dropped) {
    left = left - 1
    set = dropMember(ctx, enumType, set, member, left)
  }
  return left === 1 ? intAt(membersOfSet(ctx, set), 0) : set
}

/** What `holdNamed` leaves for sets `keptFrom` and `keptJoin` do not take: built as lists. */
const keptHeld = (
  ctx: CheckContext,
  local: Local,
  current: i32,
  first: i32,
  second: i32,
  keep: boolean
): i32 => {
  const held = heldList(ctx, local.type, current)
  return second === MEMBERS_NONE &&
    ctx.table.isMemberOf(first, local.type) &&
    (current === -1 || allMembersOf(ctx, held, local.type))
    ? keptOne(ctx, held, first, keep)
    : keptSet(ctx, local, held, heldList(ctx, local.type, first), heldList(ctx, local.type, second), keep)
}

/**
 * `keptSet` where the test names the one member `member` and `current` holds
 * only members of its enum, where the same id is the same value: one pass,
 * and the list it builds is sized before it is filled.
 */
const keptOne = (ctx: CheckContext, current: i32[], member: i32, keep: boolean): i32 => {
  const at = current.indexOf(member)
  if (keep) {
    if (at < 0) {
      return current.length === 0 ? -1 : MEMBERS_NONE
    }
    return current.length === 1 ? -1 : member
  }
  if (at < 0) {
    return -1
  }
  if (current.length === 2) {
    return current[1 - at]
  }
  const kept = new Array<i32>(current.length - 1)
  for (let i = 0; i < kept.length; i++) {
    const from = i < at ? i : i + 1
    if (from >= 0 && from < current.length) {
      kept[i] = current[from]
    }
  }
  return keptId(ctx, kept)
}

/** `kept`, the members an enum variable is left, as the set `Scope.hold` records. */
const keptId = (ctx: CheckContext, kept: i32[]): i32 => {
  if (kept.length === 1) {
    return kept[0]
  }
  return kept.length === 0 ? MEMBERS_NONE : memberListId(ctx, kept)
}

/** The members a `Scope.hold` set names, -1 being every member of `enumType`'s. */
const heldList = (ctx: CheckContext, enumType: i32, held: i32): i32[] => {
  if (held === MEMBERS_NONE) {
    return []
  }
  return namesMembers(held) ? membersOfSet(ctx, held) : enumMembersOf(ctx, enumType)
}

/**
 * Narrow the enum variable `local`, which holds the set `current`, to the
 * members the sets `first` or `second` name (`keep`), or to those neither
 * does (`keptSet`). Sets are `Scope.hold`'s, -1 being every member; the
 * answer depends on nothing else, and the lists sets name are never changed,
 * so it is recalled (`CheckedProgram.narrowMemo`): a chain of tests over one
 * enum builds each list it narrows to once, and shares its id.
 */
const holdNamed = (
  ctx: CheckContext,
  scope: Scope,
  local: Local,
  current: i32,
  first: i32,
  second: i32,
  keep: boolean
): void => {
  // A join where one arm left the set as it was keeps all of it.
  if (keep && (first === current || second === current)) {
    return
  }
  const program = ctx.program
  const at = memoSlot(program, local.type, current, first, second, keep ? 1 : 0)
  let set = memoRead(program.narrowMemo, at + 5)
  if (memoRead(program.narrowMemo, at) === 0) {
    const exact = listOfEnum(ctx, local.type, current)
    if (exact && second === MEMBERS_NONE && ctx.table.isMemberOf(first, local.type)) {
      set = keptFrom(ctx, local.type, current, first, keep)
    } else if (exact && keep && joinOperand(ctx, local.type, first) && joinOperand(ctx, local.type, second)) {
      set = keptJoin(ctx, local.type, current, first, second)
    } else {
      set = keptHeld(ctx, local, current, first, second, keep)
    }
    const memo = program.narrowMemo
    memo[at] = local.type + 1
    memo[at + 1] = current
    memo[at + 2] = first
    memo[at + 3] = second
    memo[at + 4] = keep ? 1 : 0
    memo[at + 5] = set
    program.narrowMemoUsed = program.narrowMemoUsed + 1
  }
  if (set !== -1) {
    holdSet(scope, local, set)
  }
}

/** The ints one `narrowMemo` entry takes: the enum plus one, the four keys, and the answer. */
const MEMO_WIDTH: i32 = 6

/** `memo[at]`, or 0, an empty entry, past its end. */
const memoRead = (memo: i32[], at: i32): i32 => (at >= 0 && at < memo.length ? memo[at] : 0)

/**
 * `hash` with `key` mixed in: the low 15 bits are spread by a multiply that
 * cannot overflow an i32, and the high ones folded in, where a multiply by
 * 31 left nearby keys in nearby slots.
 */
const memoMix = (hash: i32, key: i32): i32 => {
  const mixed = hash ^ key
  return ((mixed & 0x7fff) * 40503) ^ (mixed >> 15)
}

/**
 * Where the entry for these keys starts in `narrowMemo`, found or the empty
 * one it goes in; the table doubles when it is half full, so there is one.
 */
const memoSlot = (
  program: CheckedProgram,
  enumType: i32,
  current: i32,
  first: i32,
  second: i32,
  keep: i32
): i32 => {
  if (program.narrowMemoUsed * 2 >= program.narrowMemoSlots) {
    growMemo(program)
  }
  const memo = program.narrowMemo
  const mask = program.narrowMemoSlots - 1
  let slot = memoMix(memoMix(memoMix(memoMix(enumType, current), first), second), keep)
  slot = (slot ^ (slot >> 15)) & mask
  let at = slot * MEMO_WIDTH
  while (
    memoRead(memo, at) !== 0 &&
    !(
      memoRead(memo, at) === enumType + 1 &&
      memoRead(memo, at + 1) === current &&
      memoRead(memo, at + 2) === first &&
      memoRead(memo, at + 3) === second &&
      memoRead(memo, at + 4) === keep
    )
  ) {
    slot = (slot + 1) & mask
    at = slot * MEMO_WIDTH
  }
  return at
}

/** Double `narrowMemo`, putting each entry back where its keys now land. */
const growMemo = (program: CheckedProgram): void => {
  const old = program.narrowMemo
  const slots = program.narrowMemoSlots === 0 ? 256 : program.narrowMemoSlots * 2
  const memo = new Array<i32>(slots * MEMO_WIDTH)
  memo.fill(0)
  program.narrowMemo = memo
  program.narrowMemoSlots = slots
  program.narrowMemoUsed = 0
  let from = 0
  while (from + MEMO_WIDTH <= old.length) {
    if (memoRead(old, from) !== 0) {
      const enumType = memoRead(old, from) - 1
      const at = memoSlot(
        program,
        enumType,
        memoRead(old, from + 1),
        memoRead(old, from + 2),
        memoRead(old, from + 3),
        memoRead(old, from + 4)
      )
      let k = 0
      while (k < MEMO_WIDTH) {
        memo[at + k] = memoRead(old, from + k)
        k = k + 1
      }
      program.narrowMemoUsed = program.narrowMemoUsed + 1
    }
    from = from + MEMO_WIDTH
  }
}

/** Record that the enum variable `local` holds `set`, a `Scope.hold` set that is not -1. */
const holdSet = (scope: Scope, local: Local, set: i32): void => {
  if (set >= 0) {
    scope.hold(local, set)
    scope.narrow(local, set)
    return
  }
  // A member type an earlier test narrowed it to no longer holds.
  scope.narrow(local, local.type)
  scope.hold(local, set)
}

/**
 * Make every member type of `enumType` when one of the held sets is the whole
 * enum (-1), where listing what it holds would. The first request for a value
 * names its type, so an enum with two members of one value is spelled by the
 * same member whichever shortcut answers the narrowing.
 */
const nameMembers = (ctx: CheckContext, enumType: i32, current: i32, first: i32, second: i32): void => {
  if (current === -1 || first === -1 || second === -1) {
    enumMembersOf(ctx, enumType)
  }
}

/** The members the enum variable `local` can hold here: what tests left, or every member of its enum. */
export const heldMembers = (ctx: CheckContext, scope: Scope, local: Local): i32[] =>
  heldList(ctx, local.type, scope.heldBy(local))

/**
 * Narrow the enum variable `local` to the members it may still hold that are
 * among `members` (`keep`), or to those that are not. One member left is also
 * its type, `Kind.A`, which a `let` inferred from it takes, as TypeScript's
 * does; none left is `MEMBERS_NONE`, which compares with anything, as `never`.
 */
export const narrowHeld = (
  ctx: CheckContext,
  scope: Scope,
  local: Local,
  members: i32[],
  keep: boolean
): void => {
  nameMembers(ctx, local.type, scope.heldBy(local), MEMBERS_NONE, MEMBERS_NONE)
  if (members.length === 0 || (members.length === 1 && ctx.table.isEnumMemberType(members[0]))) {
    const named = members.length === 1 ? members[0] : MEMBERS_NONE
    holdNamed(ctx, scope, local, scope.heldBy(local), named, MEMBERS_NONE, keep)
    return
  }
  const set = keptSet(ctx, local, heldMembers(ctx, scope, local), members, [], keep)
  if (set !== -1) {
    holdSet(scope, local, set)
  }
}

/** Record that the enum variable `local` holds one of `kept`, fewer members than it could before. */
export const holdKept = (ctx: CheckContext, scope: Scope, local: Local, kept: i32[]): void => {
  holdSet(scope, local, keptId(ctx, kept))
}

/** A union variable read where tag tests excluded every variant. */
const exhaustedMessage = (name: string): string =>
  `\`${name}\` has no variant left here: the tests before this read excluded every variant of its union, which TypeScript types \`never\` and this version has no type for`

/**
 * The variable whose tag `node` reads — `s` in `s.kind`, where `s` is a
 * local, a parameter or `this`'s name for a union — or `null`.
 */
export const tagVariable = (ctx: CheckContext, node: Node, scope: Scope): Local | null => {
  const read = unwrapParens(node)
  if (read.kind !== NodeKind.Member || isOptionalChain(read)) {
    return null
  }
  const receiver = unwrapParens(read.children[0])
  if (receiver.kind !== NodeKind.Ident) {
    return null
  }
  // A member constant, `Kind.A`, reads no variable: its receiver is no value.
  if (ctx.program.nodeTypes[receiver.id] < 0 && ctx.program.isEnumMember(ctx.table, read)) {
    return null
  }
  const local = scope.lookup(receiver.text)
  if (local === null || scope.exhausted(local)) {
    return null
  }
  const union = ctx.table.stripAbsent(local.type)
  if (!ctx.table.isUnion(union) || read.text !== ctx.table.tagNameOf(union)) {
    return null
  }
  const type = scope.typeOf(local)
  return ctx.table.isUnion(type) || ctx.table.hasVariant(union, type) ? local : null
}

/**
 * Narrow the union variable `local` to the variants it may still be whose
 * tag is among `members` (`keep`), or to those whose tag is not: one variant
 * reads as its class, several as the union of them, none as `NARROWED_NONE`.
 * A variable already narrowed to one variant is that variant alone.
 */
export const narrowToTags = (
  ctx: CheckContext,
  scope: Scope,
  local: Local,
  members: i32[],
  keep: boolean
): void => {
  const union = ctx.table.stripAbsent(local.type)
  const current = scope.typeOf(local)
  const variants = ctx.table.variantsOf(union)
  const tags = ctx.table.tagsOf(union)
  const keptVariants: i32[] = []
  const keptTags: i32[] = []
  // What `local` may still be, walked beside `variants`: both ascending, so a
  // case of a switch on a 1600-variant union costs one pass, not a search per variant.
  const still: i32[] = ctx.table.isUnion(current) ? ctx.table.variantsOf(current) : [current]
  let possible = 0
  let i = 0
  let at = 0
  while (i < variants.length && i < tags.length) {
    const variant = variants[i]
    const tag = tags[i]
    while (at < still.length && still[at] < variant) {
      at = at + 1
    }
    if (at < still.length && still[at] === variant) {
      possible = possible + 1
      const value = ctx.table.memberValue(tag)
      let named = false
      for (const member of members) {
        if (ctx.table.memberValue(member) === value) {
          named = true
        }
      }
      if (named === keep) {
        keptVariants.push(variant)
        keptTags.push(tag)
      }
    }
    i = i + 1
  }
  if (keptVariants.length === possible) {
    return
  }
  narrowToVariants(ctx, scope, local, keptVariants, keptTags)
}

/** Narrow the union variable `local` to `kept`, variants of its union in its order, with their tags. */
export const narrowToVariants = (
  ctx: CheckContext,
  scope: Scope,
  local: Local,
  keptVariants: i32[],
  keptTags: i32[]
): void => {
  const union = ctx.table.stripAbsent(local.type)
  if (keptVariants.length === 0) {
    scope.narrow(local, NARROWED_NONE)
  } else if (keptVariants.length === 1) {
    scope.narrow(local, keptVariants[0])
  } else {
    scope.narrow(
      local,
      ctx.table.unionOf(keptVariants, keptTags, ctx.table.tagEnumOf(union), ctx.table.tagNameOf(union))
    )
  }
}

/**
 * The true side of `a || b`, and the false side of `a && b`: either `a`'s
 * side holds, or `a`'s other side and then `b`'s. A union variable is
 * narrowed to the variants either side leaves it, an enum variable to the
 * members either side leaves it, as TypeScript joins them, so
 * `k === Kind.A || k === Kind.B` leaves `k` one of the two and a later
 * `k === Kind.C` is the disjoint comparison `checkEquality` refuses. A
 * variable one side does not narrow keeps what it held before.
 */
const narrowEither = (ctx: CheckContext, cond: Node, scope: Scope, whenTrue: boolean): void => {
  const first = scope.child()
  narrow(ctx, cond.children[0], first, whenTrue)
  const second = scope.child()
  narrow(ctx, cond.children[0], second, !whenTrue)
  clearNarrowingsAssignedIn(ctx, cond.children[1], second)
  narrow(ctx, cond.children[1], second, whenTrue)
  const tested: Local[] = []
  addLocals(tested, first.narrowedVars)
  addLocals(tested, first.heldVars)
  addLocals(tested, second.narrowedVars)
  addLocals(tested, second.heldVars)
  for (const local of tested) {
    if (ctx.table.isEnum(local.type)) {
      joinHeld(ctx, scope, local, first, second)
    } else {
      joinVariants(ctx, scope, local, first, second)
    }
  }
}

/** Append to `into` each of `locals` it does not already have. */
export const addLocals = (into: Local[], locals: Local[]): void => {
  for (const local of locals) {
    let seen = false
    for (const had of into) {
      if (had === local) {
        seen = true
      }
    }
    if (!seen) {
      into.push(local)
    }
  }
}

/** Narrow the enum variable `local` to the members `first` or `second` leaves it, when fewer than it holds. */
const joinHeld = (ctx: CheckContext, scope: Scope, local: Local, first: Scope, second: Scope): void => {
  const current = scope.heldBy(local)
  const fromFirst = first.heldBy(local)
  const fromSecond = second.heldBy(local)
  nameMembers(ctx, local.type, current, fromFirst, fromSecond)
  holdNamed(ctx, scope, local, current, fromFirst, fromSecond, true)
}

/**
 * The variants of `union` a variable of type `type` may be: `type` itself
 * when it is one, a narrowed union's variants, or none when `type` is not
 * made of them (`union | null`).
 */
const variantsIn = (ctx: CheckContext, union: i32, type: i32): i32[] => {
  const variants: i32[] = []
  if (ctx.table.isUnion(type)) {
    for (const variant of ctx.table.variantsOf(type)) {
      variants.push(variant)
    }
  } else if (ctx.table.hasVariant(union, type)) {
    variants.push(type)
  }
  return variants
}

/** Narrow the union variable `local` to the variants `first` or `second` leaves it, when fewer than it may be. */
const joinVariants = (ctx: CheckContext, scope: Scope, local: Local, first: Scope, second: Scope): void => {
  const union = ctx.table.stripAbsent(local.type)
  if (!ctx.table.isUnion(union) || scope.exhausted(local)) {
    return
  }
  // A side that excluded every variant adds none to the join.
  const firstNone = first.exhausted(local)
  const secondNone = second.exhausted(local)
  const fromFirst: i32[] = firstNone ? [] : variantsIn(ctx, union, first.typeOf(local))
  const fromSecond: i32[] = secondNone ? [] : variantsIn(ctx, union, second.typeOf(local))
  // A side that does not leave the variable a set of variants leaves it
  // whatever it was declared, and so does the join.
  if ((fromFirst.length === 0 && !firstNone) || (fromSecond.length === 0 && !secondNone)) {
    return
  }
  const variants = ctx.table.variantsOf(union)
  const tags = ctx.table.tagsOf(union)
  const keptVariants: i32[] = []
  const keptTags: i32[] = []
  let i = 0
  while (i < variants.length && i < tags.length) {
    const variant = variants[i]
    const tag = tags[i]
    if (fromFirst.indexOf(variant) >= 0 || fromSecond.indexOf(variant) >= 0) {
      keptVariants.push(variant)
      keptTags.push(tag)
    }
    i = i + 1
  }
  const current = variantsIn(ctx, union, scope.typeOf(local))
  if (current.length > 0 && keptVariants.length === current.length) {
    return
  }
  if (keptVariants.length === variants.length) {
    // Both sides read the tag, so neither leaves it `null`.
    scope.narrow(local, union)
    return
  }
  narrowToVariants(ctx, scope, local, keptVariants, keptTags)
}

// ---- `V | undefined` (WP32) ---------------------------------------------------------
//
// `m.get(k)` answers a *maybe* (docs/wp32-map.md §3.2), and a maybe is admitted
// in exactly three places: the initialiser of a `const` (unannotated, or
// annotated `V | undefined`), the left operand of `??`, and an operand of
// `=== undefined` / `!== undefined`. A `const` holding one reads as `V` where a
// test proves it present, by the nullable narrowing rules with `undefined` in
// place of `null` (`narrowBinary` above). Everywhere else `checkExpression`
// refuses it, naming the place, because the rewrite differs by place.

/**
 * The `want` of a place that admits a maybe: `??`'s left operand, the operand
 * of an `undefined` test, and an unannotated `const`'s initialiser. It is
 * below every type id and is not -1, so every checker that reads `want < 0` as
 * "no contextual type" reads it the same way.
 */
export const WANT_MAYBE: i32 = -2

/**
 * The value `undefined`: the identifier, unless a local of that name shadows
 * it, as a parameter called `undefined` does under `tsc`.
 */
const isUndefinedValue = (node: Node, scope: Scope): boolean =>
  isUndefined(node) && scope.lookup("undefined") === null

/** `a === undefined` / `a !== undefined`: a test of a maybe's found bit, and nothing else. */
const checkUndefinedTest = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const leftAbsent = isUndefinedValue(expr.children[0], scope)
  const operand = leftAbsent ? expr.children[1] : expr.children[0]
  const absent = leftAbsent ? expr.children[0] : expr.children[1]
  if (isUndefinedValue(operand, scope)) {
    return ctx.errorType(operand, undefinedForbidden())
  }
  const type = maybeOperand(ctx, operand, scope)
  if (type === T_ERROR) {
    return T_ERROR
  }
  if (!ctx.table.isMaybe(type)) {
    return ctx.errorType(absent, undefinedForbidden())
  }
  // The emitter reads which operand is tested off this: the `undefined` side
  // records the maybe it is compared with.
  ctx.program.nodeTypes[absent.id] = type
  return T_BOOL
}

/**
 * An operand that may be a maybe, and its maybe type. A `const` bound to
 * `get` is one even where a test has narrowed it to `V`, as it is under `tsc`:
 * testing it again, or defaulting it, is still asking about the found bit.
 */
const maybeOperand = (ctx: CheckContext, operand: Node, scope: Scope): i32 => {
  const type = checkExpression(ctx, operand, scope, WANT_MAYBE)
  const bare = unwrapParens(operand)
  const local: Local | null = bare.kind === NodeKind.Ident ? scope.lookup(bare.text) : null
  if (type !== T_ERROR && local !== null && ctx.table.isMaybe(local.type)) {
    return local.type
  }
  return type
}

/**
 * `a ?? d`, where `a` is a maybe: `d` stands in for a missing value, so it is
 * `V`, and so is the whole expression. When `V` is itself nullable, JavaScript's
 * `??` replaces a stored `null` too, and so does this one. A `T | null` on the
 * left is `checkNullableCoalesce`'s. Any other `??` is the one Phase 0 always
 * refused, in the words it always used.
 */
const checkCoalesce = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  if (isOptionalChain(unwrapParens(expr.children[0]))) {
    return checkChainCoalesce(ctx, expr, scope)
  }
  const bare = unwrapParens(expr.children[0])
  const outerRead = ctx.optionalRead
  ctx.optionalRead = bare.kind === NodeKind.Ident ? bare : null
  const left = maybeOperand(ctx, expr.children[0], scope)
  ctx.optionalRead = outerRead
  if (left === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.isNullable(left)) {
    return checkNullableCoalesce(ctx, expr, scope, left)
  }
  if (!ctx.table.isMaybe(left)) {
    return checkNeverMissingCoalesce(ctx, expr, scope, left)
  }
  const value = ctx.table.refOf(left)
  const fallback = checkExpression(ctx, expr.children[1], scope, value)
  if (fallback === T_ERROR) {
    return T_ERROR
  }
  if (!ctx.table.assignable(fallback, value)) {
    return ctx.errorType(
      expr.children[1],
      `The right operand of \`??\` stands in for a missing value, so it must be \`${ctx.table.typeName(value)}\`, the type of the value on its left; got \`${ctx.table.typeName(fallback)}\``
    )
  }
  return value
}

/**
 * `a ?? d`, where `a` is neither a maybe nor a `T | null`: the default never
 * runs. Strict refuses it, in the words Phase 0 always used. The `nullish`
 * feature of the compatibility dialect (WP28 C1) accepts it with Node's
 * meaning, the left operand alone, and warns that the default is dead; only
 * a left operand whose every part is listed in `neverMissing` qualifies. An
 * element read, which JavaScript answers `undefined` past the end, is not
 * one: it keeps strict's refusal, word for word and with no feature named,
 * in both dialects.
 */
const checkNeverMissingCoalesce = (ctx: CheckContext, expr: Node, scope: Scope, left: i32): i32 => {
  const operand = unwrapParens(expr.children[0])
  const refusal = "Nullish coalescing `??` is forbidden in " + LANGUAGE + " (narrow with `!== null` instead)"
  if (!neverMissing(operand)) {
    return ctx.errorType(expr, refusal)
  }
  if (!ctx.compatAllows("nullish")) {
    ctx.errorFeature(expr, refusal, "nullish")
    return T_ERROR
  }
  const fallback = checkExpression(ctx, expr.children[1], scope, left)
  if (fallback === T_ERROR) {
    return T_ERROR
  }
  if (!ctx.table.assignable(fallback, left)) {
    return ctx.errorType(
      expr.children[1],
      `The right operand of \`??\` stands in for a missing value, so it must be \`${ctx.table.typeName(left)}\`, the type of the value on its left; got \`${ctx.table.typeName(fallback)}\``
    )
  }
  ctx.performance(
    expr,
    `\`${ctx.textOf(expr.children[0])}\` is never \`null\` or \`undefined\`, so \`??\` never runs its default: the build keeps the left operand alone (drop \`?? ${ctx.textOf(expr.children[1])}\`)`
  )
  return left
}

/**
 * Whether JavaScript can never answer `undefined` for `node`, a left operand
 * of `??` whose type is neither nullable nor a maybe. An allowlist, so a kind
 * not named here keeps the strict refusal: an element read can run past the
 * end, and a call or a ternary is left to a later stage.
 */
const neverMissing = (node: Node): boolean => {
  const kind = node.kind
  if (kind === NodeKind.Paren) {
    return neverMissing(node.children[0])
  }
  if (kind === NodeKind.Member) {
    return (node.flags & FLAG_OPTIONAL) === 0 && neverMissing(node.children[0])
  }
  return (
    kind === NodeKind.Number ||
    kind === NodeKind.String ||
    kind === NodeKind.True ||
    kind === NodeKind.False ||
    kind === NodeKind.Template ||
    kind === NodeKind.Ident ||
    kind === NodeKind.This ||
    kind === NodeKind.New ||
    kind === NodeKind.Array ||
    kind === NodeKind.Object ||
    kind === NodeKind.Binary ||
    kind === NodeKind.Unary
  )
}

/**
 * `a?.b ?? d`: the chain is its last link's value, or missing where a `?.`
 * link's receiver is `null`, which is a `T | null` whose `null` is "missing"
 * for any `T` the last link reads, a number included. So the default is
 * typed as a nullable's is, against the last link's type made nullable where
 * it can be: `a?.next ?? null` is the `Node | null` it is under `tsc`.
 * Phase 0 admitted the chain's `?.` links, and `linkReceiver` reads each
 * receiver as its `T`.
 */
const checkChainCoalesce = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const last = checkExpression(ctx, expr.children[0], scope, WANT_MAYBE)
  if (last === T_ERROR) {
    return T_ERROR
  }
  // A `get` or `find` at the end would make one `??` default two kinds of
  // missing at once, a `null` link and an absent key or match, which the
  // lowering keeps apart.
  if (ctx.table.isMaybe(last)) {
    const chain = `\`${ctx.textOf(expr.children[0])}\` ends a \`?.\` chain in `
    return ctx.errorType(
      expr.children[0],
      unwrapParens(expr.children[0]).children[0].text === "get"
        ? `${chain}\`get\`: give the map a default first, then default what \`get\` answers`
        : `${chain}\`find\`: give the array a default first, then default what \`find\` answers`
    )
  }
  const value = ctx.table.stripNull(last)
  const missing = ctx.table.isPointer(value) ? ctx.table.nullableOf(value) : value
  return checkNullableCoalesce(ctx, expr, scope, missing)
}

/**
 * `a ?? d`, where `a` is a `T | null`: `null` is nullish, so TypeScript answers
 * `d` exactly where `a` is `null`, and no `undefined` is involved. The result
 * is `T` when `d` is a `T`, as `tsc` types it, which is the point: the
 * defaulted value needs no narrowing. A `d` that may itself be `null` keeps
 * the `T | null`.
 *
 * The left operand is evaluated once, so a property path such as `n.next`
 * works here although it never narrows. An element read does not: past the
 * end of the array, JavaScript reads `undefined` and answers `d`, while the
 * bounds check panics, so `xs[i] ?? d`, TypeScript's idiom for a default past
 * the end, would mean two different things.
 */
const checkNullableCoalesce = (ctx: CheckContext, expr: Node, scope: Scope, left: i32): i32 => {
  if (unwrapParens(expr.children[0]).kind === NodeKind.Index) {
    return ctx.errorType(
      expr.children[0],
      "`??` cannot default an element read: past the end of the array, JavaScript answers the default and " +
        LANGUAGE +
        " panics (test the index against `length`, or read the element into a `const` first)"
    )
  }
  const value = ctx.table.stripNull(left)
  // The default is checked into `T`, so `xs ?? []` and an object literal take
  // their type from it. A bare `null`, or a ternary that may answer one, needs
  // the `T | null` to have a type at all.
  const fallbackKind = unwrapParens(expr.children[1]).kind
  const mayBeNull = fallbackKind === NodeKind.Null || fallbackKind === NodeKind.Conditional
  const fallback = checkExpression(ctx, expr.children[1], scope, mayBeNull ? left : value)
  if (fallback === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.assignable(fallback, value)) {
    return value
  }
  if (!ctx.table.assignable(fallback, left)) {
    return ctx.errorType(
      expr.children[1],
      `The right operand of \`??\` stands in for a missing value, so it must be \`${ctx.table.typeName(value)}\`, the type of the value on its left; got \`${ctx.table.typeName(fallback)}\``
    )
  }
  return left
}

/**
 * Refuse the maybe `expr` in a place that does not admit one, naming the
 * place, because the rewrite differs by place. The checker threads the
 * contextual type down and keeps no parent links, so the place is found by
 * building them (`src/syntax/parents.ts`) — only here, on a program that is already
 * refused, so a program that compiles never pays for the walk.
 */
const refuseMaybe = (ctx: CheckContext, expr: Node, type: i32): i32 => {
  const parents = new ParentTable(ctx.program.file, ctx.program.nodeTypes.length)
  const node = outermostParen(parents, expr)
  const parent = linkedParent(parents, node)
  const reason = parent === null ? ELSEWHERE : maybePlaceReason(parents, node, parent)
  ctx.errorFix(
    expr,
    `\`${ctx.textOf(expr)}\` is \`${ctx.table.typeName(type)}\`${reason}`,
    maybeDefaultFix(ctx, expr, type, reason, parent, node !== expr)
  )
  return T_ERROR
}

/**
 * ` ?? <zero>` after a refused `m.get(k)`, in the three places the rewrite is
 * plainly that: held in a `let`, passed as an argument, and an operand of
 * arithmetic, where it is parenthesised unless it already is, since `??` binds
 * looser than every arithmetic operator. Only a `V` with a literal zero gets
 * one (`0`, `0.0`, `""`, `false`); a class, an array, a collection or a
 * nullable `V` has no value that obviously stands in for a missing one.
 */
const maybeDefaultFix = (
  ctx: CheckContext,
  expr: Node,
  type: i32,
  reason: string,
  parent: Node | null,
  inParens: boolean
): Edit[] => {
  const edits: Edit[] = []
  const value = ctx.table.refOf(type)
  const zero = zeroLiteralOf(value)
  const call = unwrapParens(expr)
  const isGet =
    call.kind === NodeKind.Call &&
    call.children[0].kind === NodeKind.Member &&
    call.children[0].text === "get"
  if (zero === "" || !isGet) {
    return edits
  }
  if (reason === IN_LET || reason === AS_ARGUMENT || (inParens && isArithmeticOperand(parent, value))) {
    edits.push(ctx.edit(expr.end, expr.end, ` ?? ${zero}`))
  } else if (isArithmeticOperand(parent, value)) {
    edits.push(ctx.edit(expr.start, expr.start, "("))
    edits.push(ctx.edit(expr.end, expr.end, ` ?? ${zero})`))
  }
  return edits
}

/** Whether a `V` read under `parent` is an operand of binary arithmetic on numbers. */
const isArithmeticOperand = (parent: Node | null, value: i32): boolean => {
  if (parent === null || parent.kind !== NodeKind.Binary || !isNumeric(value)) {
    return false
  }
  const op = parent.text
  return op === "+" || op === "-" || op === "*" || op === "/" || op === "%"
}

/** The literal zero of `type`, or `""` when it has none a reader would take for "missing". */
const zeroLiteralOf = (type: i32): string => {
  if (isInteger(type)) {
    return "0"
  }
  if (isFloat(type)) {
    return "0.0"
  }
  if (type === T_STRING) {
    return `""`
  }
  return type === T_BOOL ? "false" : ""
}

/** What `refuseMaybe` says after the type: where `node`, the maybe with its parentheses, stands, and the rewrite. */
const maybePlaceReason = (parents: ParentTable, node: Node, parent: Node): string => {
  switch (parent.kind) {
    case NodeKind.VarDecl: {
      const list = linkedParent(parents, parent)
      const statement: Node | null = list === null ? null : linkedParent(parents, list)
      return statement !== null && (statement.flags & FLAG_CONST) !== 0 ? ANNOTATED : IN_LET
    }
    case NodeKind.Binary:
      return operatorPlaceReason(parent, node)
    case NodeKind.Unary:
      return AS_OPERAND
    case NodeKind.List: {
      const owner = linkedParent(parents, parent)
      const isArguments =
        owner !== null &&
        ((owner.kind === NodeKind.Call && owner.children[1] === parent) ||
          (owner.kind === NodeKind.New && owner.children[2] === parent))
      return isArguments ? AS_ARGUMENT : ELSEWHERE
    }
    case NodeKind.Return:
      return RETURNED
    case NodeKind.FunctionDecl:
      return parent.children[3] === node ? RETURNED : ELSEWHERE // a concise body is its `return`
    case NodeKind.Arrow:
      return parent.children[3] === node ? RETURNED : ELSEWHERE
    case NodeKind.Template:
      return IN_TEMPLATE
    case NodeKind.Property:
      return IN_FIELD
    case NodeKind.Array:
      return IN_ELEMENT
    default:
      return ELSEWHERE
  }
}

/** The reason for `node`, an operand of the binary `parent`. */
const operatorPlaceReason = (parent: Node, node: Node): string => {
  if (parent.text !== "=") {
    // A compound assignment reads its target first, so its value is an
    // operand; `??`'s right operand is `V` and admits no maybe either.
    return parent.text === "??" ? AS_DEFAULT : AS_OPERAND
  }
  if (parent.children[1] !== node) {
    return ELSEWHERE
  }
  const target = parent.children[0]
  if (target.kind === NodeKind.Ident) {
    return IN_LET // only a `let` can be assigned
  }
  if (target.kind === NodeKind.Member) {
    return IN_FIELD
  }
  return target.kind === NodeKind.Index ? IN_ELEMENT : ELSEWHERE
}

// The reasons, one per place and one diagnostic code each (NL2361-NL2369, NL2371).
const IN_LET: string =
  " and cannot be held in a `let`: only a `const` is narrowed, because a `let` can be assigned; bind it with `const` and test it with `!== undefined`, or give it a default with `??`"
const AS_ARGUMENT: string =
  " and cannot be passed as an argument: a value that may be missing does not cross a call; give it a default with `??`, or bind it to a `const` and pass it where `!== undefined` has narrowed it"
const RETURNED: string =
  " and cannot be returned: a value that may be missing does not cross a call; return a default with `??`, or bind it to a `const` and return it where `!== undefined` has narrowed it"
const IN_FIELD: string =
  " and cannot be stored in a field: a value that may be missing is never in memory; store a default with `??`, or bind it to a `const` and store it where `!== undefined` has narrowed it"
const IN_ELEMENT: string =
  " and cannot be stored in an array element: a value that may be missing is never in memory; store a default with `??`, or bind it to a `const` and store it where `!== undefined` has narrowed it"
const IN_TEMPLATE: string =
  " and cannot be a template literal hole: there is no `undefined` to print; give it a default with `??`, or bind it to a `const` and print it where `!== undefined` has narrowed it"
const AS_OPERAND: string =
  " and cannot be the operand of an operator other than `??`, `=== undefined` and `!== undefined`: give it a default with `??` first, or bind it to a `const` and use it where `!== undefined` has narrowed it"
const AS_DEFAULT: string =
  " and cannot be the default of another `??`: the default stands in for a missing value, so it is a value; give this one a default of its own first, `a ?? (b ?? d)`"
const ANNOTATED: string =
  " and cannot initialise a `const` annotated with its value type: annotate the `const` with the whole type, or with none, and test it with `!== undefined`, or give it a default with `??`"
const ELSEWHERE: string =
  ", which can only initialise a `const`, be the left operand of `??`, or be compared with `undefined` by `===` or `!==`"

/**
 * `node`'s parent when the table really holds it, or `null`. A body checked
 * for an instantiation can belong to another module's tree, whose ids are not
 * this table's, so the link is confirmed rather than trusted.
 */
export const linkedParent = (parents: ParentTable, node: Node): Node | null => {
  if (node.id < 0 || node.id >= parents.parents.length) {
    return null
  }
  const parent = parents.parentOf(node)
  if (parent === null) {
    return null
  }
  for (const child of parent.children) {
    if (child === node) {
      return parent
    }
  }
  return null
}

/** `node` with every pair of parentheses written round it: the child its real parent holds. */
const outermostParen = (parents: ParentTable, node: Node): Node => {
  let outer = node
  let parent = linkedParent(parents, outer)
  while (parent !== null && parent.kind === NodeKind.Paren) {
    outer = parent
    parent = linkedParent(parents, outer)
  }
  return outer
}

/**
 * The type a `const` annotated `V | undefined` is declared with: the maybe of
 * `V`. The validator admits that spelling only on a `const` initialised from a
 * call of `get` or `find`, and only with one `V` beside `undefined` (and a `null`, for a
 * nullable `V`), so this resolves `V` and wraps it.
 */
export const resolveMaybeAnnotation = (ctx: CheckContext, annotation: Node): i32 => {
  let value = -1
  let nullable = false
  for (const member of annotation.children) {
    if (member.kind === NodeKind.TypeNull) {
      nullable = true
    } else if (!isUndefinedType(member)) {
      value = resolveType(member, ctx)
    }
  }
  if (value < 0 || value === T_ERROR) {
    return T_ERROR
  }
  const present = nullable ? nullableOfChecked(ctx, annotation, value) : value
  return present === T_ERROR ? T_ERROR : ctx.table.maybeOf(present)
}

// ---- Fixed-length array fields (WP66 S4) ----------------------------------------------

/**
 * Tell `checkMember` that `index`'s receiver is read by index, so a
 * fixed-length array field of a `declare class` (`FieldInfo.cLength`) types
 * as `T[]` there and nowhere else.
 */
const markIndexReceiver = (ctx: CheckContext, index: Node): void => {
  const receiver = unwrapParens(index.children[0])
  ctx.program.indexReceiver = receiver.kind === NodeKind.Member ? receiver.id : -1
}

/** `a[i]` read: `checkIndex`, with a C array field's receiver marked and its constant index range-checked. */
const checkElement = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  markIndexReceiver(ctx, expr)
  const type = checkIndex(ctx, expr, scope)
  ctx.program.indexReceiver = -1
  return type === T_ERROR || refuseCArrayConstant(ctx, expr) ? T_ERROR : type
}

/** `a[i] = v` and `a[i] op= v`: `checkIndexAssignment`, marked and range-checked as `checkElement` is. */
const checkElementAssignment = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const target = expr.children[0]
  markIndexReceiver(ctx, target)
  const type = checkIndexAssignment(ctx, expr, scope)
  ctx.program.indexReceiver = -1
  return type === T_ERROR || refuseCArrayConstant(ctx, target) ? T_ERROR : type
}

/**
 * A constant index outside a fixed-length array field: C's `h[5]` past
 * `unsigned h[5]`, which no run could take, refused where it is written. A
 * constant inside is proved by `src/analysis/bounds.ts`, and any other index is
 * checked when it runs.
 */
const refuseCArrayConstant = (ctx: CheckContext, index: Node): boolean => {
  const field = cArrayField(ctx.program, ctx.table, index.children[0])
  if (field === null) {
    return false
  }
  const at = caseValue(ctx, index.children[1])
  if (!at.known || (at.value >= toI64(0) && at.value < toI64(field.cLength))) {
    return false
  }
  ctx.error(
    index.children[1],
    `Index ${at.text()} is outside \`${ctx.textOf(index.children[0])}\`, a fixed-length array of ${field.cLength} elements: its indices are 0 to ${field.cLength - 1}`
  )
  return true
}

// ---- Assignment ---------------------------------------------------------------------

/**
 * Whether nothing reads what the store `expr` answers: it is a whole
 * expression statement, or a `for` header's initializer or incrementor
 * (`checkFor`), with or without parentheses.
 */
const isDropped = (ctx: CheckContext, expr: Node): boolean => {
  const statement = ctx.statementExpression
  return statement !== null && unwrapParens(statement) === expr
}

/** `[a, b] = v` and `({ x } = v)`, which `checkAssignment` refuses wherever they stand. */
const isPattern = (expr: Node): boolean => {
  const target = expr.children[0]
  return expr.text === "=" && (target.kind === NodeKind.Array || target.kind === NodeKind.Object)
}

/**
 * Refuse the store `expr` where its value is read. The rewrite differs by
 * place, so the message names the one for this place, found through parent
 * links as `refuseMaybe` finds it.
 */
const refuseStoredValue = (ctx: CheckContext, expr: Node): i32 =>
  ctx.errorType(expr, `\`${storeText(ctx, expr)}\` is a statement, not a value: ${storeRewrite(ctx, expr)}`)

/** `i++` as written, and an assignment as its target and operator, since its value may span lines. */
const storeText = (ctx: CheckContext, expr: Node): string =>
  expr.kind === NodeKind.Unary ? ctx.textOf(expr) : `${ctx.textOf(expr.children[0])} ${expr.text} ...`

/** How to write the program without reading the value of the store `expr`. */
const storeRewrite = (ctx: CheckContext, expr: Node): string => {
  const parents = new ParentTable(ctx.program.file, ctx.program.nodeTypes.length)
  const target = ctx.textOf(expr.children[0])
  // `++` and `--` step only a name, so a field's statement is `x.n += 1`, and
  // the message cannot call it "it".
  const isRespelled = expr.kind === NodeKind.Unary && unwrapParens(expr.children[0]).kind !== NodeKind.Ident
  const store = isRespelled ? `${target} ${expr.text === "++" ? "+=" : "-="} 1` : storeText(ctx, expr)
  const it = isRespelled ? `\`${store}\`` : "it"
  let node = outermostParen(parents, expr)
  let parent = linkedParent(parents, node)
  if (parent !== null && isConciseBody(parent, node)) {
    return `give the arrow a block body, \`{ ${store}; }\`, and \`return\` from it what the arrow should answer`
  }
  // Up to the statement the store is in, noting the part of it that may be
  // skipped, and whether the store's value is the whole answer of a condition.
  let skippable: Node | null = null
  let isTest = true
  const direct = parent
  while (parent !== null && isExpressionPart(parent)) {
    if (skippable === null && maySkip(parent, node)) {
      skippable = node
    }
    isTest = isTest && isTruthPart(parent)
    node = parent
    parent = linkedParent(parents, node)
  }
  const skipped = skippable !== null
  const old = keepOld(ctx, node, expr, target)
  const call = keepCall(skippable ?? node, expr)
  // The old value is read outside the `if`, where the reads of it are, and the
  // call inside, where it runs.
  const nest = skipped ? "nest an `if`, because the store does not always run; in there, " : ""
  if (
    expr.kind === NodeKind.Binary &&
    direct !== null &&
    direct.kind === NodeKind.Binary &&
    isStore(direct)
  ) {
    const first = ctx.textOf(direct.children[0])
    // `x += x = 3` adds to the old `x`, which `x += x` no longer reads.
    const second =
      direct.text !== "=" && first === target
        ? onOldValue(first, direct.text, target)
        : `\`${first} ${direct.text} ${target}\``
    const both = `write two statements, \`${store}\` and then ${second}`
    return storePlace(parents, parent, node) + old + nest + call + both
  }
  const isTested = parent !== null && isCondition(parent, node)
  const compares =
    isTested && isTest && expr.text === "=" ? `to compare, write \`${target} === ...\`; to assign, ` : ""
  if (parent !== null && isTested && parent.kind !== NodeKind.If) {
    const stepsDown = direct !== null && unwrapParens(node) === direct && isCountdown(expr, direct)
    return compares + loopRewrite(expr, parent, target, store, old + call, skipped, stepsDown)
  }
  return (
    compares +
    storePlace(parents, parent, node) +
    old +
    nest +
    call +
    (isPostfix(expr)
      ? `read \`${target}\` into a \`const\`, write \`${store}\` on the next line, and use the \`const\` here and for each read before it`
      : `write ${it} on the line above, then read \`${target}\``) +
    spellOld(ctx, node, target)
  )
}

/**
 * The rewrite of a store in the condition of `loop`. `earlier` is what
 * `keepOld` and `keepCall` say of it, and `stepsDown` is set where the whole condition
 * is `n-- > 0`.
 */
const loopRewrite = (
  expr: Node,
  loop: Node,
  target: string,
  store: string,
  earlier: string,
  skipped: boolean,
  stepsDown: boolean
): string => {
  if (loop.kind === NodeKind.While && !skipped) {
    if (expr.text === "=" && earlier === "") {
      return expr.children[0].kind === NodeKind.Ident
        ? `write \`for (let ${store}; ...; ${store})\`, without the \`let\` if \`${target}\` is read after the loop`
        : `write \`for (${store}; ...; ${store})\``
    }
    if (stepsDown) {
      return `write \`while (${target} > 0) { ${store}; ... }\`, which leaves \`${target}\` at 0 after the loop, not one past it`
    }
  }
  // A `for` keeps its header, so that a `continue` still runs the incrementor.
  // A `do` tests after its body, and a `continue` in it goes to that test.
  const place =
    loop.kind === NodeKind.Do ? "to the end of the body, and before each `continue`" : "into the body"
  const again = loop.kind === NodeKind.For ? "leave the header's condition empty" : "loop with `while (true)`"
  const there = earlier === "" ? ", " : `; there, ${earlier}`
  const where = skipped ? " where the test would have reached it" : ""
  const lines = isPostfix(expr)
    ? `read \`${target}\` into a \`const\`${where}, write \`${store}\` on the next line, and \`break\` where the test fails with the \`const\` here and for each read before it`
    : `write \`${store}\` on a line of its own${where}, and \`break\` where the test fails`
  return `move the test ${place}: ${again}${there}${lines}`
}

/**
 * Where the lines the rewrite names go, when the lines round the statement are
 * the wrong place: outside the concise arrow, after or around the loop whose
 * header it is in, outside the unbraced body it is the whole of, or between the
 * names of one declaration.
 */
const storePlace = (parents: ParentTable, parent: Node | null, node: Node): string => {
  if (parent === null) {
    return ""
  }
  if (isConciseBody(parent, node)) {
    return "give the arrow a block body; there, "
  }
  let part = node
  let statement = parent
  let names = ""
  while (statement.kind === NodeKind.VarDecl || statement.kind === NodeKind.List) {
    const next = linkedParent(parents, statement)
    if (next === null) {
      return ""
    }
    if (statement.kind === NodeKind.List && hasNameBeside(statement, part)) {
      names = "give each name a declaration of its own; there, "
    }
    part = statement
    statement = next
  }
  if (statement.kind === NodeKind.For && statement.children[2] === part) {
    return "move the incrementor to the end of the body, and before each `continue`; there, "
  }
  let owner = linkedParent(parents, statement)
  if (owner !== null && owner.kind === NodeKind.For && owner.children[0] === statement) {
    part = statement
    statement = owner
    owner = linkedParent(parents, statement)
  }
  let braces = ""
  if (owner !== null && isUnbracedOwner(owner)) {
    braces =
      owner.kind === NodeKind.If && owner.children[2] === statement && statement.kind === NodeKind.If
        ? "put this `if` in braces after the `else`; there, "
        : "put this statement in braces; there, "
  }
  const above =
    statement.kind === NodeKind.For && statement.children[0] === part
      ? "move the initializer above the loop; there, "
      : ""
  return braces + above + names
}

/** Whether `declarations` declares a name outside `declaration`, whose own pattern's names lie inside it. */
const hasNameBeside = (declarations: Node, declaration: Node): boolean =>
  declarations.children.some((other) => other.end <= declaration.start || other.start >= declaration.end)

/** Whether a statement right under `owner` is its whole body, with no braces round it. */
const isUnbracedOwner = (owner: Node): boolean => owner.kind === NodeKind.If || isLoopKind(owner)

/** The compound store `target op value`, spelled on the `const` that holds the old value. */
const onOldValue = (target: string, op: string, value: string): string =>
  `\`${target} = old ${op.slice(0, op.length - 1)} ${value}\`, where \`old\` is that \`const\``

/**
 * How to spell the compound store `node` on `target` once a `const` holds the
 * old value it adds to, which `x += ...` no longer reads after the store.
 */
const spellOld = (ctx: CheckContext, node: Node, target: string): string => {
  const outer = unwrapParens(node)
  return outer.kind === NodeKind.Binary &&
    isStore(outer) &&
    outer.text !== "=" &&
    ctx.textOf(outer.children[0]) === target
    ? `; \`${target} ${outer.text} ...\` is then ${onOldValue(target, outer.text, "(...)")}`
    : ""
}

/** `i++` or `i--`, which answers the value from before the store. */
const isPostfix = (expr: Node): boolean => expr.kind === NodeKind.Unary && (expr.flags & FLAG_POSTFIX) !== 0

/**
 * What a rewrite that moves the store `expr` up must say first about a read of
 * `target` ahead of it in `node`, as `xs[i] = i = 2` indexes with the old `i`.
 * The advice for a postfix store already keeps the old value.
 */
const keepOld = (ctx: CheckContext, node: Node, expr: Node, target: string): string =>
  !isPostfix(expr) && readsBefore(ctx, node, expr, target)
    ? `\`${target}\` is read before the store too, so keep its old value in a \`const\` for that read; then `
    : ""

/** The same for a call ahead of `expr` in `part`, which would then run after it. */
const keepCall = (part: Node, expr: Node): string =>
  callsBefore(part, expr)
    ? "a call runs before the store, so read its answer into a `const` first; then "
    : ""

/** Whether a call in `node` ends ahead of the store `expr`. */
const callsBefore = (node: Node, expr: Node): boolean =>
  node.start < expr.start &&
  ((node.end <= expr.start && (node.kind === NodeKind.Call || node.kind === NodeKind.New)) ||
    node.children.some((child) => callsBefore(child, expr)))

/** Whether `node` reads `target` ahead of the store `expr` in it. The target of a plain `=` is not read. */
const readsBefore = (ctx: CheckContext, node: Node, expr: Node, target: string): boolean => {
  if (node.start >= expr.start) {
    return false
  }
  if (node.end <= expr.start && ctx.textOf(node) === target) {
    return true
  }
  const isPlain = node.kind === NodeKind.Binary && node.text === "="
  for (const child of node.children) {
    const isWritten = isPlain && child === node.children[0] && ctx.textOf(child) === target
    if (!isWritten && readsBefore(ctx, child, expr, target)) {
      return true
    }
  }
  return false
}

/** Whether `node` is the concise body of the arrow `parent`, a lifted one included. */
const isConciseBody = (parent: Node, node: Node): boolean =>
  (parent.kind === NodeKind.Arrow || parent.kind === NodeKind.FunctionDecl) && parent.children[3] === node

/** Whether `node` is the condition of the `if` or loop `parent`. */
const isCondition = (parent: Node, node: Node): boolean => {
  switch (parent.kind) {
    case NodeKind.If:
    case NodeKind.While:
      return parent.children[0] === node
    case NodeKind.Do:
    case NodeKind.For:
      return parent.children[1] === node
    default:
      return false
  }
}

/** `n-- > 0`, where `expr` is the `n--`. */
const isCountdown = (expr: Node, parent: Node): boolean =>
  expr.text === "--" &&
  isPostfix(expr) &&
  parent.kind === NodeKind.Binary &&
  parent.text === ">" &&
  unwrapParens(parent.children[0]) === expr &&
  parent.children[1].kind === NodeKind.Number &&
  parent.children[1].text === "0"

/** Whether `node` is part of an expression, so that the statement it is in is further up. */
const isExpressionPart = (node: Node): boolean => {
  switch (node.kind) {
    case NodeKind.List:
    case NodeKind.Template:
    case NodeKind.Array:
    case NodeKind.Object:
    case NodeKind.Property:
    case NodeKind.Binary:
    case NodeKind.Unary:
    case NodeKind.Conditional:
    case NodeKind.Call:
    case NodeKind.New:
    case NodeKind.Member:
    case NodeKind.Index:
    case NodeKind.Paren:
    case NodeKind.As:
    case NodeKind.Spread:
      return true
    default:
      return false
  }
}

/** Whether `parent` can run without running its part `node`. */
const maySkip = (parent: Node, node: Node): boolean => {
  switch (parent.kind) {
    case NodeKind.Binary: {
      const op = parent.text
      return (op === "&&" || op === "||" || op === "??") && parent.children[1] === node
    }
    case NodeKind.Conditional:
      return parent.children[0] !== node
    case NodeKind.Call:
    case NodeKind.Index:
      return parent.children[0] !== node && isOptionalChain(parent)
    default:
      return false
  }
}

/** Whether the truth of `node` is only the truth of its parts: `!a`, `a && b`, `(a)`. */
const isTruthPart = (node: Node): boolean =>
  node.kind === NodeKind.Paren || (node.kind === NodeKind.Unary && node.text === "!") || isLogical(node)

const checkAssignment = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const target = expr.children[0]
  if (target.kind === NodeKind.Member || target.kind === NodeKind.Index) {
    const stored =
      target.kind === NodeKind.Member
        ? checkMemberAssignment(ctx, expr, scope)
        : checkElementAssignment(ctx, expr, scope)
    clearPaths(ctx, target, scope)
    const path = pathVariable(ctx, target, scope, stored, expr.text === "=")
    if (path !== null && expr.text === "=") {
      holdMembers(ctx, scope, path, expr.children[1])
    }
    if (expr.text === "=") {
      carryMembers(ctx, expr)
    }
    return stored
  }
  // `[a, b] = [b, a]` and `({ x } = p)`: a declaration may destructure, an
  // assignment may not.
  if (isPattern(expr)) {
    return ctx.errorType(
      target,
      "Destructuring assignment is not supported; destructure in a `const` or `let` declaration, or assign each name"
    )
  }
  if (target.kind !== NodeKind.Ident) {
    return ctx.errorType(target, "Only simple variables can be assigned")
  }
  const local = scope.lookup(target.text)
  if ((local === null && ctx.capturesOuter(target.text)) || isCapture(ctx, local)) {
    return refuseOuterWrite(ctx, target)
  }
  if (local === null) {
    if (ctx.program.constant(target.text) !== null) {
      return ctx.errorType(target, `Cannot assign to \`${target.text}\` because it is a module constant`)
    }
    const info = ctx.program.cGlobal(target.text)
    if (info !== null) {
      return writeCGlobal(ctx, target, info)
        ? assignInto(ctx, expr, scope, null, info.type, info.name, "variable")
        : T_ERROR
    }
    return ctx.errorType(target, unknownIdentifier(ctx, target.text))
  }
  if (!local.mutable) {
    const what = local.storage === STORAGE_PARAM ? "parameter" : "const"
    return ctx.errorType(target, `Cannot assign to \`${local.name}\` because it is a ${what}`)
  }
  ctx.program.nodeLocals[target.id] = local
  return assignInto(ctx, expr, scope, local, local.type, local.name, "variable")
}

/**
 * The right-hand side of `x = v` or `x op= v`, checked against `slot`. The
 * value is read *before* the narrowing is dropped, so `cur = cur.next` sees
 * the narrowed `cur` on the right and the declared type afterwards.
 */
export const assignInto = (
  ctx: CheckContext,
  expr: Node,
  scope: Scope,
  local: Local | null,
  slot: i32,
  name: string,
  what: string
): i32 => {
  const op = expr.text
  const value = expr.children[1]
  if (op === "=") {
    const rhs = checkExpression(ctx, value, scope, slot)
    if (local !== null) {
      scope.clearNarrowing(local)
      clearPaths(ctx, expr.children[0], scope)
      holdMembers(ctx, scope, local, value)
    }
    carryMembers(ctx, expr)
    if (rhs !== T_ERROR && slot !== T_ERROR && !ctx.table.assignable(rhs, slot)) {
      const got = ctx.table.typeName(rhs)
      return ctx.errorType(value, `Cannot assign ${got} to ${ctx.table.typeName(slot)} ${what} \`${name}\``)
    }
    if (rhs !== T_ERROR && refuseNarrowingStore(ctx, value, slot, `The ${what} \`${name}\``)) {
      return T_ERROR
    }
    return slot
  }
  // WP31 §7: a compound assignment to a ranged place computes in `i32`, and
  // the result enters the range again, which the emitter checks before the
  // store (`rangedStoreOf`). The target keeps its range on its node so that
  // question can be answered from the tables.
  const operand = ctx.table.baseOf(slot)
  if (isBitwiseCompound(op)) {
    // The bitwise family reads the target, applies one instruction and writes
    // it back, whatever the target is, so a local, a field and an element all
    // share the operand rule (and the refusal) below.
    const bits = checkExpression(ctx, value, scope, operand)
    if (local !== null) {
      scope.clearNarrowing(local)
      clearPaths(ctx, expr.children[0], scope)
    }
    // The target is read and written without being checked as an expression,
    // so its range is recorded on it here for `rangedStoreOf` to find.
    if (ctx.table.isRanged(slot)) {
      ctx.program.nodeTypes[expr.children[0].id] = slot
    }
    const result = checkBitwiseAssignOperands(ctx, expr, operand, bits)
    return result === T_ERROR ? T_ERROR : slot
  }
  // A compound arithmetic assignment has a rule of its own rather than the
  // binary operator's: the target must be numeric and the value must be
  // exactly the target's type, and the refusal names the token that was
  // written (`checkCompoundAssignment` in stage0's `src/checker/control-flow.ts`, and
  // the field and element paths beside it, all say the same sentence). Routing
  // it through `checkOperator` gave stage1 `+`'s wording for `+=` and `/`'s
  // for `/=`, and let `s += "b"` and `b += 1` through as well, because `+`
  // takes two strings and a boolean operand is a different refusal there.
  // WP19 §A2 found the spelling; the rest came with it.
  //
  // The target is still checked, in the order and with the hints
  // `checkOperator` used, because that is what records its type — and
  // `collectDivisionFacts` reads exactly that to decide whether `x /= k` can
  // reach `nish_panic_div` (`tests/cases/div_compound_attributes`).
  const target = ctx.table.baseOf(checkExpression(ctx, expr.children[0], scope, slot))
  const rhs = checkExpression(
    ctx,
    value,
    scope,
    value.kind === NodeKind.Number ? literalHint(target, operand) : operand
  )
  if (local !== null) {
    scope.clearNarrowing(local)
    clearPaths(ctx, expr.children[0], scope)
  }
  if (target === T_ERROR || rhs === T_ERROR || slot === T_ERROR) {
    return slot
  }
  if (!isNumeric(operand) || rhs !== operand) {
    return ctx.errorType(
      expr,
      `Operator \`${op}\` requires two operands of the same numeric type, got ${ctx.table.typeName(operand)} and ${ctx.table.typeName(rhs)}`
    )
  }
  return slot
}

// ---- Calls ---------------------------------------------------------------------

/**
 * `String(x)` to `` `${x}` ``, which `tsc` reads as the same string for every
 * `x`. Only the global `String` with one argument: `String()` is `""`, a
 * second argument is ignored by JavaScript and would be lost, and a local
 * named `String` is not the global at all. And only for an `x` a template
 * hole takes — a number, a boolean or a string — which the argument has to
 * show without being checked (`typeUnchecked`), since this call never checks it.
 */
const stringCallFix = (ctx: CheckContext, call: Node, global: boolean, scope: Scope): Edit[] => {
  const args = call.children[1].children
  if (!global || call.children[0].text !== "String" || args.length !== 1) {
    const none: Edit[] = []
    return none
  }
  const type = typeUnchecked(ctx, unwrapParens(args[0]), scope)
  if (!(isNumeric(type) || type === T_BOOL || type === T_STRING)) {
    const none: Edit[] = []
    return none
  }
  return templateFix(ctx, call, args[0])
}

/**
 * The refusal for a string enum where a `string` was wanted, or the reverse,
 * naming what to write instead; or `null` when neither side is one. `got` is
 * the type of `node`, the value refused.
 */
export const stringEnumMismatch = (ctx: CheckContext, want: i32, got: i32, node: Node): string | null => {
  if (want === T_STRING && ctx.table.enumStrings(got) !== null) {
    return `A \`${ctx.table.typeName(got)}\` is not a string: write \`String(${ctx.textOf(node)})\` for the member's string`
  }
  if (got === T_STRING && ctx.table.enumStrings(want) !== null) {
    const text = node.kind === NodeKind.String ? node.text : ""
    const member = ctx.table.stringEnumMember(want, text)
    return `\`${ctx.textOf(node)}\` is a string, and a \`${ctx.table.typeName(want)}\` is not one: write the member itself, such as \`${member}\``
  }
  return null
}

/** The refusal for `r === "admin"`: a string enum compared with a `string`; or `null`. */
const stringEnumComparison = (
  ctx: CheckContext,
  op: string,
  left: i32,
  right: i32,
  leftNode: Node,
  rightNode: Node
): string | null => {
  const leftEnum = ctx.table.enumStrings(left) !== null
  if (!(leftEnum && right === T_STRING) && !(left === T_STRING && ctx.table.enumStrings(right) !== null)) {
    return null
  }
  const type = leftEnum ? left : right
  const other = leftEnum ? rightNode : leftNode
  const member = ctx.table.stringEnumMember(type, other.kind === NodeKind.String ? other.text : "")
  return `Cannot compare a \`${ctx.table.typeName(type)}\` with a string using \`${op}\`: an enum value is not its string, so compare it with a member, such as \`${member}\``
}

/**
 * `String(r)` where `r` is a string enum: the member's string, which is the
 * one conversion such an enum has (docs/LANGUAGE.md, Enums). Any other
 * argument keeps `String` an unknown function, with the template literal the
 * language converts by as the fix; the argument is checked first, because
 * only its type says which this is.
 */
const checkEnumString = (ctx: CheckContext, call: Node, scope: Scope): i32 => {
  const callee = call.children[0]
  const arg = call.children[1].children[0]
  const type = checkExpression(ctx, arg, scope, -1)
  if (type === T_ERROR) {
    return T_ERROR
  }
  if (ctx.table.enumStrings(type) !== null) {
    return T_STRING
  }
  ctx.errorFix(callee, `Unknown function \`${callee.text}\``, stringCallFix(ctx, call, true, scope))
  return T_ERROR
}

/**
 * Replace `call` with a template literal holding `value`, parentheses aside,
 * as its one hole: the conversion to a string the language has. `String(x)`
 * and `x.toString()` (`checkMethodCall`) share it.
 */
export const templateFix = (ctx: CheckContext, call: Node, value: Node): Edit[] => {
  const edits: Edit[] = []
  edits.push(ctx.edit(call.start, call.end, "`${" + ctx.textOf(unwrapParens(value)) + "}`"))
  return edits
}

/**
 * A call to a name a `nish:` import bound (`readFileSync`, `exit`, and any
 * `as` rename of either). The rule applied is the one the global spelling
 * uses, so there is exactly one of each and the diagnostics keep naming the
 * canonical form — `exit(1, 2)` reports `process.exit`, which is the rule the
 * reader has to look up.
 *
 * The canonical name is recorded because the emitter dispatches builtins on
 * the identifier's own text, and under an import that text is the local name.
 */
const checkImportedBuiltin = (
  ctx: CheckContext,
  expr: Node,
  scope: Scope,
  imported: BuiltinExport,
  want: i32
): i32 => {
  const callee = expr.children[0]
  if (imported.isProperty) {
    return ctx.errorType(callee, `\`${callee.text}\` is a builtin value and cannot be called`)
  }
  ctx.program.nodeBuiltins[expr.id] = imported.canonical
  // WP66 S3: an opaque class has no layout, so there is nothing to copy into.
  if (imported.member === "readStruct" && want >= 0 && ctx.table.isOpaque(ctx.table.stripNull(want))) {
    return ctx.errorType(
      expr,
      `\`readStruct(p)\` cannot copy into \`${ctx.table.typeName(ctx.table.stripNull(want))}\`: an opaque \`declare class\` has no fields, so the \`CPtr\` is the value; declare the C function to return the class itself`
    )
  }
  return imported.namespace.length > 0
    ? checkImportedDottedBuiltin(ctx, expr, scope, imported.namespace, imported.member)
    : checkBuiltinFunctionNamed(ctx, expr, scope, imported.member, want)
}

const checkCall = (ctx: CheckContext, expr: Node, outer: Scope, want: i32): i32 => {
  // WP28 C1: a call a `?.` may skip runs its arguments only when the chain
  // reaches it, so what they hold is held in a child scope, as an arm of `?:`
  // holds it; an assignment there still drops the outer narrowing. Only
  // `optional-chaining` takes the child scope, so a strict build checks
  // `a?.m(args) ?? d` exactly as it did before the dialect.
  const scope = isOptionalChain(expr) && ctx.compatAllows("optional-chaining") ? outer.child() : outer
  restoreArrayMethodCall(ctx, expr)
  restoreCaseMethodCall(ctx, expr)
  const callee = expr.children[0]
  if (callee.kind === NodeKind.Super) {
    return checkExpression(ctx, callee, scope, -1) // WP25: reports on the `super` token
  }
  // WP67 S2: `const c: C | null = findCause(e)`, whose `C` is `want`'s.
  if (isFindCause(ctx, expr, scope)) {
    return checkFindCause(ctx, expr, scope, want)
  }
  // WP67 S3: `errorChain(e)` and `errorText(e)`.
  if (isErrorRender(ctx, expr, scope)) {
    return checkErrorRender(ctx, expr, scope)
  }
  // WP67: a call `src/features/failure/failure.ts` rewrote, in a generic body checked again.
  if (isRetargetable(callee) && !retargetFailure(ctx, expr, scope)) {
    return T_ERROR
  }
  if (callee.kind === NodeKind.Member) {
    const promised = promiseMethodMessage(ctx, callee, scope)
    if (promised !== "") {
      return ctx.errorType(expr, promised)
    }
    if (isFailureStatic(ctx, expr, scope)) {
      return checkFailureStatic(ctx, expr, scope) // WP67: `Failure.public(code, message)`
    }
    // WP64 S2: `Temporal.PlainDate.from(s)` is the function `importTemporal`
    // bound under that spelling, unless the module has a `Temporal` of its own.
    const temporal = temporalDotted(callee)
    if (temporal !== "" && !isValueReceiver(ctx, temporalRoot(callee), scope)) {
      return checkTemporalCall(ctx, expr, temporal, scope)
    }
    // `value.method(...)` dispatches on the receiver's type; `console.log(...)`
    // is a dotted builtin, told apart by whether the receiver is a value.
    if (isValueReceiver(ctx, callee.children[0], scope)) {
      return checkMethodCall(ctx, expr, scope)
    }
    if ((callee.flags & FLAG_OPTIONAL) !== 0) {
      ctx.errorAtProperty(callee, neverNullMessage(ctx, callee.children[0]))
      return T_ERROR // `console?.log(s)`: a builtin namespace is never `null`
    }
    // `nish:secret`: a builtin is never handed a `Secret`, said before its
    // own argument rules say something vaguer about the same mistake.
    const receiver = callee.children[0]
    if (
      receiver.kind === NodeKind.Ident &&
      refuseSecretArguments(ctx, expr, scope, `${receiver.text}.${callee.text}`)
    ) {
      return T_ERROR
    }
    return checkBuiltinCall(ctx, expr, scope)
  }
  if (callee.kind !== NodeKind.Ident) {
    // WP51: `hs[i](x)`, `pick()(x)`: a call through a reference the callee computes.
    const computed = checkExpression(ctx, callee, scope, -1)
    if (computed === T_ERROR) {
      return T_ERROR
    }
    if (ctx.table.isFnRef(computed)) {
      return checkReferenceCall(ctx, expr, computed, ctx.textOf(callee), scope)
    }
    if (nullableReference(ctx, computed)) {
      return refuseNullableCall(ctx, callee, ctx.textOf(callee))
    }
    return ctx.errorType(expr, "Only direct calls to named functions are supported")
  }
  // WP29: a compile-time function parameter is a direct call to whichever
  // function this instantiation was given, and a function the arrow around
  // this call is written inside is one it cannot reach.
  const local = scope.lookup(callee.text)
  // WP51: a local holding a function reference is called through it.
  if (local !== null && ctx.table.isFnRef(scope.typeOf(local))) {
    const held = checkExpression(ctx, callee, scope, -1)
    return held === T_ERROR ? T_ERROR : checkReferenceCall(ctx, expr, held, callee.text, scope)
  }
  if (local !== null && nullableReference(ctx, scope.typeOf(local))) {
    return refuseNullableCall(ctx, callee, callee.text)
  }
  if (local === null) {
    if (ctx.capturesOuter(callee.text)) {
      // WP51: a reference local of the function around the arrow is a value
      // it captures like any other, so the call is through the capture.
      if (outerReference(ctx, callee.text)) {
        const held = checkExpression(ctx, callee, scope, -1)
        if (held !== T_ERROR && nullableReference(ctx, held)) {
          return refuseNullableCall(ctx, callee, callee.text)
        }
        return held === T_ERROR ? T_ERROR : checkReferenceCall(ctx, expr, held, callee.text, scope)
      }
      refuseOnce(ctx, callee, outerFunctionMessage(ctx, callee.text, true))
      return T_ERROR
    }
    const bound = ctx.functionBindings.get(callee.text)
    if (bound !== null) {
      return checkDirectCall(ctx, expr, bound, callee.text, scope)
    }
  }
  const template = ctx.template(callee.text)
  if (template !== null) {
    return checkGenericCall(ctx, expr, template, scope) // WP18: infer, instantiate, then check
  }
  const sig = ctx.signature(callee.text)
  if (sig === null) {
    // An imported builtin first: it cannot have been shadowed, because a user
    // function of the same name is rejected at the import itself.
    const imported = ctx.program.builtinImport(callee.text)
    if (imported !== null) {
      if (asyncBuiltinOf(imported) !== "") {
        return checkAsyncBuiltin(ctx, expr, scope, imported) // WP49: `spawn`, `awaitAll`
      }
      if (refuseSecretArguments(ctx, expr, scope, imported.canonical)) {
        return T_ERROR
      }
      return checkImportedBuiltin(ctx, expr, scope, imported, want)
    }
    if (isResultConstructor(callee.text)) {
      if (want === T_ERROR) {
        return T_ERROR // typed by its context alone, and the context was refused
      }
      return checkResultConstructor(ctx, expr, scope, want) // WP16: `Ok(v)` / `Err(e)`
    }
    if (isBuiltinFunction(callee.text)) {
      if (refuseSecretArguments(ctx, expr, scope, callee.text)) {
        return T_ERROR
      }
      return checkBuiltinFunction(ctx, expr, scope)
    }
    if (callee.text === "String" && local === null && expr.children[1].children.length === 1) {
      return checkEnumString(ctx, expr, scope)
    }
    // A local whose initializer was refused is `T_ERROR`, and calling it
    // repeats that refusal rather than finding a new one.
    if (local !== null && scope.typeOf(local) === T_ERROR) {
      return T_ERROR
    }
    // The global `Date` called as a function; a local of that name is a value
    // like any other, and calling it is the unknown function below.
    if (callee.text === "await" && local === null) {
      return ctx.errorType(expr, AWAIT_CALL_MESSAGE)
    }
    if (callee.text === "Date" && local === null) {
      return ctx.errorType(expr, dateRefusal("Date()"))
    }
    // A lane operation's name (`add`, `min`, `sum`, ...) is an ordinary word,
    // so only the names no program would mean otherwise point at the import.
    if (local === null && isSimdExport(callee.text) && !isSimdOp(callee.text)) {
      return ctx.errorType(callee, simdImportMessage(callee.text))
    }
    // A removed file twin names the `Result` form that replaced it.
    if (local === null && removedFileBuiltin(callee.text) !== "") {
      return ctx.errorType(
        callee,
        `Unknown function \`${callee.text}\`: it was removed; ${removedFileBuiltin(callee.text)}`
      )
    }
    ctx.errorFix(
      callee,
      `Unknown function \`${callee.text}\``,
      stringCallFix(ctx, expr, local === null, scope)
    )
    return T_ERROR
  }
  if (refuseUnawaitedCall(ctx, expr, sig.isAsync())) {
    return T_ERROR
  }
  const args = expr.children[1]
  // WP28 `optional-params`: a call that leaves out a default evaluated per
  // call goes to the wrapper that evaluates it (`src/features/compat/defaults.ts`).
  const fit = defaultTarget(ctx, sig, args.children.length)
  if (!fitArguments(ctx, expr, args, fit, 0, sig.name)) {
    return T_ERROR
  }
  const foreign = fit.foreign()
  const gotTypes: i32[] = []
  let i = 0
  // WP99 S7: the arguments C's `...` takes have no parameter (`checkVariadicArguments`).
  while (i < args.children.length && (!fit.variadic || i < fit.paramTypes.length)) {
    const arg = args.children[i]
    if (foreign) {
      // WP27 S4.1: C borrows a nested layout field by its interior address.
      ctx.embeddedRead = unwrapParens(arg).id
    }
    const got =
      foreign && i < fit.paramTypes.length && namesCallback(ctx, fit.paramTypes[i], arg)
        ? checkCallbackArgument(ctx, arg, scope, ctx.table.stripNull(fit.paramTypes[i]), sig.name)
        : checkExpression(ctx, arg, scope, fit.paramTypes[i])
    ctx.embeddedRead = -1
    gotTypes.push(got)
    const refused = refuseForeignNullable(ctx, fit, i, arg, got, sig.name)
    if (!refused && got !== T_ERROR && !ctx.table.assignable(got, fit.paramTypes[i])) {
      const wantName = ctx.table.typeName(fit.paramTypes[i])
      ctx.error(
        arg,
        `Argument ${i + 1} of \`${sig.name}\`: expected ${wantName}, got ${ctx.table.typeName(got)}`
      )
    } else if (foreign && got !== T_ERROR) {
      checkNestedLoan(ctx, arg, got)
    }
    i = i + 1
  }
  if (fit.variadic) {
    checkVariadicArguments(ctx, expr, fit, scope)
  }
  checkOverloadCall(ctx, expr, sig, gotTypes, 0, sig.name)
  ctx.program.nodeCallees[expr.id] = fit
  return fit.returnType
}

/**
 * Whether `arg`, at a parameter of the type `want` of a `declare function`,
 * is held to a callback's rules (`checkCallbackArgument`): every argument of a
 * function-typed parameter but the literal `null` one typed `F | null` takes
 * (WP99 S25), which is `NULL` and names no function.
 */
const namesCallback = (ctx: CheckContext, want: i32, arg: Node): boolean =>
  ctx.table.isCallback(want) && !(ctx.table.isNullable(want) && unwrapParens(arg).kind === NodeKind.Null)

/**
 * A `CPtr | null` parameter of a `declare function` takes the literal `null`
 * or a `CPtr`, never a `CPtr | null` the program holds (WP27 S3.3,
 * `docs/wp27-ffi.md` §8g). The `null` written at the call is the program's
 * own "no address", as a `string | null` parameter's is; a nullable pointer
 * held in a variable, a field, a ternary or a `??` came from C and is narrowed
 * with `!== null` before it goes back, so C is never handed a null it gave
 * out by a path the program did not test. `true` when it reported.
 */
const refuseForeignNullable = (
  ctx: CheckContext,
  sig: FunctionSig,
  i: i32,
  arg: Node,
  got: i32,
  shown: string
): boolean => {
  if (!sig.foreign() || i >= sig.paramTypes.length) {
    return false
  }
  const want = sig.paramTypes[i]
  if (!ctx.table.isNullable(want) || ctx.table.stripNull(want) === T_STRING) {
    return false
  }
  if (unwrapParens(arg).kind === NodeKind.Null || got === T_ERROR || !ctx.table.isNullable(got)) {
    return false
  }
  ctx.error(
    arg,
    `Argument ${i + 1} of \`${shown}\` is a \`${ctx.table.typeName(got)}\` the program holds: a nullable foreign parameter takes the literal \`null\` or a pointer narrowed with \`!== null\`, so C is never handed a null by a path nobody tested`
  )
  return true
}

/** The identifier a member chain starts at: `Temporal` in `Temporal.PlainDate.from`. */
const temporalRoot = (expr: Node): Node => {
  let root = expr
  while (root.kind === NodeKind.Member) {
    root = root.children[0]
  }
  return root
}

/**
 * WP64 S2: a static of the global `Temporal`. One in the subset is an ordinary
 * call of the `nish/temporal` function bound under its dotted spelling; a `from`
 * takes exactly one ISO 8601 string, so a property bag or an options bag is
 * refused with the spelling that works, as is a name outside the subset.
 */
const checkTemporalCall = (ctx: CheckContext, expr: Node, dotted: string, scope: Scope): i32 => {
  const sig = ctx.signature(dotted)
  if (sig === null) {
    return ctx.errorType(expr.children[0], temporalOutsideMessage(dotted))
  }
  const args = expr.children[1].children
  if (dotted.endsWith(".from")) {
    if (args.length > 1) {
      return ctx.errorType(args[1], temporalFromMessage(dotted, "an options argument"))
    }
    if (args.length === 1 && unwrapParens(args[0]).kind === NodeKind.Object) {
      return ctx.errorType(args[0], temporalFromMessage(dotted, "an object"))
    }
  }
  return checkDirectCall(ctx, expr, sig, dotted, scope)
}

/**
 * A call through a compile-time function parameter (WP29): the arguments
 * against the bound function's signature, and the callee recorded, so the
 * emitter writes a direct call to it. The messages name the parameter as the
 * body wrote it; the call that chose the callee already held it to the
 * parameter's function type, so a mistake here is the template's.
 */
const checkDirectCall = (
  ctx: CheckContext,
  expr: Node,
  sig: FunctionSig,
  shown: string,
  scope: Scope
): i32 => {
  if (refuseUnawaitedCall(ctx, expr, sig.isAsync())) {
    return T_ERROR
  }
  const args = expr.children[1]
  // WP29: an arrow's captures are parameters the call does not write.
  const arity = sig.writtenArity()
  if (args.children.length !== arity) {
    return ctx.errorType(expr, `\`${shown}\` expects ${arity} argument(s), got ${args.children.length}`)
  }
  // The first mismatch is reported after the loop, because only the first is
  // ever reported (`ctx.error`), and spelling the types inside the loop would
  // allocate on every pass for a message nobody reads.
  let bad = -1
  let badType = T_ERROR
  let i = 0
  while (i < args.children.length && i < arity) {
    const want = sig.paramTypes[i]
    const got =
      sig.foreign() && namesCallback(ctx, want, args.children[i])
        ? checkCallbackArgument(ctx, args.children[i], scope, ctx.table.stripNull(want), shown)
        : checkExpression(ctx, args.children[i], scope, want)
    refuseForeignNullable(ctx, sig, i, args.children[i], got, shown)
    if (bad < 0 && got !== T_ERROR && !ctx.table.assignable(got, want)) {
      bad = i
      badType = got
    }
    i = i + 1
  }
  if (bad >= 0 && bad < args.children.length && bad < sig.paramTypes.length) {
    const want = ctx.table.typeName(sig.paramTypes[bad])
    ctx.error(
      args.children[bad],
      `Argument ${bad + 1} of \`${shown}\`: expected ${want}, got ${ctx.table.typeName(badType)}`
    )
  }
  ctx.program.nodeCallees[expr.id] = sig
  return sig.returnType
}

/**
 * The scope the names inside `node` resolve in where its source is walked
 * before it is checked, as a loop's is: `scope` itself, or a child of it that
 * holds what the block or the loop head `node` declares, where a name in it
 * would otherwise read as another one or key no path. `const i = 0` in the
 * body makes `xs[i].k` there the path `xs[0].k`, and a `const h` of the body
 * keeps `h.k` from being the outer `h`'s. A name so held has no type yet
 * (`T_ERROR`): it says which path a store or a read goes through, and is
 * never one the walk reports.
 */
export const sourceScope = (ctx: CheckContext, node: Node, scope: Scope): Scope => {
  const head = node.kind === NodeKind.For || node.kind === NodeKind.ForOf
  if (!head && node.kind !== NodeKind.Block) {
    return scope
  }
  let inner = scope
  let at = 0
  for (const statement of node.children) {
    if (statement.kind === NodeKind.Var && (!head || at === 0)) {
      const constant = (statement.flags & FLAG_CONST) !== 0
      for (const decl of statement.children[0].children) {
        if (decl.kind !== NodeKind.VarDecl || decl.children[0].kind !== NodeKind.Ident) {
          continue
        }
        const name = decl.children[0].text
        const literal =
          constant && decl.children[2].kind !== NodeKind.Empty
            ? literalIndexName(decl.children[2], inner)
            : ""
        if (literal === "" && inner.lookup(name) === null && ctx.program.constant(name) === null) {
          continue
        }
        if (inner === scope) {
          inner = scope.child()
        }
        // Mutable, so that an index by it is keyed by `pathIndex` alone.
        const local = new Local(name, T_ERROR, true, STORAGE_LOCAL)
        local.pathIndex = literal
        local.literalKey = decl.children[1].kind === NodeKind.Empty ? literal : ""
        inner.declare(local)
      }
    }
    at = at + 1
  }
  return inner
}

/**
 * Drop the narrowing of every variable a loop assigns, before its body is
 * checked. `if (cur !== null) { while (...) { cur = cur.next; } }` narrows
 * `cur` at the `if` and the second iteration sees the assigned value, so the
 * narrowing cannot hold inside the loop — the rule `docs/LANGUAGE.md` states
 * as "before a loop whose body, condition, or update assigns the variable".
 */
export const clearNarrowingsAssignedIn = (ctx: CheckContext, node: Node, scope: Scope): void => {
  if (node.kind === NodeKind.Binary && writesLeft(node.text)) {
    clearTarget(ctx, node.children[0], scope)
  } else if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    clearTarget(ctx, node.children[0], scope)
  }
  const inner = sourceScope(ctx, node, scope)
  for (const child of node.children) {
    clearNarrowingsAssignedIn(ctx, child, inner)
  }
}

const clearTarget = (ctx: CheckContext, target: Node, scope: Scope): void => {
  clearPaths(ctx, target, scope)
  if (target.kind !== NodeKind.Ident) {
    return
  }
  const local = scope.lookup(target.text)
  if (local !== null) {
    scope.clearNarrowing(local)
  }
}

/** Append to `into` every local `node` assigns, as `clearNarrowingsAssignedIn` finds them. */
export const localsAssignedIn = (ctx: CheckContext, node: Node, scope: Scope, into: Local[]): void => {
  let target: Node | null = null
  if (node.kind === NodeKind.Binary && writesLeft(node.text)) {
    target = node.children[0]
  } else if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    target = node.children[0]
  }
  if (target !== null && target.kind === NodeKind.Ident) {
    const local = scope.lookup(target.text)
    if (local !== null && local.type !== T_ERROR) {
      addLocals(into, [local])
    }
  }
  if (target !== null) {
    pathsCovered(ctx, target, scope, into)
  }
  const inner = sourceScope(ctx, node, scope)
  for (const child of node.children) {
    localsAssignedIn(ctx, child, inner, into)
  }
}

/**
 * Record in `into` what each of `locals` reads as in `from`: its narrowing,
 * whether it has none left, and the members it holds. `into` may be a scope
 * of its own, standing for one point of the program, or the scope those
 * readings are to hold in again.
 */
export const captureNarrowings = (locals: Local[], from: Scope, into: Scope): void => {
  for (const local of locals) {
    into.narrow(local, from.exhausted(local) ? NARROWED_NONE : from.typeOf(local))
    into.hold(local, from.heldBy(local))
  }
}

/**
 * After an `if` both of whose arms fall through, each of `locals` — the
 * variables an arm assigns — is what either arm left it, as TypeScript joins
 * them: `first` and `second` are what the arms ended with
 * (`captureNarrowings`), and `scope` has dropped what it held before.
 */
export const joinArms = (
  ctx: CheckContext,
  locals: Local[],
  scope: Scope,
  first: Scope,
  second: Scope
): void => {
  for (const local of locals) {
    scope.clearNarrowing(local)
    if (ctx.table.isEnum(local.type)) {
      joinHeld(ctx, scope, local, first, second)
    } else {
      joinVariants(ctx, scope, local, first, second)
    }
  }
}

/**
 * The members `value` holds, read from the source before it is checked: an
 * enum's member, `Kind.A`, either arm of a ternary of them, or what an
 * assignment stores. Empty when that is not known.
 */
const writtenMembers = (ctx: CheckContext, value: Node, scope: Scope): i32[] => {
  const bare = unwrapParens(value)
  const members: i32[] = []
  if (bare.kind === NodeKind.Member && !isOptionalChain(bare)) {
    const receiver = bare.children[0]
    if (receiver.kind !== NodeKind.Ident || scope.lookup(receiver.text) !== null) {
      return members
    }
    const info = ctx.program.enumNamed(receiver.text)
    if (info !== null && info.hasMember(bare.text)) {
      const at = info.memberValue(bare.text)
      members.push(ctx.table.enumMemberOf(info.type, at, info.memberNameOf(at)))
    }
    return members
  }
  if (bare.kind === NodeKind.Conditional) {
    const whenTrue = writtenMembers(ctx, bare.children[1], scope)
    const whenFalse = writtenMembers(ctx, bare.children[2], scope)
    if (whenTrue.length > 0 && whenFalse.length > 0) {
      for (const member of whenTrue) {
        members.push(member)
      }
      for (const member of whenFalse) {
        members.push(member)
      }
    }
    return members
  }
  return members
}

/**
 * Whether `local`'s stores in `node` each write members `writtenMembers` reads,
 * adding them to `into`. `path` is where `local` is in `ctx.pathLocals`, or -1
 * for a variable, which a store through a path never writes: each store is
 * asked about that one path, because asking it for every path it covers makes
 * a loop that names many of them cost the cube of their number.
 */
const collectWritten = (
  ctx: CheckContext,
  node: Node,
  local: Local,
  path: i32,
  scope: Scope,
  into: i32[]
): boolean => {
  let target: Node | null = null
  let stored: Node | null = null
  if (node.kind === NodeKind.Binary && writesLeft(node.text)) {
    target = node.children[0]
    stored = node.text === "=" ? node.children[1] : null
  } else if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    target = node.children[0]
  }
  let named: Local | null = null
  if (target !== null && target.kind === NodeKind.Ident) {
    named = scope.lookup(target.text)
  }
  if (target !== null && path >= 0) {
    // A store through a path names it only when it is that path: one to a
    // prefix or the root writes a value this cannot read.
    if (storeCovers(ctx, target, scope, path)) {
      if (pathKey(ctx, target, scope) !== local.name) {
        return false
      }
      named = local
    }
  }
  if (named !== null && named === local) {
    let members: i32[] = []
    if (stored !== null) {
      members = writtenMembers(ctx, stored, scope)
    }
    if (members.length === 0) {
      return false
    }
    for (const member of members) {
      into.push(member)
    }
  }
  const inner = sourceScope(ctx, node, scope)
  for (const child of node.children) {
    if (!collectWritten(ctx, child, local, path, inner, into)) {
      return false
    }
  }
  return true
}

/**
 * What each enum variable `node` — a loop or a `switch` — assigns may hold
 * anywhere in it and after it: what it held before, or any member a store in
 * it writes. TypeScript follows each path and may know fewer; this is every
 * value the variable can have, so a comparison refused against it is one
 * TypeScript refuses too. Read before `node` is checked, and taken on with
 * `Scope.adopt` once its stores have dropped what the variable held; a
 * variable a store of anything else assigns is left out.
 */
export const heldAcross = (ctx: CheckContext, node: Node, scope: Scope): Scope => {
  const held = new Scope(null)
  const assigned: Local[] = []
  localsAssignedIn(ctx, node, scope, assigned)
  for (const local of assigned) {
    const written: i32[] = []
    if (
      ctx.table.isEnum(local.type) &&
      collectWritten(ctx, node, local, ctx.pathLocals.indexOf(local), scope, written)
    ) {
      const kept: i32[] = []
      const before = heldMembers(ctx, scope, local)
      const every = enumMembersOf(ctx, local.type)
      const stamp = stampMembers(ctx, local.type, every, before, written)
      const marks = ctx.program.memberMarks
      for (const member of every) {
        if (stamp > 0 ? isMarked(marks, member, stamp) : namedBy(ctx, member, before, written)) {
          kept.push(member)
        }
      }
      if (kept.length === 1) {
        held.hold(local, kept[0])
      } else if (kept.length > 1) {
        held.hold(local, memberListId(ctx, kept))
      }
    }
  }
  return held
}
