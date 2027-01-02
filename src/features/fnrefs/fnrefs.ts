// Function references (WP51 stage 1, docs/wp51-function-references.md).
//
// A reference names one capture-free, non-generic top-level function. It is
// an `i32` tag, the function's position plus one among the functions of its
// signature that the program names in a value position (§2.1). A call
// through it is checked here against the reference's signature and recorded;
// once every body is checked, `src/features/fnrefs/places.ts` works out which functions
// each place can hold and gives every call a dispatcher of its own set, a
// generated function whose `switch` makes the direct calls (§2.3).

import { refuseVariadics } from "../../checker/variadic"
import { checkMarkedLayout, refuseMisalignedLoans, relayoutForWindows } from "../../checker/c-layout"
import { CheckContext } from "../../checker/context"
import { checkExpression } from "../../checker/expressions"
import { arrowElsewhereMessage, liftValueArrow, refuseOnce } from "../../checker/generics"
import { resolveType } from "../../checker/annotations"
import { FunctionSig, StructInfo } from "../../checker/program"
import { Scope } from "../../checker/symbols"
import { DiagnosticSink, SourceFile } from "../../diagnostics/diagnostics"
import { T_ERROR, TypeTable } from "../../checker/types"
import { BuildMode, hostVisible } from "../../checker/visibility"
import { isGuardType } from "../parallel/parallel"
import { rejectDynAcrossAbi } from "../dyn/refuse"
import { FLAG_ASYNC, FLAG_DEFAULT, FLAG_OPTIONAL, FLAG_REST, Node, NodeKind } from "../../syntax/nodes"
import { StringSet } from "../../support/map"
import { ROOT_PACKAGE } from "../../driver/packages"
import { C_ABI_WIN64 } from "../../codegen/c-abi"
import { unwrapParens } from "../../codegen/util"
import { charSignMessage, otherCharSignAt, recordedEnd } from "../../tools/c-import/model"

/** The refusal for a generic function named in a value position. */
const genericReferenceMessage = (name: string): string =>
  `\`${name}\` is generic: a function reference names one non-generic top-level function`

/** The refusal for a function that takes a function parameter, named in a value position. */
const templateReferenceMessage = (name: string): string =>
  `\`${name}\` takes a function parameter, so it has no single body to refer to`

/** The refusal for an `async` function named in a value position. */
const asyncReferenceMessage = (name: string): string =>
  `\`${name}\` is async: a function reference cannot hold it, because its call is a promise`

/** The refusal for printing a reference or reading a property of one: Node prints the function, native holds a tag. */
export const opaqueReferenceMessage = (shown: string): string =>
  `\`${shown}\` is a function reference: it can be called, compared, stored and passed, nothing else`

/** The refusal for a `declare function` named in a value position. */
const foreignReferenceMessage = (name: string): string =>
  `\`${name}\` is declared in C: a function reference names a function this program defines`

/** The refusal for a function with a rest or defaulted parameter named in a value position. */
const partialReferenceMessage = (name: string, rest: boolean): string =>
  `\`${name}\` has ${rest ? "a rest parameter" : "a parameter with a default"}: a function reference names a ` +
  "function whose every parameter the caller passes"

/** The refusal for a function that takes a `MutexGuard`, named in a value position. */
const guardReferenceMessage = (name: string): string =>
  `\`${name}\` takes a \`MutexGuard\`: a guard is handed only to a function named at the call, so a function ` +
  "reference cannot name it; call the helper by name"

/** The refusal for `new Array<S>(n)` of a function type, whose zero is no function's tag. */
export const zeroFilledReferenceMessage = (spelled: string): string =>
  `\`new Array<${spelled}>(n)\` would zero-fill with 0, which names no function; build it with \`[]\` and \`push\` instead`

/**
 * The refusal for an arrow in a value position that reads a name around it
 * where no closure can carry it: at module level, in a generic function or a method of a
 * generic class, or as an `async` arrow.
 */
const capturingArrowMessage = (name: string): string =>
  `this arrow captures \`${name}\`: only an arrow written in the body of a function that is not generic and not a ` +
  "method of a generic class carries what it captures; at module level, in a generic function or method, or as an " +
  "`async` arrow, a function reference names a top-level function and carries no environment"

/** The refusal for a method named as a value. */
export const methodReferenceMessage = (shown: string): string =>
  `\`${shown}\` is a method: a function reference names a top-level function, and a method needs its receiver`

/** The names `node` and everything under it declare: parameters and variables. */
const declaredNames = (node: Node, into: StringSet): void => {
  if ((node.kind === NodeKind.Param || node.kind === NodeKind.VarDecl) && node.children.length > 0) {
    into.add(node.children[0].text)
  }
  for (const child of node.children) {
    declaredNames(child, into)
  }
}

