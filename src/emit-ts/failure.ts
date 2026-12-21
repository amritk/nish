// `--emit-ts` for WP67's error calls (docs/wp67-error-causes.md). The checker
// rewrote each `new Error(...)`, `Failure.*(...)`, `wrap`, `wrapPublic`,
// `r.context(...)`, and the queries and renderers of S2 and S3, in place into a call of a `std/failure.ts` template under a
// dotted local (`src/features/failure/failure.ts`), with arguments no source text spells: the
// default code, the visibility and the call site. This row writes each back
// out: `new Error` as the platform's own, every other call as the template it
// became, imported from the `nish/failure` module the output carries. That
// module's error classes, `Failure` and the `PlainError` a text cause becomes,
// extend the platform's `Error` with its native `cause` (`failureClassRow`).
//
// A generic body is one AST the checker re-pointed per instantiation
// (`retargetFailure`), so its call names whichever template the last instance
// picked, and TypeScript has one copy of the body for every instance. There
// each call is written as its object template, and the emitted classes'
// constructors turn a cause that is no object, a string or an enum member,
// into the link its text template would have made (`failureClassRow`). An
// `r.context` there is written inline over `failureWrap` (`contextCall`), so
// the one copy is right for a `Result<void, E>` instance and a `Result<T, E>`
// one alike.

import { Operands, splice, Walk } from "./edits"
import { Node, NodeKind } from "../syntax/nodes"
import {
  ERROR_ENUM_LOCAL,
  ERROR_NEW_LOCAL,
  ERROR_TEXT_LOCAL,
  FAILURE_CHAIN_ENUM_LOCAL,
  FAILURE_CHAIN_LOCAL,
  FAILURE_CHAIN_TEXT_LOCAL,
  FAILURE_FIND_CAUSE_LOCAL,
  FAILURE_FIND_CAUSE_TEXT_LOCAL,
  FAILURE_HAS_CODE_LOCAL,
  FAILURE_RENDER_ENUM_LOCAL,
  FAILURE_RENDER_LOCAL,
  FAILURE_RENDER_TEXT_LOCAL,
  FAILURE_SPECIFIER,
  FAILURE_WRAP_ENUM_LOCAL,
  FAILURE_WRAP_LOCAL,
  FAILURE_WRAP_TEXT_LOCAL,
  RESULT_CONTEXT_ENUM_LOCAL,
  RESULT_CONTEXT_ENUM_VOID_LOCAL,
  RESULT_CONTEXT_LOCAL,
  RESULT_CONTEXT_TEXT_LOCAL,
  RESULT_CONTEXT_TEXT_VOID_LOCAL,
  RESULT_CONTEXT_VOID_LOCAL,
} from "../checker/std-modules"
import { jsonQuote } from "../support/strings"
import { StructInfo } from "../checker/program"

/**
 * The `std/failure.ts` function a dotted local names, read off the import the
 * checker bound it by (`importFailure`), or the empty string for any other name.
 */
