// Correctness rules over a body that has checked cleanly: the mistakes every
// type is happy with.
//
// Each rule refuses a line that compiles to *something* but cannot be what its
// author meant: a local computed and never read, `x = x`, `a === a`, an
// `else if` that tests what an earlier branch already tested, an unsigned value
// compared with zero, a statement whose value is thrown away. rustc warns about
// most of these and Clippy denies the rest. Here they are errors, because each
// one is a bug far more often than it is a choice, and because a model writing
// the program acts on an error where it may skim past a warning. A rule only
// fires where the answer is certain, and each one has a spelling for "on
// purpose": a name that starts with `_` is never reported unread, and a value
// meant to be compared with itself can be copied to a second name first.
//
// The walk runs after the body's own rules, over the side tables pass 2 just
// wrote, so it reads every binding and type rather than re-deriving one. What
// it finds is held in `ctx.hygiene`, not reported: the compilation adds it only
// once every other rule has passed (`Compilation.reportHygiene`), so an unread
// local never crowds out the error that made it unread. A template's body is
// walked once per instantiation, and each finding is held once per node.

import { CheckContext } from "./context"
import { Diagnostic, Edit } from "../diagnostics/diagnostics"
import { bindsHiddenReceiver, FLAG_USING, isPatternName, Node, NodeKind } from "../syntax/nodes"
import { CheckedProgram } from "./program"
import { Local, sourceLocal } from "./symbols"
import { isInteger, isUnsigned, T_F32, T_F64 } from "./types"

/** One local the body declares (`node`, its VAR_DECL), and what the walk found it is used for. */
class Declared {
  node: Node
  local: Local
  read: boolean
  written: boolean

  constructor(node: Node, local: Local) {
    this.node = node
    this.local = local
    this.read = false
    this.written = false
  }
}

/**
 * The body the rules walk, and what its locals are used for outside every
 * statement the rules might delete (`collectDeletions`).
 */
class HygieneScope {
  body: Node
  outside: Declared[]

  constructor(body: Node, outside: Declared[]) {
    this.body = body
    this.outside = outside
  }
}

/** Run every rule over `body`, holding what they find in `ctx.hygiene`. */
export const checkHygiene = (ctx: CheckContext, body: Node): void => {
  const declared: Declared[] = []
  collectDeclared(ctx.program, body, false, declared)
  markUse(ctx.program, body, declared, true, [])
  for (const d of declared) {
    reportUnread(ctx, body, d)
  }
  // `--fix` applies every fix of a round together, so a read survives only
  // where it lies outside every deletion the rules below might apply.
  const candidates: Node[] = []
  collectDeletions(ctx, body, null, false, candidates)
  const outside: Declared[] = []
  for (const d of declared) {
    outside.push(new Declared(d.node, d.local))
  }
  markUse(ctx.program, body, outside, true, candidates)
  walkHygiene(ctx, new HygieneScope(body, outside), body, null, false)
}

/**
 * Hold `message` against `node` for the compilation to report once every other
 * rule has passed, and only once however many instantiations reach it. `fix`
 * is what `--fix` applies for it, and `review` what `--json` offers for a
 * reader to apply by choice; either may be empty.
 */
export const holdFinding = (
  ctx: CheckContext,
  node: Node,
  message: string,
  fix: Edit[],
  review: Edit[]
): void => {
  const key = `hygiene ${node.id}`
  if (ctx.reportedOnce.has(key)) {
    return
  }
  ctx.reportedOnce.add(key)
  const finding = new Diagnostic(ctx.source, node.start, node.end, "error", message)
  finding.edits = fix
  finding.review = review
  ctx.hygiene.push(finding)
}

// ---- A local is read at least once -----------------------------------------

/**
 * Every `let` and `const` declared in `node`, a `for` or `for...of` head's
 * included. `using` is left out: its binding exists to be disposed of, which
 * the block's end does without naming it.
 */
