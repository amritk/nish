// Statement checking for stage1 (stage0's `src/checker/statements.ts` and
// stage0's `src/checker/control-flow.ts`, docs/wp14-selfhost.md milestone S3, pass 2).
//
// Every checker answers **whether the statement definitely terminates the
// path**, which is the same fact three rules read: a non-`void` function must
// return on every path, code after a terminator is unreachable, and
// `willReturn` in the attribute pass is only sound where a loop is known to
// end.
//
// Recovery is per statement, which is WP10's multi-error guarantee: stage0
// catches a `CompileError` around each one, and here the checkers report and
// carry on instead (D1). The cost is visible — every caller of a checker that
// can fail has to decide what to do next rather than being unwound past.

import { isOverloadSignature } from "../features/compat/overloads"
import { holdFinding } from "./hygiene"
import {
  addLocals,
  assignsVariable,
  captureNarrowings,
  checkCondition,
  checkExpression,
  clearNarrowingsAssignedIn,
  enumMembersOf,
  enumVariable,
  giveIndexKey,
  heldAcross,
  holdMembers,
  joinArms,
  literalIndexName,
  localsAssignedIn,
  memberSetName,
  memberSetOf,
  membersDisjoint,
  membersOfSet,
  narrow,
  narrowHeld,
  narrowToTags,
  refuseExpressionForm,
  refuseNarrowingStore,
  resolveMaybeAnnotation,
  stringEnumMismatch,
  tagVariable,
  unproven,
  WANT_INFERRED,
  WANT_MAYBE,
} from "./expressions"
import { isMaybeAnnotation } from "./validator"
import { foreignRest } from "./variadic"
import { syntaxKindName } from "./checker"
import { awaitPatternMessage, checkAwaitAllDeclaration, isAwaitAllShape } from "../features/async/check"
import { CheckContext, LOOP_BLOCK, LOOP_ITERATION, LOOP_SWITCH, SwitchFrame } from "./context"
import { ASYNC_RETURN_MESSAGE, refuseTypeForm, resolveType } from "./annotations"
import { declaredOrigin, elementOrigin, isCollectionStruct, isMapOwner, reduceStartHint } from "./generics"
import { structOf, walkReaderOf } from "./members"
import { plainSignature, staticNamedFirst } from "./structs"
import { isChannelClass, isIteratorMethod } from "../features/parallel/parallel"
import { FunctionSig, SWITCH_COVERED, SWITCH_OPEN, StructInfo } from "./program"
import { recordGuardFusion } from "../features/collections/fusion"
import { isOptionalChain, isStore, unwrapParens } from "../codegen/util"
import { terminatesControlFlow } from "./builtins"
import { checkKeptCause, rejectDiscardedResult } from "./result"
import { handsOkThrough } from "../features/failure/failure"
import { isCompatOptional, optionalParameterMessage, parameterFormHereMessage } from "./declarations"
import {
  FLAG_ABSTRACT,
  FLAG_ACCESSOR,
  FLAG_ASYNC,
  FLAG_AWAIT,
  FLAG_COMPUTED,
  FLAG_CONST,
  FLAG_CONSTRUCT,
  FLAG_DEFAULT,
  FLAG_FOREIGN,
  FLAG_OPTIONAL,
  FLAG_PROPERTY,
  FLAG_READONLY,
  FLAG_REST,
  FLAG_SIGNATURE,
  FLAG_STATIC,
  FLAG_VAR,
  Node,
  NodeKind,
  awaitsInitializer,
  bindsHiddenReceiver,
  isPatternName,
  isPlainSlot,
  patternOf,
  patternSlotName,
} from "../syntax/nodes"
import { JSON_OPTIONS, jsonOptionsShapeMessage } from "../features/json/typed"
import { caseValue, foldConstant } from "./constants"
import { annotationSpelling, elementSpelling, isFreshArrayExpression, typedArraySpelling } from "./arrays"
import { Local, STORAGE_LOCAL, Scope, TypeOrigin } from "./symbols"
import { isInteger, T_ERROR, T_STRING, T_U64, T_VOID } from "./types"
import {
  flowBegin,
  flowDoCondition,
  flowEnd,
  flowForUpdate,
  flowHead,
  flowNoteBack,
  flowNoteBreak,
  flowUpdated,
} from "./loop-flow"

/** How a terminating statement is named in the unreachable-code diagnostic. */
const terminatorName = (stmt: Node): string => {
  switch (stmt.kind) {
    case NodeKind.ExprStmt:
      return "process.exit"
    case NodeKind.Return:
      return "return"
    case NodeKind.Break:
      return "break"
    case NodeKind.Continue:
      return "continue"
    case NodeKind.Throw:
      return "throw"
    case NodeKind.If:
      return "an `if` whose branches all return"
    case NodeKind.Switch:
      // With no `default`, a `switch` ends the path only by covering every
      // variant of a union, which a program written before that rule kept a
      // trailing `return` for: say that the line can go.
      for (const clause of stmt.children[1].children) {
        if (clause.kind === NodeKind.Default) {
          return "a `switch` whose clauses all return"
        }
      }
      return "a `switch` that covers every variant of its union: every path leaves inside it, so the code after it can be deleted"
    case NodeKind.Labeled:
      // A labelled loop or `switch` ends the path as it would unlabelled; a
      // labelled block ends it only when every path through it returns.
      if (stmt.children[0].kind === NodeKind.Block) {
        return "a labelled block whose paths all return"
      }
      return terminatorName(stmt.children[0])
    default:
      return "an infinite loop"
  }
}

/**
 * A labelled loop or `switch` is checked as one, its label naming it to the
 * `break` and `continue` inside. A labelled block has a way out besides its
 * end — each `break` to its label — so what holds after it is what holds at
 * every one of those, joined as a `switch`'s exits are (`joinExits`).
 */
const checkLabeled = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  const target = stmt.children[0]
  const label = stmt.text
  switch (target.kind) {
    case NodeKind.While:
      return checkWhile(ctx, target, scope, label)
    case NodeKind.Do:
      return checkDo(ctx, target, scope, label)
    case NodeKind.For:
      return checkFor(ctx, target, scope, label)
    case NodeKind.ForOf:
      return checkForOf(ctx, target, scope, label)
    case NodeKind.Switch:
      return checkSwitch(ctx, target, scope, label)
    default:
      break
  }
  // Phase 0 lets a label on nothing else through.
  const assigned: Local[] = []
  localsAssignedIn(ctx, target, scope, assigned)
  const frame = new SwitchFrame(assigned, scope)
  ctx.switchFrames.push(frame)
  ctx.pushLoop(LOOP_BLOCK, label)
  const inner = scope.child()
  const terminates = checkStatements(ctx, target.children, inner)
  const broke = ctx.popLoop()
  ctx.switchFrames.pop()
  if (!broke) {
    scope.adopt(inner)
    return terminates
  }
  if (!terminates) {
    snapshotExit(ctx, frame, inner)
  }
  joinExits(ctx, target, scope, frame, [])
  return false
}

/** A statement list in its own scope; true when the list terminates the path. */
/**
 * A block's end is the only way past it, so what its statements proved and
 * stored about the variables outside it holds after it: an arm of an `if`
 * ends where its block does.
 */
const checkBlock = (ctx: CheckContext, block: Node, scope: Scope): boolean => {
  const inner = scope.child()
  const terminates = checkStatements(ctx, block.children, inner)
  scope.adopt(inner)
  return terminates
}

/** A statement list in `scope`; the caller decides whether that is a new one. */
export const checkStatements = (ctx: CheckContext, stmts: Node[], scope: Scope): boolean => {
  // A list *inside* a statement that has already been refused is never reached
  // in stage0: the throw left the enclosing statement, clause bodies and all.
  // Without this the loop below would clear `errored` on the clause's first
  // statement and start reporting again inside a `switch` stage0 had
  // abandoned at its discriminant (`tests/cases/cf_switch_break` in f64 mode).
  if (ctx.errored) {
    return false
  }
  let terminator: Node | null = null
  for (const stmt of stmts) {
    // The recovery point, and the reason it is *here*: stage0 wraps each
    // statement of each list in its own `try`, so a `CompileError` thrown from
    // anywhere inside one statement costs exactly that statement's worth of
    // checking and the next statement starts clean
    // (`checkStatements` in stage0's `src/checker/statements.ts`). `errored` is this
    // file's throw, so it is cleared exactly where that `catch` is.
    ctx.errored = false
    const before = terminator
    if (before !== null) {
      ctx.error(stmt, `Unreachable code after ${terminatorName(before)}`)
      terminator = null // report once per list, then keep checking
    }
    if (checkStatement(ctx, stmt, scope)) {
      terminator = stmt
    }
    if (stmt.kind === NodeKind.Var) {
      keySteadyVariables(ctx, stmt.children[0], stmts)
    }
  }
  // A list that ran has recovered from everything inside it — that is what
  // per-statement recovery means — so the flag does not escape it. The early
  // return above deliberately leaves it set instead: a list skipped because
  // its enclosing statement was already refused has recovered from nothing,
  // and its siblings (the other clauses of a `switch`, the `else` of an `if`
  // whose condition failed) must be skipped too.
  ctx.errored = false
  return terminator !== null
}

/**
 * Key an index through each `let` of `list` that nothing in `within` assigns
 * by the variable itself (`Local.pathIndex`), as TypeScript narrows `xs[i]`
 * through a `let` its block never assigns, a closure's body included. A `let`
 * of the module is not one of them: its list never comes here.
 */
const keySteadyVariables = (ctx: CheckContext, list: Node, within: Node[]): void => {
  for (const decl of list.children) {
    const local = ctx.program.nodeLocals[decl.id]
    if (local === null || !local.mutable || local.pathIndex !== "") {
      continue
    }
    let written = false
    for (const node of within) {
      if (assignsVariable(node, local.name)) {
        written = true
      }
    }
    if (!written) {
      giveIndexKey(ctx, local)
    }
  }
}

const checkStatement = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  // WP49: an `await` stands at the top of an expression statement, a
  // `let`/`const` or a `return`, and nowhere else (`isAwaitSite`).
  const saved = ctx.awaitStatement
  const site = stmt.kind === NodeKind.ExprStmt || stmt.kind === NodeKind.Var || stmt.kind === NodeKind.Return
  ctx.awaitStatement = site ? stmt : null
  const ends = checkStatementKind(ctx, stmt, scope)
  ctx.awaitStatement = saved
  return ends
}