/** The first name under `node`, not in `own`, that `scope` resolves, or `this`; "" for none. */
const firstCapture = (node: Node, own: StringSet, scope: Scope): string => {
  if (node.kind === NodeKind.This) {
    return "this"
  }
  if (node.kind === NodeKind.Ident && !own.has(node.text) && scope.lookup(node.text) !== null) {
    return node.text
  }
  for (const child of node.children) {
    const found = firstCapture(child, own, scope)
    if (found !== "") {
      return found
    }
  }
  return ""
}

/** The refusal for an arrow parameter whose type neither an annotation nor the place says. */
const untypedArrowParamMessage = (name: string): string =>
  `Cannot infer the type of the arrow's parameter \`${name}\`: annotate it, or store the arrow where a function ` +
  "type is written"

/** The refusal for a block-bodied arrow whose result neither an annotation nor the place says. */
const untypedArrowResultMessage = (): string =>
  "Cannot infer the result of this arrow, whose body is a block: annotate its return type, or store the arrow " +
  "where a function type is written"

/**
 * The refusal for an arrow in a value position inside a generic function's
 * body: each instantiation would lift a function of its own from it, and the
 * reference table holds one function per arrow.
 */
const genericArrowMessage = (): string =>
  "An arrow in a generic function's body is a new function for each set of type arguments, and a reference " +
  "names one function: declare it as a top-level function and name it"

/**
 * An arrow in a value position (WP51 stage 3): refused as capturing when it
 * reads a name of the function around it (§2.2), else lifted to a generated
 * top-level function that the reference names. Its parameters' types are as
 * written, or as `want`'s function type says, and so is its result.
 */
export const checkValueArrow = (ctx: CheckContext, arrow: Node, scope: Scope, want: i32): i32 => {
  const own = new StringSet()
  declaredNames(arrow, own)
  const captured = firstCapture(arrow, own, scope)
  const current = ctx.current
  // WP93 S4: an arrow written in a plain function's body may capture, and is
  // stored as a closure (an arrow in an `async` function too); one at module
  // level, in a generic function or method, or itself `async` still names a
  // top-level function and carries nothing.
  if (
    captured !== "" &&
    (current === null || current.instance !== null || (arrow.flags & FLAG_ASYNC) !== 0)
  ) {
    refuseOnce(ctx, arrow, capturingArrowMessage(captured))
    return T_ERROR
  }
  if (current === null) {
    refuseOnce(ctx, arrow, arrowElsewhereMessage())
    return T_ERROR
  }
  if (current.instance !== null) {
    refuseOnce(ctx, arrow, genericArrowMessage())
    return T_ERROR
  }
  if ((arrow.flags & FLAG_ASYNC) !== 0) {
    const names: string[] = []
    for (const param of arrow.children[1].children) {
      names.push(param.children[0].text)
    }
    return ctx.errorType(arrow, asyncReferenceMessage(`async (${names.join(", ")}) => …`))
  }
  const target = want >= 0 ? ctx.table.stripNull(want) : -1
  const wanted = target >= 0 && ctx.table.isFnRef(target) ? target : -1
  const params = arrow.children[1].children
  const wantedParams: i32[] = wanted >= 0 ? ctx.table.fnRefParamsOf(wanted) : []
  const fits = wanted >= 0 && wantedParams.length === params.length
  const types: i32[] = []
  let k = 0
  while (k < params.length) {
    const param = params[k]
    const name = param.children[0].text
    if ((param.flags & (FLAG_DEFAULT | FLAG_OPTIONAL | FLAG_REST)) !== 0) {
      // A guard only: the pass 1 sweep has already refused it, since an arrow's
      // parameter takes no default, `?` or `...` (NL2233, NL2235;
      // `refuseBindingForm`), so no program reaches this return.
      return T_ERROR
    }
    const annotation = param.children[1]
    if (annotation.kind !== NodeKind.Empty) {
      const type = resolveType(annotation, ctx)
      if (type === T_ERROR) {
        return T_ERROR
      }
      types.push(type)
    } else if (fits && k < wantedParams.length) {
      types.push(wantedParams[k])
    } else {
      return ctx.errorType(param, untypedArrowParamMessage(name))
    }
    k = k + 1
  }
  let returnType = -1
  const annotated = arrow.children[2]
  if (annotated.kind !== NodeKind.Empty) {
    returnType = resolveType(annotated, ctx)
    if (returnType === T_ERROR) {
      return T_ERROR
    }
  } else if (fits) {
    returnType = ctx.table.fnRefResultOf(wanted)
  } else if (arrow.children[3].kind === NodeKind.Block) {
    return ctx.errorType(arrow, untypedArrowResultMessage())
  }
  const fn = liftValueArrow(ctx, arrow, types, returnType, scope)
  if (fn === null) {
    return T_ERROR
  }
  for (const param of fn.paramTypes) {
    if (isGuardType(ctx.program, ctx.table, param)) {
      return ctx.errorType(arrow, guardReferenceMessage(fn.sourceName))
    }
  }
  const reference = referenceTypeOf(ctx.table, fn)
  if (fn.captures.length > 0 && !closureFits(ctx, arrow, fn)) {
    return T_ERROR
  }
  ctx.program.nodeFnRefs[arrow.id] = fn
  ctx.table.widenFnRef(reference, fn.captures.length)
  return reference
}