const collectDeclared = (program: CheckedProgram, node: Node, inVar: boolean, out: Declared[]): void => {
  // A pattern's hidden receiver is the pattern's to read: its names answer
  // for themselves, and `const {} = p` names none but still evaluates `p`.
  if (node.kind === NodeKind.VarDecl && inVar && !bindsHiddenReceiver(node)) {
    const local = program.nodeLocals[node.id]
    if (local !== null) {
      out.push(new Declared(node, local))
    }
  }
  if (node.kind === NodeKind.Var && (node.flags & FLAG_USING) !== 0) {
    return
  }
  // A declarator sits in a LIST under its NodeKind.Var; anything deeper (its
  // initialiser) is an expression, whose arrows declare through their own NodeKind.Var.
  const passes = node.kind === NodeKind.Var || (inVar && node.kind === NodeKind.List)
  for (const child of node.children) {
    collectDeclared(program, child, passes, out)
  }
}

const declaredIndex = (declared: Declared[], local: Local | null): i32 => {
  const source = sourceLocal(local)
  if (source === null) {
    return -1
  }
  let i = 0
  while (i < declared.length) {
    if (declared[i].local === source) {
      return i
    }
    i = i + 1
  }
  return -1
}

/** Whether `op` stores into its left operand: `=` or a compound assignment. */
const isStoreOperator = (op: string): boolean =>
  op === "=" ||
  op === "+=" ||
  op === "-=" ||
  op === "*=" ||
  op === "/=" ||
  op === "%=" ||
  op === "**=" ||
  op === "<<=" ||
  op === ">>=" ||
  op === ">>>=" ||
  op === "&=" ||
  op === "|=" ||
  op === "^=" ||
  op === "&&=" ||
  op === "||=" ||
  op === "??="

const isStepOperator = (node: Node): boolean =>
  node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")

/**
 * Mark what the body does with each declared local. A bare name stored into —
 * `x = v`, `x += v`, `x++` — is a write, and a read as well only where the
 * expression's own value is used: `n++` on its own line, or as a `for`'s step,
 * does not read `n`, and `const m = n++` does. Every other mention is a read,
 * an arrow's capture included. `skip` holds the statements left out of the
 * walk, as though they were deleted.
 */
const markUse = (
  program: CheckedProgram,
  node: Node,
  declared: Declared[],
  valueUsed: boolean,
  skip: Node[]
): void => {
  for (const s of skip) {
    if (node.id === s.id) {
      return
    }
  }
  if (node.kind === NodeKind.Ident) {
    const at = declaredIndex(declared, program.nodeLocals[node.id])
    if (at >= 0) {
      declared[at].read = true
    }
    return
  }
  if (node.kind === NodeKind.ExprStmt) {
    // A lone name on its own line is not a use of it, so `x;` cannot quiet
    // the rule about `x`.
    if (node.children[0].kind !== NodeKind.Ident) {
      markUse(program, node.children[0], declared, false, skip)
    }
    return
  }
  if (node.kind === NodeKind.For) {
    let index = 0
    for (const child of node.children) {
      markUse(program, child, declared, index !== 2, skip)
      index = index + 1
    }
    return
  }
  if (node.kind === NodeKind.Paren) {
    markUse(program, node.children[0], declared, valueUsed, skip)
    return
  }
  const stores = (node.kind === NodeKind.Binary && isStoreOperator(node.text)) || isStepOperator(node)
  if (stores && node.children[0].kind === NodeKind.Ident) {
    const at = declaredIndex(declared, program.nodeLocals[node.children[0].id])
    if (at >= 0) {
      declared[at].written = true
      // `x = v` never reads `x`; `x += v` and `x++` read it for their value.
      if (valueUsed && node.text !== "=") {
        declared[at].read = true
      }
    }
    if (node.kind === NodeKind.Binary) {
      markUse(program, node.children[1], declared, true, skip)
    }
    return
  }
  for (const child of node.children) {
    markUse(program, child, declared, true, skip)
  }
}

const reportUnread = (ctx: CheckContext, body: Node, d: Declared): void => {
  const name = d.local.name
  // An unread `Result` has its own rule and its own advice (NL2032).
  if (d.read || name.startsWith("_") || ctx.table.isResult(d.local.type)) {
    return
  }
  const what = d.written ? "is assigned but its value is never read" : "is declared but never read"
  // A shorthand pattern name is its field's too: `{ _y }` would read `_y`.
  const read = d.node.children[2]
  const shorthand =
    isPatternName(d.node) && read.kind === NodeKind.Member && read.start === d.node.children[0].start
  const renamed = shorthand ? `{ ${name}: _${name} }` : `_${name}`
  // The rename is offered for review, never applied: an unread local is as
  // often a bug as a leftover, and `_name` would silence the rule on either.
  const declaration = d.node.children[0]
  const rename: Edit[] = [
    ctx.edit(declaration.start, declaration.end, shorthand ? `${name}: _${name}` : `_${name}`),
  ]
  renameMentions(ctx.program, body, d.local, declaration.start, `_${name}`, rename)
  holdFinding(
    ctx,
    declaration,
    `\`${name}\` ${what}: use it, delete it, or rename it \`${renamed}\` if it is unused on purpose`,
    [],
    rename
  )
}