const checkStatementKind = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  // This statement has been refused already: stage0's `throw` would have left
  // it by now and reported nothing further (`context.ts`, `errored`).
  // Answering "does not fall through" would invent a terminator, so this
  // answers false and the list moves on to the next statement.
  if (ctx.errored) {
    return false
  }
  switch (stmt.kind) {
    case NodeKind.Block:
      return checkBlock(ctx, stmt, scope)
    case NodeKind.Var:
      checkVariableList(ctx, stmt, scope)
      return false
    case NodeKind.ExprStmt:
      ctx.statementExpression = stmt.children[0]
      // WP16: a failure may not be dropped.
      rejectDiscardedResult(ctx, stmt.children[0], checkExpression(ctx, stmt.children[0], scope, -1), scope)
      ctx.statementExpression = null
      // `process.exit(n)` and `panic(m)` end the path exactly as `return` does.
      return terminatesControlFlow(ctx, stmt.children[0])
    case NodeKind.Return:
      return checkReturn(ctx, stmt, scope)
    case NodeKind.If:
      return checkIf(ctx, stmt, scope)
    case NodeKind.While:
      return checkWhile(ctx, stmt, scope, "")
    case NodeKind.Do:
      return checkDo(ctx, stmt, scope, "")
    case NodeKind.For:
      return checkFor(ctx, stmt, scope, "")
    case NodeKind.ForOf:
      return checkForOf(ctx, stmt, scope, "")
    case NodeKind.Switch:
      return checkSwitch(ctx, stmt, scope, "")
    case NodeKind.Labeled:
      return checkLabeled(ctx, stmt, scope)
    case NodeKind.Break:
      return checkBreak(ctx, stmt, scope)
    case NodeKind.Continue:
      return checkContinue(ctx, stmt, scope)
    case NodeKind.Throw:
      checkExpression(ctx, stmt.children[0], scope, -1)
      return true
    default:
      // Every other statement kind is refused before a body is checked — by
      // Phase 0, the parser or the pass 1 sweep — so what arrives here is the
      // empty statement `;`, named by its syntax kind as stage0 named it
      // (NL2260, `tests/cases/reject_stmt_empty`).
      ctx.error(stmt, `Unsupported statement in Phase 1: ${syntaxKindName(stmt.kind)}`)
      return false
  }
}

const checkReturn = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  const current = ctx.current
  const want = current === null ? T_ERROR : current.returnType
  const value = stmt.children[0]
  if (value.kind === NodeKind.Empty) {
    if (want !== T_VOID && want !== T_ERROR) {
      ctx.error(stmt, `Expected a return value of type ${ctx.table.typeName(want)}`)
    }
    return true
  }
  checkReturnValue(ctx, value, scope)
  return true
}

/**
 * The value of a `return`, checked against the enclosing function's return
 * type. Shared with the concise arrow body (`=> n * 2`), which means the same
 * thing as a block with one `return` (docs/wp22-arrow-functions.md).
 */
export const checkReturnValue = (ctx: CheckContext, value: Node, scope: Scope): void => {
  const current = ctx.current
  const want = current === null ? T_ERROR : current.returnType
  const got = checkExpression(ctx, value, scope, want)
  if (
    got !== T_ERROR &&
    want !== T_ERROR &&
    !ctx.table.assignable(got, want) &&
    !handsOkThrough(ctx, value, got, want)
  ) {
    ctx.error(
      value,
      `Return type mismatch: function returns ${ctx.table.typeName(want)} but expression is ${ctx.table.typeName(got)}${reduceStartHint(ctx, got, want)}`
    )
    return
  }
  if (got !== T_ERROR) {
    checkKeptCause(ctx, value, want, scope)
  }
}

/**
 * The concise body of an arrow whose answer is `void`, `(x) => log(x)` handed
 * to `forEach`: an expression statement, as TypeScript reads it, so a call
 * that answers nothing is legal there and whatever the body answers is
 * dropped. An arrow that writes `: void` itself is held to `tsc`'s rule too:
 * its body may answer nothing else.
 */
export const checkVoidConciseBody = (ctx: CheckContext, body: Node, scope: Scope, written: boolean): void => {
  // A store is refused even here, where its value is dropped: the rule reads
  // the arrow as written, not the type its context gives it.
  ctx.statementExpression = isStore(unwrapParens(body)) ? null : body
  const got = checkExpression(ctx, body, scope, -1)
  ctx.statementExpression = null
  rejectDiscardedResult(ctx, body, got, scope)
  if (written && got !== T_VOID && got !== T_ERROR) {
    ctx.error(
      body,
      `Return type mismatch: function returns void but expression is ${ctx.table.typeName(got)}`
    )
  }
}

/**
 * Each `let`/`const` of a list, declared in `scope`. Shared with a `for`
 * initializer. A destructuring pattern's names are declarators of the list
 * (`Parser.lowerPattern`), after its head; one whose receiver the head
 * refused is declared as `T_ERROR`, silently.
 */
const checkVariableList = (ctx: CheckContext, list: Node, scope: Scope): void => {
  const mutable = (list.flags & FLAG_CONST) === 0
  let refused = false
  for (const decl of list.children[0].children) {
    const pattern = patternOf(decl)
    if (pattern === null && isPatternName(decl)) {
      checkPatternName(ctx, decl, scope, mutable, refused)
    } else if (pattern === null) {
      checkDeclarator(ctx, decl, scope, mutable, decl.children[0].text)
    } else if (decl.children[0].kind !== NodeKind.BindingPattern) {
      refused = checkPatternHead(ctx, decl, pattern, scope, mutable)
    } else if (isAwaitAllShape(decl)) {
      declareAwaitAll(ctx, decl, scope)
    } else {
      // `= await` the sweep refused (NL2193), left whole by the parser.
      declareSlots(ctx, pattern, scope, mutable, true)
    }
  }
}

/** One `let`/`const` declarator binding `name`, declared in `scope`. */
const checkDeclarator = (
  ctx: CheckContext,
  decl: Node,
  scope: Scope,
  mutable: boolean,
  name: string
): void => {
  const annotation = decl.children[1]
  // The annotation is resolved first, so that a refused initializer still
  // leaves the variable its declared type (see below).
  // WP32: `const a: V | undefined = m.get(k)`, the one spelling of the maybe type.
  let declared = -1
  if (annotation.kind !== NodeKind.Empty) {
    declared = isMaybeAnnotation(annotation)
      ? resolveMaybeAnnotation(ctx, annotation)
      : resolveType(annotation, ctx)
  }
  const initializer = decl.children[2]
  if (initializer.kind === NodeKind.Empty) {
    ctx.error(decl, `Variable \`${name}\` must be initialized`)
    const origin = declaredOrigin(ctx, annotation, initializer, scope)
    declareLocal(ctx, scope, decl, decl.children[0], name, declared < 0 ? T_ERROR : declared, mutable, origin)
    return
  }
  // WP32: a `const` is one of the places a maybe may go, and a `let` is not,
  // however it is annotated, so its initialiser is refused as NL2361.
  let want = declared
  if (!mutable && declared < 0) {
    want = WANT_MAYBE
  } else if (mutable && ctx.table.isMaybe(declared)) {
    want = -1
  } else if (mutable && declared < 0) {
    want = WANT_INFERRED
  }
  const initType = checkExpression(ctx, initializer, scope, want)
  // A pattern's hidden receiver is named by the pattern as written.
  const shown = bindsHiddenReceiver(decl) ? ctx.textOf(decl.children[3]) : name
  // An inferred type never carries the initialiser's proof (#234):
  // `let y = r` inside `if (r.ok)` is a `Result`, and `y` may be assigned
  // an error later.
  let type = declared < 0 ? unproven(ctx, initType) : declared
  const enumText: string | null =
    declared >= 0 && initType !== T_ERROR ? stringEnumMismatch(ctx, declared, initType, initializer) : null
  if (enumText !== null) {
    ctx.error(initializer, enumText)
  } else if (declared >= 0 && initType !== T_ERROR && !ctx.table.assignable(initType, declared)) {
    ctx.error(
      initializer,
      `Cannot initialize ${ctx.table.typeName(declared)} variable \`${shown}\` with ${ctx.table.typeName(initType)}`
    )
  }
  if (declared >= 0 && initType !== T_ERROR) {
    refuseNarrowingStore(ctx, initializer, declared, `The variable \`${shown}\``)
  }
  if (type === T_VOID) {
    ctx.error(decl, "Cannot declare a variable of type void")
    type = T_ERROR
  }
  // A refused initializer still declares the variable, as its annotation or
  // else as `T_ERROR`, so later uses stay silent rather than each reporting
  // an `Unknown identifier` (#275).
  if (ctx.errored && declared < 0) {
    type = T_ERROR
  }
  // WP33 R2: `const t = new Float64Array(n)` is a `Float64Array` to
  // TypeScript as surely as an annotation would make it, so an unannotated
  // binding takes its initialiser's spelling. Read before the name is
  // declared, so that the initialiser's names are the outer ones.
  const typedArray =
    annotation.kind !== NodeKind.Empty
      ? annotationSpelling(ctx, true, annotation)
      : typedArraySpelling(ctx, initializer, scope)
  declareLocal(
    ctx,
    scope,
    decl,
    decl.children[0],
    name,
    type,
    mutable,
    declaredOrigin(ctx, annotation, initializer, scope)
  )
  const local = ctx.program.nodeLocals[decl.id]
  if (local !== null) {
    local.typedArray = typedArray
    // `xs[i]` is `xs[0]` after `const i = 0`, annotated or not, as it is to
    // TypeScript; only an unannotated one has the literal type that keys
    // `xs[j]` the same after `const j = i`.
    const literal = mutable ? "" : literalIndexName(initializer, scope)
    if (literal !== "") {
      local.pathIndex = literal
      local.literalKey = annotation.kind === NodeKind.Empty ? literal : ""
    }
    holdMembers(ctx, scope, local, initializer)
  }
  if (local !== null && !mutable && ctx.table.isArray(ctx.table.stripNull(type))) {
    local.fresh = isFreshArrayExpression(initializer)
  }
}

/**
 * The head of a destructuring declarator, `const { x, y: py } = p` or `let
 * [a, , c] = xs`: its receiver checked as one a pattern may read, once, and
 * the names the sweep refused (`refusePattern`) declared. Where the names
 * read `p` itself the head is the first of them; otherwise it binds the
 * hidden `const` they read, evaluated once. Answers whether the receiver
 * was refused, so that the names after the head are declared silently.
 */
const checkPatternHead = (
  ctx: CheckContext,
  decl: Node,
  pattern: Node,
  scope: Scope,
  mutable: boolean
): boolean => {
  if (isPatternName(decl)) {
    const receiver = decl.children[2].children[0]
    const fits = patternReceiverFits(ctx, pattern, checkExpression(ctx, receiver, scope, -1), receiver)
    checkPatternName(ctx, decl, scope, mutable, !fits)
    return !fits
  }
  let fits = false
  if (decl.children[2].kind === NodeKind.Empty) {
    ctx.error(decl, "A destructuring declaration must be initialized")
    declareLocal(ctx, scope, decl, decl.children[0], decl.children[0].text, T_ERROR, false, null)
  } else {
    checkDeclarator(ctx, decl, scope, false, decl.children[0].text)
    const local = ctx.program.nodeLocals[decl.id]
    fits = patternReceiverFits(ctx, pattern, local === null ? T_ERROR : local.type, decl.children[2])
  }
  declareSlots(ctx, pattern, scope, mutable, false)
  return !fits
}

