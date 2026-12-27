// WP67 S1: the checker's side of the `Error` base and the `Failure` core.
//
// Every call this file accepts is rewritten in place into a call of a template
// of `std/failure.ts`, imported under a dotted local no declaration can take
// (`Checker.importFailure`), and then checked as that call, as `xs.sort(f)`
// becomes `sort(xs, f)` (`src/checker/arrays.ts`). Nothing below lowers anything: the
// templates are ordinary Nish, so the emitter, the escape pass and the
// attribute pass see ordinary calls.
//
// - `new Error(m)` and `new Error(m, { cause })` call `newError(m, cause)`, or
//   `newErrorText` or `newErrorEnum` for a string or enum cause, which becomes
//   a link with its text as the message.
// - `Failure.internal(c, m)` and `Failure.public(c, m)` call `failureNew`.
// - `Failure.from(e, c, m)`, `e.wrap(c, m)` and `e.wrapPublic(c, m)` call
//   `failureWrap`, or `failureWrapText` or `failureWrapEnum` for a string or
//   enum `e`.
//
// The arguments the templates take beyond the written ones, whether the
// message is public and the call site, are nodes this file makes with an empty
// span at the call's end: `--emit-ts` writes each of these calls from its own
// arguments (`failureCallRow` in `src/emit-ts/failure.ts`), never from the source span the new nodes do
// not have.

import { CheckContext } from "../../checker/context"
import { checkExpression } from "../../checker/expressions"
import { refuseOnWasm } from "../../checker/builtins"
import { checkGenericCall, checkGenericCallBound } from "../../checker/generics"
import { Node, NodeKind } from "../../syntax/nodes"
import { CheckedProgram, StructInfo, StructKind } from "../../checker/program"
import { coercesTo } from "../../checker/structs"
import {
  ERROR_NEW_LOCAL,
  ERROR_TEXT_LOCAL,
  ERROR_ENUM_LOCAL,
  FAILURE_NEW_LOCAL,
  FAILURE_WRAP_LOCAL,
  FAILURE_WRAP_TEXT_LOCAL,
  FAILURE_WRAP_ENUM_LOCAL,
  FAILURE_SPECIFIER,
  stdModuleName,
  FAILURE_FIND_CAUSE_LOCAL,
  FAILURE_FIND_CAUSE_TEXT_LOCAL,
  FAILURE_HAS_CODE_LOCAL,
  FAILURE_HAS_CODE_TEXT_LOCAL,
  FAILURE_WITH_CONTEXT_LOCAL,
  FAILURE_WITH_TIME_LOCAL,
  FAILURE_CHAIN_LOCAL,
  FAILURE_CHAIN_TEXT_LOCAL,
  FAILURE_CHAIN_ENUM_LOCAL,
  FAILURE_RENDER_LOCAL,
  FAILURE_RENDER_TEXT_LOCAL,
  FAILURE_RENDER_ENUM_LOCAL,
  FAILURE_TO_LOG_JSON_LOCAL,
  FAILURE_TO_PUBLIC_LOCAL,
  FAILURE_TO_PUBLIC_JSON_LOCAL,
  RESULT_CONTEXT_ENUM_LOCAL,
  RESULT_CONTEXT_ENUM_VOID_LOCAL,
  RESULT_CONTEXT_LOCAL,
  RESULT_CONTEXT_TEXT_LOCAL,
  RESULT_CONTEXT_TEXT_VOID_LOCAL,
  RESULT_CONTEXT_VOID_LOCAL,
} from "../../checker/std-modules"
import { Scope } from "../../checker/symbols"
import { R_OK, T_ERROR, T_STRING, T_VOID } from "../../checker/types"

/** What kind of error type a type is: not one, a string or enum, or an `Error` object. */
export enum ErrorKind {
  None = 0,
  Text = 1,
  Object = 2,
}

/**
 * The registry fragment of the one rule this stage adds (`src/diagnostics/codes.ts`): a
 * cause or a `context` receiver whose type is not an error type.
 */
const NOT_ERROR_TYPE: string =
  "is not an error type: an error is a `string`, a string enum, `Error` or a class that `implements Error`"

/** The `Error` interface this module was given by `std/failure.ts`, or `null` where it names its own `Error` or none. */
export const failureError = (ctx: CheckContext): StructInfo | null => {
  const imp = ctx.program.importNamed("Error")
  return imp !== null && imp.specifier === FAILURE_SPECIFIER ? imp.struct : null
}

/** Whether `Failure` in this module is `std/failure.ts`'s class template, unshadowed by a local of `scope`. */
const namesFailure = (ctx: CheckContext, receiver: Node, scope: Scope): boolean => {
  if (
    ctx.program.isFailure() ||
    receiver.kind !== NodeKind.Ident ||
    receiver.text !== "Failure" ||
    scope.lookup("Failure") !== null
  ) {
    return false
  }
  const template = ctx.program.structTemplate("Failure")
  return template !== null && template.home.program.isFailure()
}