/**
 * An edit to `name` for each name in `node` bound to `local` (its stores, and
 * a lone mention on its own line), but the one written at `declared`, which
 * the caller renames itself.
 */
const renameMentions = (
  program: CheckedProgram,
  node: Node,
  local: Local,
  declared: i32,
  name: string,
  out: Edit[]
): void => {
  if (node.kind === NodeKind.Ident) {
    const bound = sourceLocal(program.nodeLocals[node.id])
    if (node.start !== declared && bound !== null && bound === local) {
      out.push(new Edit(node.start, node.end, name))
    }
    return
  }
  for (const child of node.children) {
    renameMentions(program, child, local, declared, name, out)
  }
}

// ---- Expressions that cannot be what was meant -----------------------------

/**
 * `statement` is the expression statement `node` is, or is the whole value of,
 * and `deletable` says whether that statement sits directly in a block, where
 * deleting it leaves the block meaning what it meant: deleting the statement of
 * `if (c) x = x` would make the `if` govern the next line.
 */
const walkHygiene = (
  ctx: CheckContext,
  scope: HygieneScope,
  node: Node,
  statement: Node | null,
  deletable: boolean
): void => {
  if (node.kind === NodeKind.ExprStmt) {
    // A lone name is left to the rule above, which does not count it as a
    // read: it changes nothing, and it is how a program states a variable
    // named `try` or `var` on a line of its own (`tests/parser/names.ts`).
    const expr = hygieneUnwrap(node.children[0])
    if (expr.kind !== NodeKind.Ident && isPure(expr)) {
      // `a === b;` is likelier a typo for `a = b` than a line to delete, so
      // its deletion is offered for review rather than applied by `--fix`.
      const typo = isTypoCompare(expr)
      const deletion: Edit[] = deletable ? [ctx.deleteStatement(node)] : []
      const applies = !typo && deletionApplies(ctx, scope, node)
      holdFinding(
        ctx,
        node.children[0],
        `This statement has no effect: its value is computed and thrown away${typo ? " (to assign, write `=`)" : ""}; delete it, or use the value`,
        applies ? deletion : [],
        applies ? [] : deletion
      )
      return
    }
    walkHygiene(ctx, scope, expr, node, deletable)
    return
  }
  if (node.kind === NodeKind.If) {
    checkRepeatedCondition(ctx, node)
    checkSameBranches(ctx, node)
    checkEmptyBlock(ctx, scope, node, deletable)
  }
  if (node.kind === NodeKind.Conditional) {
    checkSameArms(ctx, node)
  }
  if (node.kind === NodeKind.Binary) {
    checkSameOperands(ctx, scope, node, statement, deletable)
    checkUnsignedZero(ctx, node)
    checkSignedRemainder(ctx, node)
  }
  const block = node.kind === NodeKind.Block
  for (const child of node.children) {
    walkHygiene(ctx, scope, child, child.kind === NodeKind.ExprStmt ? child : null, block)
  }
}

/**
 * Whether `--fix` may delete `statement`, rather than offer its deletion for
 * review. Not when the statement reads a local that nothing outside the
 * round's candidate deletions reads, which would trade this finding for
 * NL2712, an error with no fix of its own, nor one this body does not declare
 * (`readsUndeclared`); and not when it indexes, since the index's bounds check
 * is a panic site the deletion would take out of the program.
 */
const deletionApplies = (ctx: CheckContext, scope: HygieneScope, statement: Node): boolean => {
  if (indexes(statement) || readsUndeclared(ctx.program, statement, scope.outside)) {
    return false
  }
  for (const d of scope.outside) {
    if (!d.read) {
      const probe = new Declared(d.node, d.local)
      markUse(ctx.program, statement, [probe], true, [])
      if (probe.read) {
        return false
      }
    }
  }
  return true
}