/**
 * One name of a pattern, `x = <receiver>.x` or `a = <receiver>[0]`, checked
 * as any declarator once its receiver is known to have the field: a
 * `refused` receiver, or one of no type, declares it as `T_ERROR`, so later
 * uses stay silent (#275).
 */
const checkPatternName = (
  ctx: CheckContext,
  decl: Node,
  scope: Scope,
  mutable: boolean,
  refused: boolean
): void => {
  const read = decl.children[2]
  const name = decl.children[0]
  const type = refused ? T_ERROR : checkExpression(ctx, read.children[0], scope, -1)
  const info: StructInfo | null = type === T_ERROR ? null : structOf(ctx, type)
  const missing = info !== null && read.kind === NodeKind.Member && info.field(read.text) === null
  if (missing && info !== null) {
    const method = info.method(read.text) === null ? "" : `; \`${read.text}\` is a method, so call it instead`
    ctx.error(
      read,
      `Cannot destructure field \`${read.text}\`: ${ctx.table.typeName(type)} has no such field${method}`
    )
  }
  if (type === T_ERROR || missing) {
    declareLocal(ctx, scope, decl, name, name.text, T_ERROR, mutable, null)
  } else {
    checkDeclarator(ctx, decl, scope, mutable, name.text)
  }
}

/**
 * Whether a pattern may read a `type`, refusing it where not: a value that
 * may be null or missing, a string, a `Map`, and anything else that is not a
 * class or interface value under `{` or an array under `[`.
 */
const patternReceiverFits = (ctx: CheckContext, pattern: Node, type: i32, at: Node): boolean => {
  if (type === T_ERROR) {
    return false
  }
  const info = structOf(ctx, type)
  if (ctx.table.isNullable(type) || ctx.table.isMaybe(type)) {
    ctx.error(
      at,
      `Cannot destructure ${ctx.table.typeName(type)}, which may be absent; narrow it first, as in \`if (p !== null)\``
    )
  } else if (type === T_STRING) {
    ctx.error(at, "A `string` cannot be destructured; read each character by its index")
  } else if (info !== null && isMapOwner(info)) {
    ctx.error(at, "A `Map` cannot be destructured; read each value with `get`")
  } else if (pattern.text === "{" && (info === null || !ctx.table.isStruct(type))) {
    ctx.error(at, `An object pattern reads a class or interface value, got ${ctx.table.typeName(type)}`)
  } else if (pattern.text === "[" && !ctx.table.isArray(type)) {
    ctx.error(at, `An array pattern reads an array, got ${ctx.table.typeName(type)}`)
  } else {
    return true
  }
  return false
}

/**
 * The plain names of a pattern's slots, each declared as `T_ERROR`: those of
 * the slots the sweep refused (a default or a rest), which
 * `Parser.lowerPattern` gave no declarator, or with `all` every one.
 */
const declareSlots = (
  ctx: CheckContext,
  pattern: Node,
  scope: Scope,
  mutable: boolean,
  all: boolean
): void => {
  for (const slot of pattern.children) {
    const name = patternSlotName(slot)
    if (name.kind === NodeKind.Ident && (all || !isPlainSlot(slot))) {
      declareLocal(ctx, scope, name, name, name.text, T_ERROR, mutable, null)
    }
  }
}

/**
 * WP49: `const [a, b] = await awaitAll(f(x), g(y))`, or `raceAll`'s, the one pattern a
 * declaration takes (the sweep refused every other). Each name is a `const`
 * of its call's answer type; a refused declarator still declares them, as
 * `T_ERROR`, so later uses stay silent (#275).
 */
const declareAwaitAll = (ctx: CheckContext, decl: Node, scope: Scope): void => {
  if (!isAwaitAllShape(decl)) {
    return // refused by the sweep
  }
  const types = checkAwaitAllDeclaration(ctx, decl, scope)
  const names = decl.children[0].children
  for (let i = 0; i < names.length; i++) {
    const name = names[i]
    let type = types !== null && i < types.length ? types[i] : T_ERROR
    if (type === T_VOID) {
      ctx.error(name, "Cannot declare a variable of type void")
      type = T_ERROR
    }
    declareLocal(ctx, scope, name, name, name.text, type, false, null)
  }
}

/**
 * `origin` is the type as a generic template wrote it, when the local is
 * declared in an instantiation's body (WP18 G6), and `null` everywhere else.
 */
const declareLocal = (
  ctx: CheckContext,
  scope: Scope,
  decl: Node,
  site: Node,
  name: string,
  type: i32,
  mutable: boolean,
  origin: TypeOrigin | null
): void => {
  const local = new Local(name, type, mutable, STORAGE_LOCAL)
  local.origin = origin
  if (decl.kind === NodeKind.VarDecl && bindsHiddenReceiver(decl)) {
    ctx.program.nameHiddenReceiver(name, ctx.textOf(decl.children[3]))
  }
  if (!scope.declare(local)) {
    ctx.error(site, `Duplicate declaration of \`${name}\``)
    return
  }
  ctx.program.nodeLocals[decl.id] = local
}

const checkIf = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  checkCondition(ctx, stmt.children[0], scope)
  const otherwise = stmt.children[2]
  // What the arms assign reads, after the `if`, as what the arms that fall
  // through left it: an arm's store drops the narrowing from the whole chain,
  // so what held before is kept aside and put back once the arms are checked.
  const assigned: Local[] = []
  localsAssignedIn(ctx, stmt.children[1], scope, assigned)
  localsAssignedIn(ctx, otherwise, scope, assigned)
  const before = new Scope(null)
  captureNarrowings(assigned, scope, before)
  const thenScope = scope.child()
  narrow(ctx, stmt.children[0], thenScope, true)
  const thenTerminates = checkStatement(ctx, stmt.children[1], thenScope)
  recordGuardFusion(ctx, stmt) // WP32 S5: `if (!s.has(x)) { s.add(x); ... }` is one probe
  const thenEnd = new Scope(null)
  captureNarrowings(assigned, thenScope, thenEnd)
  captureNarrowings(assigned, before, scope)
  const elseScope = scope.child()
  narrow(ctx, stmt.children[0], elseScope, false)
  if (otherwise.kind === NodeKind.Empty) {
    // `if (p === null) return;` leaves `p` narrowed for everything after it.
    if (thenTerminates) {
      narrow(ctx, stmt.children[0], scope, false)
    } else {
      const all = lateAssigned(ctx, stmt, scope, assigned, thenScope, thenEnd)
      const elseEnd = new Scope(null)
      captureNarrowings(all, elseScope, elseEnd)
      joinArms(ctx, all, scope, thenEnd, elseEnd)
      joinTested(ctx, testedIn(thenScope, elseScope, all), [thenScope, elseScope], scope)
    }
    return false
  }
  const elseTerminates = checkStatement(ctx, otherwise, elseScope)
  const all = lateAssigned(ctx, stmt, scope, assigned, thenScope, thenEnd)
  const elseEnd = new Scope(null)
  captureNarrowings(all, elseScope, elseEnd)
  // Only one arm falls through, so what holds after the `if` is what holds at
  // the end of that arm: the test's side of it, less what the arm assigned —
  // `if (p === null) { return; } else { p = q; }` leaves `p` nullable — and
  // plus what it proved, as an `else if` whose own branch leaves does.
  if (thenTerminates && !elseTerminates) {
    scope.adopt(elseScope)
    takeArm(all, elseEnd, scope)
  } else if (elseTerminates && !thenTerminates) {
    scope.adopt(thenScope)
    takeArm(all, thenEnd, scope)
  } else if (!thenTerminates && !elseTerminates) {
    joinArms(ctx, all, scope, thenEnd, elseEnd)
    joinTested(ctx, testedIn(thenScope, elseScope, all), [thenScope, elseScope], scope)
  }
  return thenTerminates && elseTerminates
}

/**
 * The variables `first` or `second` narrowed by a test of their own, an arm's
 * condition or a statement in it, other than those in `assigned`.
 */
const testedIn = (first: Scope, second: Scope, assigned: Local[]): Local[] => {
  const seen: Local[] = []
  addLocals(seen, first.narrowedVars)
  addLocals(seen, first.heldVars)
  addLocals(seen, second.narrowedVars)
  addLocals(seen, second.heldVars)
  const tested: Local[] = []
  for (const local of seen) {
    if (assigned.indexOf(local) < 0) {
      tested.push(local)
    }
  }
  return tested
}

/**
 * Each of `locals`, which no arm assigns but some arm's test narrowed, is
 * after the statement what any of the ways out, `ends`, left it, as
 * TypeScript joins it: `if (c) { if (k === Kind.A) { return; } } else { if
 * (k === Kind.A) { return; } }` leaves `k` not `Kind.A`. Every end starts from
 * what held before, so the join is never wider than that; it is taken apart
 * from `scope`, so what an outer scope proved is not dropped, and kept only
 * where it narrows.
 */
const joinTested = (ctx: CheckContext, locals: Local[], ends: Scope[], scope: Scope): void => {
  for (const local of locals) {
    let joined = ends[0]
    let i = 1
    while (i < ends.length) {
      const next = new Scope(null)
      joinArms(ctx, [local], next, joined, ends[i])
      joined = next
      i = i + 1
    }
    if (joined.narrowingIndex(local) >= 0 || joined.heldBy(local) >= 0) {
      captureNarrowings([local], joined, scope)
    }
  }
}

/**
 * Every local the arms of `stmt` assign, read again once they are checked: a
 * path such as `h.k` has a variable only from its first mention, so one first
 * named inside an arm is missing from `assigned`, read before the arms. What
 * the then-arm left such a path is recorded in `thenEnd` now; it had no
 * narrowing before the `if`, so nothing of it needs putting back.
 */
const lateAssigned = (
  ctx: CheckContext,
  stmt: Node,
  scope: Scope,
  assigned: Local[],
  thenScope: Scope,
  thenEnd: Scope
): Local[] => {
  const all: Local[] = []
  addLocals(all, assigned)
  localsAssignedIn(ctx, stmt.children[1], scope, all)
  localsAssignedIn(ctx, stmt.children[2], scope, all)
  const late: Local[] = []
  for (let i = assigned.length; i < all.length; i++) {
    late.push(all[i])
  }
  captureNarrowings(late, thenScope, thenEnd)
  return all
}

/** What each of `locals` reads as in `scope` is what the one arm that falls through, `end`, left it. */
const takeArm = (locals: Local[], end: Scope, scope: Scope): void => {
  for (const local of locals) {
    scope.clearNarrowing(local)
  }
  captureNarrowings(locals, end, scope)
}