/** Whether the `new` at `expr` is `new Failure(...)` of `std/failure.ts`'s `Failure`, which is refused. */
export const isNewFailure = (ctx: CheckContext, expr: Node, scope: Scope): boolean =>
  namesFailure(ctx, expr.children[0], scope)

/** The refusal of `new Failure(...)`: a head is built by a factory, which records its call site. */
export const newFailureMessage = (): string =>
  "`new Failure(...)` is not how a `Failure` is built: write `Failure.internal(code, message)`, `Failure.public(code, message)` or `Failure.from(e, code, message)`, which record the call site"

/** The refusal of an object literal or spread typed as the error type `name`. */
export const errorLiteralMessage = (name: string): string =>
  `\`${name}\` is an error type, and an error is built by \`new\`, by \`new Error(message)\` or by a \`Failure\` factory, never by an object literal or spread: under Node a literal is a plain object, not an \`Error\`, and has no stack`

/** Which kind of error type `type` is (`ErrorKind.Text`, `ErrorKind.Object`), or `ErrorKind.None`. */
export const errorKind = (ctx: CheckContext, type: i32): ErrorKind => {
  // Only a string enum has a text (`String(member)`); a numeric one has none.
  if (type === T_STRING || ctx.table.enumStrings(type) !== null) {
    return ErrorKind.Text
  }
  const error = failureError(ctx)
  if (error === null || !ctx.table.isStruct(type) || ctx.table.isNullable(type)) {
    return ErrorKind.None
  }
  return type === error.type || coercesTo(ctx, type, error.type) ? ErrorKind.Object : ErrorKind.None
}

/** Whether `info` is `std/failure.ts`'s own `Error` interface, whichever module asks. */
const isFailureError = (info: StructInfo): boolean =>
  info.instance === null &&
  info.name === "Error" &&
  info.origin.dependency === "" &&
  info.origin.path === stdModuleName(FAILURE_SPECIFIER)

/** Whether `info` is `std/failure.ts`'s `Error` or lists it, directly or through an interface it lists, in `implements`. */
const reachesFailureError = (info: StructInfo, depth: i32): boolean => {
  if (isFailureError(info)) {
    return true
  }
  if (depth > 8) {
    return false
  }
  for (const iface of info.implementsInfos) {
    if (reachesFailureError(iface, depth + 1)) {
      return true
    }
  }
  return false
}

/**
 * Whether `type` is an error type in the sense of `errorKind`, or a class
 * that implements `std/failure.ts`'s `Error` in a module that never names
 * `Error` and so was given no import of it (a `SqliteError` read off a
 * `Result` from `std/sqlite.ts`): the guard against a dropped cause holds
 * of either, since each carries a chain.
 */
export const carriesChain = (ctx: CheckContext, type: i32): boolean => {
  if (errorKind(ctx, type) !== ErrorKind.None) {
    return true
  }
  if (!ctx.table.isStruct(type) || ctx.table.isNullable(type)) {
    return false
  }
  const info = ctx.program.structByType(type)
  return info !== null && reachesFailureError(info, 0)
}

/** The refusal of a value of type `type` where an error is wanted; `what` names the place. */
const notErrorMessage = (ctx: CheckContext, what: string, type: i32): string =>
  `${what} \`${ctx.table.typeName(type)}\` ${NOT_ERROR_TYPE}`

/** A node of the call `at` that no source text spells: a `true`, `false`, `null` or string argument. */
const madeNode = (program: CheckedProgram, at: Node, kind: NodeKind, text: string): Node =>
  program.newNode(kind, at.end, at.end, text, none())

const none = (): Node[] => []

/** A failure's `location`: the module's machine-free path (`CheckContext.sitePath`), and the line and column of `at`. */
const siteOf = (ctx: CheckContext, at: Node): string => {
  const source = ctx.program.source
  return `${ctx.sitePath}:${source.lineOf(at.start)}:${source.columnOf(at.start)}`
}

/** Whether the `new` at `expr` is `new Error(...)` of the `Error` this module was given. */
export const isNewError = (ctx: CheckContext, expr: Node): boolean => {
  const callee = expr.children[0]
  if (callee.kind !== NodeKind.Ident || callee.text !== "Error") {
    return false
  }
  return failureError(ctx) !== null
}

/**
 * `new Error(message)` and `new Error(message, { cause })`, turned into the
 * call `newError(message, cause)` or `newErrorText(message, cause)` in place.
 */
