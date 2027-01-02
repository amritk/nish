/**
 * WP49 stage 4: the checker's half of `async` and `await`
 * (`docs/wp49-async-server.md` §2, `docs/LANGUAGE.md` → "Async functions").
 *
 * A promise is never a value. An `await` takes a direct call to an `async`
 * function, written where it is awaited, and stands at the top of an
 * expression statement, a `let`/`const` initializer, a `return` or a concise
 * body; `spawn` and `awaitAll` (`nish:async`) take such calls too; any other
 * call to an `async` function is refused. So no expression has a promise
 * type, and each `await` is an edge from its function to the callee, the
 * graph `rejectAwaitCycles` holds acyclic so that every task's frame has a
 * size the compiler knows (§3).
 */
import { CheckContext } from "../../checker/context"
import { checkExpression } from "../../checker/expressions"
import { resultMethodName } from "../../codegen/result"
import { unwrapParens } from "../../codegen/util"
import { BuiltinExport } from "../../checker/nish-modules"
import { AwaitEdge, CheckedProgram, FunctionSig } from "../../checker/program"
import { recordRegionCall } from "../region/rules"
import { Scope } from "../../checker/symbols"
import { T_BOOL, T_ERROR, T_I32, T_I64, T_STRING, T_VOID, TypeTable, isNumeric } from "../../checker/types"
import { handedToHost } from "../../checker/visibility"
import { Options } from "../../driver/options"
import { Node, NodeKind, isPlainSlot } from "../../syntax/nodes"

/** The arity of `awaitAll` and `raceAll`, WP24 §9.3's fixed-arity join. */
const AWAIT_ALL_MIN: i32 = 2
const AWAIT_ALL_MAX: i32 = 8

const AWAIT_ALL_FORM: string =
  "`awaitAll` is awaited into one name per call: `const [a, b] = await awaitAll(f(x), g(y))`, from two to eight calls"

const RACE_ALL_FORM: string =
  "`raceAll` is awaited into the winner's position, then one name per call: `const [i, a, b] = await raceAll(f(x), g(y))`, from two to eight calls"

/** What a join written any other way than its one form is told: `what` is `awaitAll` or `raceAll`. */
const joinFormMessage = (what: string): string => (what === "raceAll" ? RACE_ALL_FORM : AWAIT_ALL_FORM)

/** Whether `name`, a member of `nish:async`, joins calls into a pattern of names: `awaitAll` or `raceAll`. */
const isJoin = (name: string): boolean => name === "awaitAll" || name === "raceAll"

/** An `orReturn()` that would leave the function with earlier calls of the join `what` started. */
const joinOrReturnMessage = (what: string): string =>
  `\`orReturn()\` in the arguments of a later call of \`${what}\` would return with the calls before it already started: bind the value on a line before the join, \`const v = r.orReturn()\`, and pass \`v\``

/** `what` written outside an `async` function, where there is no task to suspend. */
export const outsideAsyncMessage = (what: string): string =>
  `\`${what}\` is only written inside an \`async\` function: make the function that holds it \`async\`, and \`await\` its calls`

/** An `await` (or a join) somewhere other than an await site (`isAwaitSite`). */
const AWAIT_SITE_MESSAGE: string =
  "`await` stands at the top of a statement — an expression statement, a declaration's initializer, a `return` or the right side of `=` — and not inside another expression, which would hold a value across the wait"

/** The callee an `await`, a `spawn` or a join takes, refused as not a direct call. */
const directCallMessage = (what: string): string =>
  `\`${what}\` takes a direct call to an \`async\` function, written where it is made: a promise is never a value to hold and await later`

/**
 * The one call to an async function `await`, `spawn`, `awaitAll` or `raceAll` takes:
 * `f(args)`, parenthesised or not, with a plain name for its callee. Null for
 * anything else.
 */
const directCall = (operand: Node): Node | null => {
  const call = unwrapParens(operand)
  return call.kind === NodeKind.Call && call.children[0].kind === NodeKind.Ident ? call : null
}

/**
 * Check `call` as the one an `await` (or `spawn`, `awaitAll`, `raceAll`) takes, and
 * answer its callee when that is an async function — null, having said why,
 * when it is not.
 */
