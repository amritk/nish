// `Result<T, E>` for stage1 (stage0's `src/checker/result.ts`, WP16): the type, the
// three rules that make an error impossible to ignore, and the layout the
// emitter shares with the checker.
//
// The rules are stage0's, and so is every message, because the `.err` goldens
// match on them:
//
//   1. A `Result` cannot be dropped: not as a bare expression statement, and
//      not as a local nobody reads.
//   2. The error arm comes first: `r.value` only where `isOk()` was proved,
//      `r.error` only where `isErr()` was.
//   3. Propagation is contagious: `orReturn()` only inside a function that
//      itself returns a `Result` with a compatible error arm.
//
// The layout is *derived* from the type rather than declared, exactly as in
// stage0, so nothing has to be registered and an imported signature that
// mentions a `Result` brings across only the layouts of its payloads.

import { checkBuiltinArity } from "./builtins"
import { roundUpTo } from "./structs"
import { CheckContext } from "./context"
import { checkExpression, narrow } from "./expressions"
import { isParameterValue } from "./generics"
import { Node, NodeKind } from "../syntax/nodes"
import { CheckedProgram } from "./program"
import { carriesChain, checkResultContext, failureError } from "../features/failure/failure"
import { Edit } from "../diagnostics/diagnostics"
import { isResultConstructorCall } from "../codegen/result"
import { holdsLocal } from "../analysis/escape"
import { isAssignmentOperator, unwrapParens } from "../codegen/util"
import {
  ERROR_ENUM_LOCAL,
  ERROR_NEW_LOCAL,
  ERROR_TEXT_LOCAL,
  FAILURE_NEW_LOCAL,
  FAILURE_WITH_CONTEXT_LOCAL,
  FAILURE_WITH_TIME_LOCAL,
  FAILURE_WRAP_ENUM_LOCAL,
  FAILURE_WRAP_LOCAL,
  FAILURE_WRAP_TEXT_LOCAL,
} from "./std-modules"
import { Local, NARROWED_NONE, Scope } from "./symbols"
import { R_ERR, R_OK, R_UNKNOWN, T_BOOL, T_ERROR, T_STRING, T_VOID, TypeTable } from "./types"

// ---- Layout ---------------------------------------------------------------

/**
 * The monomorphised struct behind one `Result<T, E>`, laid out exactly as
 * clang lays out `struct { bool ok; T value; E error; }`. `hasValue` is false
 * for `Result<void, E>`: there is no payload to store, and leaving the field
 * out keeps that shape one word smaller.
 */
export class ResultLayout {
  /** LLVM struct name without the `%struct.` prefix. */
  name: string
  okIndex: i32
  okOffset: i32
  hasValue: boolean
  valueIndex: i32
  valueOffset: i32
  valueType: i32
  errorIndex: i32
  errorOffset: i32
  errorType: i32
  size: i32
  align: i32

  constructor(name: string) {
    this.name = name
    this.okIndex = 0
    this.okOffset = 0
    this.hasValue = false
    this.valueIndex = -1
    this.valueOffset = 0
    this.valueType = T_VOID
    this.errorIndex = 1
    this.errorOffset = 0
    this.errorType = T_ERROR
    this.size = 0
    this.align = 1
  }
}

/**
 * Lay `Result<T, E>` out; recomputed per ask, because it is a handful of adds.
 * A pointer payload takes `pointer` bytes at that alignment, the target's
 * width (four on wasm32's `p:32:32`, eight natively), as `computeLayout`
 * gives a class's pointer field, so the offsets and size match the LLVM
 * struct the emitter writes.
 *
 * @param table the type table
 * @param type the `Result` type to lay out
 * @param pointer bytes in one pointer on the target
 * @returns each arm's index and offset, and the whole struct's size and alignment
 */
export const resultLayout = (table: TypeTable, type: i32, pointer: i32): ResultLayout => {
  const layout = new ResultLayout(table.resultStructName(type))
  const ok = table.okOf(type)
  const err = table.errOf(type)
  // `bool` is one byte and one-aligned, so the discriminant always sits at 0.
  let offset = 1
  let align = 1
  let index = 1
  if (ok !== T_VOID) {
    const valueAlign = table.alignWithPointer(ok, pointer)
    offset = roundUpTo(offset, valueAlign)
    layout.hasValue = true
    layout.valueIndex = index
    layout.valueOffset = offset
    layout.valueType = ok
    offset = offset + valueAlign
    if (valueAlign > align) {
      align = valueAlign
    }
    index = index + 1
  }
  const errAlign = table.alignWithPointer(err, pointer)
  offset = roundUpTo(offset, errAlign)
  layout.errorIndex = index
  layout.errorOffset = offset
  layout.errorType = err
  offset = offset + errAlign
  if (errAlign > align) {
    align = errAlign
  }
  layout.size = roundUpTo(offset, align)
  layout.align = align
  return layout
}