export const checkNewError = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const callee = expr.children[0]
  const args = expr.children[2]
  if (expr.children[1].children.length > 0) {
    return ctx.errorType(expr.children[1], "`new Error` takes no type arguments")
  }
  if (args.children.length === 0 || args.children.length > 2) {
    return ctx.errorType(
      expr,
      "`new Error` takes a message and, optionally, `{ cause }`: write `new Error(message)` or `new Error(message, { cause: e })`"
    )
  }
  const program = ctx.program
  let cause = madeNode(program, expr, NodeKind.Null, "")
  let local = ERROR_NEW_LOCAL
  if (args.children.length === 2) {
    const options = args.children[1]
    if (
      options.kind !== NodeKind.Object ||
      options.children.length !== 1 ||
      options.children[0].kind !== NodeKind.Property ||
      options.children[0].text !== "cause"
    ) {
      return ctx.errorType(
        options,
        "`new Error`'s options are `{ cause }` alone: write `new Error(message, { cause: e })`"
      )
    }
    cause = options.children[0].children[0]
    const type = checkExpression(ctx, cause, scope, -1)
    if (type === T_ERROR) {
      return T_ERROR
    }
    local = causeLocal(ctx, type, true)
    if (local === "") {
      return ctx.errorType(cause, notErrorMessage(ctx, "The cause", type))
    }
  }
  const name = new Node(NodeKind.Ident, callee.start, callee.end)
  name.id = callee.id
  name.text = local
  args.children = [args.children[0], cause]
  program.grewNodes()
  expr.kind = NodeKind.Call
  expr.children = [name, args]
  return callTemplate(ctx, expr, local, scope)
}

/** Check the rewritten `call` as a call of the function or template imported under `local`. */
const callTemplate = (ctx: CheckContext, call: Node, local: string, scope: Scope): i32 => {
  // The rewrite gave the receiver and the arguments a new parent, so the links
  // are taken again after checking: escape analysis reads from them where each
  // goes, and the answer can hold the receiver (as its `cause`) or be it (#2702).
  ctx.program.gathered = true
  const template = ctx.template(local)
  // `newError` is the one target that is not generic: an imported function,
  // which the call's ordinary path binds by its local.
  return template === null
    ? checkExpression(ctx, call, scope, -1)
    : checkGenericCall(ctx, call, template, scope)
}

/** Whether the `Failure` code argument `code`'s type is a string enum or `string`, refusing it if not. */
const checkCode = (ctx: CheckContext, code: Node, scope: Scope): boolean => {
  const type = checkExpression(ctx, code, scope, -1)
  if (type === T_ERROR) {
    return false
  }
  if (type !== T_STRING && ctx.table.enumStrings(type) === null) {
    ctx.errorType(
      code,
      `A \`Failure\`'s code is a string enum member or a \`string\`, not \`${ctx.table.typeName(type)}\``
    )
    return false
  }
  return true
}

/**
 * Whether `expr` is `Failure.internal(...)`, `Failure.public(...)` or
 * `Failure.from(...)` of `std/failure.ts`'s `Failure`, which
 * `checkFailureStatic` checks.
 */
export const isFailureStatic = (ctx: CheckContext, expr: Node, scope: Scope): boolean => {
  const callee = expr.children[0]
  return callee.kind === NodeKind.Member && namesFailure(ctx, callee.children[0], scope)
}

/** `Failure.internal(c, m)`, `Failure.public(c, m)` and `Failure.from(e, c, m)`, rewritten and checked. */
export const checkFailureStatic = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const access = expr.children[0]
  const args = expr.children[1]
  const method = access.text
  if (method === "internal" || method === "public") {
    if (args.children.length !== 2) {
      return ctx.errorType(expr, `\`Failure.${method}\` takes a code and a message`)
    }
    if (!checkCode(ctx, args.children[0], scope)) {
      return T_ERROR
    }
    return rewrite(
      ctx,
      expr,
      access,
      FAILURE_NEW_LOCAL,
      [args.children[0], args.children[1]],
      method === "public",
      scope
    )
  }
  if (method === "from") {
    if (args.children.length !== 3) {
      return ctx.errorType(expr, "`Failure.from` takes the error it wraps, a code and a message")
    }
    return wrapCall(ctx, expr, access, args.children[0], args.children[1], args.children[2], false, scope)
  }
  return ctx.errorType(
    access,
    `\`Failure\` has no static \`${method}\`: build one with \`Failure.internal\`, \`Failure.public\` or \`Failure.from\``
  )
}

/**
 * Whether `expr`, a method call on a value of type `receiver`, is
 * `e.wrap(c, m)` or `e.wrapPublic(c, m)` on an error type with no method of
 * that name of its own.
 */
export const isWrapCall = (ctx: CheckContext, expr: Node, receiver: i32): boolean => {
  const access = expr.children[0]
  if (access.text !== "wrap" && access.text !== "wrapPublic") {
    return false
  }
  if (ctx.table.isStruct(receiver)) {
    const info = ctx.program.structByType(receiver)
    if (info !== null && (info.method(access.text) !== null || info.methodTemplate(access.text) !== null)) {
      return false
    }
  }
  return errorKind(ctx, receiver) !== ErrorKind.None
}

/** `e.wrap(c, m)` and `e.wrapPublic(c, m)`, rewritten and checked. */
export const checkWrapCall = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const access = expr.children[0]
  const args = expr.children[1]
  if (args.children.length !== 2) {
    return ctx.errorType(expr, `\`${access.text}\` takes a code and a message`)
  }
  return wrapCall(
    ctx,
    expr,
    access,
    access.children[0],
    args.children[0],
    args.children[1],
    access.text === "wrapPublic",
    scope
  )
}

