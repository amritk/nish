// `--emit-ts` for WP67's error calls (docs/wp67-error-causes.md). The checker
// rewrote each `new Error(...)`, `Failure.*(...)`, `wrap`, `wrapPublic` and
// `r.context(...)` in place into a call of a `std/failure.ts` template under a
// dotted local (`src/failure.ts`), with arguments no source text spells: the
// default code, the visibility and the call site. This row writes each back
// out: `new Error` as the platform's own, every other call as the template it
// became, imported from the `nish/failure` module the output carries.

import { Walk } from "./emit-ts-edits"
import { Node, NodeKind } from "./nodes"
import {
  ERROR_NEW_LOCAL,
  ERROR_TEXT_LOCAL,
  FAILURE_NEW_LOCAL,
  FAILURE_WRAP_LOCAL,
  FAILURE_WRAP_TEXT_LOCAL,
  RESULT_CONTEXT_ENUM_LOCAL,
  RESULT_CONTEXT_ENUM_VOID_LOCAL,
  RESULT_CONTEXT_LOCAL,
  RESULT_CONTEXT_TEXT_LOCAL,
  RESULT_CONTEXT_TEXT_VOID_LOCAL,
  RESULT_CONTEXT_VOID_LOCAL,
} from "./std-modules"
import { jsonQuote } from "./strings"

/** The `std/failure.ts` function a dotted local names, or the empty string for any other name. */
const templateOf = (local: string): string => {
  if (local === FAILURE_NEW_LOCAL) {
    return "failureNew"
  }
  if (local === FAILURE_WRAP_LOCAL) {
    return "failureWrap"
  }
  if (local === FAILURE_WRAP_TEXT_LOCAL) {
    return "failureWrapText"
  }
  if (local === RESULT_CONTEXT_LOCAL) {
    return "resultContext"
  }
  if (local === RESULT_CONTEXT_TEXT_LOCAL) {
    return "resultContextText"
  }
  if (local === RESULT_CONTEXT_ENUM_LOCAL) {
    return "resultContextEnum"
  }
  if (local === RESULT_CONTEXT_VOID_LOCAL) {
    return "resultContextVoid"
  }
  if (local === RESULT_CONTEXT_TEXT_VOID_LOCAL) {
    return "resultContextTextVoid"
  }
  if (local === RESULT_CONTEXT_ENUM_VOID_LOCAL) {
    return "resultContextEnumVoid"
  }
  return ""
}

/**
 * The text of argument `i` of `list`: its operand where the walk kept one,
 * and for a node the checker made, which spans nothing, the literal it
 * stands for.
 */
const argument = (walk: Walk, list: Node, i: i32): string => {
  const arg = list.children[i]
  if (arg.start === arg.end) {
    if (arg.kind === NodeKind.True) {
      return "true"
    }
    if (arg.kind === NodeKind.False) {
      return "false"
    }
    if (arg.kind === NodeKind.Null) {
      return "null"
    }
    if (arg.kind === NodeKind.String) {
      return jsonQuote(arg.text)
    }
    if (arg.kind === NodeKind.Member) {
      return `${walk.failureCode()}.${arg.text}`
    }
  }
  const last = walk.lastOperands
  const text = last !== null && last.node === list ? last.at(i) : walk.spanOf(arg)
  // An enum cause, which the checker wrapped in a `String(...)` whose callee
  // spans nothing (`textOf`): the call spans only the cause.
  if (arg.kind === NodeKind.Call && arg.children[0].start === arg.children[0].end) {
    return `String(${text})`
  }
  return text
}

/**
 * The rewrite of a call the checker routed to `std/failure.ts`, or `null` for
 * any other call. A body the checker never typed still spells the calls as
 * written, which the walk cannot tell from a user's own method of that name,
 * so it is a miss (`walk.missType`).
 */
export const failureCallRow = (walk: Walk, node: Node): string | null => {
  const callee = node.children[0]
  if (callee.kind !== NodeKind.Ident) {
    if (walk.untyped && unrewritten(callee)) {
      walk.missType()
    }
    return null
  }
  const list = node.children[1]
  if (callee.text === ERROR_NEW_LOCAL || callee.text === ERROR_TEXT_LOCAL) {
    const message = argument(walk, list, 0)
    let cause = argument(walk, list, 1)
    if (callee.text === ERROR_TEXT_LOCAL) {
      cause = `new globalThis.Error(${cause}, { cause: null })`
    }
    // The platform's `Error`, whose `cause` is `unknown` to tsc, read as the
    // `Error` interface `nish/failure` declares, whose `cause` is an `Error`.
    return `(new globalThis.Error(${message}, { cause: ${cause} }) as ${walk.failureType("Error")})`
  }
  const template = templateOf(callee.text)
  if (template === "") {
    return null
  }
  const texts: string[] = []
  for (let i = 0; i < list.children.length; i++) {
    texts.push(argument(walk, list, i))
  }
  return `${walk.failureName(template)}(${texts.join(", ")})`
}

/** Whether `callee` is one of the calls the checker rewrites, as written: `Failure.internal` and the rest. */
const unrewritten = (callee: Node): boolean => {
  if (callee.kind !== NodeKind.Member) {
    return false
  }
  const method = callee.text
  if (method === "wrap" || method === "wrapPublic" || method === "context") {
    return true
  }
  const receiver = callee.children[0]
  return (
    receiver.kind === NodeKind.Ident &&
    receiver.text === "Failure" &&
    (method === "internal" || method === "public" || method === "from")
  )
}

/**
 * A bare `Failure`, which the checker gave `FailureCode` as its type argument
 * (WP67 P8) by a node spanning the name itself: `Failure<FailureCode>`, since
 * the class `nish/failure` writes is generic with no default. Any other type
 * is `null`.
 */
export const failureTypeRow = (walk: Walk, node: Node): string | null => {
  if (node.text !== "Failure" || !walk.failureTypes.has("Failure") || node.children.length === 0) {
    return null
  }
  const args = node.children[0]
  if (
    args.children.length !== 1 ||
    args.children[0].start !== node.start ||
    args.children[0].end !== node.end
  ) {
    return null
  }
  return `${walk.failureType("Failure")}<${walk.failureCode()}>`
}