const templateOf = (walk: Walk, local: string): string => {
  const imp = walk.program.importNamed(local)
  return imp !== null && imp.specifier === FAILURE_SPECIFIER && local.indexOf(".") >= 0
    ? imp.importedName
    : ""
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
  return last !== null && last.node === list ? last.at(i) : walk.spanOf(arg)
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
  if (walk.failureModule) {
    const seam = seamCall(walk, callee.text, list)
    if (seam !== null) {
      return seam
    }
  }
  if (
    (callee.text === "findCause" || callee.text === "errorChain" || callee.text === "errorText") &&
    walk.untyped
  ) {
    // As written, `findCause(e)` names no template: only its declared type
    // does; `errorChain(e)` and `errorText(e)` name one only by `e`'s type.
    walk.missType()
    return null
  }
  if (callee.text === FAILURE_FIND_CAUSE_LOCAL) {
    return findCauseCall(walk, node, argument(walk, list, 0))
  }
  if (callee.text === FAILURE_FIND_CAUSE_TEXT_LOCAL) {
    // A string or enum head has no link to find.
    return `((_: unknown): null => null)(${argument(walk, list, 0)})`
  }
  if (walk.inInstance && callee.text === FAILURE_HAS_CODE_LOCAL) {
    // One copy for every instance: a string or enum head, which another
    // instance may hand, has no chain to walk.
    const head = argument(walk, list, 0)
    const has = walk.failureName("failureHasCode")
    const error = walk.failureType("Error")
    return `((h: unknown, c: string): boolean => typeof h === "object" && h !== null ? ${has}(h as ${error}, c) : false)(${head}, ${argument(walk, list, 1)})`
  }
  if (walk.inInstance) {
    if (isRenderLocal(callee.text)) {
      return renderCall(walk, callee.text, argument(walk, list, 0))
    }
    const uniform = instanceTemplate(callee.text)
    if (uniform !== "") {
      return instanceCall(walk, list, uniform)
    }
  }
  const text = callee.text === ERROR_TEXT_LOCAL || callee.text === ERROR_ENUM_LOCAL
  if (callee.text === ERROR_NEW_LOCAL || text) {
    const message = argument(walk, list, 0)
    let cause = argument(walk, list, 1)
    if (text) {
      // A string or enum cause, handed as written (`newErrorText`, `newErrorEnum`).
      cause = `new globalThis.Error(String(${cause}), { cause: null })`
    }
    // The platform's `Error`, whose `cause` is `unknown` to tsc, read as the
    // `Error` interface `nish/failure` declares, whose `cause` is an `Error`.
    return `(new globalThis.Error(${message}, { cause: ${cause} }) as ${walk.failureType("Error")})`
  }
  const template = templateOf(walk, callee.text)
  if (template === "") {
    return null
  }
  const texts: string[] = []
  for (let i = 0; i < list.children.length; i++) {
    texts.push(argument(walk, list, i))
  }
  return `${walk.failureName(template)}(${texts.join(", ")})`
}

/**
 * A call of one of the private seams `std/failure.ts`'s queries rest on
 * (`src/features/failure/seams.ts`), written as what TypeScript can tell at run time,
 * or `null` for any other call. `failureCodeType` is erased to `""`: an enum
 * member is its text there, so a `Failure<A>` and a `Failure<B>` holding the
 * same text are one. `failureCast` is never reached, since `findCause` is
 * written inline at its call (`findCauseCall`).
 */
const seamCall = (walk: Walk, name: string, list: Node): string | null => {
  if (name === "failureCodeText") {
    return `String(${argument(walk, list, 0)})`
  }
  if (name === "failureCodeType") {
    return `((_: unknown): string => "")(${argument(walk, list, 0)})`
  }
  if (name === "failureLink") {
    return `((l: Error): Failure<string> | null => l instanceof Failure ? l as Failure<string> : null)(${argument(walk, list, 0)})`
  }
  return null
}

/**
 * `const c: C | null = findCause(e)`, written inline: the chain walk of
 * `failureFindCause`, matching each link by its class tag, the `name` text
 * Nish compares by address (docs/wp67-error-causes.md §6), and a `Failure<E>`
 * link by its code too (`codeMatch`). In TypeScript two classes whose `name`
 * is the same text are one.
 */
const findCauseCall = (walk: Walk, node: Node, head: string): string | null => {
  const type = walk.typeAt(node)
  if (type < 0) {
    return null
  }
  if (walk.inInstance) {
    // The tag and code texts come from this instance's target, which a type
    // parameter can name: instances that write different texts are refused
    // (NL4013), since one body serves them all.
    walk.instanceChoice = true
  }
  const target = walk.table.stripNull(type)
  const info = walk.program.struct(walk.table.nameOf(target))
  const tag = info === null ? "" : emittedTagText(info)
  if (tag === "") {
    walk.fail(
      `--emit-ts: the \`findCause\` at ${walk.source.path}:${walk.source.lineOf(node.start)} names no class with a tag`
    )
    return null
  }
  const error = walk.failureType("Error")
  const match = `l.name === ${jsonQuote(tag)}${codeMatch(walk, info)}`
  const walkBody =
    `let l = typeof h === "object" ? h as ${error} | null : null; const seen: ${error}[] = []; ` +
    "while (l !== null && seen.length < 64) { if (seen.includes(l)) return null; " +
    `if (${match}) return l as unknown as C; seen.push(l); l = l.cause } return null`
  return `(<C>(h: unknown): C | null => { ${walkBody} })(${head})`
}

/**
 * For a `Failure<E>` target whose `E` is a string enum, the test that a
 * link's code is one of `E`'s member texts, written out so an imported or
 * renamed enum needs no name here; else the empty string. Under `--emit-ts` a
 * member is its text, so this is as near as TypeScript comes to the code type
 * Nish compares: a `Failure<string>` target matches any `Failure`, and two
 * enums sharing a text share a link.
 */