/** A new head with code `code` and message `message` whose cause is `cause`. */
const wrapCall = (
  ctx: CheckContext,
  expr: Node,
  access: Node,
  cause: Node,
  code: Node,
  message: Node,
  shown: boolean,
  scope: Scope
): i32 => {
  const type = checkExpression(ctx, cause, scope, -1)
  if (type === T_ERROR) {
    return T_ERROR
  }
  const local = causeLocal(ctx, type, false)
  if (local === "") {
    return ctx.errorType(cause, notErrorMessage(ctx, "The cause", type))
  }
  if (!checkCode(ctx, code, scope)) {
    return T_ERROR
  }
  return rewrite(ctx, expr, access, local, [cause, code, message], shown, scope)
}

/**
 * The template a cause of type `type` is handed to: `text` for a string or
 * enum error, `object` for an `Error` object, and the empty string for a type
 * that is no error. The cause goes as it is written either way, so the
 * rewritten call has one shape whatever the cause's type
 * (`retargetFailure`).
 */
const causeLocal = (ctx: CheckContext, type: i32, error: boolean): string => {
  const kind = errorKind(ctx, type)
  if (kind === ErrorKind.None) {
    return ""
  }
  if (kind === ErrorKind.Text && type === T_STRING) {
    return error ? ERROR_TEXT_LOCAL : FAILURE_WRAP_TEXT_LOCAL
  }
  if (kind === ErrorKind.Text) {
    return error ? ERROR_ENUM_LOCAL : FAILURE_WRAP_ENUM_LOCAL
  }
  return error ? ERROR_NEW_LOCAL : FAILURE_WRAP_LOCAL
}

/** Whether `local` is one of `new Error`'s templates, against a wrap's. */
const isErrorLocal = (local: string): boolean =>
  local === ERROR_NEW_LOCAL || local === ERROR_TEXT_LOCAL || local === ERROR_ENUM_LOCAL

/**
 * `expr` rewritten in place into the call of the template under `local` with
 * `written`, then whether the message is public and the call site.
 */
const rewrite = (
  ctx: CheckContext,
  expr: Node,
  access: Node,
  local: string,
  written: Node[],
  shown: boolean,
  scope: Scope
): i32 => {
  const program = ctx.program
  const name = new Node(NodeKind.Ident, access.start, access.end)
  name.id = access.id
  name.text = local
  const args = expr.children[1]
  const moved: Node[] = []
  for (const arg of written) {
    moved.push(arg)
  }
  moved.push(madeNode(program, expr, shown ? NodeKind.True : NodeKind.False, ""))
  moved.push(madeNode(program, expr, NodeKind.String, siteOf(ctx, expr)))
  program.grewNodes()
  // The arguments may now begin with the receiver, so their span does too
  // (`checkAsTemplateCall` in `src/checker/arrays.ts`).
  if (written.length > 0 && written[0].start < args.start) {
    args.start = written[0].start
  }
  args.children = moved
  expr.children[0] = name
  return callTemplate(ctx, expr, local, scope)
}

/**
 * `return r` in `std/failure.ts`, where `r` is narrowed to its Ok arm and the
 * function answers a `Result` with the same Ok type and another error: the
 * `context` bodies hand an Ok through rather than build a new one (#2702).
 * The emitter retypes the pointer, or rebuilds the Ok where the two layouts
 * differ (`retypeOkResult`).
 */
export const handsOkThrough = (ctx: CheckContext, value: Node, got: i32, want: i32): boolean => {
  const table = ctx.table
  return (
    ctx.program.isFailure() &&
    value.kind === NodeKind.Ident &&
    table.isResult(got) &&
    table.isResult(want) &&
    table.stateOf(got) === R_OK &&
    table.okOf(got) === table.okOf(want)
  )
}

/**
 * `r.context(message)` and `r.context(code, message)` on a `Result` of type
 * `receiver`: the call of `resultContext` (or its text, enum or void form) with the
 * receiver first, `FailureCode.Internal` where no code is written, then
 * `false` for the message's visibility and the call site.
 */
export const checkResultContext = (ctx: CheckContext, call: Node, receiver: i32, scope: Scope): i32 => {
  const access = call.children[0]
  const args = call.children[1]
  if (args.children.length !== 1 && args.children.length !== 2) {
    return ctx.errorType(call, "`context` takes a message, or a code and a message")
  }
  const local = contextLocal(ctx, receiver)
  if (local === "") {
    return ctx.errorType(access.children[0], notErrorMessage(ctx, "The error", ctx.table.errOf(receiver)))
  }
  const program = ctx.program
  let code = args.children[0]
  if (args.children.length === 1) {
    const enumName = program.newNode(NodeKind.Ident, call.end, call.end, program.failureCodeLocal, none())
    code = program.newNode(NodeKind.Member, call.end, call.end, "Internal", [enumName])
  } else if (!checkCode(ctx, code, scope)) {
    return T_ERROR
  }
  const message = args.children[args.children.length - 1]
  return rewrite(ctx, call, access, local, [access.children[0], code, message], false, scope)
}

/**
 * The template `r.context(...)` on a `Result` of type `receiver` calls, or the
 * empty string where its error is no error type. A `Result<void, E>` has no
 * value for the template to hand through, so it has templates of its own.
 */