// ---- `Ok(...)` and `Err(...)` ---------------------------------------------

/** The two constructors, consulted only when no user function has the name. */
export const isResultConstructor = (name: string): boolean => name === "Ok" || name === "Err"

/**
 * `Ok(v)` / `Err(e)`. Like the `null` literal they carry no type of their
 * own: the return type, the annotation, or the parameter they feed decides
 * which monomorphisation is built, which is what keeps `return Ok(0)`
 * readable.
 */
export const checkResultConstructor = (ctx: CheckContext, call: Node, scope: Scope, want: i32): i32 => {
  const name = call.children[0].text
  const args = call.children[1]
  if (want < 0) {
    return ctx.errorType(
      call,
      `\`${name}(...)\` needs a contextual \`Result<T, E>\` type (annotate the function's return type, e.g. \`function f(): Result<number, string>\`)`
    )
  }
  if (!ctx.table.isResult(want)) {
    return ctx.errorType(call, `\`${name}(...)\` is a \`Result<T, E>\`, not ${ctx.table.typeName(want)}`)
  }
  const isOk = name === "Ok"
  const payload = isOk ? ctx.table.okOf(want) : ctx.table.errOf(want)
  if (isOk && payload === T_VOID) {
    checkBuiltinArity(ctx, call, name, args, 0)
    return want
  }
  if (!checkBuiltinArity(ctx, call, name, args, 1)) {
    return want
  }
  // No `want`, for `checkUnwrapOr`'s reason below: `docs/LANGUAGE.md`'s
  // contextual-literal table is an enumerated list and a `Result` payload is
  // not one of its positions, so stage0 checks this argument with no
  // contextual type (`checkOk` / `checkErr` in stage0's `src/checker/result.ts`) and in
  // f64 mode `Ok(3)` for a `Result<i32, E>` is an f64 meeting an i32. Passing
  // `payload` down made stage1 compile what stage0 refuses, which
  // `tests/run.js --parity` found (WP19 G1) and `reject_res_ok_f64` pins.
  // WP31 §6: a ranged payload is the exception, because a range is a sink the
  // value enters rather than a width a literal might take: it is passed down
  // so a literal is checked against it and anything else enters it checked.
  // An enum member payload is passed down for the same reason (`isEntered`),
  // and so is a union payload: a variant enters its union there through
  // `coercesTo`, the conversion every other sink records, so `Ok(new
  // Circle())` for a `Result<Shape, E>` is the variant's pointer, recast.
  const sink = ctx.table.isEntered(payload) || ctx.table.isUnion(ctx.table.stripNull(payload))
  const got = checkExpression(ctx, args.children[0], scope, sink ? payload : -1)
  if (!ctx.table.assignable(got, payload)) {
    ctx.error(
      args.children[0],
      `\`${name}(...)\` expects ${ctx.table.typeName(payload)} for ${ctx.table.typeName(want)}, got ${ctx.table.typeName(got)}`
    )
  }
  return want
}

// ---- `r.ok` / `r.value` / `r.error` ---------------------------------------

/**
 * How to get from an un-narrowed `Result` to the payload, phrased as the code
 * the programmer should write. The narrowing is keyed by local variable, so a
 * field or element holding a `Result` has to be bound first, exactly as a
 * nullable does.
 */
const narrowHint = (ctx: CheckContext, receiverExpr: Node, payload: string): string => {
  const test = payload === "value" ? "isOk()" : "isErr()"
  if (receiverExpr.kind !== NodeKind.Ident) {
    const text = ctx.textOf(receiverExpr)
    return `only a local is narrowed, so bind it first: \`const r = ${text}; if (r.${test}) { ... r.${payload} ... }\``
  }
  const name = receiverExpr.text
  return `test it first: \`if (${name}.${test}) { ... ${name}.${payload} ... }\``
}