const checkTakenCall = (ctx: CheckContext, call: Node, scope: Scope, what: string): FunctionSig | null => {
  const saved = ctx.awaitedCall
  ctx.awaitedCall = call.id
  const type = checkExpression(ctx, call, scope, -1)
  ctx.awaitedCall = saved
  if (type === T_ERROR) {
    return null
  }
  const callee = ctx.program.nodeCallees[call.id]
  if (callee === null || !callee.isAsync()) {
    ctx.error(
      call,
      `\`${what}\` takes a call to an \`async\` function, and \`${call.children[0].text}\` is not one: call it without \`${what}\``
    )
    return null
  }
  return callee
}

/** Record the await edge `current -> callee` at `site`, for `rejectAwaitCycles`. */
const recordAwait = (ctx: CheckContext, callee: FunctionSig, site: Node): void => {
  const current = ctx.current
  if (current !== null) {
    current.awaits.push(new AwaitEdge(callee, site))
  }
}

/** The function being checked is an async one: an `await`, `spawn`, `awaitAll` or `raceAll` may stand in it. */
const insideAsync = (ctx: CheckContext): boolean => {
  const current = ctx.current
  return current !== null && current.isAsync()
}

/**
 * Whether `expr` stands at the top of the statement being checked — the
 * whole expression statement, the right side of a plain `=` one, a
 * declarator's initializer, a `return` value — or is the concise body of the
 * async function or arrow being checked. Nothing then holds the value while
 * the task is suspended, which is what lets the frame keep only locals.
 */
const isAwaitSite = (ctx: CheckContext, expr: Node): boolean => {
  const stmt = ctx.awaitStatement
  if (stmt === null) {
    const current = ctx.current
    const body: Node | null = current?.body() ?? null
    return body !== null && body.kind !== NodeKind.Block && unwrapParens(body) === expr
  }
  if (stmt.kind === NodeKind.ExprStmt) {
    const whole = unwrapParens(stmt.children[0])
    if (whole === expr) {
      return true
    }
    return whole.kind === NodeKind.Binary && whole.text === "=" && unwrapParens(whole.children[1]) === expr
  }
  if (stmt.kind === NodeKind.Return) {
    return stmt.children.length > 0 && unwrapParens(stmt.children[0]) === expr
  }
  if (stmt.kind === NodeKind.Var) {
    for (const decl of stmt.children[0].children) {
      if (decl.children.length > 2 && unwrapParens(decl.children[2]) === expr) {
        return true
      }
    }
  }
  return false
}

/**
 * Whether `expr`, an `await` (of a call or of a join), stands where
 * none may — outside an async function, or not at an await site — having
 * said why. Every form of `await` passes this one gate.
 */
const refuseAwaitHere = (ctx: CheckContext, expr: Node): boolean => {
  if (!insideAsync(ctx)) {
    ctx.error(expr, outsideAsyncMessage("await"))
    return true
  }
  if (!isAwaitSite(ctx, expr)) {
    ctx.error(expr, AWAIT_SITE_MESSAGE)
    return true
  }
  return false
}

/** A wait on the executor (`sleep`, `readable`, `writable`) written anywhere but `await wait(x)`. */
const waitSiteMessage = (name: string): string =>
  `\`${name}\` is a wait on the executor, written only where it is awaited: \`await sleep(ms)\`, \`await readable(fd)\` or \`await writable(fd)\`, inside an \`async\` function`

/** A wait on the executor given other than one `i32`. */
const waitArgumentMessage = (name: string): string =>
  `\`${name}\` takes one \`i32\`: the milliseconds \`sleep\` waits, or the descriptor \`readable\` and \`writable\` wait on`

/** A bounded wait on the executor given other than two `i32`s. */
const boundedWaitArgumentMessage = (name: string): string =>
  `\`${name}\` takes two \`i32\`s: the descriptor it waits on, and the milliseconds it waits at most before it answers \`WaitOutcome.TimedOut\``

/**
 * A bounded wait's answer read for its truth. The comparison is shown on a line
 * of its own because an `await` inside a larger expression is refused, so the
 * obvious one-line repair would not compile.
 */
export const waitOutcomeConditionMessage = (): string =>
  "A bounded wait answers a `WaitOutcome`, which is not a boolean: keep the answer in a `const` and compare it, as in `outcome === WaitOutcome.Ready`"

