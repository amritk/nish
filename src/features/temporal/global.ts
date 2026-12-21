// WP64 S2: the global `Temporal`, bound to `nish/temporal` (docs/wp64-temporal.md §6).
//
// A module that writes `Temporal.PlainDate.from(s)`, `Temporal.PlainTime.of(13, 5, 0, 0, 0, 0)`
// or `let d: Temporal.PlainDate` is given an import from `nish/temporal` for each
// dotted name it spells, with the dotted spelling as the local name, which no
// declaration can take. That is how `Math.atan2` is `std/math.ts`'s
// (`Checker.importMath`): from there a static is an ordinary call and a class an
// ordinary class. The table below is the whole subset; a name outside it is
// refused with a message that names the spelling the subset has.

import { Node, NodeKind } from "../../syntax/nodes"

/** The specifier the global is bound to. */
export const TEMPORAL_SPECIFIER: string = "nish/temporal"

/** The global's name: the root of every dotted name this module reads. */
export const TEMPORAL_GLOBAL: string = "Temporal"

/** The shared head of every refusal, which is also its diagnostic code's fragment. */
const OUTSIDE: string = "is outside the subset of Temporal this version binds"

/** The classes the subset names, which every message lists. */
const CLASSES: string =
  "`Temporal.PlainDate`, `Temporal.PlainTime`, `Temporal.PlainDateTime`, `Temporal.Duration` and `Temporal.Instant`"

/**
 * The `nish/temporal` export a dotted name binds, or "" for a name outside the
 * subset. A class is its own export; a static is the free function `std/temporal.ts`
 * spells it as.
 */
export const temporalExport = (dotted: string): string => {
  if (dotted === "Temporal.Now.instant") {
    return "nowInstant"
  }
  if (dotted === "Temporal.Instant.fromEpochMilliseconds") {
    return "instantFromEpochMilliseconds"
  }
  if (!dotted.startsWith("Temporal.")) {
    return ""
  }
  const rest = dotted.substring("Temporal.".length)
  const dot = rest.indexOf(".")
  const name = dot < 0 ? rest : rest.substring(0, dot)
  if (!isTemporalClass(name)) {
    return ""
  }
  if (dot < 0) {
    return name
  }
  const member = rest.substring(dot + 1)
  if (member !== "from" && member !== "compare" && member !== "of") {
    return ""
  }
  let first = "p"
  if (name === "Duration") {
    first = "d"
  } else if (name === "Instant") {
    first = "i"
  }
  const lower = `${first}${name.substring(1)}`
  if (member === "of") {
    return `${lower}Of`
  }
  return member === "from" ? `${lower}From` : `${lower}Compare`
}

/** Whether `name` is one of the five classes the subset binds. */
const isTemporalClass = (name: string): boolean =>
  name === "PlainDate" ||
  name === "PlainTime" ||
  name === "PlainDateTime" ||
  name === "Duration" ||
  name === "Instant"

/** Whether the dotted name is one of the classes, which a type annotation takes. */
export const isTemporalTypeName = (dotted: string): boolean =>
  dotted.startsWith("Temporal.") && isTemporalClass(dotted.substring("Temporal.".length))

/**
 * Whether `new` may build the dotted class. None: each class's fields are
 * checked, so it is built with its `of`, which returns a `Result`, and `new`
 * falls to `temporalOutsideMessage`, which names that `of`.
 */
export const isTemporalClassName = (dotted: string): boolean => dotted === ""

/**
 * The dotted name of a member chain rooted at the identifier `Temporal`,
 * `Temporal.PlainDate.from`, or "" for any other expression.
 */
export const temporalDotted = (expr: Node): string => {
  if (expr.kind === NodeKind.Ident) {
    return expr.text === TEMPORAL_GLOBAL ? TEMPORAL_GLOBAL : ""
  }
  if (expr.kind !== NodeKind.Member || expr.children.length === 0) {
    return ""
  }
  const head = temporalDotted(expr.children[0])
  return head === "" ? "" : `${head}.${expr.text}`
}

/**
 * Walk `node` for every dotted name rooted at `Temporal`, written as an
 * expression or as a type, and push each one the subset binds to `names`,
 * with the node it was first written at in `at`. A name outside the subset is
 * left for the checker to refuse where it is used.
 */
