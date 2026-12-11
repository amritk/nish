// Questions about the syntax tree alone, which read no side table: the shape
// of a node, as the checker, the analyses and both emitters ask it. They sit
// below the checker so a pass of any stage reads them without importing a
// later one; the questions that need the checked program are in
// `checker/tree-queries.ts`.

import { FLAG_OPTIONAL, Node, NodeKind } from "./nodes"

/** Through `(e)`, which is transparent to every rule here. */
export const unwrapParens = (expr: Node): Node => {
  let inner = expr
  while (inner.kind === NodeKind.Paren) {
    inner = inner.children[0]
  }
  return inner
}

/**
 * Whether `expr` is an optional chain: a member read, a call or an element
 * read whose receivers, followed down until a parenthesis ends the chain as
 * TypeScript ends it, include a link written with `?.`. Phase 0, the checker,
 * the emitter and the analyses that ask whether the left operand of a `??`
 * always runs all read this one definition.
 */
export const isOptionalChain = (expr: Node): boolean => {
  let node = expr
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    if ((node.flags & FLAG_OPTIONAL) !== 0) {
      return true
    }
    node = node.children[0]
  }
  return false
}

/**
 * `console.log` for a member access on a plain identifier, and the empty
 * string for anything else. Mirrors `dottedName` in stage0's `src/checker/builtins.ts`;
 * the empty string stands in for its `undefined`, and no builtin is called
 * `""`, so the two readings cannot be confused.
 */
export const dottedName = (expr: Node): string => {
  if (expr.kind !== NodeKind.Member || expr.children[0].kind !== NodeKind.Ident) {
    return ""
  }
  return `${expr.children[0].text}.${expr.text}`
}

/** Whether an operator writes its left operand: `=` and every `op=`. */
export const isAssignmentOperator = (op: string): boolean => {
  if (op === "=") {
    return true
  }
  if (op.length < 2 || !op.endsWith("=")) {
    return false
  }
  // `===`, `!==`, `<=`, `>=` end in `=` and write nothing.
  return op !== "===" && op !== "!==" && op !== "==" && op !== "!=" && op !== "<=" && op !== ">="
}

/** `expr` is the left operand of an assignment, so the value it names is written. */
export const isAssignmentTarget = (parent: Node | null, node: Node): boolean => {
  if (parent === null) {
    return false
  }
  return parent.kind === NodeKind.Binary && parent.children[0] === node && isAssignmentOperator(parent.text)
}

/** The receiver of `recv.m(...)`, or `null` when `call` is not a method call. */
export const methodReceiver = (call: Node): Node | null => {
  if (call.kind !== NodeKind.Call || call.children[0].kind !== NodeKind.Member) {
    return null
  }
  return call.children[0].children[0]
}

/**
 * A `NodeKind.Template` with at least one hole. A template with none is a plain
 * string literal — stage0's `src/` parses `` `abc` `` as a
 * `NoSubstitutionTemplateLiteral`, which is not a `TemplateExpression` and so
 * is neither an allocation site nor a concatenation, and this is the test that
 * keeps the two trees answering the same way.
 */
export const isTemplateExpression = (node: Node): boolean =>
  node.kind === NodeKind.Template && node.children.length > 1

/** Head, holes and middles/tail in order, with the empty text parts dropped. */
export const templateParts = (node: Node): Node[] => {
  const parts: Node[] = []
  for (const child of node.children) {
    if (child.kind === NodeKind.TemplateText) {
      if (child.text.length > 0) {
        parts.push(child)
      }
    } else {
      parts.push(child)
    }
  }
  return parts
}

/** Whether a decimal literal has a fraction or an exponent. */
export const hasFraction = (text: string): boolean =>
  !text.startsWith("0x") &&
  !text.startsWith("0X") &&
  (text.indexOf(".") >= 0 || text.indexOf("e") >= 0 || text.indexOf("E") >= 0)

/**
 * A number literal's text as a `bigint` literal: `1e3` and `2.0` are no
 * `bigint` literals, so a fraction or exponent goes through `BigInt(...)`.
 */
export const bigLiteral = (text: string): string => {
  if (hasFraction(text)) {
    return `BigInt(${text})`
  }
  return `${text}n`
}
