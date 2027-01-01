// Which `new Array<T>(n)` zero fills nothing reads (WP65 S2,
// docs/wp65-lexer-surface.md §3). The fill is dropped only where the
// statement right after the declaration is a counted loop that stores every
// slot before anything can read one:
//
//   const a = new Array<f64>(n)
//   for (let i = 0; i < n; i++) a[i] = f(i)
//
// The loop runs `i` from 0 while `i < n` (or `i < a.length`), one step at a
// time, and its body is the one store `a[i] = e`. Each test below closes a
// way a slot could be read, or left unwritten, before the loop ends:
//
//   - `e` never names `a`, so it reads no slot and cannot push or pop `a`;
//   - `e` assigns nothing (no `=`, compound assignment, `++` or `--`), so it
//     cannot move `i` or the bound under the loop.
//
// No closure can read a slot either: one that names `a` is declared after
// `a`, and the loop is the very next statement, so the closure does not yet
// exist while the loop runs; one inside `e` names `a` in `e`.
//
// A bound named `n` is the length argument itself, a local or parameter the
// loop sees unchanged: a callee cannot assign it (an arrow captures a copy and
// may not assign what it captures, and a module has no `let`), and `e`
// assigns nothing. The checker refuses a counter that shadows the bound
// (`n < n`) or the array (`a[a]` indexes an `i32`).
//
// A call in `e` that panics, throws or returns early with `?` leaves `a`
// unread: it has not escaped yet, and nothing after the exit holds it. The
// emitter asks the element-type half of the question (numbers and booleans
// only) itself; this file answers from the syntax alone.
import { FLAG_POSTFIX, FLAG_PREFIX, Node, NodeKind } from "../syntax/nodes"
import { isAssignmentOperator, unwrapParens } from "../codegen/util"

/** Whether `node` is the identifier `name`, parentheses aside. */
const isName = (node: Node, name: string): boolean => {
  const e = unwrapParens(node)
  return e.kind === NodeKind.Ident && e.text === name
}

/** Whether `node` or anything under it names the identifier `name`. */
const mentions = (node: Node, name: string): boolean => {
  if (node.kind === NodeKind.Ident && node.text === name) {
    return true
  }
  let found = false
  for (const child of node.children) {
    found = found || mentions(child, name)
  }
  return found
}

/** Whether `node` or anything under it assigns, increments or decrements. */
const assigns = (node: Node): boolean => {
  if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    return true
  }
  if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    return true
  }
  let found = false
  for (const child of node.children) {
    found = found || assigns(child)
  }
  return found
}

/** `i++`, `++i` or `i += 1`. */
const stepsByOne = (node: Node, i: string): boolean => {
  const e = unwrapParens(node)
  if (e.kind === NodeKind.Unary) {
    return (
      e.text === "++" && (e.flags === FLAG_POSTFIX || e.flags === FLAG_PREFIX) && isName(e.children[0], i)
    )
  }
  if (e.kind === NodeKind.Binary && e.text === "+=") {
    const step = unwrapParens(e.children[1])
    return isName(e.children[0], i) && step.kind === NodeKind.Number && step.text === "1"
  }
  return false
}

/** The one statement a loop body holds, a block of one included, or null. */
const onlyStatement = (body: Node): Node | null => {
  if (body.kind !== NodeKind.Block) {
    return body
  }
  return body.children.length === 1 ? body.children[0] : null
}

/**
 * Whether `loop` stores every slot of the array `a`, made by `new` with the
 * length argument `length`, before anything can read one (the header's tests).
 */
const storesEverySlot = (block: Node, k: i32, a: string, length: Node): boolean => {
  const loop = block.children[k + 1]
  if (loop.kind !== NodeKind.For || loop.children.length < 4) {
    return false
  }
  const init = loop.children[0]
  if (init.kind !== NodeKind.Var || init.children[0].children.length !== 1) {
    return false
  }
  const counter = init.children[0].children[0]
  const start = unwrapParens(counter.children[2])
  if (counter.children[0].kind !== NodeKind.Ident || start.kind !== NodeKind.Number || start.text !== "0") {
    return false
  }
  const i = counter.children[0].text
  const test = unwrapParens(loop.children[1])
  if (test.kind !== NodeKind.Binary || test.text !== "<" || !isName(test.children[0], i)) {
    return false
  }
  const bound = unwrapParens(test.children[1])
  const lengthOfA = bound.kind === NodeKind.Member && bound.text === "length" && isName(bound.children[0], a)
  const len = unwrapParens(length)
  const sameName = bound.kind === NodeKind.Ident && isName(len, bound.text)
  if (!lengthOfA && !sameName) {
    return false
  }
  if (!stepsByOne(loop.children[2], i)) {
    return false
  }
  const only = onlyStatement(loop.children[3])
  if (only === null || only.kind !== NodeKind.ExprStmt) {
    return false
  }
  const store = unwrapParens(only.children[0])
  if (store.kind !== NodeKind.Binary || store.text !== "=") {
    return false
  }
  const slot = unwrapParens(store.children[0])
  if (slot.kind !== NodeKind.Index || !isName(slot.children[0], a) || !isName(slot.children[1], i)) {
    return false
  }
  const value = store.children[1]
  return !mentions(value, a) && !assigns(value)
}

/** The `Var` statement in `block` whose one declaration is initialised by `target`, by index; -1 if none. */
const declaringIndex = (block: Node, target: Node): i32 => {
  let k = 0
  for (const stmt of block.children) {
    if (stmt.kind === NodeKind.Var && stmt.children[0].children.length === 1) {
      const decl = stmt.children[0].children[0]
      if (decl.children.length > 2 && unwrapParens(decl.children[2]) === target) {
        return k
      }
    }
    k = k + 1
  }
  return -1
}

/** The block under `node` that declares `target` directly, or null. */
const enclosingBlock = (node: Node, target: Node): Node | null => {
  if (node.kind === NodeKind.Block && declaringIndex(node, target) >= 0) {
    return node
  }
  for (const child of node.children) {
    const found = enclosingBlock(child, target)
    if (found !== null) {
      return found
    }
  }
  return null
}

/**
 * Whether the zero fill of `target`, a `new Array<T>(n)` inside the function
 * `fn`, is stored over in full before anything reads it: `target` initialises
 * the only declaration of its statement, and the next statement of the same
 * block is the counted loop the header describes.
 */
export const fillIsOverwritten = (fn: Node, target: Node): boolean => {
  if (
    target.kind !== NodeKind.New ||
    target.children.length < 3 ||
    target.children[2].children.length !== 1
  ) {
    return false
  }
  const block = enclosingBlock(fn, target)
  if (block === null) {
    return false
  }
  const k = declaringIndex(block, target)
  if (k + 1 >= block.children.length) {
    return false
  }
  const decl = block.children[k].children[0].children[0]
  if (decl.children[0].kind !== NodeKind.Ident) {
    return false
  }
  return storesEverySlot(block, k, decl.children[0].text, target.children[2].children[0])
}