/**
 * Every statement the rules below might delete with a fix, gathered by the
 * same walk `walkHygiene` makes: a pure expression statement that is not a
 * `==` typo, and a self-assignment that is a whole statement, each sitting
 * directly in a block and holding no index.
 */
const collectDeletions = (
  ctx: CheckContext,
  node: Node,
  statement: Node | null,
  deletable: boolean,
  out: Node[]
): void => {
  if (node.kind === NodeKind.ExprStmt) {
    const expr = hygieneUnwrap(node.children[0])
    if (expr.kind !== NodeKind.Ident && isPure(expr)) {
      if (deletable && !isTypoCompare(expr) && !indexes(node)) {
        out.push(node)
      }
      return
    }
    collectDeletions(ctx, expr, node, deletable, out)
    return
  }
  if (
    node.kind === NodeKind.Binary &&
    node.text === "=" &&
    statement !== null &&
    deletable &&
    sameValue(ctx.program, node.children[0], node.children[1]) &&
    !indexes(statement)
  ) {
    out.push(statement)
  }
  const block = node.kind === NodeKind.Block
  for (const child of node.children) {
    collectDeletions(ctx, child, child.kind === NodeKind.ExprStmt ? child : null, block, out)
  }
}

/** `a === b;` is likelier a typo for `a = b` than a line to delete. */
const isTypoCompare = (expr: Node): boolean =>
  expr.kind === NodeKind.Binary && (expr.text === "===" || expr.text === "==")

/**
 * Whether `node` reads a local that `body`'s own declarations do not hold: a
 * parameter, or a local of the function a closure is written in. The pass over
 * a closure's body cannot see that local's other reads, and the finding it
 * holds is the one reported, so such a deletion is offered for review.
 */
const readsUndeclared = (program: CheckedProgram, node: Node, declared: Declared[]): boolean => {
  if (node.kind === NodeKind.Ident) {
    const local = program.nodeLocals[node.id]
    return local !== null && declaredIndex(declared, local) < 0
  }
  for (const child of node.children) {
    if (readsUndeclared(program, child, declared)) {
      return true
    }
  }
  return false
}

/** Whether `node` holds an index expression anywhere in it. */
const indexes = (node: Node): boolean => {
  if (node.kind === NodeKind.Index) {
    return true
  }
  for (const child of node.children) {
    if (indexes(child)) {
      return true
    }
  }
  return false
}

const hygieneUnwrap = (node: Node): Node => {
  let at = node
  while (at.kind === NodeKind.Paren || at.kind === NodeKind.As) {
    at = at.children[0]
  }
  return at
}

/**
 * Whether evaluating `node` can do nothing but compute a value: no call, no
 * `new`, no store, no `await`. Anything this does not recognise is taken to
 * have an effect, so a new kind of expression is never refused by default.
 * An index can panic on its bounds check, but a line that reads an element
 * only to throw it away is not a bounds assertion anybody meant to write.
 */
const isPure = (node: Node): boolean => {
  switch (node.kind) {
    case NodeKind.Ident:
    case NodeKind.Number:
    case NodeKind.Bigint:
    case NodeKind.String:
    case NodeKind.True:
    case NodeKind.False:
    case NodeKind.Null:
    case NodeKind.This:
    case NodeKind.TemplateText:
      return true
    case NodeKind.Binary:
      return !isStoreOperator(node.text) && isPure(node.children[0]) && isPure(node.children[1])
    case NodeKind.Unary:
      return (
        (node.text === "!" || node.text === "-" || node.text === "+" || node.text === "~") &&
        isPure(node.children[0])
      )
    case NodeKind.Paren:
    case NodeKind.As:
    case NodeKind.Member:
      return isPure(node.children[0])
    case NodeKind.Index:
    case NodeKind.Conditional:
    case NodeKind.Template:
    case NodeKind.Array: {
      for (const child of node.children) {
        if (!isPure(child)) {
          return false
        }
      }
      return true
    }
    default:
      return false
  }
}

/**
 * Whether `a` and `b` are the same pure expression over the same variables, so
 * that evaluating them one after the other cannot give two answers: equal in
 * shape, operator and literal, and each name bound to the same local. At least
 * one name has to be in it — `1 === 1` is a constant someone wrote on purpose,
 * where `n === n` is a typo for two different variables.
 */