const contextLocal = (ctx: CheckContext, receiver: i32): string => {
  const error = ctx.table.errOf(receiver)
  const kind = errorKind(ctx, error)
  const empty = ctx.table.okOf(receiver) === T_VOID
  if (kind === ErrorKind.None) {
    return ""
  }
  if (kind === ErrorKind.Text && error === T_STRING) {
    return empty ? RESULT_CONTEXT_TEXT_VOID_LOCAL : RESULT_CONTEXT_TEXT_LOCAL
  }
  if (kind === ErrorKind.Text) {
    return empty ? RESULT_CONTEXT_ENUM_VOID_LOCAL : RESULT_CONTEXT_ENUM_LOCAL
  }
  return empty ? RESULT_CONTEXT_VOID_LOCAL : RESULT_CONTEXT_LOCAL
}

/**
 * Whether `callee` is a call the checker already rewrote whose template
 * depends on a type: a `new Error` with a cause, a wrap or an `r.context`.
 * Its dotted local is a name no source text can spell.
 */
export const isRetargetable = (callee: Node): boolean => {
  if (callee.kind !== NodeKind.Ident) {
    return false
  }
  const local = callee.text
  return (
    isErrorLocal(local) ||
    local === FAILURE_NEW_LOCAL ||
    local === FAILURE_WRAP_LOCAL ||
    local === FAILURE_WRAP_TEXT_LOCAL ||
    local === FAILURE_WRAP_ENUM_LOCAL ||
    local === FAILURE_HAS_CODE_LOCAL ||
    local === FAILURE_HAS_CODE_TEXT_LOCAL ||
    renderOf(local) !== "" ||
    isContextLocal(local)
  )
}

const isContextLocal = (local: string): boolean =>
  local === RESULT_CONTEXT_LOCAL ||
  local === RESULT_CONTEXT_VOID_LOCAL ||
  local === RESULT_CONTEXT_TEXT_LOCAL ||
  local === RESULT_CONTEXT_TEXT_VOID_LOCAL ||
  local === RESULT_CONTEXT_ENUM_LOCAL ||
  local === RESULT_CONTEXT_ENUM_VOID_LOCAL

/**
 * A rewritten `call` checked again: one generic body is one AST checked once
 * per instantiation, and the rewrite is made in place by the first, so each
 * later one picks its template again from its own cause's type and checks its
 * own code's type, which a type parameter makes differ per instance. Whether
 * the call may go on to be checked as the call it now names; `false` once a
 * refusal is reported.
 */
export const retargetFailure = (ctx: CheckContext, call: Node, scope: Scope): boolean => {
  const callee = call.children[0]
  const args = call.children[1]
  const local = callee.text
  if (local === FAILURE_NEW_LOCAL) {
    return checkCode(ctx, args.children[0], scope)
  }
  if (local === FAILURE_HAS_CODE_LOCAL || local === FAILURE_HAS_CODE_TEXT_LOCAL) {
    const head = checkExpression(ctx, args.children[0], scope, -1)
    if (head === T_ERROR) {
      return false
    }
    const kind = errorKind(ctx, head)
    if (kind === ErrorKind.None) {
      ctx.errorType(args.children[0], notErrorMessage(ctx, "The error", head))
      return false
    }
    callee.text = kind === ErrorKind.Object ? FAILURE_HAS_CODE_LOCAL : FAILURE_HAS_CODE_TEXT_LOCAL
    return true
  }
  const render = renderOf(local)
  if (render !== "") {
    const head = checkExpression(ctx, args.children[0], scope, -1)
    if (head === T_ERROR) {
      return false
    }
    const kind = errorKind(ctx, head)
    if (kind === ErrorKind.None) {
      ctx.errorType(args.children[0], notErrorMessage(ctx, "The error", head))
      return false
    }
    callee.text = renderLocal(render, kind, head)
    return true
  }
  let next = ""
  let at = args.children[0]
  if (isErrorLocal(local)) {
    at = args.children[1]
    // `new Error(message)`: the `null` the checker made spans nothing.
    if (at.kind === NodeKind.Null && at.start === at.end) {
      return true
    }
  }
  const type = checkExpression(ctx, at, scope, -1)
  if (type === T_ERROR) {
    return false
  }
  if (isContextLocal(local)) {
    if (!ctx.table.isResult(type)) {
      ctx.errorType(at, `\`context\` is a method of a \`Result\`, not of \`${ctx.table.typeName(type)}\``)
      return false
    }
    next = contextLocal(ctx, type)
    if (next === "") {
      ctx.errorType(at, notErrorMessage(ctx, "The error", ctx.table.errOf(type)))
      return false
    }
  } else {
    next = causeLocal(ctx, type, isErrorLocal(local))
    if (next === "") {
      ctx.errorType(at, notErrorMessage(ctx, "The cause", type))
      return false
    }
  }
  callee.text = next
  // `new Error` takes no code; a wrap and a `context` take theirs second.
  return isErrorLocal(local) || checkCode(ctx, args.children[1], scope)
}