const checkWhile = (ctx: CheckContext, stmt: Node, scope: Scope, label: string): boolean => {
  const flow = flowBegin(ctx, stmt, scope, "while")
  const held = heldAcross(ctx, stmt, scope)
  clearNarrowingsAssignedIn(ctx, stmt, scope)
  scope.adopt(held)
  flowHead(ctx, flow, scope, scope)
  checkCondition(ctx, stmt.children[0], scope)
  const body = scope.child()
  narrow(ctx, stmt.children[0], body, true)
  ctx.pushLoop(LOOP_ITERATION, label)
  if (!checkStatement(ctx, stmt.children[1], body)) {
    flowNoteBack(ctx, body)
  }
  const broke = ctx.popLoop()
  scope.adopt(held)
  flowEnd(ctx, flow, scope)
  // `while (true)` that nothing breaks out of never falls through, which is
  // what lets a function end with one and still return on every path.
  return stmt.children[0].kind === NodeKind.True && !broke
}

const checkDo = (ctx: CheckContext, stmt: Node, scope: Scope, label: string): boolean => {
  const flow = flowBegin(ctx, stmt, scope, "do")
  const held = heldAcross(ctx, stmt, scope)
  clearNarrowingsAssignedIn(ctx, stmt, scope)
  scope.adopt(held)
  flowHead(ctx, flow, scope, scope)
  ctx.pushLoop(LOOP_ITERATION, label)
  const inner = scope.child()
  if (!checkStatement(ctx, stmt.children[0], inner)) {
    flowNoteBack(ctx, inner)
  }
  const broke = ctx.popLoop()
  scope.adopt(held)
  flowDoCondition(ctx, flow, scope)
  checkCondition(ctx, stmt.children[1], scope)
  flowEnd(ctx, flow, scope)
  return stmt.children[1].kind === NodeKind.True && !broke
}

/**
 * A `for` header's initializer or incrementor, whose value nothing reads. Only
 * a store is marked as the statement it is: a call there keeps the answer it
 * has as an expression.
 */
const checkHeaderExpression = (ctx: CheckContext, expr: Node, scope: Scope): void => {
  ctx.statementExpression = isStore(unwrapParens(expr)) ? expr : null
  checkExpression(ctx, expr, scope, -1)
  ctx.statementExpression = null
}

const checkFor = (ctx: CheckContext, stmt: Node, scope: Scope, label: string): boolean => {
  const flow = flowBegin(ctx, stmt, scope, "for")
  const held = heldAcross(ctx, stmt, scope)
  clearNarrowingsAssignedIn(ctx, stmt, scope)
  scope.adopt(held)
  // The initializer's variables live in a scope of their own, so `i` is not
  // visible after the loop and two `for` loops may both declare one.
  const outer = scope.child()
  const initializer = stmt.children[0]
  if (initializer.kind === NodeKind.Var) {
    checkVariableList(ctx, initializer, outer)
    keySteadyVariables(ctx, initializer.children[0], [stmt.children[1], stmt.children[2], stmt.children[3]])
  } else if (initializer.kind !== NodeKind.Empty) {
    checkHeaderExpression(ctx, initializer, outer)
  }
  const initializerErrored = ctx.errored
  flowHead(ctx, flow, scope, outer)
  const condition = stmt.children[1]
  if (condition.kind !== NodeKind.Empty) {
    checkCondition(ctx, condition, outer)
  }
  const body = outer.child()
  if (condition.kind !== NodeKind.Empty) {
    narrow(ctx, condition, body, true)
  }
  // A body that is one statement, not a block, leaves `errored` set when it
  // is refused; the update is checked after it, but is no part of it.
  const headErrored = ctx.errored
  ctx.pushLoop(LOOP_ITERATION, label)
  if (!checkStatement(ctx, stmt.children[3], body)) {
    flowNoteBack(ctx, body)
  }
  const broke = ctx.popLoop()
  // A refused initializer declared nothing the update could miss, so the
  // update is still judged; `let i = <refused>` did, and silences it.
  ctx.errored = headErrored && (!initializerErrored || initializer.kind === NodeKind.Var)
  // The update runs after the body, on what its end and its continues leave,
  // so a store there reaches the next iteration's head, not this body.
  const update = stmt.children[2]
  if (update.kind !== NodeKind.Empty) {
    const tail = outer.child()
    flowForUpdate(ctx, flow, tail)
    checkHeaderExpression(ctx, update, tail)
    flowUpdated(ctx, flow, tail)
  }
  ctx.errored = ctx.errored || headErrored
  scope.adopt(held)
  flowEnd(ctx, flow, scope)
  return condition.kind === NodeKind.Empty && !broke
}

const checkForOf = (ctx: CheckContext, stmt: Node, scope: Scope, label: string): boolean => {
  // `for await` and a head that is not a declaration never get here: pass 1
  // refuses them (`refuseUnsupportedForms`), so the head is a VAR.
  const flow = flowBegin(ctx, stmt, scope, "for-of")
  const held = heldAcross(ctx, stmt, scope)
  clearNarrowingsAssignedIn(ctx, stmt, scope)
  scope.adopt(held)
  // The head, before the iterable, in stage0's order (stage0's `src/checker/arrays.ts`).
  // The parser reads `for (const x = 0, y = 1 of a)` and `for (const x: i32 of
  // a)` without complaint, because the grammar it uses for the head is the
  // ordinary variable-declaration one; the rules about what a `for...of` head
  // may say belong to the checker, and stage1 was missing all three of them.
  // It compiled the first of those, bound `x`, and dropped `y` on the floor.
  const list = stmt.children[0].children[0]
  if (list.children.length !== 1) {
    // At the declaration, not at its first declarator: stage0's caret is under
    // `const`, and `stmt.children[0]` is the node that starts there.
    ctx.error(stmt.children[0], "`for...of` declares exactly one variable")
    return false
  }
  const decl = list.children[0]
  if (decl.children[1].kind !== NodeKind.Empty) {
    ctx.error(decl.children[1], "The `for...of` variable takes the element type; remove the annotation")
    return false
  }
  if (decl.children[2].kind !== NodeKind.Empty) {
    ctx.error(decl.children[2], "The `for...of` variable cannot have an initializer")
    return false
  }
  // WP32: `m.keys()` and `m.values()` are legal here and nowhere else, which
  // `checkMethodCall` learns from `forOfWalk` (docs/wp32-map.md §6.2).
  ctx.forOfWalk = stmt
  const iterable = checkExpression(ctx, stmt.children[1], scope, -1)
  ctx.forOfWalk = null
  const outer = scope.child()
  const pattern = patternOf(decl)
  let element = T_ERROR
  if (ctx.program.nodeCallees[stmt.id] === null && iterable !== T_ERROR) {
    if (ctx.table.isArray(iterable)) {
      element = ctx.table.refOf(iterable)
    } else if (iterable === T_STRING) {
      // WP28 C1: the compatibility dialect's `for-of-string` walks a string a
      // code point per pass, each a `string` of its bytes (`emitStringWalk`).
      if (ctx.compatAllows("for-of-string")) {
        element = T_STRING
      } else {
        ctx.errorFeature(stmt.children[1], "`for...of` requires an array, got string", "for-of-string")
      }
    } else if (checkChannelWalk(ctx, stmt, iterable)) {
      // WP29 P3: a receive per pass, recorded as a walk is
    } else if (!checkCollectionWalk(ctx, stmt, iterable)) {
      ctx.error(stmt.children[1], `\`for...of\` requires an array, got ${ctx.table.typeName(iterable)}`)
    }
  }
  // WP32: a walk's reader, recorded by `checkWalkIterable` or `checkCollectionWalk`, gives its variable its type.
  const walked = ctx.program.nodeCallees[stmt.id]
  if (walked !== null) {
    element = walked.returnType
  }
  // `for (let x of a)` binds a mutable element, `for (const x of a)` does not,
  // and an element of a `T[]` came from `T` (WP18 G6).
  const origin: TypeOrigin | null = iterable === T_STRING ? null : elementOrigin(ctx, stmt.children[1], scope)
  // A pattern's names are read from the element each pass, by the
  // declaration `Parser.parseForOfRest` put first in the body; only an
  // array's elements are read that way, and a refused element is one of no
  // type, so that its names are declared silently.
  const binding = (stmt.children[0].flags & FLAG_CONST) === 0
  // A `--compat` walk of a string is no array either: each code point is a `string`.
  if (pattern !== null && (walked !== null || (iterable === T_STRING && element !== T_ERROR))) {
    ctx.error(
      pattern,
      "A destructuring `for...of` head walks an array only; bind the element to a name and destructure it in the body"
    )
    element = T_ERROR
  } else if (pattern !== null && !patternReceiverFits(ctx, pattern, element, stmt.children[1])) {
    element = T_ERROR
  }
  declareLocal(ctx, outer, decl, decl.children[0], decl.children[0].text, element, binding, origin)
  if (pattern !== null) {
    declareSlots(ctx, pattern, outer, binding, false)
  }
  // WP33 R2: an element of a `Float64Array[]` is a `Float64Array` to
  // TypeScript, and so is a value of a `Map<K, Float64Array>` walked by
  // `values()`, which `mapReadSpelling` answers as an array of them.
  const local = ctx.program.nodeLocals[decl.id]
  if (local !== null) {
    local.typedArray = elementSpelling(typedArraySpelling(ctx, stmt.children[1], scope))
  }
  keySteadyVariables(ctx, list, [stmt.children[2]])
  flowHead(ctx, flow, scope, outer)
  ctx.pushLoop(LOOP_ITERATION, label)
  const inner = outer.child()
  if (!checkStatement(ctx, stmt.children[2], inner)) {
    flowNoteBack(ctx, inner)
  }
  ctx.popLoop()
  scope.adopt(held)
  flowEnd(ctx, flow, scope)
  return false
}

/**
 * WP33 R1: the forms the parser reads for the checker to refuse, over the
 * whole module in source order — the two `for...of` heads here, the
 * function and binding forms `refuseBindingForm` and `refuseAtChild` name,
 * the expressions `refuseExpressionForm` names and the types `refuseTypeForm`
 * does. It is a sweep in pass 1 rather
 * than a rule in `checkForOf` or `checkExpression` because none needs a type,
 * and a body pass 2 checks is not every body: a template nothing instantiates
 * is never checked, and a loop in one would compile. There is no event loop
 * to wait on, so `for await` is refused at the modifier, whatever it walks.
 *
 * Each rule is asked where its form is written — a missing return type after
 * the parameters, a default after the parameter's type — so that the first
 * form in the source is the one reported, alone.
 */
export const refuseUnsupportedForms = (ctx: CheckContext, node: Node): void => {
  sweepForms(ctx, node, null)
}

/**
 * The sweep over a node inside a declaration. A class here is a class
 * expression, which is never a value: an anonymous one is refused by the rule
 * an anonymous declaration is (NL2018), a named one as the expression it is
 * (NL2256), and nothing inside either is read. A function or an import here
 * is a declaration written where a statement stands — a nested function
 * would be a closure, and a module's imports are its own — and is refused as
 * the statement kind it is (NL2260), unread, in a template nothing
 * instantiates too.
 */