const sameValue = (program: CheckedProgram, a: Node, b: Node): boolean =>
  isPure(a) && isPure(b) && mentionsVariable(a) && sameShape(program, hygieneUnwrap(a), hygieneUnwrap(b))

const mentionsVariable = (node: Node): boolean => {
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.This) {
    return true
  }
  for (const child of node.children) {
    if (mentionsVariable(child)) {
      return true
    }
  }
  return false
}

const sameShape = (program: CheckedProgram, a: Node, b: Node): boolean => {
  const x = hygieneUnwrap(a)
  const y = hygieneUnwrap(b)
  if (x.kind !== y.kind || x.text !== y.text || x.children.length !== y.children.length) {
    return false
  }
  if (x.kind === NodeKind.Ident) {
    const lx = sourceLocal(program.nodeLocals[x.id])
    const ly = sourceLocal(program.nodeLocals[y.id])
    if (lx === null || ly === null) {
      // A name that is not a local — a module constant, an enum — is one
      // binding wherever it is written, so its spelling is its identity.
      return lx === null && ly === null
    }
    return lx === ly
  }
  if (x.kind === NodeKind.Unary && x.flags !== y.flags) {
    return false
  }
  let i = 0
  while (i < x.children.length) {
    if (!sameShape(program, x.children[i], y.children[i])) {
      return false
    }
    i = i + 1
  }
  return true
}

const isFloating = (ctx: CheckContext, node: Node): boolean => {
  const type = ctx.program.nodeTypes[node.id]
  return type === T_F32 || type === T_F64 || ctx.table.isVector(type)
}

/**
 * `x = x`, and `a OP a` for an operator whose answer does not depend on `a`:
 * always true, always false, always zero, or `a` itself. Each is a typo for two
 * different operands. On `f32` and `f64` the self-comparisons other than `<`
 * and `>` have an answer that does depend on `a` — `x !== x` is the test for
 * NaN, `x - x` the test for a finite value — so only those two are refused there.
 */
const checkSameOperands = (
  ctx: CheckContext,
  scope: HygieneScope,
  node: Node,
  statement: Node | null,
  deletable: boolean
): void => {
  const op = node.text
  const left = node.children[0]
  const right = node.children[1]
  if (op === "=") {
    if (sameValue(ctx.program, left, right)) {
      // The fix deletes a statement that is only the assignment, and turns
      // one inside a larger expression into the value it gives. A statement
      // that cannot be deleted (`if (c) x = x`) gets no fix: its value alone
      // would be a statement with no effect. One whose deletion would lose a
      // read or a panic site is offered for review (`deletionApplies`).
      const message = `\`${ctx.textOf(node)}\` assigns \`${ctx.textOf(left)}\` to itself, which does nothing`
      if (statement === null) {
        holdFinding(ctx, node, message, [ctx.edit(node.start, node.end, ctx.textOf(right))], [])
        return
      }
      const deletion: Edit[] = deletable ? [ctx.deleteStatement(statement)] : []
      const applies = deletable && deletionApplies(ctx, scope, statement)
      holdFinding(ctx, node, message, applies ? deletion : [], applies ? [] : deletion)
    }
    return
  }
  const ordered = op === "<" || op === ">"
  const comparison =
    ordered || op === "===" || op === "!==" || op === "==" || op === "!=" || op === "<=" || op === ">="
  const other =
    op === "&&" ||
    op === "||" ||
    op === "&" ||
    op === "|" ||
    op === "^" ||
    op === "-" ||
    op === "/" ||
    op === "%"
  if (!comparison && !other) {
    return
  }
  if (!sameValue(ctx.program, left, right)) {
    return
  }
  if (!ordered && isFloating(ctx, left)) {
    return
  }
  holdFinding(
    ctx,
    node,
    `Both operands of \`${op}\` are \`${ctx.textOf(left)}\`, so \`${ctx.textOf(node)}\` does not depend on its value; one of them is probably meant to be something else (to mean it, copy the value to a second \`const\` first)`,
    [],
    []
  )
}

/**
 * `if (c) ... else if (c) ...`: the second test of the same condition can
 * never pass, because the first one took every case where it would. A
 * condition with a call in it can answer differently the second time and is
 * left alone (`sameValue` takes only pure expressions).
 */