/** Whether `name` is a `nish:async` wait on the executor. */
const isKernelWait = (name: string): boolean =>
  name === "sleep" ||
  name === "readable" ||
  name === "writable" ||
  name === "readableWithin" ||
  name === "writableWithin"

/** Whether `name` is a `nish:async` wait that also takes a deadline. */
export const isBoundedWait = (name: string): boolean => name === "readableWithin" || name === "writableWithin"

/** Whether `name` is one of `nish:async`'s cancellation calls, plain calls written anywhere. */
const isTaskCall = (name: string): boolean =>
  name === "taskId" || name === "cancel" || name === "cancelled" || name === "cancelAfter"

/**
 * The `nish:async` wait on the executor `call` makes, or null: its callee
 * is a name no local shadows that the module imported from `nish:async`.
 */
const kernelWaitOf = (ctx: CheckContext, call: Node, scope: Scope): BuiltinExport | null => {
  const name = call.children[0].text
  const imported = ctx.program.builtinImport(name)
  if (scope.lookup(name) !== null || imported === null || !isKernelWait(asyncBuiltinOf(imported))) {
    return null
  }
  return imported
}

/**
 * `await sleep(ms)`, `await readable(fd)`, `await writable(fd)`: a wait the
 * executor makes for the task, which suspends the function as an await of a
 * call does. It answers `true` once the wait is over, and `false` when it
 * could not be made — a negative `ms`, a descriptor that is not open. The
 * bounded waits answer a `WaitOutcome` instead, since `false` could not say
 * whether the time passed, the task was cancelled or the wait was never made.
 */
const checkKernelWait = (ctx: CheckContext, call: Node, scope: Scope, imported: BuiltinExport): i32 => {
  ctx.program.nodeBuiltins[call.id] = imported.canonical
  const args = call.children[1].children
  const bounded = isBoundedWait(imported.member)
  const message = bounded ? boundedWaitArgumentMessage(imported.member) : waitArgumentMessage(imported.member)
  if (args.length !== (bounded ? 2 : 1)) {
    return ctx.errorType(call, message)
  }
  for (const arg of args) {
    const type = checkExpression(ctx, arg, scope, T_I32)
    if (type === T_ERROR) {
      return T_ERROR
    }
    if (type !== T_I32) {
      return ctx.errorType(arg, message)
    }
  }
  const current = ctx.current
  if (current !== null) {
    current.waits = true
  }
  return bounded ? ctx.table.waitOutcome : T_BOOL
}

/**
 * `await f(args)`: the answer type of `f`, an async function, called
 * directly at an await site inside an async function.
 */
export const checkAwait = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  if (refuseAwaitHere(ctx, expr)) {
    return T_ERROR
  }
  const call = directCall(expr.children[0])
  if (call === null) {
    return ctx.errorType(expr.children[0], directCallMessage("await"))
  }
  const wait = kernelWaitOf(ctx, call, scope)
  if (wait !== null) {
    return checkKernelWait(ctx, call, scope, wait)
  }
  const callee = checkTakenCall(ctx, call, scope, "await")
  if (callee === null) {
    return T_ERROR
  }
  recordAwait(ctx, callee, call)
  return callee.returnType
}

/**
 * A call to an async function that nothing awaits: `f(x)` stored, passed,
 * returned, chained with `.then` or dropped. `true` when it refused.
 */
export const refuseUnawaitedCall = (ctx: CheckContext, expr: Node, isAsync: boolean): boolean => {
  if (!isAsync || ctx.awaitedCall === expr.id) {
    return false
  }
  ctx.error(
    expr,
    `\`${expr.children[0].text}\` is \`async\`: a call to it is awaited where it is made (\`await\`), or handed to \`spawn\` or \`awaitAll\` — a promise is never a value`
  )
  return true
}

/**
 * The refusal of a promise method or a `Promise` static, "" for a call that is
 * neither: `f(x).then(...)` on a call to an async function, and
 * `Promise.all(...)` and its siblings while no local is named `Promise`. Each
 * would hold a promise as a value, which Nish has no type for.
 */