/** `r.ok`, `r.value`, `r.error`. */
export const checkResultProperty = (ctx: CheckContext, expr: Node, receiver: i32): i32 => {
  const receiverExpr = expr.children[0]
  const spelled = ctx.table.typeName(receiver)
  if (expr.text === "ok") {
    // The discriminant is readable anywhere, and `if (r.ok)` narrows exactly
    // as `if (r.isOk())` does: it is the same fact, and it is the spelling a
    // TypeScript reader expects of a tagged union.
    return T_BOOL
  }
  if (expr.text === "value") {
    if (ctx.table.okOf(receiver) === T_VOID) {
      ctx.errorAtProperty(expr, `\`${spelled}\` has no \`value\`: its success arm carries nothing`)
      return T_ERROR
    }
    if (ctx.table.stateOf(receiver) !== R_OK) {
      ctx.errorAtProperty(
        expr,
        `Cannot read \`value\` of \`${spelled}\` before the error is handled; ${narrowHint(ctx, receiverExpr, "value")}`
      )
      return T_ERROR
    }
    return ctx.table.okOf(receiver)
  }
  if (expr.text === "error") {
    if (ctx.table.stateOf(receiver) !== R_ERR) {
      ctx.errorAtProperty(
        expr,
        `Cannot read \`error\` of \`${spelled}\` here: it only holds an error where the call failed; ${narrowHint(ctx, receiverExpr, "error")}`
      )
      return T_ERROR
    }
    return ctx.table.errOf(receiver)
  }
  ctx.errorAtProperty(
    expr,
    `Unknown property \`${expr.text}\` on ${spelled} (it has \`ok\`, \`value\` and \`error\`)`
  )
  return T_ERROR
}

// ---- Methods --------------------------------------------------------------

/** `Result<void, E>` methods answer nothing, so they may only stand as a statement. */
const requireStatement = (ctx: CheckContext, call: Node, method: string, receiver: i32): void => {
  const statement = ctx.statementExpression
  if (statement === null || statement !== call) {
    ctx.error(
      call,
      `\`${method}()\` on ${ctx.table.typeName(receiver)} produces no value and can only be used as a statement`
    )
  }
}

/**
 * `r.orReturn()`: the propagation rule. The enclosing function has to return a
 * `Result` whose error arm accepts this one's, which is exactly the contagion
 * Rust's `?` enforces through `From<E>` — without the conversion, because
 * The language has no trait to hang one on.
 */
const checkOrReturn = (ctx: CheckContext, call: Node, receiver: i32): i32 => {
  const current = ctx.current
  const want = current === null ? T_ERROR : current.returnType
  const named = current === null ? "this function" : `\`${current.sourceName}\``
  if (want === T_ERROR) {
    return T_ERROR
  }
  if (!ctx.table.isResult(want)) {
    return ctx.errorType(
      call,
      `\`orReturn()\` propagates the error, so ${named} must return a \`Result<T, E>\` (it returns ${ctx.table.typeName(want)}); handle it here instead: \`if (r.isErr()) { ... }\``
    )
  }
  if (!ctx.table.assignable(ctx.table.errOf(receiver), ctx.table.errOf(want))) {
    return ctx.errorType(
      call,
      `\`orReturn()\` would propagate ${ctx.table.typeName(ctx.table.errOf(receiver))} but ${named} returns ${ctx.table.typeName(want)}; wrap the error first, keeping it as the cause: \`r.context(code, message).orReturn()\``
    )
  }
  const ok = ctx.table.okOf(receiver)
  if (ok === T_VOID) {
    requireStatement(ctx, call, "orReturn", receiver)
  }
  return ok
}