const sweepNested = (ctx: CheckContext, node: Node): void => {
  if (
    node.kind === NodeKind.FunctionDecl ||
    node.kind === NodeKind.Import ||
    node.kind === NodeKind.ImportEquals
  ) {
    ctx.error(node, `Unsupported statement in Phase 1: ${syntaxKindName(node.kind)}`)
  } else if (node.kind !== NodeKind.Class) {
    sweepForms(ctx, node, null)
  } else if (node.children[0].kind === NodeKind.Empty) {
    ctx.error(node, "Classes must be named")
  } else {
    ctx.error(node, "Unsupported expression in Phase 1: ClassExpression")
  }
}

/** The sweep over `node`, whose `owner` is its class or interface when it is a member. */
const sweepForms = (ctx: CheckContext, node: Node, owner: Node | null): void => {
  refuseExpressionForm(ctx, node)
  refuseTypeForm(ctx, node)
  refuseBindingForm(ctx, node)
  refuseStructHeader(ctx, node)
  if (node.kind === NodeKind.ForOf) {
    if ((node.flags & FLAG_AWAIT) !== 0) {
      ctx.error(
        node,
        "`for await` is not supported here: a stream of promises would hold each as a value — `await` each call inside a plain `for` loop"
      )
    } else if (node.children[0].kind !== NodeKind.Var) {
      ctx.error(
        node.children[0],
        "`for...of` needs a `const` or `let` declaration, e.g. `for (const x of xs)`"
      )
    }
  }
  // A declaration's type parameters are written after its name and kept last,
  // so they are swept first, in the order the source has them.
  const slot = typeParameterSlot(node)
  if (slot >= 0) {
    sweepTypeParameters(ctx, node.children[slot])
  }
  // An interface's `extends`, written after its type parameters (the fourth
  // child, there only when written).
  const heritage = node.kind === NodeKind.Interface && node.children.length > 3
  if (heritage) {
    ctx.error(node.children[3], "Interface inheritance (`extends`) is not supported; list every field")
  }
  for (let i: i32 = 0; i < node.children.length; i++) {
    if (i !== slot && !(heritage && i === 3)) {
      refuseAtChild(ctx, node, i, owner)
      if (isMemberList(node, i)) {
        refuseMembers(ctx, node, node.children[i])
      } else if (i === 0 && isDeclaratorList(node)) {
        for (const decl of node.children[0].children) {
          refuseDeclarator(ctx, node, decl)
          sweepNested(ctx, decl)
        }
      } else {
        sweepNested(ctx, node.children[i])
      }
    }
  }
  // After the type, where a default is written.
  if (node.kind === NodeKind.Param && (node.flags & (FLAG_DEFAULT | FLAG_SIGNATURE)) === FLAG_DEFAULT) {
    ctx.error(node, parameterFormHereMessage(false))
  }
}

/**
 * The function and binding forms a node's own head holds, asked before any of
 * its children: an anonymous default function (NL2203) or a named one
 * (NL2130), a top-level `let`
 * (NL2084) or one bound to an arrow (NL2272), a destructuring pattern where a
 * constant or a local binds its name (NL2191, NL2193), an annotated arrow
 * binding (NL2273), and a rest, destructured or optional parameter (NL2235,
 * NL2192, NL2233).
 */
const refuseBindingForm = (ctx: CheckContext, node: Node): void => {
  if (node.kind === NodeKind.FunctionDecl) {
    ctx.variadicParam = foreignRest(ctx, node)
  }
  if (node.kind === NodeKind.FunctionDecl && node.children[0].kind === NodeKind.Empty) {
    ctx.error(node, "Functions must be named")
  } else if (node.kind === NodeKind.FunctionDecl && (node.flags & FLAG_DEFAULT) !== 0) {
    ctx.error(node, "`export default` is not supported; use a named `export function`")
  } else if (node.kind === NodeKind.ModuleConst) {
    const first = node.children[0].children[0]
    if ((node.flags & (FLAG_CONST | FLAG_VAR)) === 0) {
      if (first.children[0].kind === NodeKind.Ident && first.children[2].kind === NodeKind.Arrow) {
        ctx.error(node, `Function \`${first.children[0].text}\` must be declared \`const\`, not \`let\``)
      } else {
        ctx.error(
          node,
          "Top-level `let` is not supported; a module has no top-level code, so only `const` is available: state that outlives a call is module storage, `const sim = new Array<Sim>(64)` written as `sim[0].tick`"
        )
      }
    }
  } else if (node.kind === NodeKind.Param) {
    if ((node.flags & FLAG_PROPERTY) !== 0) {
      ctx.error(
        node,
        "Parameter properties (`constructor(public x: number)`) are not supported; declare the field and assign it"
      )
    } else if ((node.flags & (FLAG_REST | FLAG_SIGNATURE)) === FLAG_REST && node.id !== ctx.variadicParam) {
      ctx.error(node, parameterFormHereMessage(true))
    } else if (node.children[0].kind === NodeKind.BindingPattern) {
      ctx.error(node, "Destructured parameters are not supported")
    } else if ((node.flags & FLAG_OPTIONAL) !== 0 && !isCompatOptional(ctx, node)) {
      if ((node.flags & (FLAG_SIGNATURE | FLAG_DEFAULT)) === FLAG_SIGNATURE) {
        ctx.errorFeature(node, optionalParameterMessage(ctx, node), "optional-params")
      } else {
        ctx.error(
          node,
          (node.flags & FLAG_SIGNATURE) !== 0
            ? optionalParameterMessage(ctx, node)
            : parameterFormHereMessage(false)
        )
      }
    }
  }
}

/**
 * The forms written just before a function's or a method's child `i`: a
 * missing return type (NL2096), a missing body (NL2204) and a second name
 * (NL2274), each where it would have been.
 *
 * A method's return type is the sweep's rather than its collector's because a
 * generic class's members and a generic method are collected only once
 * instantiated, and a template nothing instantiates would otherwise compile
 * without one. The one exception is the member header — `static`,
 * `readonly`, `?` — which `collectMethod` refuses and which is written first:
 * in a class that is not a template it is left to be the one diagnostic.
 */
const refuseAtChild = (ctx: CheckContext, node: Node, i: i32, owner: Node | null): void => {
  if (owner !== null && (owner.kind === NodeKind.Class || owner.kind === NodeKind.Interface)) {
    refuseMemberAtChild(ctx, node, i, owner)
    return
  }
  if (node.kind !== NodeKind.FunctionDecl) {
    return
  }
  if (i === 2 && node.children[2].kind === NodeKind.Empty) {
    ctx.error(
      node.children[0],
      (node.flags & FLAG_ASYNC) !== 0
        ? ASYNC_RETURN_MESSAGE
        : `Function \`${node.children[0].text}\` needs an explicit return type annotation`
    )
  } else if (i === 3 && node.children[3].kind === NodeKind.Empty && (node.flags & FLAG_FOREIGN) === 0) {
    bodyMissing(ctx, node, "Functions must have a body")
  } else if (i === 5) {
    ctx.error(node, "A function declaration binds one name")
  }
}

/**
 * A missing body (NL2204, NL2090, NL2091). One that is an overload signature
 * the `overloads` feature would lift (`src/features/compat/overloads.ts`) names the feature,
 * so a strict build says what would accept it.
 */
const bodyMissing = (ctx: CheckContext, node: Node, message: string): void => {
  if (isOverloadSignature(ctx, node)) {
    ctx.errorFeature(node, message, "overloads")
  } else {
    ctx.error(node, message)
  }
}

/**
 * A class member's half of `refuseAtChild`: a method's missing return type
 * (NL2096) and body (NL2090), and a constructor's return type (NL2189) and
 * missing body (NL2091), each where it is written — a constructor's return
 * type is its third child, but it comes before the body in the source.
 *
 * The one exception is the member header — `static`, `readonly`, `?` — which
 * `collectMethod` and `collectConstructor` refuse and which is written first:
 * in a class that is not a template it is left to be the one diagnostic.
 */
const refuseMemberAtChild = (ctx: CheckContext, node: Node, i: i32, owner: Node): void => {
  if (leftToCollector(node, owner, FLAG_STATIC | FLAG_READONLY | FLAG_OPTIONAL)) {
    return
  }
  const cls = owner.children[0].text
  const kind = owner.kind === NodeKind.Class ? "class" : "interface"
  if (node.kind === NodeKind.Method && i === 2 && node.children[2].kind === NodeKind.Empty) {
    ctx.error(
      node.children[0],
      `Method \`${node.children[0].text}\` of ${kind} \`${cls}\` needs an explicit return type annotation`
    )
    return
  }
  if (owner.kind === NodeKind.Interface) {
    // A signature has no body, and an interface has no constructor.
    return
  }
  if (node.kind === NodeKind.Method && i === 3 && node.children[3].kind === NodeKind.Empty) {
    bodyMissing(ctx, node, `Method \`${node.children[0].text}\` of class \`${cls}\` must have a body`)
  } else if (node.kind === NodeKind.Constructor && i === 1 && node.children.length > 2) {
    ctx.error(node.children[2], "Constructors cannot declare a return type")
  } else if (node.kind === NodeKind.Constructor && i === 1 && node.children[1].kind === NodeKind.Empty) {
    bodyMissing(ctx, node, `Constructor of class \`${cls}\` must have a body (no overload signatures)`)
  }
}

/**
 * Whether a rule the sweep would state about `member` is left to the
 * collector, because a header in `flags` is written before it and the
 * collector refuses that first. Only in a class or an interface that is not a
 * template: a template's members are collected once instantiated, and one
 * nothing instantiates never is.
 */
const leftToCollector = (member: Node, owner: Node, flags: i32): boolean =>
  (member.flags & flags) !== 0 && owner.children[typeParameterSlot(owner)].children.length === 0

/**
 * The header of a class or an interface declaration, before its type
 * parameters: `export default` (NL2131), `declare` on an interface or an
 * abstract class (NL2083) and `abstract`
 * (NL2168). An anonymous class is not swept at all: pass 1a named it (NL2018,
 * `declareStruct`).
 */
const refuseStructHeader = (ctx: CheckContext, node: Node): void => {
  if (node.kind !== NodeKind.Class && node.kind !== NodeKind.Interface) {
    return
  }
  // `default` is written first, so it is the refusal. An anonymous class is
  // pass 1a's to refuse, and the sweep never reads it (NL2018).
  if ((node.flags & FLAG_DEFAULT) !== 0) {
    ctx.error(node, "`export default` is not supported; use a named `export`")
  } else if (
    (node.flags & FLAG_FOREIGN) !== 0 &&
    (node.kind !== NodeKind.Class || (node.flags & FLAG_ABSTRACT) !== 0)
  ) {
    // WP27 S4.1: a plain `declare class` is a C struct layout, whose
    // members `collectStructMembers` judges; an interface or an abstract
    // class declares no layout.
    ctx.error(
      node,
      `\`declare ${node.kind === NodeKind.Class ? "abstract class" : "interface"}\` is not supported`
    )
  } else if ((node.flags & FLAG_ABSTRACT) !== 0) {
    ctx.error(node, "Abstract classes are not supported")
  }
}