export const promiseMethodMessage = (ctx: CheckContext, callee: Node, scope: Scope): string => {
  const receiver = unwrapParens(callee.children[0])
  if (receiver.kind === NodeKind.Ident && receiver.text === "Promise" && scope.lookup("Promise") === null) {
    const race =
      callee.text === "race" ? ", or `raceAll(f(x), g(y))` to cancel the rest when the first ends" : ""
    return `\`Promise.${callee.text}\` is not supported: a promise is never a value — \`await\` each call where it is made, or \`awaitAll(f(x), g(y))\` from \`nish:async\` to wait on several together${race}`
  }
  if (
    (callee.text === "then" || callee.text === "catch" || callee.text === "finally") &&
    directCall(receiver) !== null &&
    scope.lookup(receiver.children[0].text) === null
  ) {
    const sig = ctx.signature(receiver.children[0].text)
    if (sig !== null && sig.isAsync()) {
      return `\`.${callee.text}\` is not supported: a promise is never a value — \`await\` the call to \`${receiver.children[0].text}\`, and use its answer in the statements after`
    }
  }
  return ""
}

/**
 * The refusal of `await(...)` outside an `async` body, which this parser
 * reads there, as TypeScript does, as a call to a function named `await`
 * (`tests/parser/names-operator-calls.ts`), when no such function is declared.
 */
export const AWAIT_CALL_MESSAGE: string =
  "`await(...)` outside an `async` function is a call to a function named `await`, and there is none: `await` is written inside an `async` function, before its call, `await f(x)`"

/** A cancellation call given other arguments than it takes. */
const taskCallArgumentMessage = (name: string, shape: string): string =>
  `\`${name}\` from \`nish:async\` takes ${shape}`

/** The argument types a cancellation call takes, built once so none is dropped. */
const taskCallWants = (what: string): i32[] => {
  if (what === "cancel") {
    return [T_I64]
  }
  if (what === "cancelAfter") {
    return [T_I64, T_I32]
  }
  return []
}

/** How a cancellation call's arguments are described when they are wrong. */
const taskCallShape = (what: string): string => {
  if (what === "cancel") {
    return "one `i64`, a task's handle from `taskId()`"
  }
  if (what === "cancelAfter") {
    return "an `i64`, a task's handle from `taskId()`, and the `i32` milliseconds until it is cancelled"
  }
  return "no arguments"
}

/**
 * `taskId()`, `cancel(task)`, `cancelled()`, `cancelAfter(task, ms)`: plain
 * calls on the executor, written anywhere. `taskId` answers the running
 * task's handle, an `i64`; `cancel` and `cancelAfter` take one and answer
 * whether the task was still running; `cancelled` whether the running task is.
 */
const checkTaskCall = (ctx: CheckContext, expr: Node, scope: Scope, what: string): i32 => {
  const args = expr.children[1].children
  const wants = taskCallWants(what)
  const shape = taskCallShape(what)
  if (args.length !== wants.length) {
    return ctx.errorType(expr, taskCallArgumentMessage(what, shape))
  }
  for (let i = 0; i < args.length; i++) {
    if (i >= 0 && i < wants.length && i < args.length) {
      const want = wants[i]
      const arg = args[i]
      const type = checkExpression(ctx, arg, scope, want)
      if (type === T_ERROR) {
        return T_ERROR
      }
      if (type !== want) {
        return ctx.errorType(arg, taskCallArgumentMessage(what, shape))
      }
    }
  }
  return what === "taskId" ? T_I64 : T_BOOL
}

/** What `lend` takes, said when its argument is not that. */
const LEND_SHAPE: string =
  "one object or array, its spawner's memory, which a task reads in place and answers as it was given"

/**
 * `lend(x)` (WP49 stage 6): the identity, typed as its argument. A task that
 * writes it reads `x`, its spawner's memory, without copying it into its own
 * region, and the region walk holds what it does with the view to reads
 * (`src/features/region/rules.ts`, NL2822). Only an object or an array is lent: a
 * number or a `string` is copied anyway, so there is no view to borrow.
 */
const checkLend = (ctx: CheckContext, expr: Node, scope: Scope): i32 => {
  const args = expr.children[1].children
  if (args.length !== 1) {
    return ctx.errorType(expr, taskCallArgumentMessage("lend", LEND_SHAPE))
  }
  const type = checkExpression(ctx, args[0], scope, -1)
  if (type === T_ERROR) {
    return T_ERROR
  }
  const bare = ctx.table.stripNull(type)
  if (!ctx.table.isArray(bare) && !ctx.table.isStruct(bare)) {
    return ctx.errorType(args[0], taskCallArgumentMessage("lend", LEND_SHAPE))
  }
  return type
}