/** `r.unwrapOr(fallback)`: handle the failure by substituting a value of the same type. */
const checkUnwrapOr = (ctx: CheckContext, call: Node, args: Node, receiver: i32, scope: Scope): i32 => {
  const ok = ctx.table.okOf(receiver)
  if (ok === T_VOID) {
    return ctx.errorType(
      call,
      `\`unwrapOr(...)\` needs a success value to fall back to, and \`${ctx.table.typeName(receiver)}\` has none; use \`if (r.isErr()) { ... }\``
    )
  }
  if (!checkBuiltinArity(ctx, call, "unwrapOr", args, 1)) {
    return ok
  }
  // No `want`, deliberately. `docs/LANGUAGE.md` grants a bare numeric literal
  // its context's type only in the positions its table names, and this is not
  // one of them: stage0 checks the argument with no contextual type at all
  // (`checkUnwrapOr` in stage0's `src/checker/result.ts`), so in f64 mode
  // `r.unwrapOr(-1)` on a `Result<i32, string>` is an f64 meeting an i32 and
  // is refused. Threading `ok` down here made stage1 accept it, which
  // `tests/run.js --parity` found (WP19 G1) and
  // `reject_res_unwrap_or_f64` pins.
  // A ranged or enum member `ok` is passed down, for `checkResultConstructor`'s reason (WP31 §6).
  const got = checkExpression(ctx, args.children[0], scope, ctx.table.isEntered(ok) ? ok : -1)
  if (!ctx.table.assignable(got, ok)) {
    ctx.error(
      args.children[0],
      `\`unwrapOr(...)\` expects ${ctx.table.typeName(ok)} to match ${ctx.table.typeName(receiver)}, got ${ctx.table.typeName(got)}`
    )
  }
  return ok
}

/**
 * `r.expect(message)`: handle the failure by ending the process, the way an
 * unmet invariant should. It is the only unwrap here, and unlike Rust's
 * `unwrap()` it insists on a message, because a program that gives up should
 * say why. `message` is a plain string rather than a rendering of the error:
 * `E` is any type and the language has no way to format one.
 */
const checkExpect = (ctx: CheckContext, call: Node, args: Node, receiver: i32, scope: Scope): i32 => {
  const ok = ctx.table.okOf(receiver)
  if (checkBuiltinArity(ctx, call, "expect", args, 1)) {
    const got = checkExpression(ctx, args.children[0], scope, T_STRING)
    if (got !== T_ERROR && got !== T_STRING) {
      ctx.error(args.children[0], `\`expect(...)\` expects string, got ${ctx.table.typeName(got)}`)
    }
  }
  if (ok === T_VOID) {
    requireStatement(ctx, call, "expect", receiver)
  }
  return ok
}

/** `r.isOk()`, `r.isErr()`, `r.orReturn()`, `r.unwrapOr(d)`, `r.expect(m)`, `r.context(...)`. */
export const checkResultMethod = (
  ctx: CheckContext,
  call: Node,
  access: Node,
  args: Node,
  receiver: i32,
  scope: Scope
): i32 => {
  const name = access.text
  if (name === "isOk" || name === "isErr") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_BOOL
  }
  if (name === "orReturn") {
    checkBuiltinArity(ctx, call, "orReturn", args, 0)
    return checkOrReturn(ctx, call, receiver)
  }
  if (name === "unwrapOr") {
    return checkUnwrapOr(ctx, call, args, receiver, scope)
  }
  if (name === "expect") {
    return checkExpect(ctx, call, args, receiver, scope)
  }
  if (name === "context" && failureError(ctx) !== null) {
    return checkResultContext(ctx, call, receiver, scope) // WP67
  }
  ctx.errorAtProperty(
    access,
    `Unknown method \`${name}\` on ${ctx.table.typeName(receiver)} (it has \`isOk\`, \`isErr\`, \`orReturn\`, \`unwrapOr\` and \`expect\`)`
  )
  return T_ERROR
}

// ---- Narrowing ------------------------------------------------------------

/**
 * The variable a discriminant test is about, or null. All three spellings —
 * `r.ok`, `r.isOk()`, `r.isErr()` — prove the same one bit, so they narrow
 * through one path and compose with `!`, `&&` and `||` exactly as a null test
 * does. `positive` is false only for `isErr()`.
 */
export const narrowResultTest = (cond: Node, scope: Scope, table: TypeTable, whenTrue: boolean): boolean => {
  let receiver: Node | null = null
  let positive = true
  if (cond.kind === NodeKind.Member && cond.text === "ok") {
    receiver = cond.children[0]
  } else if (cond.kind === NodeKind.Call) {
    const access = cond.children[0]
    if (access.kind !== NodeKind.Member || cond.children[1].children.length > 0) {
      return false
    }
    if (access.text !== "isOk" && access.text !== "isErr") {
      return false
    }
    receiver = access.children[0]
    positive = access.text === "isOk"
  } else {
    return false
  }
  if (receiver === null || receiver.kind !== NodeKind.Ident) {
    return false
  }
  const local = scope.lookup(receiver.text)
  if (local === null) {
    return false
  }
  const declared = scope.typeOf(local)
  if (!table.isResult(declared)) {
    return false
  }
  const proves = positive === whenTrue ? R_OK : R_ERR
  scope.narrow(local, table.withState(declared, proves))
  return true
}