/**
 * One declarator of a module constant or a local, before the sweep reads its
 * annotation and initialiser: a destructuring pattern (NL2191 for a constant,
 * NL2193 for a local), and an annotation on a constant bound to an arrow
 * (NL2273).
 */
const refuseDeclarator = (ctx: CheckContext, owner: Node, decl: Node): void => {
  // WP49: `const [a, b] = await awaitAll(...)`, or `raceAll`'s, is the checker's to decide.
  const awaitAll = owner.kind === NodeKind.Var && (owner.flags & FLAG_CONST) !== 0 && isAwaitAllShape(decl)
  const pattern = patternOf(decl)
  if (pattern !== null && !awaitAll) {
    if (owner.kind === NodeKind.ModuleConst || owner.kind === NodeKind.DeclareVar) {
      ctx.error(decl, "Destructured constants are not supported")
    } else if (awaitsInitializer(decl)) {
      ctx.error(decl, awaitPatternMessage(ctx, decl, pattern))
    } else {
      refusePattern(ctx, pattern)
    }
  } else if (
    owner.kind === NodeKind.ModuleConst &&
    decl.children[1].kind !== NodeKind.Empty &&
    decl.children[2].kind === NodeKind.Arrow
  ) {
    const name = decl.children[0].text
    ctx.error(
      decl.children[1],
      `Function \`${name}\` takes its signature from the arrow; drop the annotation on \`${name}\``
    )
  }
}

/**
 * The slots of a local's destructuring pattern no type decides: a default
 * (NL2774), a rest (NL2775), a nested pattern (NL2776) and a key that is not
 * a field's name (NL2777). Each is refused where it is written.
 */
const refusePattern = (ctx: CheckContext, pattern: Node): void => {
  for (const slot of pattern.children) {
    const name = patternSlotName(slot)
    const flags = slot.flags | name.flags
    if ((flags & FLAG_REST) !== 0) {
      ctx.error(
        slot,
        "A rest element in a destructuring pattern is not supported; read each element you need by name"
      )
    } else if ((flags & FLAG_COMPUTED) !== 0) {
      ctx.error(slot, "A destructuring key must be a field's name, not a computed or quoted key")
    } else if (name.kind === NodeKind.BindingPattern) {
      ctx.error(
        name,
        "A nested destructuring pattern is not supported; bind the inner value to a name and destructure that"
      )
    } else if ((flags & FLAG_DEFAULT) !== 0) {
      ctx.error(
        slot,
        "A default in a destructuring pattern is not supported; every name is read, and one that is missing has no default to take"
      )
    }
  }
}

/** Whether `node`'s first child is a LIST of VAR_DECL. */
const isDeclaratorList = (node: Node): boolean =>
  node.kind === NodeKind.ModuleConst || node.kind === NodeKind.Var || node.kind === NodeKind.DeclareVar

/** Whether child `i` of `node` is a class's or an interface's member LIST. */
const isMemberList = (node: Node, i: i32): boolean =>
  (node.kind === NodeKind.Class && i === 3) || (node.kind === NodeKind.Interface && i === 1)

/**
 * NL2904: an interface method that is not a plain signature. One named
 * `constructor` is named as such. A `static` or
 * `readonly` one is named by its modifier, the first written when both are,
 * as `rejectMemberModifiers` orders a class member's.
 */
const interfaceMethodMessage = (owner: string, member: Node): string => {
  const method = member.children[0].text
  let what = `\`${method}\` that way:`
  let shape = method
  if (method === "constructor") {
    what = "`constructor`: no class method has that name, so no class could implement it;"
    shape = "m"
  } else if (staticNamedFirst(member)) {
    what = `\`${method}\` as \`static\`:`
  } else if ((member.flags & FLAG_READONLY) !== 0) {
    what = `\`${method}\` as \`readonly\`:`
  }
  return `Interface \`${owner}\` cannot declare ${what} an interface method is a plain signature, \`${shape}(params): R;\`, with no accessor, \`static\`, \`readonly\`, \`?\` or type parameters`
}

/**
 * A class's or an interface's members, each refused by the rule that names
 * its owner — a getter or setter (NL2209), an interface method that is not a
 * plain signature (NL2904), a method's missing return type (NL2096,
 * `refuseAtChild`) — where it is written.
 */
const refuseMembers = (ctx: CheckContext, owner: Node, members: Node): void => {
  const name = owner.children[0].text
  const kind = owner.kind === NodeKind.Class ? "class" : "interface"
  // A `declare class` is a C struct layout (WP27 S4.1), and its collector
  // refuses any member but a field with the rule that says so.
  const layout = owner.kind === NodeKind.Class && (owner.flags & FLAG_FOREIGN) !== 0
  for (const member of members.children) {
    if (layout && member.kind !== NodeKind.Field) {
      continue
    }
    if (
      member.kind === NodeKind.Field &&
      owner.kind === NodeKind.Class &&
      (member.flags & FLAG_STATIC) !== 0 &&
      member.children[0].text === JSON_OPTIONS &&
      owner.children[typeParameterSlot(owner)].children.length > 0
    ) {
      // A template's members are collected only once it is instantiated, so
      // typed JSON's options on one are refused here, instantiated or not.
      ctx.error(member, jsonOptionsShapeMessage(name))
    } else if (member.kind === NodeKind.Block) {
      // Named by TypeScript's `SyntaxKind`, as stage0 named every member it had no rule for.
      ctx.error(member, `Unsupported class member in \`${name}\`: ClassStaticBlockDeclaration`)
    } else if (member.kind === NodeKind.IndexSignature) {
      ctx.error(member, `Index signatures are not supported in ${kind} \`${name}\` (object layout is fixed)`)
    } else if ((member.flags & FLAG_ABSTRACT) !== 0) {
      ctx.error(member, "Abstract classes are not supported")
    } else if (member.kind === NodeKind.Method && member.children[0].kind === NodeKind.Empty) {
      const signature = (member.flags & FLAG_CONSTRUCT) !== 0 ? "ConstructSignature" : "CallSignature"
      ctx.error(member, `Unsupported interface member in \`${name}\`: ${signature}`)
    } else if (
      member.kind === NodeKind.Method &&
      owner.kind === NodeKind.Interface &&
      !plainSignature(member)
    ) {
      ctx.error(member, interfaceMethodMessage(name, member))
    } else if (member.kind === NodeKind.Method && (member.flags & FLAG_ACCESSOR) !== 0) {
      ctx.error(member, `Getters and setters are not supported in class \`${name}\` (use a method)`)
    } else if (
      member.kind !== NodeKind.Constructor &&
      member.children[0].kind !== NodeKind.Ident &&
      !isIteratorMethod(member) &&
      !leftToCollector(
        member,
        owner,
        member.kind === NodeKind.Field ? FLAG_STATIC : FLAG_STATIC | FLAG_READONLY
      )
    ) {
      // WP29 P3: the validator lets `[Symbol.iterator]` through in `nish/threads` alone.
      ctx.error(member.children[0], `Members of \`${name}\` must have plain identifier names`)
    }
    sweepForms(ctx, member, owner)
  }
}

/**
 * A declaration's type parameter list, each parameter swept in source order
 * after its name is asked whether an earlier one has it (NL2302). A second
 * `T` would make every `T` in the signature ambiguous, and the rule needs no
 * type, so it is the sweep's: a template nothing instantiates is refused too
 * (`tests/cases/reject_generic_duplicate_type_parameter_template`).
 *
 * The first duplicate is the one reported, on the name that repeats: the
 * sweep reports one diagnostic per declaration (`ctx.errored`), so in
 * `<T, T, T>` the third `T` is the same mistake again and is not named
 * (`reject_generic_duplicate_type_parameter_triple`).
 */
const sweepTypeParameters = (ctx: CheckContext, list: Node): void => {
  for (let i: i32 = 0; i < list.children.length; i++) {
    const param = list.children[i]
    for (let j: i32 = 0; j < i; j++) {
      if (list.children[j].text === param.text) {
        ctx.error(param, `Duplicate type parameter \`${param.text}\``)
        break
      }
    }
    sweepNested(ctx, param)
  }
}

/** The child that holds a declaration's type parameter LIST (`src/syntax/nodes.ts`), or -1. */
const typeParameterSlot = (node: Node): i32 => {
  if (node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Arrow || node.kind === NodeKind.Class) {
    return 4
  }
  if (node.kind === NodeKind.Method && node.children.length > 4) {
    return 4
  }
  return node.kind === NodeKind.Interface ? 2 : -1
}

/**
 * WP32: `for (const x of s)` over the global `Set` walks it as `s.values()`
 * does, and records the reader, `keyAt`, on the loop (docs/wp32-map.md §6.3).
 * The same loop over a `Map` is refused: its walks are `keys()`, `values()`
 * and `forEach`. Answers whether `iterable` was one of the two, having
 * reported the second.
 */
/**
 * WP29 P3: `for (const x of ch)` over a `Channel` from `nish/threads`, which
 * takes values off the channel until it is closed and drained
 * (docs/LANGUAGE.md, "Channels"). The loop records the channel's `take`, as a
 * walk records its reader, which gives the variable its type; the emitter
 * lowers the loop onto the runtime's receive (`emitChannelWalk`) and never
 * calls it.
 */
const checkChannelWalk = (ctx: CheckContext, stmt: Node, iterable: i32): boolean => {
  if (!ctx.table.isStruct(iterable) || ctx.table.isNullable(iterable)) {
    return false
  }
  const info = structOf(ctx, iterable)
  const take: FunctionSig | null = info === null || !isChannelClass(info) ? null : info.method("take")
  if (take === null) {
    return false
  }
  ctx.program.nodeCallees[stmt.id] = take
  return true
}

const checkCollectionWalk = (ctx: CheckContext, stmt: Node, iterable: i32): boolean => {
  if (!ctx.table.isStruct(iterable) || ctx.table.isNullable(iterable)) {
    return false
  }
  const info = structOf(ctx, iterable)
  if (info === null || !isCollectionStruct(info) || ctx.program.isCollections()) {
    return false
  }
  if (isMapOwner(info)) {
    ctx.error(
      stmt.children[1],
      `\`for...of\` over \`${ctx.table.typeName(iterable)}\` is refused: walk \`keys()\` or \`values()\`, as in \`for (const k of ${ctx.textOf(unwrapParens(stmt.children[1]))}.keys())\`, or call \`forEach((value, key) => ...)\`, which visits each key with its value`
    )
    return true
  }
  ctx.program.nodeCallees[stmt.id] = walkReaderOf(ctx, info, "values")
  return true
}