/** The `nish:async` builtin a call is to: `spawn`, `awaitAll`, `raceAll`, or "" for another. */
export const asyncBuiltinOf = (imported: BuiltinExport): string =>
  imported.namespace === "async" ? imported.member : ""

/**
 * A call to `spawn`, `awaitAll` or `raceAll` from `nish:async`. `spawn(f(x))` starts a
 * task whose answer is dropped, so `f` answers `void` or a `Result`;
 * a join is legal only as the initializer `checkAwaitAllDeclaration`
 * takes, and reaching it here means it is written anywhere else.
 */
export const checkAsyncBuiltin = (
  ctx: CheckContext,
  expr: Node,
  scope: Scope,
  imported: BuiltinExport
): i32 => {
  ctx.program.nodeBuiltins[expr.id] = imported.canonical
  const what = imported.member
  if (isTaskCall(what)) {
    return checkTaskCall(ctx, expr, scope, what)
  }
  if (what === "lend") {
    return checkLend(ctx, expr, scope)
  }
  if (isJoin(what)) {
    return ctx.errorType(expr, joinFormMessage(what))
  }
  if (isKernelWait(what)) {
    return ctx.errorType(expr, waitSiteMessage(what))
  }
  if (!insideAsync(ctx)) {
    return ctx.errorType(expr, outsideAsyncMessage(what))
  }
  const args = expr.children[1].children
  let call: Node | null = null
  if (args.length === 1) {
    call = directCall(args[0])
  }
  if (call === null) {
    return ctx.errorType(args.length === 1 ? args[0] : expr, directCallMessage(what))
  }
  const callee = checkTakenCall(ctx, call, scope, what)
  if (callee === null) {
    return T_ERROR
  }
  const answer = callee.returnType
  if (answer !== T_VOID && answer !== T_ERROR && !ctx.table.isResult(answer)) {
    return ctx.errorType(
      call,
      `\`spawn\` drops its task's answer, and \`${call.children[0].text}\` answers ${ctx.table.typeName(answer)}: a spawned task answers \`void\` or a \`Result\` it reports itself`
    )
  }
  let refused = -1
  for (let i = 0; i < callee.paramTypes.length && refused < 0; i++) {
    // A compile-time function argument is not in the frame: the call is an
    // instantiation with the function in its body (WP29).
    if (!callee.isCompileTime(i) && !isSpawnable(ctx, callee.paramTypes[i])) {
      refused = i
    }
  }
  if (refused >= 0) {
    return ctx.errorType(
      call,
      `\`spawn\` hands \`${call.children[0].text}\` an argument of type ${ctx.table.typeName(callee.paramTypes[refused])}, which lives in the spawner's region and is freed when the spawner returns, while the task may still wait: a spawned task takes numbers, \`boolean\`s, enums and \`string\`s, which are copied into its own region, and objects and arrays, which it shares with the spawner`
    )
  }
  // Once: a generic caller's body is checked once per instantiation.
  recordRegionCall(ctx.program.asyncSpawns, expr, callee)
  return T_VOID
}

/**
 * WP49 stage 5: whether a spawned task may take a `type` argument. The task
 * outlives its spawner's call, so an argument is a value the frame holds (a
 * number, a `boolean`, an enum), a `string` the task copies into its own
 * region when it starts, or an object or array the task shares with its
 * spawner (`TypeTable.sharedWithTask`): the spawner keeps no arena scope that
 * could release it (`FunctionFacts.feedsTasks`), and the region rules hold the
 * task to them as memory outside its region (`taskFindings`).
 */
const isSpawnable = (ctx: CheckContext, type: i32): boolean =>
  type === T_ERROR ||
  isNumeric(type) ||
  type === T_BOOL ||
  type === T_STRING ||
  ctx.table.isEnum(type) ||
  ctx.table.sharedWithTask(type)

/**
 * `const [a, b] = await awaitAll(f(x), g(y))`, or `raceAll`'s, read off the tree: a
 * declarator whose pattern is a list of plain names and whose initializer is
 * an `await` of a call. The checker decides whether the call
 * is to one of the two, and how many names it takes; the sweep that refuses every other pattern leaves this
 * one to it.
 */