// ---- The dropped cause (WP67 S6) ------------------------------------------

/**
 * The `Result` locals `scope` reads as narrowed to their error arm, innermost
 * narrowing first: a local an inner scope narrowed otherwise is not one. A
 * local whose error is not an error type (an `i32` errno) has no chain to drop
 * and is left out.
 */
const errNarrowed = (ctx: CheckContext, scope: Scope): Local[] => {
  const table = ctx.table
  const seen: Local[] = []
  const out: Local[] = []
  let at: Scope | null = scope
  while (at !== null) {
    let i = 0
    while (i < at.narrowedVars.length) {
      const local = at.narrowedVars[i]
      if (!holdsLocal(seen, local)) {
        seen.push(local)
        const type = at.narrowedTypes[i]
        if (
          type !== NARROWED_NONE &&
          table.isResult(type) &&
          table.stateOf(type) === R_ERR &&
          carriesChain(ctx, table.errOf(type))
        ) {
          out.push(local)
        }
      }
      i = i + 1
    }
    at = at.parent
  }
  return out
}

/** Whether `expr` is `r.error` for one of `locals`. */
const readsError = (ctx: CheckContext, expr: Node, locals: Local[]): boolean => {
  const at = unwrapParens(expr)
  if (at.kind !== NodeKind.Member || at.text !== "error") {
    return false
  }
  const receiver = unwrapParens(at.children[0])
  if (receiver.kind !== NodeKind.Ident) {
    return false
  }
  const local = ctx.program.nodeLocals[receiver.id]
  return local !== null && holdsLocal(locals, local)
}

/**
 * The parameter a class's constructor stores in `this.cause` by its one
 * top-level `this.cause = <param>`, or -1 when the body writes `this.cause`
 * more than once or writes that parameter: either may replace the cause.
 */
const causeParameter = (decl: Node): i32 => {
  const params = decl.children[0].children
  let found = -1
  for (const stmt of decl.children[1].children) {
    if (stmt.kind !== NodeKind.ExprStmt) {
      continue
    }
    const assign = unwrapParens(stmt.children[0])
    if (assign.kind !== NodeKind.Binary || assign.text !== "=" || !isThisCause(assign.children[0])) {
      continue
    }
    const value = unwrapParens(assign.children[1])
    if (found >= 0 || value.kind !== NodeKind.Ident) {
      return -1
    }
    let i = 0
    while (i < params.length && params[i].children[0].text !== value.text) {
      i = i + 1
    }
    if (i === params.length) {
      return -1
    }
    found = i
  }
  if (found < 0) {
    return -1
  }
  // A second store to `this.cause`, or a write to the parameter, anywhere
  // in the body may replace what the first store kept.
  const name = params[found].children[0].text
  return countWrites(decl.children[1], name) === 1 ? found : -1
}

/** Whether `target` is `this.cause`. */
const isThisCause = (target: Node): boolean => {
  const at = unwrapParens(target)
  return (
    at.kind === NodeKind.Member && at.text === "cause" && unwrapParens(at.children[0]).kind === NodeKind.This
  )
}

/** The writes under `node` to `this.cause` or to the local `name`. */
const countWrites = (node: Node, name: string): i32 => {
  let n = 0
  if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    const target = unwrapParens(node.children[0])
    if (isThisCause(target) || (target.kind === NodeKind.Ident && target.text === name)) {
      n = n + 1
    }
  }
  for (const child of node.children) {
    n = n + countWrites(child, name)
  }
  return n
}

/**
 * Whether the checked error `expr` keeps one of `locals`' errors: the error
 * itself, a wrap of it (`e.wrap`, `e.wrapPublic`, `Failure.from`, with any
 * `withContext` or `withTime` after), `new Error(m, { cause: e })`, or
 * `new Error(e)` for a string `e`, or `new C(...)` whose constructor
 * stores the argument it is given for `e` in `this.cause`. Nothing else
 * keeps it: a helper handed `e` may drop it, so `Err(mk(r.error))` is
 * refused. The `new Error`,
 * wrap and query calls are read as the checker rewrote them, into calls of
 * `std/failure.ts`'s templates (`src/features/failure/failure.ts`).
 */