// ---- The queries (WP67 S2) ------------------------------------------------------------
//
// `e.withContext(key, value)` and `e.withTime()` on a `Failure`, and
// `e.hasCode(code)` on any error type, are rewritten as a wrap is, with the
// receiver first and no visibility or site after it: none of them builds a
// failure of its own. `findCause(e)` is a free function whose class comes
// from the declared type at its use, handed to its template as `C`.

/** The `Failure` instantiation `type` is, or `null`. */
const failureInstanceOf = (ctx: CheckContext, type: i32): StructInfo | null => {
  if (!ctx.table.isStruct(type) || ctx.table.isNullable(type)) {
    return null
  }
  const info = ctx.program.structByType(type)
  return info !== null && isFailureInstance(info) ? info : null
}

/**
 * Whether `expr`, a method call on a value of type `receiver`, is one of the
 * queries: `withContext` or `withTime` on a `Failure`, or `hasCode` on an
 * error type with no method of that name of its own.
 */
export const isFailureQuery = (ctx: CheckContext, expr: Node, receiver: i32): boolean => {
  const name = expr.children[0].text
  if (name === "withContext" || name === "withTime" || isRenderMethod(name)) {
    return failureInstanceOf(ctx, receiver) !== null
  }
  if (name !== "hasCode") {
    return false
  }
  if (ctx.table.isStruct(receiver)) {
    const info = ctx.program.structByType(receiver)
    if (info !== null && (info.method(name) !== null || info.methodTemplate(name) !== null)) {
      return false
    }
  }
  return errorKind(ctx, receiver) !== ErrorKind.None
}

/** `e.withContext(key, value)`, `e.withTime()` and `e.hasCode(code)`, rewritten and checked. */
export const checkFailureQuery = (ctx: CheckContext, expr: Node, receiver: i32, scope: Scope): i32 => {
  const access = expr.children[0]
  const args = expr.children[1].children
  const head = access.children[0]
  if (access.text === "withContext") {
    if (args.length !== 2) {
      return ctx.errorType(
        expr,
        "`withContext` is a query of an error, called as `e.withContext(key, value)`"
      )
    }
    return query(ctx, expr, access, FAILURE_WITH_CONTEXT_LOCAL, [head, args[0], args[1]], scope)
  }
  if (access.text === "withTime") {
    if (args.length > 0) {
      return ctx.errorType(expr, "`withTime` is a query of an error, called as `e.withTime()`")
    }
    // `Date.now()` is the stamp, and a wasm32 build has no clock to read.
    if (refuseOnWasm(ctx, access, "withTime")) {
      return T_ERROR
    }
    return query(ctx, expr, access, FAILURE_WITH_TIME_LOCAL, [head], scope)
  }
  if (isRenderMethod(access.text)) {
    if (args.length > 0) {
      return ctx.errorType(
        expr,
        `\`${access.text}\` is a query of an error, called as \`e.${access.text}()\``
      )
    }
    return query(ctx, expr, access, renderMethodLocal(access.text), [head], scope)
  }
  if (args.length !== 1) {
    return ctx.errorType(expr, "`hasCode` is a query of an error, called as `e.hasCode(code)`")
  }
  const local =
    errorKind(ctx, receiver) === ErrorKind.Object ? FAILURE_HAS_CODE_LOCAL : FAILURE_HAS_CODE_TEXT_LOCAL
  return query(ctx, expr, access, local, [head, args[0]], scope)
}

/** `expr` rewritten in place into the call of the template under `local` with `written`. */
const query = (
  ctx: CheckContext,
  expr: Node,
  access: Node,
  local: string,
  written: Node[],
  scope: Scope
): i32 => {
  const name = new Node(NodeKind.Ident, access.start, access.end)
  name.id = access.id
  name.text = local
  const args = expr.children[1]
  if (written[0].start < args.start) {
    args.start = written[0].start
  }
  args.children = written
  expr.children[0] = name
  return callTemplate(ctx, expr, local, scope)
}

/**
 * Whether the call `expr` is `findCause(e)`: a written `findCause` no
 * declaration of the module takes, in a module given `Error`, or a call
 * already rewritten to its template, in a generic body checked again.
 */
export const isFindCause = (ctx: CheckContext, expr: Node, scope: Scope): boolean => {
  const callee = expr.children[0]
  if (callee.kind !== NodeKind.Ident) {
    return false
  }
  const name = callee.text
  if (name === FAILURE_FIND_CAUSE_LOCAL || name === FAILURE_FIND_CAUSE_TEXT_LOCAL) {
    return true
  }
  return name === "findCause" && isFreeQuery(ctx, name, scope)
}

/**
 * Whether the written callee `name` is the built-in query: the module was
 * given `Error`, and no declaration of the module takes the name.
 */
const isFreeQuery = (ctx: CheckContext, name: string, scope: Scope): boolean =>
  failureError(ctx) !== null &&
  scope.lookup(name) === null &&
  !ctx.capturesOuter(name) &&
  ctx.functionBindings.get(name) === null &&
  ctx.template(name) === null &&
  ctx.signature(name) === null