/**
 * `switch (e) { case k: ...; default: ... }`.
 *
 * The discriminant is an integer and every label a compile-time integer
 * constant, so the whole statement lowers to LLVM's `switch` and the backend
 * builds a jump table. A `string` switch would have been a chain of
 * `nish_str_eq` calls wearing a switch's clothes, and `if`/`else` says that
 * honestly (docs/wp14-selfhost.md §5).
 *
 * A clause with statements that can reach its own end, with another clause
 * after it, is refused: what it would run into is nearly always a forgotten
 * `break`. An empty one is how `case 1: case 2:` gives a group of labels one
 * body.
 */
const checkSwitch = (ctx: CheckContext, stmt: Node, scope: Scope, label: string): boolean => {
  const discriminant = checkExpression(ctx, stmt.children[0], scope, -1)
  // What a clause assigns holds, after the `switch`, what one of the ways
  // out of it left it (`SwitchFrame`).
  const assigned: Local[] = []
  localsAssignedIn(ctx, stmt.children[1], scope, assigned)
  const switchFrame = new SwitchFrame(assigned, scope)
  ctx.switchFrames.push(switchFrame)
  // A clause's store drops the narrowing from the whole chain, so what held
  // before the `switch` is kept aside and put back before each clause and
  // before the case no label matches, as `checkIf` does between its arms.
  const kept: Local[] = []
  addLocals(kept, assigned)
  addLocals(kept, ctx.pathLocals)
  const before = new Scope(null)
  captureNarrowings(kept, scope, before)
  // WP23: an enum is an `i32` in the jump table and a type of its own to the
  // checker, so it switches exactly as an integer does — and a `case` label of
  // any other type is caught below, which is what stops `case 1:` standing in
  // for `case Kind.If:`.
  // WP28 C1: the compatibility dialect's `string-switch` takes a `string`
  // discriminant, its labels string constants (`checkStringCaseLabel`), and
  // `emitStringSwitch` lowers it to a chain of content comparisons.
  const strings = discriminant === T_STRING && ctx.compatAllows("string-switch")
  if (discriminant !== T_ERROR && !strings && !isInteger(discriminant) && !ctx.table.isEnum(discriminant)) {
    const message = `\`switch\` requires an integer discriminant, got ${ctx.table.typeName(discriminant)} (use \`if\` / \`else\`; only an integer switch lowers to a jump table)`
    if (discriminant === T_STRING) {
      ctx.errorFeature(stmt.children[0], message, "string-switch")
    } else {
      ctx.error(stmt.children[0], message)
    }
  }
  const seenText: string[] = []
  const clauses = stmt.children[1].children
  const members = memberSetOf(ctx, stmt.children[0])
  const seen: i64[] = []
  // `switch (s.kind)` on a union variable narrows each clause to the variants
  // its labels name, as `===` does, and `switch (k)` on an enum variable to
  // the members, so every label is checked before any body.
  const tagged = tagVariable(ctx, stmt.children[0], scope)
  const held: Local | null = tagged === null ? enumVariable(ctx, stmt.children[0], scope) : null
  if (tagged !== null || held !== null) {
    for (const clause of clauses) {
      if (clause.kind !== NodeKind.Default) {
        checkCaseLabel(ctx, clause, scope, discriminant, members, seen)
      }
    }
  }
  let hasDefault = false
  let broke = false
  // The labels of the run of empty clauses that share the next body.
  let group: i32[] = []
  let groupDefault = false
  // What reaches the statement after the `switch`: the labels of each body
  // that breaks or falls out of the bottom, and whether a `default` does.
  const reaching: i32[] = []
  let defaultReaches = false
  let i = 0
  while (i < clauses.length) {
    const clause = clauses[i]
    const body = clause.kind === NodeKind.Default ? clause.children[0] : clause.children[1]
    if (clause.kind === NodeKind.Default) {
      if (hasDefault) {
        ctx.error(clause, "`switch` has more than one `default` clause")
      }
      hasDefault = true
      groupDefault = true
    } else {
      if (strings) {
        checkStringCaseLabel(ctx, clause, scope, seenText)
      } else if (tagged === null && held === null) {
        checkCaseLabel(ctx, clause, scope, discriminant, members, seen)
      }
      for (const member of memberSetOf(ctx, clause.children[0])) {
        group.push(member)
      }
    }
    for (const statement of body.children) {
      if (statement.kind === NodeKind.Var) {
        ctx.error(
          statement,
          "A `case` clause cannot declare a variable directly; wrap the clause body in a block (`case 1: { ... }`)"
        )
      }
    }
    if (body.children.length > 0 || i === clauses.length - 1) {
      captureNarrowings(kept, before, scope)
      const clauseScope = scope.child()
      if (tagged !== null || held !== null) {
        narrowClause(ctx, clauseScope, tagged, held, clauses, group, groupDefault)
      }
      ctx.pushLoop(LOOP_SWITCH, label)
      const errors = ctx.sink.count()
      const terminates = body.children.length > 0 ? checkStatements(ctx, body.children, clauseScope) : false
      const clauseBroke = ctx.popLoop()
      // The last body falls out of the bottom. Any other that runs on is
      // refused below, and counts as the `break` it lacks, so that what is
      // read after the `switch` is judged as it will be once that is written.
      if (!terminates) {
        snapshotExit(ctx, switchFrame, clauseScope)
      }
      if (clauseBroke || (!terminates && i === clauses.length - 1)) {
        broke = true
      }
      if (clauseBroke || !terminates) {
        for (const member of group) {
          reaching.push(member)
        }
        defaultReaches = defaultReaches || groupDefault
      }
      // A statement already refused ends no path, so a body that reported
      // something may leave by it and is not said to run on as well. The
      // refusal costs this clause alone: the flag is cleared so that the
      // clauses after it are still checked, as `checkStatements` clears it
      // between statements. A `switch` whose head was refused keeps it.
      // Only a clause refused here is known to lack a `break`: one that
      // reported something else may end in a `return` all the same.
      if (!terminates && i < clauses.length - 1 && !ctx.errored && ctx.sink.count() === errors) {
        refuseFallthrough(ctx, clause, clauses[i + 1])
        ctx.errored = false
        broke = true
      }
      group = []
      groupDefault = false
    }
    i = i + 1
  }
  // A value no label names falls past every clause, as it was before the
  // `switch`, unless the labels name every value it can have.
  captureNarrowings(kept, before, scope)
  let covered = false
  if (!hasDefault) {
    const unmatched = scope.child()
    if (tagged !== null || held !== null) {
      narrowClause(ctx, unmatched, tagged, held, clauses, [], true)
    }
    if (tagged !== null) {
      covered = switchCovered(ctx, unmatched, tagged, members, clauses)
    } else {
      const union = unionTagRead(ctx, stmt.children[0])
      covered =
        union >= 0 &&
        withoutMembers(ctx, membersOfSet(ctx, union), labelledMembers(ctx, clauses)).length === 0
    }
    if (!covered) {
      snapshotExit(ctx, switchFrame, unmatched)
      holdUnnamedMembers(ctx, stmt, discriminant, members, clauses)
    }
  }
  const coverage = ctx.program.switchCoverage[stmt.id]
  ctx.program.switchCoverage[stmt.id] = covered && coverage !== SWITCH_OPEN ? SWITCH_COVERED : SWITCH_OPEN
  ctx.switchFrames.pop()
  if (tagged !== null || held !== null) {
    narrowAfterSwitch(ctx, scope, tagged, held, clauses, reaching, hasDefault ? defaultReaches : true)
  }
  const steered: Local[] = []
  if (tagged !== null) {
    steered.push(tagged)
  }
  if (held !== null) {
    steered.push(held)
  }
  joinExits(ctx, stmt.children[1], scope, switchFrame, steered)
  // Anything no clause names reaches the statement after the `switch` unless
  // a `default` catches it, or the discriminant is a union's tag and the
  // labels name every tag it can hold; a `break` or a last clause that falls
  // out of the bottom reaches it too.
  return (hasDefault || covered) && !broke && clauses.length > 0
}

/** `clause` has statements, can reach its own end, and `next` is the clause it would run into. */
const refuseFallthrough = (ctx: CheckContext, clause: Node, next: Node): void => {
  const from = clauseLabel(ctx, clause)
  const into = clauseLabel(ctx, next)
  ctx.error(
    clause,
    `\`${from}\` runs into \`${into}\`: end it with \`break\` or \`return\`; if both labels should do the same work, write them together (\`${from}: ${into}:\`); if one does extra work first, put the shared part in a function both call`
  )
}

/** A clause's label as the program spells it: `case 1`, or `default`. */
const clauseLabel = (ctx: CheckContext, clause: Node): string =>
  clause.kind === NodeKind.Default ? "default" : `case ${ctx.textOf(clause.children[0])}`

/**
 * A `switch` over a union's tag or an enum, with no `default`, whose labels
 * leave a member unnamed: a value it can hold runs none of the clauses, and
 * the code after it never learns. Held with the hygiene findings, so it is
 * reported only once the program has nothing else wrong.
 */
const holdUnnamedMembers = (
  ctx: CheckContext,
  stmt: Node,
  discriminant: i32,
  members: i32[],
  clauses: Node[]
): void => {
  let possible = members
  if (possible.length === 0) {
    const union = unionTagRead(ctx, stmt.children[0])
    if (union >= 0) {
      possible = membersOfSet(ctx, union)
    } else if (ctx.table.isEnum(discriminant)) {
      possible = enumMembersOf(ctx, discriminant)
    }
  }
  const missing = withoutMembers(ctx, possible, labelledMembers(ctx, clauses))
  if (missing.length === 0) {
    return
  }
  const names = memberSetName(ctx, missing)
  holdFinding(
    ctx,
    stmt.children[0],
    `This \`switch\` names no \`case\` for \`${names}\` and has no \`default\`, so such a value runs none of its clauses; add the missing \`case\`, or a \`default\` saying what the rest do`,
    [],
    []
  )
}

/**
 * The union whose tag `node` reads, or `-1`: a read of the tag field of a
 * value whose static type is a union —
 * `s.kind` on a local, a field, an element or a call's result — so its value
 * is one of the union's tags: a variant's tag is a `readonly` field written
 * only with its own member, and a union value never crosses the interop
 * boundary. What the read *is* decides, never what a path was narrowed or
 * assigned to hold: a plain enum field assigned from a tag (`b.k = s.kind`)
 * can be overwritten through an alias or a call the checker does not follow,
 * and a plain enum can arrive from C holding any `i32`. The labels must name
 * every tag of the whole union, since a path a test narrowed can be
 * reassigned behind the checker's back too.
 */
const unionTagRead = (ctx: CheckContext, node: Node): i32 => {
  const read = unwrapParens(node)
  if (read.kind !== NodeKind.Member || isOptionalChain(read)) {
    return -1
  }
  const receiver = ctx.program.nodeTypes[unwrapParens(read.children[0]).id]
  return ctx.table.isUnion(receiver) && read.text === ctx.table.tagNameOf(receiver) ? receiver : -1
}

/**
 * Whether no tag of the union variable `tagged` escapes the labels of
 * `clauses`: they name every member it can be, or `unmatched`, narrowed by
 * none of them matching, leaves it no variant.
 */