const keepsCause = (ctx: CheckContext, expr: Node, locals: Local[]): boolean => {
  const at = unwrapParens(expr)
  if (readsError(ctx, at, locals)) {
    return true
  }
  if (at.kind === NodeKind.Call && at.children[0].kind === NodeKind.Ident) {
    const callee = at.children[0].text
    const args = at.children[1].children
    if (callee === ERROR_NEW_LOCAL || callee === ERROR_TEXT_LOCAL || callee === ERROR_ENUM_LOCAL) {
      // `new Error(e)` keeps a string `e` as its message, read whole; a string
      // or enum cause is the second argument of `newErrorText`/`newErrorEnum`.
      return args.length >= 2 && (readsError(ctx, args[0], locals) || keepsCause(ctx, args[1], locals))
    }
    if (
      callee === FAILURE_WRAP_LOCAL ||
      callee === FAILURE_WRAP_TEXT_LOCAL ||
      callee === FAILURE_WRAP_ENUM_LOCAL ||
      callee === FAILURE_WITH_CONTEXT_LOCAL ||
      callee === FAILURE_WITH_TIME_LOCAL
    ) {
      return args.length > 0 && keepsCause(ctx, args[0], locals)
    }
    return false
  }
  if (at.kind === NodeKind.New) {
    const info = ctx.program.structByType(ctx.program.nodeTypes[at.id])
    if (info === null) {
      return false
    }
    const ctor = info.ctor
    if (ctor === null) {
      return false
    }
    const index = causeParameter(ctor.decl)
    const args = at.children[2].children
    return index >= 0 && index < args.length && keepsCause(ctx, args[index], locals)
  }
  return false
}

/**
 * NL2851: a `return Err(x)` where a `Result` local reads as its error arm
 * must keep that error in `x`, or the failure that brought control here is
 * lost. Called with the checked value of every `return` and concise arrow
 * body. `std/failure.ts` builds the chains themselves, so it is not held to it.
 */
export const checkKeptCause = (ctx: CheckContext, value: Node, want: i32, scope: Scope): void => {
  if (ctx.program.isFailure()) {
    return
  }
  keptCauseIn(ctx, value, want, scope)
}

/** Whether `arm` is a call or a ternary, the shapes `keptCauseIn` reads. */
const mayBeErr = (arm: Node): boolean => {
  const at = unwrapParens(arm)
  return at.kind === NodeKind.Call || at.kind === NodeKind.Conditional
}

/**
 * The `Err(x)` `value` is, or each of a ternary's arms with what its test
 * proves there: `r.isOk() ? Ok(1) : Err(e)` drops `r`'s error as surely as
 * an `if` does.
 */
const keptCauseIn = (ctx: CheckContext, value: Node, want: i32, scope: Scope): void => {
  const call = unwrapParens(value)
  if (call.kind === NodeKind.Conditional) {
    // Only an arm that could be an `Err(...)` needs its narrowed scope.
    if (mayBeErr(call.children[1])) {
      const whenTrue = scope.child()
      narrow(ctx, call.children[0], whenTrue, true)
      keptCauseIn(ctx, call.children[1], want, whenTrue)
    }
    if (mayBeErr(call.children[2])) {
      const whenFalse = scope.child()
      narrow(ctx, call.children[0], whenFalse, false)
      keptCauseIn(ctx, call.children[2], want, whenFalse)
    }
    return
  }
  if (
    call.kind !== NodeKind.Call ||
    call.children[0].kind !== NodeKind.Ident ||
    call.children[0].text !== "Err" ||
    call.children[1].children.length !== 1 ||
    !isResultConstructorCall(ctx.program, ctx.table, call)
  ) {
    return
  }
  const locals = errNarrowed(ctx, scope)
  if (locals.length === 0) {
    return
  }
  const arg = call.children[1].children[0]
  if (keepsCause(ctx, arg, locals)) {
    return
  }
  const name = ctx.program.localText(locals[0])
  const message = `the failure in \`${name}\` is dropped: keep \`${name}.error\` as the new error's \`cause\`, or write \`${name}.context(…)\``
  const edits = contextFix(ctx, call, arg, locals[0], want, scope)
  if (edits.length > 0) {
    ctx.sink.reportFix(ctx.source, call.start, call.end, message, edits)
    return
  }
  ctx.error(call, message)
}