const codeMatch = (walk: Walk, info: StructInfo | null): string => {
  if (info === null) {
    return ""
  }
  const instance = info.instance
  if (instance === null || instance.typeArgs.length !== 1) {
    return ""
  }
  const code = instance.typeArgs[0]
  for (const e of walk.program.enumList) {
    if (e.type === code && e.isString) {
      const texts: string[] = []
      for (const text of e.memberStrings) {
        texts.push(jsonQuote(text))
      }
      return ` && ([${texts.join(", ")}] as unknown[]).includes((l as unknown as { code: unknown }).code)`
    }
  }
  return ""
}

/** The class tag text of the error class `info`: `Failure` for an instance, else its `name` literal. */
const emittedTagText = (info: StructInfo): string => {
  if (info.instance !== null) {
    return "Failure"
  }
  const field = info.field("name")
  const init: Node | null = field === null ? null : field.initializer
  return init !== null && init.kind === NodeKind.String ? init.text : ""
}

/**
 * `errorChain(e)` or `errorText(e)` inside a generic instance, `local` being
 * whichever template the last instance picked: one copy for every instance,
 * so the head's kind is told at run time. An object is walked; a string or
 * an enum member, which is its text there, takes the enum template, whose
 * `String(head)` reads both. `local` is one `isRenderLocal` holds of.
 */
const renderCall = (walk: Walk, local: string, head: string): string => {
  const chain = isChainLocal(local)
  const object = chain ? "failureErrorChain" : "failureErrorText"
  const text = chain ? "failureErrorChainEnum" : "failureErrorTextEnum"
  const result = chain ? "string[]" : "string"
  const error = walk.failureType("Error")
  return `((h: unknown): ${result} => typeof h === "object" && h !== null ? ${walk.failureName(object)}(h as ${error}) : ${walk.failureName(text)}(h))(${head})`
}

/** Whether `local` is one of `errorChain`'s three templates. */
const isChainLocal = (local: string): boolean =>
  local === FAILURE_CHAIN_LOCAL || local === FAILURE_CHAIN_TEXT_LOCAL || local === FAILURE_CHAIN_ENUM_LOCAL

/** Whether `local` is one of the six templates `errorChain` and `errorText` become. */
const isRenderLocal = (local: string): boolean =>
  isChainLocal(local) ||
  local === FAILURE_RENDER_LOCAL ||
  local === FAILURE_RENDER_TEXT_LOCAL ||
  local === FAILURE_RENDER_ENUM_LOCAL

/**
 * The object template every instance of a generic body writes for `local`,
 * one of the calls whose template the cause's type picks, or the empty string
 * for any other local.
 */
const instanceTemplate = (local: string): string => {
  if (local === ERROR_NEW_LOCAL || local === ERROR_TEXT_LOCAL || local === ERROR_ENUM_LOCAL) {
    return "newError"
  }
  if (
    local === FAILURE_WRAP_LOCAL ||
    local === FAILURE_WRAP_TEXT_LOCAL ||
    local === FAILURE_WRAP_ENUM_LOCAL
  ) {
    return "failureWrap"
  }
  if (
    local === RESULT_CONTEXT_LOCAL ||
    local === RESULT_CONTEXT_TEXT_LOCAL ||
    local === RESULT_CONTEXT_ENUM_LOCAL ||
    local === RESULT_CONTEXT_VOID_LOCAL ||
    local === RESULT_CONTEXT_TEXT_VOID_LOCAL ||
    local === RESULT_CONTEXT_ENUM_VOID_LOCAL
  ) {
    return "resultContext"
  }
  return ""
}

/**
 * A call inside a generic instance, written as `template` whatever the
 * instance's cause is. A `new Error` or a wrap hands its cause, whose type is
 * a type parameter, as the `Error` the template takes; an `r.context` is
 * written inline over `failureWrap` instead (`contextCall`).
 */
const instanceCall = (walk: Walk, list: Node, template: string): string => {
  const texts: string[] = []
  for (let i = 0; i < list.children.length; i++) {
    texts.push(argument(walk, list, i))
  }
  let cause = -1
  if (template === "newError") {
    cause = 1
  } else if (template === "failureWrap") {
    cause = 0
  }
  if (cause >= 0) {
    texts[cause] = `(${texts[cause]}) as unknown as ${walk.failureType("Error")}`
  }
  if (template === "resultContext") {
    return contextCall(walk, texts)
  }
  return `${walk.failureName(template)}(${texts.join(", ")})`
}