export const scanTemporalNames = (node: Node, names: string[], at: Node[]): void => {
  let dotted = ""
  if (node.kind === NodeKind.Member) {
    dotted = temporalDotted(node)
  } else if (node.kind === NodeKind.TypeRef && node.text.startsWith("Temporal.")) {
    dotted = node.text
  }
  if (dotted !== "" && temporalExport(dotted) !== "" && names.indexOf(dotted) < 0) {
    names.push(dotted)
    at.push(node)
  }
  for (const child of node.children) {
    scanTemporalNames(child, names, at)
  }
}

/** The refusal for a dotted name the subset does not bind. */
export const temporalOutsideMessage = (dotted: string): string => {
  if (dotted === "Temporal") {
    return `\`Temporal\` used as a value ${OUTSIDE}: name a member, as in \`Temporal.PlainDate.from("2024-02-29")\`; the subset is ${CLASSES}, their \`of\`, \`from\` and \`compare\`, \`Temporal.Instant.fromEpochMilliseconds\` and \`Temporal.Now.instant()\``
  }
  if (isTemporalTypeName(dotted)) {
    return `\`${dotted}\` as a constructor ${OUTSIDE}: its fields are checked, so write \`${dotted}.of(...)\`, which returns a \`Result\` whose error is the \`RangeError\` text, or \`${dotted}.from(${fromExample(dotted)})\``
  }
  if (dotted.startsWith("Temporal.Now.")) {
    return `\`${dotted}\` ${OUTSIDE}: \`Temporal.Now.instant()\` is the one clock it reads, and \`Temporal.Now.instant().toString()\` spells it in UTC`
  }
  return `\`${dotted}\` ${OUTSIDE}: it binds ${CLASSES}, their \`of\`, \`from\` and \`compare\`, \`Temporal.Instant.fromEpochMilliseconds\` and \`Temporal.Now.instant()\``
}

/** The refusal for `new Temporal.Instant(...)`, whose argument is a `bigint`. */
export const temporalNewInstantMessage = (): string =>
  `\`new Temporal.Instant\` ${OUTSIDE}: it takes a \`bigint\` of nanoseconds, which Nish has no type for; write \`Temporal.Instant.fromEpochMilliseconds(ms)\`, \`Temporal.Instant.of(epochSeconds, nanoseconds)\` or \`Temporal.Instant.from("2024-02-29T12:00:00Z")\``

/**
 * The refusal for a `from` given something other than one ISO 8601 string: a
 * property bag or an options bag.
 */
export const temporalFromMessage = (dotted: string, what: string): string => {
  const klass = dotted.substring(0, dotted.length - ".from".length)
  return `\`${dotted}\` with ${what} ${OUTSIDE}: write \`${dotted}(${fromExample(klass)})\` with an ISO 8601 string${klass === "Temporal.Instant" ? "" : `, or \`${klass}.of(...)\` with its fields`}`
}

/** An ISO 8601 string `from` accepts for the class, as the messages spell it. */
const fromExample = (klass: string): string => {
  if (klass === "Temporal.PlainTime") {
    return `"13:05"`
  }
  if (klass === "Temporal.PlainDateTime") {
    return `"2024-02-29T13:05"`
  }
  if (klass === "Temporal.Duration") {
    return `"P1D"`
  }
  if (klass === "Temporal.Instant") {
    return `"2024-02-29T12:00:00Z"`
  }
  return `"2024-02-29"`
}

/**
 * The refusal for a method of a bound class given an object, a string or an
 * argument past the ones the subset takes, where it takes a `Temporal.Duration`
 * or fewer arguments: `d.add({ days: 1 })`, `d.add("P1D")`, `a.until(b, {}, 1)`,
 * `t.toString({ smallestUnit: "minute" })`.
 */
export const temporalMethodMessage = (method: string, what: string): string => {
  if (method === "add" || method === "subtract") {
    return `\`${method}\` with ${what} ${OUTSIDE}: pass a \`Temporal.Duration\`, as in \`.${method}(Temporal.Duration.from("P1D"))\``
  }
  if (what === "a string") {
    return `\`${method}\` with ${what} ${OUTSIDE}: parse it with its class's \`from\` first, as in \`.${method}(Temporal.PlainDate.from("2024-03-01"))\` for a date`
  }
  if (method === "until" || method === "since") {
    return `\`${method}\` with ${what} ${OUTSIDE}: write \`.${method}(other)\`, or \`.${method}(other, { largestUnit: "month" })\` with an options bag`
  }
  return `\`${method}\` with ${what} ${OUTSIDE}: write \`.${method}()\` with no arguments`
}
