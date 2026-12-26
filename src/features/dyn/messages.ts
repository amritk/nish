// The diagnostics of `Dyn<I>` (WP60 S2, `docs/wp60-dyn-dispatch.md` §9): one
// place for their wording, because `src/diagnostics/codes.ts` matches each
// on a fixed fragment and the guide quotes them.

import { StringSet } from "../../support/map"

/** `Dyn` written with no type argument or with more than one. */
export const DYN_ARITY: string =
  "`Dyn` takes exactly one type argument, an interface that declares a method, e.g. `Dyn<Shape>`"

/** The fragment `codes.ts` matches for a `Dyn<X>` whose `X` declares no method. */
const DYN_NEEDS_METHOD: string = "needs an interface that declares a method: "

/**
 * `Dyn<X>` where `X` is an interface with fields only, or not an interface:
 * there is no method to dispatch, so the tag would choose nothing.
 */
export const dynNotDispatchable = (shown: string, isInterface: boolean): string =>
  `a \`Dyn<${shown}>\` ${DYN_NEEDS_METHOD}` +
  (isInterface ? `\`${shown}\` has none to dispatch` : `\`${shown}\` is not an interface`)

/** A class converted to `Dyn<I>` that does not declare `implements I`. */
export const dynNotImplemented = (cls: string, iface: string): string =>
  `a \`${cls}\` cannot be a \`Dyn<${iface}>\`: it does not declare \`implements ${iface}\``

/** The end of every refusal of a value that has no tag to give a `Dyn<I>`, and the fragment `codes.ts` matches. */
const DYN_NO_TAG: string = ", so there is no tag to give it; convert the class instance where it is made"

/** A plain interface value converted to `Dyn<I>`: it carries no class to tag. */
export const dynFromPlain = (from: string, iface: string): string =>
  `a \`${from}\` cannot become a \`Dyn<${iface}>\`: a plain interface value names no class${DYN_NO_TAG}`

/** A `Dyn<J>` converted to `Dyn<I>`: its tag counts through the classes of `J`, not those of `I`. */
export const dynFromOther = (from: string, iface: string): string =>
  `a \`${from}\` cannot become a \`Dyn<${iface}>\`: its tag numbers the classes of \`${from}\`${DYN_NO_TAG}`

/** `Dyn<I>` in a place that stores it, which stage 3 admits. */
export const dynStored = (shown: string, place: string): string =>
  `a \`${shown}\` lives in locals, parameters and returns: storing one in ${place} is not supported yet; ` +
  `keep the class's own \`kind\` field and \`switch\` on it`

/** `Dyn<I>` in a signature C or the host reads; `what` names the parameter or the return. */
export const dynAcrossAbi = (what: string, shown: string): string =>
  `${what} is a \`${shown}\`: C cannot hold it, because its tag is an index this program's ` +
  "dispatchers read, not a type C can name"

/** A field read on a `Dyn<I>`: only `I`'s methods are reachable through it. */
export const dynFieldMessage = (shown: string, name: string): string =>
  `a \`${shown}\` has no field \`${name}\` to read: call one of its interface's methods instead`

/**
 * The escape-join refusal for a `Dyn<I>` call (§2.5): its set holds `keeper`'s
 * class, whose method keeps `param`, and `other`'s, whose method does not.
 * `keeps` is `keepText`'s account of what the keeper does, `via` the
 * conversion that brought its class to the call.
 */
export const dynEscapeJoin = (
  method: string,
  shown: string,
  keeper: string,
  keeps: string,
  other: string,
  param: string,
  via: string
): string =>
  `this call of \`${method}\` through \`${shown}\` can reach \`${keeper}\`, which ${keeps}, and ` +
  `\`${other}\`, which does not, so whichever class runs, the call would allocate \`${param}\` in the arena; ` +
  `\`${keeper}\` is in the set through ${via}: call \`${keeper}\` on its own class, or keep that class out of ` +
  "the `Dyn` this call reads"

/** The warning for a `Dyn<I>` call that passes eight classes (§2.7), naming the conversions that widened it. */
export const dynWideSet = (method: string, shown: string, count: i32, vias: string[]): string => {
  const seen = new StringSet()
  const named = vias.filter((via) => seen.add(via))
  return (
    `this call of \`${method}\` through \`${shown}\` can reach ${count} classes, more than eight, so it ` +
    `branches on a \`switch\` of them where a direct call would not; they came in through ${named.join(", ")}`
  )
}