const checkRepeatedCondition = (ctx: CheckContext, node: Node): void => {
  const condition = node.children[0]
  // The first repeat of this branch's condition. A later one is found from the
  // `else if` in between, which the walk reaches as an `if` of its own, so the
  // message is built once, outside the loop.
  let next = node.children[2]
  while (next.kind === NodeKind.If && !sameValue(ctx.program, condition, next.children[0])) {
    next = next.children[2]
  }
  if (next.kind !== NodeKind.If) {
    return
  }
  const repeated = next.children[0]
  holdFinding(
    ctx,
    repeated,
    `\`${ctx.textOf(repeated)}\` is already tested by an earlier branch of this \`if\`, so this branch never runs; test something else, or merge the two branches`,
    [],
    []
  )
}

const isZero = (node: Node): boolean => {
  const at = hygieneUnwrap(node)
  return (at.kind === NodeKind.Number && at.text === "0") || (at.kind === NodeKind.Bigint && at.text === "0n")
}

/**
 * An unsigned value compared with zero where the answer is the same for every
 * value it can hold: `u < 0` and `0 > u` are always false, `u >= 0` and
 * `0 <= u` always true. The test was meant for a signed value, or for a bound
 * other than zero.
 */
const checkUnsignedZero = (ctx: CheckContext, node: Node): void => {
  const op = node.text
  const left = node.children[0]
  const right = node.children[1]
  // Written as `u OP 0` either way round: `0 > u` is `u < 0`.
  const zeroRight = isZero(right) && isUnsigned(ctx.program.nodeTypes[left.id])
  const zeroLeft = !zeroRight && isZero(left) && isUnsigned(ctx.program.nodeTypes[right.id])
  const below = (zeroRight && op === "<") || (zeroLeft && op === ">")
  const atLeast = (zeroRight && op === ">=") || (zeroLeft && op === "<=")
  if (!below && !atLeast) {
    return
  }
  const answer = below ? "false" : "true"
  const value = zeroRight ? left : right
  const type = ctx.table.typeName(ctx.program.nodeTypes[value.id])
  holdFinding(
    ctx,
    node,
    `\`${ctx.textOf(value)}\` is ${type}, which is never below 0, so \`${ctx.textOf(node)}\` is always ${answer}; compare a signed value, or against a bound other than 0`,
    [],
    []
  )
}

// ---- Branches that decide nothing ------------------------------------------

/**
 * Whether `a` and `b` are the same code: equal in shape, operator, literal and
 * name, and each node of the same type. Both sides are written in one scope,
 * so a name spelt the same binds the same thing, or a local each side declares
 * for itself in the same place; the types are compared because a narrowing
 * can give one spelling two meanings (`log(v)` instantiated for each variant).
 */
const sameCode = (program: CheckedProgram, a: Node, b: Node): boolean => {
  if (
    a.kind !== b.kind ||
    a.text !== b.text ||
    a.flags !== b.flags ||
    a.children.length !== b.children.length ||
    program.nodeTypes[a.id] !== program.nodeTypes[b.id]
  ) {
    return false
  }
  let i = 0
  while (i < a.children.length) {
    if (!sameCode(program, a.children[i], b.children[i])) {
      return false
    }
    i = i + 1
  }
  return true
}

/**
 * `if (c) A else A`: both branches run the same code, so the test decides
 * nothing. One of them was meant to do something else, which is why the
 * rewrite that keeps one branch is offered for review rather than applied.
 */
const checkSameBranches = (ctx: CheckContext, node: Node): void => {
  const condition = node.children[0]
  const then = node.children[1]
  const otherwise = node.children[2]
  if (
    otherwise.kind === NodeKind.Empty ||
    isEmptyBlock(ctx, then) ||
    !sameCode(ctx.program, then, otherwise)
  ) {
    return
  }
  const keep: Edit[] = isPure(condition) ? [ctx.edit(node.start, node.end, ctx.textOf(then))] : []
  holdFinding(
    ctx,
    condition,
    `Both branches of this \`if\` run the same code, so \`${ctx.textOf(condition)}\` decides nothing; make one branch do what it was meant to, or drop the \`if\` and keep one branch`,
    [],
    keep
  )
}