/** WP93 S4: the most captures a closure carries, one 8-byte slot each. */
const CLOSURE_SLOTS: i32 = 4

/** Whether a value of LLVM type `llvm` fits one 8-byte closure slot. */
const closureSlotFits = (llvm: string): boolean =>
  llvm === "i1" ||
  llvm === "i8" ||
  llvm === "i16" ||
  llvm === "i32" ||
  llvm === "i64" ||
  llvm === "float" ||
  llvm === "double" ||
  llvm.endsWith("*")

/** The refusal for a closure with more captures than it has slots. */
const closureWidthMessage = (count: i32): string =>
  `This arrow captures ${count} values, and an arrow stored as a value carries at most four: its captures ` +
  "travel inline with the reference, one 8-byte slot each, so that storing it allocates nothing; capture an " +
  "object that holds the values instead"

/**
 * The refusal for `===` or `!==` on a closure type, whose values the tag alone
 * does not tell apart.
 */
export const closureCompareMessage = (op: string, shown: string): string =>
  `\`${op}\` cannot compare two \`${shown}\` values: an arrow stored as this type captures values, and ` +
  "two references to one arrow with different captures are different functions; compare each with `null`, " +
  "or compare the values the arrows read"

/** The refusal for a capture no slot holds. */
const closureSlotMessage = (name: string, shown: string): string =>
  `The arrow reads \`${name}\`, which is \`${shown}\`, and an arrow stored as a value carries each capture ` +
  "in one 8-byte slot, which holds a number, a `boolean`, a string, an array or an object and nothing wider; " +
  "capture the object that holds it, or the field of it the arrow reads"

/**
 * Whether the closure `fn`, lifted from `arrow`, fits its slots: at most
 * `CLOSURE_SLOTS` captures, each a value one slot holds. A function reference
 * is refused too, as it may itself become a closure wider than a slot, and so
 * is a `Dyn<I>`, which a later conversion may widen to a tag and a pointer.
 */
const closureFits = (ctx: CheckContext, arrow: Node, fn: FunctionSig): boolean => {
  if (fn.captures.length > CLOSURE_SLOTS) {
    refuseOnce(ctx, arrow, closureWidthMessage(fn.captures.length))
    return false
  }
  const first = fn.writtenArity()
  let k = 0
  while (k < fn.captures.length && slotHolds(ctx, fn.paramTypes[first + k])) {
    k = k + 1
  }
  if (k < fn.captures.length) {
    refuseOnce(
      ctx,
      arrow,
      closureSlotMessage(fn.paramNames[first + k], ctx.table.typeName(fn.paramTypes[first + k]))
    )
    return false
  }
  return true
}

/** Whether one closure slot holds a capture of `type`: no function reference or `Dyn<I>`, and no wider than 8 bytes. */
const slotHolds = (ctx: CheckContext, type: i32): boolean =>
  !ctx.table.isFnRef(ctx.table.stripNull(type)) &&
  !ctx.table.isDyn(type) &&
  closureSlotFits(ctx.table.llvmType(type))

/**
 * `name` in a value position, where it names a top-level function: the
 * reference type of its signature, `T_ERROR` after a refusal, or -1 when no
 * function has that name.
 */
export const functionReference = (ctx: CheckContext, expr: Node): i32 => {
  const name = expr.text
  const template = ctx.template(name)
  if (template !== null) {
    refuseOnce(
      ctx,
      expr,
      template.typeParams.length > 0 ? genericReferenceMessage(name) : templateReferenceMessage(name)
    )
    return T_ERROR
  }
  const sig = ctx.signature(name)
  if (sig === null) {
    return -1
  }
  if (sig.foreign()) {
    return ctx.errorType(expr, foreignReferenceMessage(name))
  }
  if (sig.isAsync()) {
    return ctx.errorType(expr, asyncReferenceMessage(name))
  }
  if (sig.restIndex >= 0 || sig.requiredArity() < sig.writtenArity()) {
    return ctx.errorType(expr, partialReferenceMessage(name, sig.restIndex >= 0))
  }
  for (const param of sig.paramTypes) {
    if (isGuardType(ctx.program, ctx.table, param)) {
      return ctx.errorType(expr, guardReferenceMessage(name))
    }
  }
  ctx.program.nodeFnRefs[expr.id] = sig
  return referenceTypeOf(ctx.table, sig)
}