/**
 * The fix of a dropped `Err(Failure.internal(code, message))` in a function
 * that returns `Result<T, Failure<C>>`: `r.context(code, message)`, which
 * keeps `r.error` as the new failure's cause and answers the same type when
 * `r`'s value type is `T` and `r` still names that local at the `return`.
 * Empty where it would not.
 */
const contextFix = (
  ctx: CheckContext,
  call: Node,
  arg: Node,
  local: Local,
  want: i32,
  scope: Scope
): Edit[] => {
  const none: Edit[] = []
  const table = ctx.table
  const name = ctx.program.localText(local)
  // An inner local of the same name would take the fix's `r` for its own,
  // and a pattern's hidden receiver has no name to write.
  const named = scope.lookup(local.name)
  if (name !== local.name || named === null || named !== local) {
    return none
  }
  const made = unwrapParens(arg)
  if (
    made.kind !== NodeKind.Call ||
    made.children[0].kind !== NodeKind.Ident ||
    made.children[0].text !== FAILURE_NEW_LOCAL
  ) {
    return none
  }
  const args = made.children[1].children
  if (args.length < 3 || args[2].kind !== NodeKind.False || !table.isResult(want)) {
    return none
  }
  const failure = ctx.program.nodeTypes[made.id]
  const answer = table.resultOf(table.okOf(local.type), failure, R_UNKNOWN)
  if (table.errOf(want) !== failure || !table.assignable(answer, want)) {
    return none
  }
  const text = `${name}.context(${ctx.textOf(args[0])}, ${ctx.textOf(args[1])})`
  return [new Edit(call.start, call.end, text)]
}

// ---- Rule 1: a `Result` cannot be dropped ---------------------------------

/**
 * Called for every expression statement. A bare call that answers a `Result`
 * is the one shape where a failure would vanish without a trace, so it is the
 * shape this rule names.
 *
 * Two statements answer a `Result` without dropping one (#233). An assignment
 * (`rs[0] = rs[1]`, `r2 = r1`) moves the value into its target, whose own
 * rules follow it: a local must still be inspected
 * (`checkResultLocalsHandled`). And in a generic body the value is judged by
 * the type the template declared, not by the instantiation's: a `T` dropped by
 * `items.pop()` is not a `Result` to its author, even at `T = Result`.
 */
export const rejectDiscardedResult = (ctx: CheckContext, expr: Node, type: i32, scope: Scope): void => {
  if (!ctx.table.isResult(type)) {
    return
  }
  if (expr.kind === NodeKind.Binary && expr.text === "=") {
    return
  }
  if (isParameterValue(ctx, expr, scope)) {
    return
  }
  ctx.error(
    expr,
    `\`${ctx.table.typeName(type)}\` must be handled, not discarded: bind it (\`const r = ${ctx.textOf(expr)}; if (r.isErr()) { ... }\`), propagate it with \`.orReturn()\`, or end on it with \`.expect(message)\``
  )
}

/**
 * Called once per function body. A local that holds a `Result` and is never
 * read is the other way a failure goes unnoticed; `const r = f();` on its own
 * would otherwise satisfy the statement rule above while ignoring exactly what
 * it is there to report.
 *
 * "Read" means any reference that is not the target of an assignment, so
 * handing the value on (an argument, a `return`) counts: the responsibility
 * moves with the value, and the receiving signature carries the same rules.
 */
export const checkResultLocalsHandled = (ctx: CheckContext, body: Node): void => {
  const declarations: Node[] = []
  const read: boolean[] = []
  collectResultLocals(ctx.program, ctx.table, body, declarations)
  while (read.length < declarations.length) {
    read.push(false)
  }
  markResultReads(ctx.program, body, declarations, read)
  let i = 0
  while (i < declarations.length) {
    if (!read[i]) {
      const local = ctx.program.nodeLocals[declarations[i].id]
      if (local !== null) {
        ctx.error(
          declarations[i].children[0],
          `\`${ctx.program.localText(local)}\` holds a \`${ctx.table.typeName(local.type)}\` that is never inspected; test it with \`${ctx.program.localText(local)}.isErr()\`, or use \`.orReturn()\`, \`.unwrapOr(v)\` or \`.expect(message)\``
        )
      }
    }
    i = i + 1
  }
  const unread: boolean[] = []
  while (unread.length < declarations.length) {
    unread.push(false)
  }
  rejectUnreadOverwrites(ctx, body, declarations, unread)
}