/** `c ? a : a`: both arms are one value, so `c` decides nothing. */
const checkSameArms = (ctx: CheckContext, node: Node): void => {
  const condition = node.children[0]
  const arm = node.children[1]
  if (!sameCode(ctx.program, arm, node.children[2])) {
    return
  }
  const keep: Edit[] = isPure(condition) ? [ctx.edit(node.start, node.end, ctx.textOf(arm))] : []
  holdFinding(
    ctx,
    node,
    `Both arms of \`${ctx.textOf(node)}\` are \`${ctx.textOf(arm)}\`, so its condition decides nothing; make one arm the value it was meant to be, or write the arm alone`,
    [],
    keep
  )
}

/**
 * Whether `node` is a block with nothing in it, not even a comment: a block
 * left empty on purpose says why in one.
 */
const isEmptyBlock = (ctx: CheckContext, node: Node): boolean => {
  if (node.kind !== NodeKind.Block || node.children.length > 0) {
    return false
  }
  const text = ctx.source.text
  let at = node.start + 1
  while (at >= 0 && at < node.end - 1 && at < text.length) {
    const c = text.charCodeAt(at)
    if (c !== 32 && c !== 9 && c !== 10 && c !== 13) {
      return false
    }
    at = at + 1
  }
  return true
}

/** `c` negated: `!c` for a name, a member or a call, else `!(c)`. */
const negated = (ctx: CheckContext, condition: Node): string => {
  const bare = hygieneUnwrap(condition)
  if (bare.kind === NodeKind.Unary && bare.text === "!") {
    return ctx.textOf(bare.children[0])
  }
  if (bare.kind === NodeKind.Binary) {
    const opposite = oppositeComparison(ctx, bare)
    if (opposite !== "") {
      return `${ctx.textOf(bare.children[0])} ${opposite} ${ctx.textOf(bare.children[1])}`
    }
  }
  const plain = bare.kind === NodeKind.Ident || bare.kind === NodeKind.Member || bare.kind === NodeKind.Call
  return plain && bare === condition ? `!${ctx.textOf(condition)}` : `!(${ctx.textOf(condition)})`
}

/**
 * The comparison that is false exactly where `node`'s is true, or "": `===`
 * and `!==` swap on any type, and an ordering swaps only on integers, since
 * on a float both `x < y` and `x >= y` are false for NaN.
 */
const oppositeComparison = (ctx: CheckContext, node: Node): string => {
  const op = node.text
  if (op === "===") {
    return "!=="
  }
  if (op === "!==") {
    return "==="
  }
  if (
    !isInteger(ctx.program.nodeTypes[node.children[0].id]) ||
    !isInteger(ctx.program.nodeTypes[node.children[1].id])
  ) {
    return ""
  }
  if (op === "<") {
    return ">="
  }
  if (op === ">=") {
    return "<"
  }
  if (op === ">") {
    return "<="
  }
  return op === "<=" ? ">" : ""
}

/**
 * An `if` or `else` block with nothing in it. An empty `else` is deleted, and
 * an empty `if` block with an `else` becomes the test the other way round, by
 * `--fix`: neither changes what runs. An empty `if` with no `else` is a
 * statement that only evaluates its test; its deletion is applied where the
 * test is pure and nothing else would be lost with it (`deletionApplies`).
 */