/** WP66 S6: the refusal for an arrow given to C as a callback, capture-free or not. */
const callbackArrowMessage = (callee: string): string =>
  `An arrow is passed to \`declare function ${callee}\` as a callback: C is given the address of a ` +
  "top-level function named at the call, so declare the arrow as a function and name it"

/** WP66 S6: the refusal for an arrow given to C as a callback that reads a name of the function around it. */
const callbackCaptureMessage = (name: string, callee: string): string =>
  `This arrow passed to \`declare function ${callee}\` captures \`${name}\`: C calls a callback with the ` +
  "arguments it passes and nothing else, so a callback has no environment; pass what it needs through C's own " +
  "context pointer"

/** WP66 S6: the refusal for a method given to C as a callback. */
const callbackMethodMessage = (shown: string, callee: string): string =>
  `\`${shown}\` is a method, and \`declare function ${callee}\` takes a callback C calls with its own ` +
  "arguments, which have no receiver: name a top-level function"

/** WP66 S6: the refusal for a generic function, or one taking a function parameter, given to C as a callback. */
const callbackTemplateMessage = (name: string, callee: string): string =>
  `\`${name}\` is generic or takes a function parameter, so it has a body for each instantiation and no one ` +
  `address for \`declare function ${callee}\` to call: name a function with one body`

/** WP66 S6: the refusal for a callback held in a variable or computed by an expression. */
const callbackNamedMessage = (shown: string, callee: string): string =>
  `\`${shown}\` is not a top-level function's name: \`declare function ${callee}\` is given the address of the ` +
  "function named at the call, so a reference held in a variable or computed by an expression cannot be its " +
  "callback; name the function itself"

/** WP99 S25: the refusal for `null` at a callback parameter that is not `| null`. */
const callbackNullMessage = (callee: string): string =>
  `\`null\` is not a callback \`declare function ${callee}\` takes: its parameter has no \`| null\`, because ` +
  "nothing says C tests it before calling it; pass a function, or declare the parameter `| null` where C documents `NULL`"

/**
 * Whether an error is reported where `arrow` starts, from any module's body.
 * The start is enough: two arrows of one module never share one, since an
 * arrow inside another, in its body or in a parameter's default, begins later.
 */
const arrowRefused = (sink: DiagnosticSink, origin: SourceFile, arrow: Node): boolean =>
  sink.items.some((item) => item.source === origin && item.start === arrow.start)

/**
 * WP66 S6: refuses the arrow `arrow`, given to a function parameter that is
 * passed on to the C function `callee`. The mistake is the caller's, who may
 * be in another module than the call of `callee`, so it is reported where the
 * arrow is written, once however many C calls the parameter is passed on to.
 */
const refuseForwardedArrow = (ctx: CheckContext, arrow: FunctionSig, callee: string): i32 => {
  const message =
    arrow.captures.length > 0
      ? callbackCaptureMessage(arrow.captures[0].name, callee)
      : callbackArrowMessage(callee)
  const origin = arrow.origin
  if (origin !== null && !ctx.errored) {
    if (!arrowRefused(ctx.sink, origin, arrow.decl)) {
      ctx.sink.report(origin, arrow.decl.start, arrow.decl.end, message)
    }
    ctx.errored = true
  }
  return T_ERROR
}

/**
 * WP66 S6: the argument `arg` of a call of the C function `callee` at a
 * parameter of the function type `want`, which C calls back while the call
 * runs (`docs/wp66-c-headers.md` D8). Only a top-level function named at the
 * call is one, or a function parameter passed on, which each instantiation
 * binds to such a function: the emitter passes the address of its C entry,
 * which is known at the call, where a reference held in a variable is a tag no
 * C caller can use. The function is recorded, and marked `callback` and
 * `hidden`, since C calls it with values no pass of this compiler sees. The
 * type the argument has, or `T_ERROR` after a refusal.
 */