export const isAwaitAllShape = (decl: Node): boolean => {
  const pattern = decl.children[0]
  if (pattern.kind !== NodeKind.BindingPattern || pattern.text !== "[" || pattern.children.length === 0) {
    return false
  }
  for (const slot of pattern.children) {
    if (!isPlainSlot(slot)) {
      return false
    }
  }
  const init = unwrapParens(decl.children[2])
  return init.kind === NodeKind.Unary && init.text === "await" && directCall(init.children[0]) !== null
}

/**
 * Whether `join`, a checked call, is a join that cancels its other calls as
 * one ends: every `raceAll`, and an `awaitAll` whose every call answers a
 * `Result`, which cancels on the first `Err`.
 */
export const joinCancels = (program: CheckedProgram, table: TypeTable, join: Node): boolean => {
  const canonical = program.nodeBuiltins[join.id]
  if (canonical !== "async.awaitAll") {
    return canonical === "async.raceAll"
  }
  for (const call of join.children[1].children) {
    const callee = program.nodeCallees[unwrapParens(call).id]
    if (callee === null || !table.isResult(callee.returnType)) {
      return false
    }
  }
  return true
}

/** NL2193: a pattern over an `await` that is not a join's. */
const AWAIT_PATTERN: string =
  "A pattern may destructure an `await` only of `awaitAll(...)` or `raceAll(...)`, whose names are the calls' answers: await into a name, then destructure the name"

/**
 * What to say of a pattern over an `await` that `isAwaitAllShape` turned
 * down: NL2193 when the call is not a join's, and when it is, the slot
 * or the brace in the way, under the code of that join's form.
 */
export const awaitPatternMessage = (ctx: CheckContext, decl: Node, pattern: Node): string => {
  const init = unwrapParens(decl.children[2])
  const call = directCall(init.children[0])
  if (call === null) {
    return AWAIT_PATTERN
  }
  // The pass 1 sweep runs before imports are bound, so the import is read
  // as written.
  let form = ""
  for (const imp of ctx.program.imports) {
    if (imp.localName === call.children[0].text) {
      form =
        imp.specifier === "nish:async" && isJoin(imp.importedName) ? joinFormMessage(imp.importedName) : ""
    }
  }
  if (form.length === 0) {
    return AWAIT_PATTERN
  }
  if (pattern.text !== "[") {
    return `${form}; the answers are read by position, so the pattern is an array, not an object`
  }
  for (const slot of pattern.children) {
    if (slot.kind === NodeKind.Empty && slot.flags === 0) {
      return `${form}; a hole would drop a call's answer, so name it (\`_b\` if it goes unread)`
    }
  }
  return `${form}; each slot is a plain name, with no default, rest or nested pattern`
}

/** The first `orReturn()` that runs when `node`, a checked expression, is evaluated: one in an arrow's body does not. */
const orReturnIn = (ctx: CheckContext, node: Node): Node | null => {
  if (node.kind === NodeKind.Arrow) {
    return null
  }
  if (node.kind === NodeKind.Call && resultMethodName(ctx.program, ctx.table, node) === "orReturn") {
    return node
  }
  for (const child of node.children) {
    const found = orReturnIn(ctx, child)
    if (found !== null) {
      return found
    }
  }
  return null
}

/**
 * The declarator `isAwaitAllShape` read: the type of each name, or null
 * having refused. A name per call takes that call's answer, after the `i32` of
 * the winner's position in a `raceAll`. The calls are awaited together, so each
 * is an await edge of its own.
 */
export const checkAwaitAllDeclaration = (ctx: CheckContext, decl: Node, scope: Scope): i32[] | null => {
  const pattern = decl.children[0]
  const init = unwrapParens(decl.children[2])
  const call = unwrapParens(init.children[0])
  const imported = ctx.program.builtinImport(call.children[0].text)
  const what = imported === null ? "" : asyncBuiltinOf(imported)
  if (scope.lookup(call.children[0].text) !== null || imported === null || !isJoin(what)) {
    ctx.error(decl, AWAIT_PATTERN)
    return null
  }
  ctx.program.nodeBuiltins[call.id] = imported.canonical
  if (refuseAwaitHere(ctx, init)) {
    return null
  }
  const args = call.children[1].children
  const types: i32[] = []
  const race = what === "raceAll"
  if (race) {
    types.push(T_I32)
  }
  if (
    args.length < AWAIT_ALL_MIN ||
    args.length > AWAIT_ALL_MAX ||
    args.length + types.length !== pattern.children.length
  ) {
    ctx.error(call, joinFormMessage(what))
    return null
  }
  let first = true
  for (const arg of args) {
    const taken = directCall(arg)
    if (taken === null) {
      ctx.error(arg, directCallMessage(what))
      return null
    }
    const callee = checkTakenCall(ctx, taken, scope, what)
    if (callee === null) {
      return null
    }
    // The first call's arguments run before any call of the join has started.
    const early: Node | null = first ? null : orReturnIn(ctx, taken)
    if (early !== null) {
      ctx.error(early, joinOrReturnMessage(what))
      return null
    }
    recordAwait(ctx, callee, taken)
    recordRegionCall(race ? ctx.program.racedLanes : ctx.program.awaitedLanes, taken, callee)
    first = false
    types.push(callee.returnType)
  }
  return types
}