/**
 * An `r.context` inside a generic instance, written inline over `failureWrap`
 * so one copy is right for every instance: a `Result<void, E>` and a
 * `Result<T, E>` both hand their value through `Ok`, which reads the same at
 * run time, and the error, whatever its type, goes to the `Failure`
 * constructor, which turns one that is no object into a `PlainError`. The
 * `std/failure.ts` templates, whose bodies call the builtins, are stubs where
 * no native instance reaches them, so the copy calls none of them.
 */
const contextCall = (walk: Walk, texts: string[]): string => {
  const result = walk.helperName("Result")
  const ok = walk.helperName("Ok")
  const err = walk.helperName("Err")
  const failure = walk.failureType("Failure")
  const wrap = walk.failureName("failureWrap")
  const error = walk.failureType("Error")
  const head = `<T, E, C>(r: ${result}<T, E>, c: C, m: string, s: boolean, l: string): ${result}<T, ${failure}<C>>`
  const body = `r.isErr() ? ${err}(${wrap}(r.error as unknown as ${error}, c, m, s, l)) : ${ok}(r.value as T)`
  return `(${head} => ${body})(${texts.join(", ")})`
}

/**
 * A class of `std/failure.ts` that implements its `Error`, `Failure` and the
 * `PlainError` behind `new Error`'s text links, written to extend the
 * platform's `Error` with the native `cause`, so a tool that reads an
 * `Error`'s chain reads a Nish one. Its constructor turns a cause that is no
 * object, which only a generic instance hands it (`instanceCall`), into the
 * `PlainError` link a text template makes. Any other class is `null`.
 */
export const failureClassRow = (walk: Walk, node: Node, operands: Operands): string | null => {
  if (!walk.failureModule || node.children[2].children.length === 0) {
    return null
  }
  const text = splice(walk, node, operands)
  const implement = text.indexOf(" implements ")
  const ctor = text.indexOf("constructor(")
  const params = ctor < 0 ? -1 : text.indexOf(")", ctor)
  const body = params < 0 ? -1 : text.indexOf("{", params)
  if (implement < 0 || body < 0) {
    walk.fail(
      `--emit-ts: the error class at ${walk.source.path}:${walk.source.lineOf(node.start)} has no constructor to extend the platform's \`Error\` from`
    )
    return null
  }
  const cause = `(cause = typeof cause === "object" ? cause : new PlainError(String(cause), null))`
  // `Failure`'s default code, as `runtime/nish.d.ts` declares it, which Nish
  // spells by giving a bare `Failure` its argument (WP67 P8) and TypeScript by
  // a default: a bare `Failure` in a signature `failureTypeRow` never reaches,
  // as an uninstantiated generic's stub keeps, is `Failure<FailureCode>`.
  const generic = "class Failure<C>"
  const at = text.indexOf(generic)
  const head =
    at >= 0 && at < implement
      ? `${text.substring(0, at)}class Failure<C = FailureCode>${text.substring(at + generic.length, implement)}`
      : text.substring(0, implement)
  return (
    `${head} extends globalThis.Error${text.substring(implement, body + 1)}\n` +
    `    super(message, { cause: ${cause} })${text.substring(body + 1)}`
  )
}

/** Whether `callee` is one of the calls the checker rewrites, as written: `Failure.internal` and the rest. */
const unrewritten = (callee: Node): boolean => {
  if (callee.kind !== NodeKind.Member) {
    return false
  }
  const method = callee.text
  if (
    method === "wrap" ||
    method === "wrapPublic" ||
    method === "context" ||
    method === "withContext" ||
    method === "withTime" ||
    method === "hasCode" ||
    method === "toLogJson" ||
    method === "toPublic" ||
    method === "toPublicJson"
  ) {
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
 * spelled out rather than left to the default `failureClassRow` gives the
 * class. Any other type is `null`. A body the checker never typed has no such
 * node, so it is a miss (`walk.missType`); a signature the stub keeps reads
 * the default.
 */
export const failureTypeRow = (walk: Walk, node: Node): string | null => {
  if (node.text !== "Failure" || !walk.failureTypes.has("Failure")) {
    return null
  }
  if (node.children.length === 0) {
    walk.missType()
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