export const checkCallbackArgument = (
  ctx: CheckContext,
  arg: Node,
  scope: Scope,
  want: i32,
  callee: string
): i32 => {
  const bare = unwrapParens(arg)
  if (bare.kind === NodeKind.Null) {
    return ctx.errorType(bare, callbackNullMessage(callee))
  }
  if (bare.kind === NodeKind.Arrow) {
    const own = new StringSet()
    declaredNames(bare, own)
    const captured = firstCapture(bare, own, scope)
    if (captured !== "") {
      return ctx.errorType(bare, callbackCaptureMessage(captured, callee))
    }
    return ctx.errorType(bare, callbackArrowMessage(callee))
  }
  if (bare.kind === NodeKind.Member) {
    const receiver = checkExpression(ctx, bare.children[0], scope, -1)
    if (receiver === T_ERROR) {
      return T_ERROR
    }
    return ctx.errorType(bare, callbackMethodMessage(ctx.textOf(bare), callee))
  }
  if (bare.kind !== NodeKind.Ident || scope.lookup(bare.text) !== null || ctx.capturesOuter(bare.text)) {
    const got = checkExpression(ctx, bare, scope, want)
    if (got === T_ERROR) {
      return T_ERROR
    }
    return ctx.errorType(bare, callbackNamedMessage(ctx.textOf(bare), callee))
  }
  const name = bare.text
  // A function parameter passed on: this body is compiled for the function its
  // caller named, so that function is what C is given, under the same rules.
  const bound = ctx.functionBindings.get(name)
  if (bound !== null && bound.lifted) {
    return refuseForwardedArrow(ctx, bound, callee)
  }
  if (bound === null && ctx.template(name) !== null) {
    return ctx.errorType(bare, callbackTemplateMessage(name, callee))
  }
  const sig = bound ?? ctx.signature(name)
  if (sig === null) {
    return checkExpression(ctx, bare, scope, want)
  }
  const shown = bound === null ? name : sig.sourceName
  if (sig.foreign()) {
    return ctx.errorType(bare, foreignReferenceMessage(shown))
  }
  if (sig.isAsync()) {
    return ctx.errorType(bare, asyncReferenceMessage(shown))
  }
  if (sig.restIndex >= 0 || sig.requiredArity() < sig.writtenArity()) {
    return ctx.errorType(bare, partialReferenceMessage(shown, sig.restIndex >= 0))
  }
  for (const param of sig.paramTypes) {
    if (isGuardType(ctx.program, ctx.table, param)) {
      return ctx.errorType(bare, guardReferenceMessage(shown))
    }
  }
  const type = referenceTypeOf(ctx.table, sig)
  ctx.program.nodeTypes[bare.id] = type
  ctx.program.nodeTypes[arg.id] = type
  if (!ctx.table.assignable(type, want)) {
    return type
  }
  sig.callback = true
  if (!sig.exported) {
    sig.hidden = true
  }
  ctx.program.callbackArgs.push(bare)
  ctx.program.callbackFns.push(sig)
  ctx.program.callbackTables.push(ctx.program.nodeCallees)
  return type
}

/**
 * The reference type of `sig`'s signature, as a caller writes it.
 *
 * @param table The type table the reference type is interned in.
 * @param sig The function the reference names.
 * @returns The interned function-reference type.
 */
export const referenceTypeOf = (table: TypeTable, sig: FunctionSig): i32 => {
  const params: i32[] = []
  let i = 0
  while (i < sig.writtenArity()) {
    params.push(sig.paramTypes[i])
    i = i + 1
  }
  return table.fnRefOf(params, sig.returnType)
}

/** WP51 stage 2: a `F | null` whose `null` no test has excluded here. */
export const nullableReference = (ctx: CheckContext, type: i32): boolean =>
  ctx.table.isNullable(type) && ctx.table.isFnRef(ctx.table.stripNull(type))

/**
 * WP51 stage 2: a call through a `F | null` is refused until a test proves it
 * holds a function, as TypeScript refuses it, because tag 0 names none. A test
 * narrows a local only, so a field or an element is read into a `const` first.
 */
export const refuseNullableCall = (ctx: CheckContext, callee: Node, shown: string): i32 => {
  const test = callee.kind === NodeKind.Ident ? `${shown} !== null` : `const h = ${shown}; if (h !== null)`
  return ctx.errorType(
    callee,
    `\`${shown}\` may be \`null\`: a nullable function reference is called only after a test such as \`${test}\` proves it holds a function`
  )
}

/**
 * A call through a reference of type `type`, whose callee `expr.children[0]`
 * is already checked: the arguments against the reference's signature, and
 * the call recorded for the dispatcher `src/features/fnrefs/places.ts` gives it.
 */
export const checkReferenceCall = (
  ctx: CheckContext,
  expr: Node,
  type: i32,
  shown: string,
  scope: Scope
): i32 => {
  const params = ctx.table.fnRefParamsOf(type)
  const args = expr.children[1]
  if (args.children.length !== params.length) {
    return ctx.errorType(
      expr,
      `\`${shown}\` expects ${params.length} argument(s), got ${args.children.length}`
    )
  }
  let bad = -1
  let badType = T_ERROR
  let i = 0
  while (i < args.children.length && i < params.length) {
    const want = params[i]
    const got = checkExpression(ctx, args.children[i], scope, want)
    if (bad < 0 && got !== T_ERROR && !ctx.table.assignable(got, want)) {
      bad = i
      badType = got
    }
    i = i + 1
  }
  if (bad >= 0) {
    const want = ctx.table.typeName(params[bad])
    return ctx.errorType(
      args.children[bad],
      `Argument ${bad + 1} of \`${shown}\`: expected ${want}, got ${ctx.table.typeName(badType)}`
    )
  }
  // An instantiation's body is checked once per instance, each into its own
  // table, so the call is recorded with the table its dispatcher goes in.
  const tables = ctx.program.refCallTables
  let seen = false
  let k = 0
  while (k < ctx.program.refCalls.length) {
    if (ctx.program.refCalls[k] === expr && k < tables.length && tables[k] === ctx.program.nodeCallees) {
      seen = true
    }
    k = k + 1
  }
  if (!seen) {
    ctx.program.refCalls.push(expr)
    tables.push(ctx.program.nodeCallees)
    ctx.program.refCallTypes.push(type)
  }
  return ctx.table.fnRefResultOf(type)
}