/** The rule `findCause` breaks when its class cannot be read from its use. */
const FIND_CAUSE_RULE: string =
  "`findCause` takes the class it looks for from the declared type at its use, and that class implements `Error`: write `const c: DbError | null = findCause(e)`"

/**
 * `findCause(e)` where the declared type `want` is `C | null`: the call of
 * `failureFindCause(e, null)` with `C` bound, or `failureFindCauseText` for a
 * string or enum `e`, which has no link to find.
 */
export const checkFindCause = (ctx: CheckContext, expr: Node, scope: Scope, want: i32): i32 => {
  const callee = expr.children[0]
  const args = expr.children[1]
  const rewritten = callee.text !== "findCause"
  if (!rewritten && args.children.length !== 1) {
    return ctx.errorType(expr, "`findCause` is a query of an error, called as `findCause(e)`")
  }
  if (want < 0 || want === T_ERROR) {
    return ctx.errorType(expr, FIND_CAUSE_RULE)
  }
  const cls = ctx.table.stripNull(want)
  const info: StructInfo | null = ctx.table.isStruct(cls) ? ctx.program.structByType(cls) : null
  if (info === null || info.kind !== StructKind.Class || errorKind(ctx, cls) !== ErrorKind.Object) {
    return ctx.errorType(
      expr,
      `\`${ctx.table.typeName(cls)}\` is not a class that implements \`Error\`; ${FIND_CAUSE_RULE}`
    )
  }
  const head = args.children[0]
  const type = checkExpression(ctx, head, scope, -1)
  if (type === T_ERROR) {
    return T_ERROR
  }
  const kind = errorKind(ctx, type)
  if (kind === ErrorKind.None) {
    return ctx.errorType(head, notErrorMessage(ctx, "The error", type))
  }
  const local = kind === ErrorKind.Object ? FAILURE_FIND_CAUSE_LOCAL : FAILURE_FIND_CAUSE_TEXT_LOCAL
  if (!rewritten) {
    args.children = [head, madeNode(ctx.program, expr, NodeKind.Null, "")]
    ctx.program.grewNodes()
    // The answer is a link of `e`, and the arguments changed under it, so the
    // parent links are taken again, as `callTemplate` has them.
    ctx.program.gathered = true
  }
  callee.text = local
  const template = ctx.template(local)
  if (template === null) {
    return ctx.errorType(expr, FIND_CAUSE_RULE)
  }
  return checkGenericCallBound(ctx, expr, template, scope, "C", cls)
}

// ---- Rendering (WP67 S3) -------------------------------------------------------------
//
// `errorChain(e)` and `errorText(e)` are free functions over any error type,
// rewritten as `hasCode` is, to a template per kind of `e`; in a generic body
// checked again `retargetFailure` picks it afresh. `e.toLogJson()`,
// `e.toPublic()` and `e.toPublicJson()` are queries of a `Failure`
// (`checkFailureQuery`).

/** Whether `name` is one of the rendering methods of a `Failure`. */
const isRenderMethod = (name: string): boolean =>
  name === "toLogJson" || name === "toPublic" || name === "toPublicJson"

/** The template local of the `Failure` rendering method `name`. */
const renderMethodLocal = (name: string): string => {
  if (name === "toLogJson") {
    return FAILURE_TO_LOG_JSON_LOCAL
  }
  return name === "toPublic" ? FAILURE_TO_PUBLIC_LOCAL : FAILURE_TO_PUBLIC_JSON_LOCAL
}

/** Which free rendering function the rewritten callee `local` is, `errorChain` or `errorText`, or the empty string. */
const renderOf = (local: string): string => {
  if (
    local === FAILURE_CHAIN_LOCAL ||
    local === FAILURE_CHAIN_TEXT_LOCAL ||
    local === FAILURE_CHAIN_ENUM_LOCAL
  ) {
    return "errorChain"
  }
  if (
    local === FAILURE_RENDER_LOCAL ||
    local === FAILURE_RENDER_TEXT_LOCAL ||
    local === FAILURE_RENDER_ENUM_LOCAL
  ) {
    return "errorText"
  }
  return ""
}

/** The template `render` (`errorChain` or `errorText`) calls for an error of kind `kind` and type `type`. */
const renderLocal = (render: string, kind: ErrorKind, type: i32): string => {
  const chain = render === "errorChain"
  if (kind === ErrorKind.Object) {
    return chain ? FAILURE_CHAIN_LOCAL : FAILURE_RENDER_LOCAL
  }
  if (type === T_STRING) {
    return chain ? FAILURE_CHAIN_TEXT_LOCAL : FAILURE_RENDER_TEXT_LOCAL
  }
  return chain ? FAILURE_CHAIN_ENUM_LOCAL : FAILURE_RENDER_ENUM_LOCAL
}

/**
 * Whether the call `expr` is a written `errorChain(e)` or `errorText(e)`, in
 * a module given `Error`, where no declaration of the module takes the name.
 */