/** One await cycle `rejectAwaitCycles` found: reported at `site`, an await in `fn`. */
export class AwaitCycle {
  fn: FunctionSig
  site: Node
  message: string

  constructor(fn: FunctionSig, site: Node, message: string) {
    this.fn = fn
    this.site = site
    this.message = message
  }
}

/**
 * No recursion through `await` (§2): a cycle of await edges would nest a
 * callee's frame inside its own. Each function is walked once, depth first;
 * an edge back to a function still on the path closes a cycle, answered at
 * that edge's call with the cycle spelled out, for the caller to report in
 * the module `fn` is checked in.
 */
export const rejectAwaitCycles = (functions: FunctionSig[]): AwaitCycle[] => {
  const path: FunctionSig[] = []
  const found: AwaitCycle[] = []
  for (const fn of functions) {
    if (fn.awaitMark === 0) {
      walkAwaits(fn, path, found)
    }
  }
  return found
}

const walkAwaits = (fn: FunctionSig, path: FunctionSig[], found: AwaitCycle[]): void => {
  fn.awaitMark = 1
  path.push(fn)
  let i = 0
  while (i < fn.awaits.length) {
    const callee = fn.awaits[i].callee
    if (callee.awaitMark === 1) {
      found.push(new AwaitCycle(fn, fn.awaits[i].site, cycleMessage(path, callee)))
    } else if (callee.awaitMark === 0) {
      walkAwaits(callee, path, found)
    }
    i = i + 1
  }
  path.pop()
  fn.awaitMark = 2
}

/** `a -> b -> a`, from where the cycle starts on the path. */
const cycleMessage = (path: FunctionSig[], back: FunctionSig): string => {
  const names: string[] = []
  let on = false
  for (const fn of path) {
    on = on || fn === back
    if (on) {
      names.push(`\`${fn.sourceName}\` -> `)
    }
  }
  return `\`${back.sourceName}\` awaits itself (${names.join("")}\`${back.sourceName}\`): an awaited call's frame is nested in its caller's, so recursion through \`await\` has no size — write it as a loop`
}

/**
 * Whether the build writes the shim of a Node addon, which calls each exported
 * `async` function by its own name and wants its answer, not a frame
 * (`emitAsyncEntry` in `./emit.ts`).
 */
export const writesAddonShim = (opts: Options): boolean =>
  opts.emitNapi.length > 0 || opts.emitNapiAsync.length > 0

/**
 * Make every exported `async` function of `program` that calls `spawn` a
 * suspending one, whether or not it waits. In an addon the tasks it starts
 * have to end before its call returns, and only the entry a suspending
 * function gets runs the loop: a plain function of that name could not, as
 * another `async` function awaits it from inside a task. The spawns are found
 * by where they are written, so an export around an `async` arrow that spawns
 * counts as well, which costs it a frame.
 *
 * One answer differs from the executable's: where another function `spawn`s
 * such an export, it is a task, with a `taskId()` of its own and no cancel
 * from its spawner, and not the plain call LANGUAGE.md describes.
 */
export const waitForSpawned = (program: CheckedProgram, opts: Options): void => {
  for (const sig of program.functions) {
    if (!sig.isAsync() || !handedToHost(program, opts.strictExports, sig)) {
      continue
    }
    const { start, end } = sig.decl
    if (program.asyncSpawns.some((call) => call.node.start >= start && call.node.end <= end)) {
      sig.waits = true
    }
  }
}