/** Whether `name`, outside the arrow being checked, is a local of the function around it holding a function reference. */
export const outerReference = (ctx: CheckContext, name: string): boolean => {
  for (const scope of ctx.arrowOuterScopes) {
    const local = scope.lookup(name)
    if (local !== null) {
      // A nullable one is a reference too: the call is refused until a test narrows it.
      return ctx.table.isFnRef(ctx.table.stripNull(scope.typeOf(local)))
    }
  }
  return false
}

/**
 * The refusal for a function reference that code outside the program could hold
 * or hand in (§5.2). `why` is `hostExportHint` of the function that lets a host
 * reach it.
 */
const hostReferenceMessage = (what: string, why: string): string =>
  `${what} holds a function reference that code outside this program can reach: a reference is a tag this ` +
  `program's dispatcher reads, not an address, and a host could hand back one no dispatcher knows${why}`

/**
 * What a refusal adds when a host reaches the reference only because `sig` is
 * exported from a module other than the entry: often an export meant for this
 * program's own files, which no entry signature shows (#4383). Empty for the
 * entry's own functions, whose export is the host API, and under
 * `--no-strict-exports`, where a host can call a function with no `export` too.
 */
const hostExportHint = (ctx: CheckContext, sig: FunctionSig): string => {
  const program = ctx.program
  if (program.isEntry || !ctx.strictExports) {
    return ""
  }
  const owner = sig.owner
  const name = owner !== null ? ctx.table.typeName(owner.type) : sig.sourceName
  return (
    `; \`${name}\` is exported from ${program.source.path}, which is not the entry, but this build lets a host ` +
    "call every export of this package: drop the `export` if no other file uses it, or move the module into a " +
    "dependency package"
  )
}

/** Whether `type` holds a reference: is one, or an array, nullable, maybe or `Result` of one. */
const holdsFnRef = (table: TypeTable, type: i32): boolean => {
  if (type < 0) {
    return false
  }
  if (table.isFnRef(type)) {
    return true
  }
  if (table.isArray(type) || table.isNullable(type) || table.isMaybe(type)) {
    return holdsFnRef(table, table.refOf(type))
  }
  if (table.isResult(type)) {
    return holdsFnRef(table, table.okOf(type)) || holdsFnRef(table, table.errOf(type))
  }
  return false
}

/**
 * The classes `type` names, directly or through an array, a nullable, a maybe
 * or either arm of a `Result`, added to `into`.
 */
const classesOf = (table: TypeTable, type: i32, into: i32[]): void => {
  if (type < 0) {
    return
  }
  if (table.isArray(type) || table.isNullable(type) || table.isMaybe(type)) {
    classesOf(table, table.refOf(type), into)
  } else if (table.isResult(type)) {
    classesOf(table, table.okOf(type), into)
    classesOf(table, table.errOf(type), into)
  } else if (table.isStruct(type) && into.indexOf(type) < 0) {
    into.push(type)
  }
}

/** Adds to `reached` every class a field of one at `from` or later names, and so on through theirs. */
const closeOverFields = (contexts: CheckContext[], reached: i32[], from: i32): void => {
  let k = from
  while (k >= 0 && k < reached.length) {
    const cls = reached[k]
    for (const ctx of contexts) {
      for (const info of ctx.program.structList) {
        if (info.type === cls) {
          for (const field of info.fields) {
            classesOf(ctx.table, field.type, reached)
          }
        }
      }
    }
    k = k + 1
  }
}

/** The classes a signature with a `hostExportHint` names, and that hint. */
class HintedReach {
  table: TypeTable
  types: i32[]
  why: string

  constructor(table: TypeTable, types: i32[], why: string) {
    this.table = table
    this.types = types
    this.why = why
  }
}

/** The hint of the classes in `reached` before `end` and past the stretch before this one's. */
class HintStretch {
  end: i32
  why: string

  constructor(end: i32, why: string) {
    this.end = end
    this.why = why
  }
}

/** Adds the classes of `reach`, and those their fields reach, to `reached`, and the stretch they fill to `stretches`. */
const reachMore = (
  contexts: CheckContext[],
  reached: i32[],
  reach: HintedReach,
  stretches: HintStretch[]
): void => {
  const from = reached.length
  for (const type of reach.types) {
    classesOf(reach.table, type, reached)
  }
  closeOverFields(contexts, reached, from)
  stretches.push(new HintStretch(reached.length, reach.why))
}