const switchCovered = (
  ctx: CheckContext,
  unmatched: Scope,
  tagged: Local,
  members: i32[],
  clauses: Node[]
): boolean => {
  if (members.length > 0 && withoutMembers(ctx, members, labelledMembers(ctx, clauses)).length === 0) {
    return true
  }
  return unmatched.exhausted(tagged)
}

/** Every member a `case` label of `clauses` names. */
const labelledMembers = (ctx: CheckContext, clauses: Node[]): i32[] => {
  const all: i32[] = []
  for (const clause of clauses) {
    if (clause.kind !== NodeKind.Default) {
      for (const member of memberSetOf(ctx, clause.children[0])) {
        all.push(member)
      }
    }
  }
  return all
}

/** `members` without the values `drop` holds. */
const withoutMembers = (ctx: CheckContext, members: i32[], drop: i32[]): i32[] => {
  const left: i32[] = []
  for (const member of members) {
    let dropped = false
    for (const other of drop) {
      if (ctx.table.memberValue(other) === ctx.table.memberValue(member)) {
        dropped = true
      }
    }
    if (!dropped) {
      left.push(member)
    }
  }
  return left
}

/**
 * Narrow `tagged`, the union variable of `switch (s.kind)`, or else `held`,
 * the enum variable of `switch (k)`, to the variants or members `members`
 * names (`keep`), or to those it does not.
 */
const narrowSwitched = (
  ctx: CheckContext,
  scope: Scope,
  tagged: Local | null,
  held: Local | null,
  members: i32[],
  keep: boolean
): void => {
  if (tagged !== null) {
    narrowToTags(ctx, scope, tagged, members, keep)
  } else if (held !== null) {
    narrowHeld(ctx, scope, held, members, keep)
  }
}

/**
 * Narrow a clause body of a `switch` to the variants or members its group of
 * labels names; a group with `default` is every one no other label names.
 */
const narrowClause = (
  ctx: CheckContext,
  clauseScope: Scope,
  tagged: Local | null,
  held: Local | null,
  clauses: Node[],
  group: i32[],
  groupDefault: boolean
): void => {
  if (groupDefault) {
    narrowSwitched(
      ctx,
      clauseScope,
      tagged,
      held,
      withoutMembers(ctx, labelledMembers(ctx, clauses), group),
      false
    )
  } else {
    narrowSwitched(ctx, clauseScope, tagged, held, group, true)
  }
}

/**
 * Narrow `s` after `switch (s.kind)`, or `k` after `switch (k)`, to the
 * variants or members that can reach the next statement: those of a body that
 * breaks or falls out of the bottom, and, when no `default` catches them or a
 * reaching one does, those no label names.
 */
const narrowAfterSwitch = (
  ctx: CheckContext,
  scope: Scope,
  tagged: Local | null,
  held: Local | null,
  clauses: Node[],
  reaching: i32[],
  unlabelledReach: boolean
): void => {
  if (unlabelledReach) {
    narrowSwitched(
      ctx,
      scope,
      tagged,
      held,
      withoutMembers(ctx, labelledMembers(ctx, clauses), reaching),
      false
    )
  } else {
    narrowSwitched(ctx, scope, tagged, held, reaching, true)
  }
}

/**
 * A `case` label: the same type as the discriminant, and a value LLVM's
 * `switch` table can hold — an integer literal, its negation, a module
 * constant, or an enum member (WP23), which are the three places a program's
 * token and node kinds live.
 */
const checkCaseLabel = (
  ctx: CheckContext,
  clause: Node,
  scope: Scope,
  discriminant: i32,
  members: i32[],
  seen: i64[]
): void => {
  const label = clause.children[0]
  const type = checkExpression(ctx, label, scope, discriminant)
  if (type !== T_ERROR && discriminant !== T_ERROR && type !== discriminant) {
    ctx.error(
      label,
      `\`case\` label is ${ctx.table.typeName(type)} but the discriminant is ${ctx.table.typeName(discriminant)}`
    )
    return
  }
  const labelMembers = memberSetOf(ctx, label)
  if (membersDisjoint(ctx, members, labelMembers)) {
    ctx.error(
      label,
      `\`case ${ctx.textOf(label)}\` can never match: the discriminant is \`${memberSetName(ctx, members)}\``
    )
    return
  }
  const value = caseValue(ctx, label)
  if (!value.known) {
    ctx.error(
      label,
      "`case` label must be an integer literal, a module constant, or an enum member (LLVM's `switch` table holds constants)"
    )
    return
  }
  // A `u64` label is quoted by its bits read unsigned, so a literal at or
  // above 2^63 reads as the source spells it rather than below zero.
  if (type === T_U64) {
    value.unsigned = true
  }
  let duplicate = false
  for (const previous of seen) {
    if (previous === value.value) {
      duplicate = true
      break
    }
  }
  if (duplicate) {
    ctx.error(label, `Duplicate \`case\` label \`${value.text()}\` in this \`switch\``)
    return
  }
  seen.push(value.value)
  ctx.program.nodeCaseValues[clause.id] = value.value
}

/**
 * WP28 C1: a label of a `string-switch` — a string literal, a template with
 * no substitution, or a module constant holding one — so that no label has a
 * side effect and the order the emitter compares them in is unobservable.
 * Two labels with the same text are refused, as two integers are: the second
 * could never be the one that matches.
 */
const checkStringCaseLabel = (ctx: CheckContext, clause: Node, scope: Scope, seen: string[]): void => {
  const label = clause.children[0]
  const type = checkExpression(ctx, label, scope, T_STRING)
  if (type === T_ERROR) {
    return
  }
  if (type !== T_STRING) {
    ctx.error(label, `\`case\` label is ${ctx.table.typeName(type)} but the discriminant is string`)
    return
  }
  const text = stringCaseText(ctx, label)
  if (text === null) {
    ctx.error(
      label,
      "A `case` label of a `string` switch must be a string literal or a module constant (a label is compared without being run)"
    )
    return
  }
  let duplicate = false
  for (const previous of seen) {
    if (previous === text) {
      duplicate = true
      break
    }
  }
  if (duplicate) {
    ctx.error(label, `Duplicate \`case\` label \`${ctx.textOf(label)}\` in this \`switch\``)
    return
  }
  seen.push(text)
}

/** The text of a constant `string` label, or null when it is not one. */
const stringCaseText = (ctx: CheckContext, expr: Node): string | null => {
  if (expr.kind === NodeKind.Paren) {
    return stringCaseText(ctx, expr.children[0])
  }
  if (expr.kind === NodeKind.String) {
    return expr.text
  }
  if (expr.kind === NodeKind.Template && expr.children.length === 1) {
    return expr.children[0].text
  }
  if (expr.kind === NodeKind.Ident) {
    const constant = ctx.program.nodeConstants[expr.id]
    if (constant === null || constant.type !== T_STRING || constant.storage || constant.table) {
      return null
    }
    foldConstant(ctx, constant)
    return constant.folded ? constant.textValue : null
  }
  return null
}

const checkBreak = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  // A plain `break` leaves the innermost loop or `switch`, a labelled one the
  // statement its label names, which the parser has found.
  let at = ctx.loopKinds.length - 1
  while (
    at >= 0 &&
    (stmt.text === "" ? ctx.loopKinds[at] === LOOP_BLOCK : ctx.loopLabels[at] !== stmt.text)
  ) {
    at = at - 1
  }
  if (at < 0) {
    ctx.error(stmt, "`break` outside of a loop or `switch`")
    return true
  }
  ctx.loopBreaks[at] = true
  if (ctx.loopKinds[at] !== LOOP_ITERATION) {
    snapshotExit(ctx, ctx.switchFrames[ctx.loopFrames[at]], scope)
  } else if (stmt.text === "") {
    flowNoteBreak(ctx, scope)
  }
  return true
}

/**
 * Record, for a `switch` or labelled block, what its assigned variables and
 * every path read as in `scope`, one way out of it. A path first named later is
 * missing here, which reads as having no narrowing, as it had none.
 */
const snapshotExit = (ctx: CheckContext, frame: SwitchFrame, scope: Scope): void => {
  // The clause's own scopes, up to the `switch`'s, hold what its tests narrowed.
  let at = scope
  while (at !== frame.outer) {
    addLocals(frame.tested, at.narrowedVars)
    addLocals(frame.tested, at.heldVars)
    const up = at.parent
    if (up === null) {
      break
    }
    at = up
  }
  const exit = new Scope(null)
  captureNarrowings(frame.locals, scope, exit)
  captureNarrowings(ctx.pathLocals, scope, exit)
  captureNarrowings(frame.tested, scope, exit)
  frame.exits.push(exit)
}

/**
 * After a `switch`, each variable a clause assigns is what one of the ways
 * out of it left it, joined as an `if`'s arms are, and so is each variable that
 * only a clause's tests narrowed; the switch's own discriminant is left to the
 * clause join. The clauses are read again
 * for the paths first named inside one. With no way out, nothing after the
 * `switch` runs.
 */
const joinExits = (
  ctx: CheckContext,
  body: Node,
  scope: Scope,
  frame: SwitchFrame,
  steered: Local[]
): void => {
  if (frame.exits.length === 0) {
    return
  }
  const after: Local[] = []
  addLocals(after, frame.locals)
  localsAssignedIn(ctx, body, scope, after)
  let joined = frame.exits[0]
  let i = 1
  while (i < frame.exits.length) {
    const next = new Scope(null)
    joinArms(ctx, after, next, joined, frame.exits[i])
    joined = next
    i = i + 1
  }
  takeArm(after, joined, scope)
  // A variable only a test narrowed: an exit recorded before a later clause
  // tested it reads as it did before the `switch`, as that clause left it. The
  // discriminant's variable, `steered`, is `narrowAfterSwitch`'s.
  const tested: Local[] = []
  for (const local of frame.tested) {
    if (after.indexOf(local) < 0 && steered.indexOf(local) < 0) {
      tested.push(local)
    }
  }
  for (const exit of frame.exits) {
    for (const local of tested) {
      if (exit.narrowingIndex(local) < 0) {
        captureNarrowings([local], scope, exit)
      }
    }
  }
  joinTested(ctx, tested, frame.exits, scope)
}

const checkContinue = (ctx: CheckContext, stmt: Node, scope: Scope): boolean => {
  // A `switch` on the stack is a `break` target only: `continue` inside one
  // belongs to the enclosing loop, as it does in JavaScript. A labelled one
  // names its loop, which the parser has found.
  let inLoop = false
  let at = 0
  while (at < ctx.loopKinds.length) {
    if (ctx.loopKinds[at] === LOOP_ITERATION && (stmt.text === "" || ctx.loopLabels[at] === stmt.text)) {
      inLoop = true
    }
    at = at + 1
  }
  if (!inLoop) {
    ctx.error(stmt, "`continue` outside of a loop")
  } else if (stmt.text === "") {
    flowNoteBack(ctx, scope)
  }
  return true
}