/**
 * Refuse `r = v` where `r` is a `Result` local whose value has not been read
 * since it was last written (#233). An assignment moves a `Result` rather than
 * dropping it, but the value it replaces is dropped, so the rule above would
 * otherwise accept `let r = f(); r = g(); r.isErr()` with `f()`'s failure
 * gone. `unread[i]` is whether `declarations[i]`'s current value has been
 * written and not read since, walked in source order: the right-hand side of
 * an assignment before its target, so `r = wrap(r)` reads `r` first. It is
 * not a control-flow graph: a read in either branch of an `if` counts for the
 * assignment after it. An element or a field is not a local and is not
 * tracked, so `rs[0] = rs[1]` is never refused here.
 */
const rejectUnreadOverwrites = (
  ctx: CheckContext,
  node: Node,
  declarations: Node[],
  unread: boolean[]
): void => {
  if (node.kind === NodeKind.VarDecl) {
    const initializer = node.children[2]
    rejectUnreadOverwrites(ctx, initializer, declarations, unread)
    const at = declarationIndex(ctx.program, declarations, ctx.program.nodeLocals[node.id])
    if (at >= 0) {
      unread[at] = initializer.kind !== NodeKind.Empty
    }
    return
  }
  if (node.kind === NodeKind.Ident) {
    const at = declarationIndex(ctx.program, declarations, ctx.program.nodeLocals[node.id])
    if (at >= 0) {
      unread[at] = false
    }
    return
  }
  if (node.kind === NodeKind.Binary && node.text === "=" && node.children[0].kind === NodeKind.Ident) {
    const target = node.children[0]
    rejectUnreadOverwrites(ctx, node.children[1], declarations, unread)
    const local = ctx.program.nodeLocals[target.id]
    const at = declarationIndex(ctx.program, declarations, local)
    if (at < 0 || local === null) {
      return
    }
    if (unread[at]) {
      ctx.error(
        target,
        `\`${local.name}\` is assigned again before its \`${ctx.table.typeName(local.type)}\` is inspected, and the value it replaces is dropped: test it first with \`${local.name}.isErr()\`, or hand the old value on before assigning another`
      )
    }
    unread[at] = true
    return
  }
  for (const child of node.children) {
    rejectUnreadOverwrites(ctx, child, declarations, unread)
  }
}

/** The position in `declarations` of the declaration of `local`, or -1. */
const declarationIndex = (program: CheckedProgram, declarations: Node[], local: Local | null): i32 => {
  if (local === null) {
    return -1
  }
  let i = 0
  while (i < declarations.length) {
    const declared = program.nodeLocals[declarations[i].id]
    if (declared !== null && declared === local) {
      return i
    }
    i = i + 1
  }
  return -1
}

/** Every `Result`-typed `let`/`const` declared anywhere in `node`, in source order. */
const collectResultLocals = (program: CheckedProgram, table: TypeTable, node: Node, out: Node[]): void => {
  if (node.kind === NodeKind.VarDecl) {
    const local = program.nodeLocals[node.id]
    if (local !== null && table.isResult(local.type)) {
      out.push(node)
    }
  }
  for (const child of node.children) {
    collectResultLocals(program, table, child, out)
  }
}

/**
 * Mark every declaration in `declarations` whose local is *read* somewhere in
 * `node`. The target of a plain `x = v` is a write, so the walk descends into
 * the right-hand side and skips a bare identifier on the left; `p.x = v` and
 * `x += v` both read `p` and `x`, so neither is skipped.
 */
const markResultReads = (
  program: CheckedProgram,
  node: Node,
  declarations: Node[],
  read: boolean[]
): void => {
  if (node.kind === NodeKind.Ident) {
    const at = declarationIndex(program, declarations, program.nodeLocals[node.id])
    if (at >= 0) {
      read[at] = true
    }
    return
  }
  const assigns =
    node.kind === NodeKind.Binary && node.text === "=" && node.children[0].kind === NodeKind.Ident
  let index = 0
  for (const child of node.children) {
    if (!assigns || index !== 0) {
      markResultReads(program, child, declarations, read)
    }
    index = index + 1
  }
}