/** The hint of the class at `at` in `reached`, whose first `own` a signature with no hint reaches. */
const hintAt = (own: i32, stretches: HintStretch[], at: i32): string => {
  if (at >= own) {
    for (const stretch of stretches) {
      if (at < stretch.end) {
        return stretch.why
      }
    }
  }
  return ""
}

/** The parameter list of a function, method, arrow or constructor declaration. */
const paramList = (decl: Node): Node | null => {
  if (decl.kind === NodeKind.Constructor) {
    return decl.children[0]
  }
  return decl.children.length > 1 ? decl.children[1] : null
}

/**
 * Refuses each module `nish c-import` wrote for a target whose plain `char`
 * has the other signedness (`src/tools/c-import/model.ts`).
 */
const refuseCharSign = (contexts: CheckContext[], mode: BuildMode): void => {
  if (mode.charSign.length === 0) {
    return
  }
  for (const ctx of contexts) {
    const source = ctx.program.source
    const start = otherCharSignAt(source.text, mode.charSign)
    if (start >= 0) {
      const end = recordedEnd(source.text, start)
      ctx.sink.report(source, start, end, charSignMessage(source.text.slice(start, end), mode.charSign))
    }
  }
}

/** Bytes of a pointer on every Windows target. */
const WINDOWS_POINTER: i32 = 8

/**
 * Checks each marked C layout again with the offsets Windows gives it, where a
 * bitfield can push a later field past the size the class states, or onto a
 * pointer. Both would write outside the field, so the build stops. Then, with
 * every class laid out again, so does an address C is lent that Windows alone
 * misaligns.
 */
const refuseWindowsLayouts = (contexts: CheckContext[], mode: BuildMode): void => {
  if (mode.cAbi !== C_ABI_WIN64) {
    return
  }
  for (const ctx of contexts) {
    for (const info of ctx.program.structList) {
      if (info.byteBody && info.origin === ctx.program.source) {
        relayoutForWindows(ctx.table, info, WINDOWS_POINTER)
        ctx.errored = false
        checkMarkedLayout(ctx, info, WINDOWS_POINTER)
      }
    }
  }
  for (const ctx of contexts) {
    refuseMisalignedLoans(ctx)
  }
}

/**
 * §5.2: no reference crosses into code this compiler did not see. A
 * parameter or return of a function `hostVisible` answers yes for, the entry
 * point among them, or of a `declare function`, and a field of a class reachable from one is
 * refused, since a host could store or pass a tag no dispatcher's set holds.
 * A C header lists every class's layout (WP93 S3), but a host is handed an
 * object only through those signatures, so a class none reaches is not in
 * scope there either. A compile-time
 * function parameter is bound at a call this compiler checked, so it is not
 * in scope. Nor is a store class a `wasm32` entry exports, whose `Rt` holds
 * references: the page reaches it only through exports that pass numbers and
 * strings (WP97 S12), and every other way to export an `Rt` is refused here.
 * Neither is a `declare function`'s callback parameter, which
 * C is given an address for (WP66 S6).
 *
 * It is the pass that knows both the whole program and the build's target, so
 * it also refuses a `c-import` module written for the other plain `char`, and
 * a C layout that Windows places differently and that no longer holds, a
 * fixed-arity declaration of a C function another module declares variadic,
 * and an argument of the wrong width for a `%ld`.
 *
 * A field is refused where it is declared, which need not be where a host
 * reaches its class, so its hint is that of a signature that reaches it. The
 * classes a signature without a hint reaches are settled first, and get none:
 * one the entry hands out is the host's whatever another module's export does.
 */