export const isErrorRender = (ctx: CheckContext, expr: Node, scope: Scope): boolean => {
  const callee = expr.children[0]
  if (callee.kind !== NodeKind.Ident) {
    return false
  }
  const name = callee.text
  return (name === "errorChain" || name === "errorText") && isFreeQuery(ctx, name, scope)
}

/** `errorChain(e)` and `errorText(e)`, rewritten to the template for `e`'s kind and checked. */
export const checkErrorRender = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const callee = expr.children[0]
  const args = expr.children[1].children
  const name = callee.text
  if (args.length !== 1) {
    return ctx.errorType(expr, `\`${name}\` is a query of an error, called as \`${name}(e)\``)
  }
  const type = checkExpression(ctx, args[0], scope, -1)
  if (type === T_ERROR) {
    return T_ERROR
  }
  const kind = errorKind(ctx, type)
  if (kind === ErrorKind.None) {
    return ctx.errorType(args[0], notErrorMessage(ctx, "The error", type))
  }
  const local = renderLocal(name, kind, type)
  callee.text = local
  return callTemplate(ctx, expr, local, scope)
}

// ---- The class tag (WP67 S2) ----------------------------------------------------------

/** Whether `iface` is `std/failure.ts`'s `Error`, seen from `ctx`'s module or from that file itself. */
const isStdError = (ctx: CheckContext, iface: StructInfo): boolean => {
  const error = failureError(ctx)
  if (error !== null) {
    return iface === error
  }
  return ctx.program.isFailure() && iface.instance === null && iface.name === "Error"
}

/** Whether the class `info` lists `std/failure.ts`'s `Error` in its `implements` clause. */
const implementsStdError = (ctx: CheckContext, info: StructInfo): boolean => {
  for (const iface of info.implementsInfos) {
    if (isStdError(ctx, iface)) {
      return true
    }
  }
  return false
}

/** Whether `info` is an instantiation of `std/failure.ts`'s `Failure<C>`, the one generic error class. */
const isFailureInstance = (info: StructInfo): boolean => {
  const instance = info.instance
  return (
    instance !== null &&
    instance.template.sourceName === "Failure" &&
    instance.template.home.program.isFailure()
  )
}

/** The refusal of an error class's `name` given any value but its own name's literal, or assigned. */
export const errorTagMessage = (cls: string, name: string): string =>
  `\`${cls}.name\` is the class tag of an error class: it is initialised where it is declared to the class's own name, \`"${name}"\`, and assigned nowhere else, constructors included`

/**
 * The text a non-generic error class's tag holds: its own name, except that
 * `std/failure.ts`'s `PlainError`, what `new Error(m)` builds, is named
 * `Error` as JavaScript names it.
 * @param ctx The checker context.
 * @param info The error class.
 * @returns The text its `name` must be initialised to.
 */
const tagText = (ctx: CheckContext, info: StructInfo): string =>
  ctx.program.isFailure() && info.name === "PlainError" ? "Error" : info.name

/**
 * Mark the `name` field of a class that implements `Error` as its class tag,
 * whose `@.errname` constant the emitter stores (`FieldInfo.errorClass`), and
 * refuse the two ways a class could keep a tag that is not its own: a `name`
 * initialised to any other text, and a generic class other than `Failure<C>`,
 * whose instantiations would share one initialiser (docs/wp67-error-causes.md
 * §6). Called once a class's members are collected.
 */
export const markErrorTag = (ctx: CheckContext, info: StructInfo): void => {
  if (!implementsStdError(ctx, info)) {
    return
  }
  const failure = isFailureInstance(info)
  const instance = info.instance
  if (instance !== null && !failure) {
    ctx.error(
      info.decl.children[0],
      `Class \`${instance.template.sourceName}\` is generic and implements \`Error\`: an error class's tag names one class, so \`Failure<C>\` is the only generic error class; declare a class per instantiation instead`
    )
    return
  }
  const field = info.field("name")
  // A class with no `name` is refused by the prefix check (`checkImplements`).
  if (field === null) {
    return
  }
  const name = failure ? "Failure" : tagText(ctx, info)
  const init = field.initializer
  if (init === null || init.kind !== NodeKind.String || init.text !== name) {
    ctx.error(init ?? field.decl, errorTagMessage(failure ? "Failure" : info.name, name))
    return
  }
  field.errorClass = info
}

/**
 * The refusal of a writable `name` in another interface a class implementing
 * `Error` lists: a write through that view would put another class's tag in
 * the slot (docs/wp67-error-causes.md §6). `null` when `iface` is no such
 * interface for `cls`.
 */
export const writableNameMessage = (ctx: CheckContext, cls: StructInfo, iface: StructInfo): string | null => {
  if (isStdError(ctx, iface) || !implementsStdError(ctx, cls)) {
    return null
  }
  const field = iface.field("name")
  if (field === null || field.readonly) {
    return null
  }
  return `Class \`${ctx.table.typeName(cls.type)}\` implements \`Error\` and \`${ctx.table.typeName(iface.type)}\`, whose \`name\` is not \`readonly\`: an error class's \`name\` is its tag, so every interface it implements declares \`readonly name\``
}