const checkEmptyBlock = (ctx: CheckContext, scope: HygieneScope, node: Node, deletable: boolean): void => {
  const condition = node.children[0]
  const then = node.children[1]
  const otherwise = node.children[2]
  const why =
    ", or fill it with what it was meant to do (a block empty on purpose holds a comment saying why)"
  if (isEmptyBlock(ctx, otherwise) && !isEmptyBlock(ctx, then)) {
    // The deletion runs from the `if` block's `}` to the `else` block's, so
    // a comment between them would go with it: offered for review there.
    const span = ctx.source.text.slice(then.end, otherwise.end)
    const kept = span.indexOf("//") >= 0 || span.indexOf("/*") >= 0
    const deletion: Edit[] = [ctx.edit(then.end, otherwise.end, "")]
    holdFinding(
      ctx,
      otherwise,
      `This \`else\` block is empty; delete the \`else\`${why}`,
      kept ? [] : deletion,
      kept ? deletion : []
    )
  }
  if (!isEmptyBlock(ctx, then)) {
    return
  }
  if (otherwise.kind !== NodeKind.Empty && !isEmptyBlock(ctx, otherwise)) {
    // The rewrite has no `else` of its own, so where this `if` is the
    // unbraced branch of an outer `if` that has one (`if (p) if (c) {} else
    // B; else Q`), the outer `else` would bind to it: braces keep it out.
    const inverted = `if (${negated(ctx, condition)}) ${ctx.textOf(otherwise)}`
    const rewritten = followedByElse(ctx.source.text, node.end) ? `{ ${inverted} }` : inverted
    holdFinding(
      ctx,
      then,
      `This \`if\` block is empty; test the other way round and keep only the \`else\`, \`if (${negated(ctx, condition)}) ...\`${why}`,
      [ctx.edit(node.start, node.end, rewritten)],
      []
    )
    return
  }
  const deletion: Edit[] = deletable && isPure(condition) ? [ctx.deleteStatement(node)] : []
  const applies = deletion.length > 0 && deletionApplies(ctx, scope, node)
  holdFinding(
    ctx,
    then,
    `This \`if\` block is empty, so testing \`${ctx.textOf(condition)}\` does nothing; delete the \`if\`${why}`,
    applies ? deletion : [],
    applies ? [] : deletion
  )
}

/**
 * Whether the next token from `at` in `text`, past spaces and comments, is
 * the keyword `else`.
 */
const followedByElse = (text: string, at: number): boolean => {
  let i = at
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    if (c === 32 || c === 9 || c === 10 || c === 13) {
      i = i + 1
    } else if (text.slice(i, i + 2) === "//") {
      const end = text.indexOf("\n", i)
      i = end < 0 ? text.length : end
    } else if (text.slice(i, i + 2) === "/*") {
      const end = text.indexOf("*/", i + 2)
      i = end < 0 ? text.length : end + 2
    } else {
      break
    }
  }
  if (text.slice(i, i + 4) !== "else") {
    return false
  }
  const next = i + 4 < text.length ? text.charCodeAt(i + 4) : 32
  const word =
    (next >= 48 && next <= 57) ||
    (next >= 65 && next <= 90) ||
    (next >= 97 && next <= 122) ||
    next === 95 ||
    next === 36
  return !word
}

// ---- A remainder's sign ----------------------------------------------------

/**
 * `x % 2 === 1` on a signed integer: a remainder takes the sign of its left
 * operand, so the test is false for every negative odd `x`. `x % 2 !== 0` is
 * the test for odd that holds for both signs, and the fix writes it. An
 * unsigned `x` and a literal one are never negative and are left alone.
 */
const checkSignedRemainder = (ctx: CheckContext, node: Node): void => {
  const op = node.text
  const equal = op === "===" || op === "=="
  if (!equal && op !== "!==" && op !== "!=") {
    return
  }
  const left = hygieneUnwrap(node.children[0])
  const right = hygieneUnwrap(node.children[1])
  const oneRight = isOne(right)
  const remainder = oneRight ? left : right
  if (!(oneRight || isOne(left)) || remainder.kind !== NodeKind.Binary || remainder.text !== "%") {
    return
  }
  const divisor = hygieneUnwrap(remainder.children[1])
  const dividend = remainder.children[0]
  const type = ctx.program.nodeTypes[dividend.id]
  // A literal dividend is never negative (`-7` is a unary minus on one).
  if (
    !isTwo(divisor) ||
    !isInteger(type) ||
    isUnsigned(type) ||
    hygieneUnwrap(dividend).kind === NodeKind.Number
  ) {
    return
  }
  const flipped = equal ? "!==" : "==="
  const fixed = oneRight
    ? `${ctx.textOf(node.children[0])} ${flipped} 0`
    : `0 ${flipped} ${ctx.textOf(node.children[1])}`
  holdFinding(
    ctx,
    node,
    `\`${ctx.textOf(node)}\` is ${equal ? "false" : "true"} for every negative odd \`${ctx.textOf(dividend)}\` (${ctx.table.typeName(type)}), because a remainder takes the sign of its left operand (\`-3 % 2\` is \`-1\`); test \`${fixed}\``,
    [ctx.edit(node.start, node.end, fixed)],
    []
  )
}

const isOne = (node: Node): boolean => node.kind === NodeKind.Number && node.text === "1"

const isTwo = (node: Node): boolean => node.kind === NodeKind.Number && node.text === "2"