export const refuseHostReferences = (contexts: CheckContext[], mode: BuildMode): void => {
  refuseCharSign(contexts, mode)
  refuseWindowsLayouts(contexts, mode)
  refuseVariadics(contexts, mode)
  const reached: i32[] = []
  const hinted: HintedReach[] = []
  for (const ctx of contexts) {
    const program = ctx.program
    const table = ctx.table
    // A dependency's export, `std/`'s included, is an export to Nish code, not
    // to a host: the C ABI is the root package's (`src/interop/abi.ts`), so a
    // `Map<K, F>`'s `set` is no door a host can call (WP51 stage 2).
    const rootPackage = program.packageName === ROOT_PACKAGE
    for (const sig of program.functions) {
      const owner = sig.owner
      const exported = owner !== null ? owner.exported : sig.exported
      const main = program.entryMain
      const entry = program.isEntry && main !== null && sig === main
      if (
        !sig.definedIn(program.source) ||
        sig.isDispatcher() ||
        sig.compileTimeOnly() ||
        (!sig.foreign() && (!rootPackage || !hostVisible(mode, exported, entry)))
      ) {
        continue
      }
      const why = hostExportHint(ctx, sig)
      const into: i32[] = why === "" ? reached : []
      const params = paramList(sig.decl)
      let i = 0
      while (i < sig.paramTypes.length) {
        if (!sig.isCompileTime(i)) {
          const at = params !== null && i < params.children.length ? params.children[i] : sig.decl
          // A `declare function`'s function-typed parameter is a C function
          // pointer, given an address and never a tag (WP66 S6).
          const callback = sig.foreign() && table.isCallback(sig.paramTypes[i])
          if (!callback && holdsFnRef(table, sig.paramTypes[i])) {
            ctx.error(
              at,
              hostReferenceMessage(`Parameter \`${sig.paramNames[i]}\` of \`${sig.sourceName}\``, why)
            )
          }
          // WP60 S2: a `Dyn<I>`'s tag is this program's numbering too.
          if (table.hasDyn) {
            rejectDynAcrossAbi(
              ctx,
              sig.paramTypes[i],
              `Parameter \`${sig.paramNames[i]}\` of \`${sig.sourceName}\``,
              at
            )
          }
          classesOf(table, sig.paramTypes[i], into)
        }
        i = i + 1
      }
      const returnAt =
        sig.decl.kind !== NodeKind.Constructor && sig.decl.children.length > 2
          ? sig.decl.children[2]
          : sig.decl
      if (holdsFnRef(table, sig.returnType)) {
        ctx.error(returnAt, hostReferenceMessage(`The return type of \`${sig.sourceName}\``, why))
      }
      if (table.hasDyn) {
        rejectDynAcrossAbi(ctx, sig.returnType, `The return of \`${sig.sourceName}\``, returnAt)
      }
      classesOf(table, sig.returnType, into)
      if (why !== "" && into.length > 0) {
        hinted.push(new HintedReach(table, into, why))
      }
    }
  }
  // The classes those signatures reach, and the classes their fields reach.
  closeOverFields(contexts, reached, 0)
  const own = reached.length
  const stretches: HintStretch[] = []
  for (const reach of hinted) {
    reachMore(contexts, reached, reach, stretches)
  }
  for (const ctx of contexts) {
    for (const info of ctx.program.structList) {
      const at = reached.indexOf(info.type)
      if (info.origin !== ctx.program.source || at < 0) {
        continue
      }
      for (const field of info.fields) {
        if (holdsFnRef(ctx.table, field.type)) {
          ctx.error(
            fieldNode(info, field.name),
            hostReferenceMessage(`Field \`${field.name}\` of \`${info.name}\``, hintAt(own, stretches, at))
          )
        }
      }
    }
  }
}

/** The declaration of field `name` in `info`'s class, or the class when none is written. */
const fieldNode = (info: StructInfo, name: string): Node => {
  const decl = info.decl
  if (decl.kind === NodeKind.Class && decl.children.length > 3) {
    for (const member of decl.children[3].children) {
      if (member.kind === NodeKind.Field && member.children[0].text === name) {
        return member
      }
    }
  }
  return decl
}

/** How a member came into a call's set, after "reaches `h`". */
const reachText = (via: string): string =>
  via !== "" ? `through ${via}` : "through a value whose functions this compiler cannot follow"

/**
 * The escape-join refusal (§2.2): a call through `shown` whose set holds
 * `keeper`, which keeps its parameter `param`, and `other`, which does not.
 */
export const escapeJoinMessage = (
  shown: string,
  keeper: string,
  other: string,
  param: string,
  passedTo: string,
  via: string
): string =>
  `this call through \`${shown}\` can reach \`${keeper}\`, which ${keepText(param, passedTo)}, and ` +
  `\`${other}\`, which does not, so every call here would allocate \`${param}\` in the arena; ` +
  `\`${keeper}\` reaches \`${shown}\` ${reachText(via)}: call \`${keeper}\` directly, or store it where ` +
  `\`${shown}\` does not read`

/**
 * What the keeper does with `param`: keeps it, or, when its only escape is
 * being handed to `passedTo` (a parameter of a kind escape analysis does not
 * follow into a callee, such as a string), says so rather than claim a keep.
 */
export const keepText = (param: string, passedTo: string): string =>
  passedTo !== ""
    ? `passes \`${param}\` to \`${passedTo}\`, which this compiler counts as keeping it`
    : `keeps \`${param}\``

/** The warning for a call whose set passes eight members (§2.2), naming the stores that widened it. */
export const wideSetMessage = (shown: string, count: i32, vias: string[]): string => {
  const seen = new StringSet()
  const named: string[] = []
  let wide = false
  for (const via of vias) {
    if (via === "") {
      wide = true
    } else if (seen.add(via)) {
      named.push(via)
    }
  }
  if (wide) {
    named.push("a value whose functions this compiler cannot follow")
  }
  return (
    `this call through \`${shown}\` can reach ${count} functions, more than eight, so it chooses among ` +
    `them at run time where a direct call would not; they came in through ${named.join(", ")}`
  )
}

/** The size past which a call's set is warned. */
export const WIDE_SET: i32 = 8
