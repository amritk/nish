// WP28 C-lib: the `date` feature of the compatibility dialect
// (`docs/LANGUAGE.md`, "The compatibility dialect").
//
// Under it the global `Date` is `std/date.ts`'s class, one time value in
// milliseconds since the epoch read in UTC, as the global `Temporal` is
// `std/temporal.ts`'s (WP64 S2). The checker imports the class from
// `nish/date` into a module that writes `new Date` or the type `Date`, and
// `dateUTC` under the dotted local `Date.UTC` into one that calls it, as
// `importMath` imports `Math.atan2`. A module that declares or imports its own
// `Date` keeps it, and strict mode, or `--compat` without `date`, keeps the
// NL2401 refusal, with a note that names the feature where it would accept the
// form.
//
// `new Date()` reads the clock: the class's one constructor takes a time
// value, so before the checker numbers the tree, `liftDateNow` gives each
// `new Date()` the argument `Date.now()`, the builtin wall clock, which is
// what JavaScript reads there.
//
// What JavaScript reads in the local time zone (`getHours`, `toString`,
// `new Date(year, month)`) and what parses a string (`Date.parse`,
// `new Date("2024-02-29")`) is refused by NL2401 (`dateRefusal`), so a
// program that compiles prints what Node prints with `TZ` set to anything.

import { Node, NodeKind } from "../../syntax/nodes"
import { Parser } from "../../syntax/parser"
import { StructInfo } from "../../checker/program"
import { stdModuleName } from "../../checker/std-modules"

/** The module the global `Date` is bound to under the `date` feature. */
export const DATE_SPECIFIER: string = "nish/date"

/** The name of the global the feature binds, and the class it binds it to. */
export const DATE_GLOBAL: string = "Date"

/** The local name `Date.UTC` is imported under: a dotted name no declaration can take. */
export const DATE_UTC_LOCAL: string = "Date.UTC"

/** The export of `nish/date` that `Date.UTC` names. */
export const DATE_UTC_EXPORT: string = "dateUTC"

/** Whether `node` is `Date.<member>(...)` for the named member. */
const isDateStaticCall = (node: Node, member: string): boolean => {
  if (node.kind !== NodeKind.Call || node.children.length === 0) {
    return false
  }
  const callee = node.children[0]
  return (
    callee.kind === NodeKind.Member &&
    callee.text === member &&
    callee.children.length > 0 &&
    callee.children[0].kind === NodeKind.Ident &&
    callee.children[0].text === DATE_GLOBAL
  )
}

/** Whether `node` is `new Date(...)`, written with no type arguments. */
const isNewDate = (node: Node): boolean =>
  node.kind === NodeKind.New &&
  node.children.length > 2 &&
  node.children[0].kind === NodeKind.Ident &&
  node.children[0].text === DATE_GLOBAL

/**
 * Walk `node` for the uses the feature binds: `new Date(...)` or the type
 * `Date`, the first pushed to `classAt`, and `Date.UTC(...)`, the first pushed
 * to `utcAt`. One of each is enough: the import is made once.
 */
export const scanDateUses = (node: Node, classAt: Node[], utcAt: Node[]): void => {
  if (
    classAt.length === 0 &&
    (isNewDate(node) || (node.kind === NodeKind.TypeRef && node.text === DATE_GLOBAL))
  ) {
    classAt.push(node)
  }
  if (utcAt.length === 0 && isDateStaticCall(node, "UTC")) {
    utcAt.push(node)
  }
  for (const child of node.children) {
    scanDateUses(child, classAt, utcAt)
  }
}

/** The name a top-level declaration or import specifier binds, or "". */
const declaredName = (node: Node): string => {
  if (
    node.kind === NodeKind.Class ||
    node.kind === NodeKind.Interface ||
    node.kind === NodeKind.FunctionDecl ||
    node.kind === NodeKind.TypeAlias ||
    node.kind === NodeKind.Enum ||
    node.kind === NodeKind.VarDecl
  ) {
    return node.children.length > 0 ? node.children[0].text : ""
  }
  return node.kind === NodeKind.ImportSpec ? node.text : ""
}

/** Whether `file` declares or imports a top-level `Date` of its own. */
export const declaresDate = (file: Node): boolean => {
  for (const decl of file.children) {
    if (declaredName(decl) === DATE_GLOBAL) {
      return true
    }
    for (const child of decl.children) {
      if (declaredName(child) === DATE_GLOBAL) {
        return true
      }
      if (child.kind === NodeKind.List) {
        for (const item of child.children) {
          if (declaredName(item) === DATE_GLOBAL) {
            return true
          }
        }
      }
    }
  }
  return false
}

/** `Date.now()`, spanning `at`, numbered by `parser`. */
const dateNowCall = (parser: Parser, at: Node): Node => {
  const global = parser.node(NodeKind.Ident, at.start, at.end)
  global.text = DATE_GLOBAL
  const member = parser.node(NodeKind.Member, at.start, at.end)
  member.text = "now"
  member.children.push(global)
  const call = parser.node(NodeKind.Call, at.start, at.end)
  call.children.push(member)
  call.children.push(parser.list())
  // The id after an argument list's, as `parseArguments` reserves it.
  parser.nodeCount = parser.nodeCount + 1
  return call
}

/** Give every `new Date()` under `node` the argument `Date.now()`. */
const liftUnder = (parser: Parser, node: Node): void => {
  if (isNewDate(node) && node.children[2].children.length === 0) {
    node.children[2].children.push(dateNowCall(parser, node))
  }
  for (const child of node.children) {
    liftUnder(parser, child)
  }
}

/**
 * Before the checker numbers the tree: under the `date` feature, `new Date()`
 * becomes `new Date(Date.now())` in a module that has no `Date` of its own.
 */
export const liftDateNow = (parser: Parser, file: Node, allowed: boolean): void => {
  if (!allowed || declaresDate(file)) {
    return
  }
  liftUnder(parser, file)
}

/** Whether `info` is `std/date.ts`'s `Date`, the class the feature binds. */
export const isBoundDate = (info: StructInfo): boolean =>
  info.name === DATE_GLOBAL &&
  info.origin.dependency === "" &&
  info.origin.path === stdModuleName(DATE_SPECIFIER)

/**
 * Whether `new Date(...)` with these arguments is a form the bound class does
 * not take: JavaScript reads several arguments as local-time fields and a
 * string as a date to parse, and the class takes one time value (a bare
 * `new Date()` has `Date.now()` by then).
 */
export const dateNewRefused = (args: Node): boolean =>
  args.children.length !== 1 ||
  args.children[0].kind === NodeKind.String ||
  args.children[0].kind === NodeKind.Template
