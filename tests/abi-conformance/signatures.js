/** How a C function's parameters and result are passed, read out of clang's IR and out of Nish's in one spelling. */

/** What clang writes and Nish does not, or the other way round, that passes nothing differently. */
const SAYS_NOTHING =
  / (?:noundef|dso_local|dead_on_unwind|writable|nocapture|readonly|local_unnamed_addr|noalias|hidden)(?=[ ,])/g

const spelled = (text) =>
  ` ${text} `
    .replace(SAYS_NOTHING, "")
    .replaceAll("%union.", "%struct.")
    .replace(/[%\w.]+\*+/g, "ptr")
    .trim()

/** `text` cut at each comma that no `{…}`, `[…]` or `(…)` holds. */
const topLevelParts = (text) => {
  const parts = [""]
  let depth = 0
  for (const c of text) {
    if ("{[(".includes(c)) {
      depth += 1
    } else if ("}])".includes(c)) {
      depth -= 1
    }
    if (c === "," && depth === 0) {
      parts.push("")
    } else {
      parts[parts.length - 1] += c
    }
  }
  return parts.map((part) => part.trim()).filter((part) => part !== "")
}

/** What `ir` calls each of its structs and unions, by the name `spelled` gives it. */
const typesOf = (ir) =>
  new Map(
    [...ir.matchAll(/^(%(?:struct|union)\.\w+) = type (.*)$/gm)].map(([, name, body]) => [
      spelled(name),
      spelled(body),
    ])
  )

/** The scalars of `type` in order, as `types` has its parts. */
const scalarsOf = (types, type) => {
  const array = /^\[(\d+) x (.*)\]$/.exec(type)
  if (array !== null) {
    return Array.from({ length: Number(array[1]) }, () => scalarsOf(types, array[2])).flat()
  }
  if (types.has(type)) {
    return scalarsOf(types, types.get(type))
  }
  const body = /^<?\{(.*)\}>?$/.exec(type)
  return body === null ? [type] : topLevelParts(body[1]).flatMap((part) => scalarsOf(types, part))
}

/**
 * An aggregate result as its scalars, each of which LLVM returns in a register
 * of its own however they are nested: `[2 x float]` and a struct of two are
 * one answer.
 */
const resultOf = (types, result) =>
  /^[%[{<]/.test(result) ? `{ ${scalarsOf(types, result).join(", ")} }` : result

/**
 * The signature of every function `ir` has a line of `kind` (`define` or
 * `declare`) for, by name: attributes that change what is passed kept, names of
 * parameters dropped, and a typed pointer spelled `ptr`, as clang 18 has it.
 */
export const signaturesOf = (ir, kind) => {
  const found = new Map()
  const types = typesOf(ir)
  for (const [, head, name, rest] of ir.matchAll(new RegExp(`^${kind} (.*?)@([\\w$.]+)\\((.*)\\)`, "gm"))) {
    const params = rest.replace(/ %[\w.]+(?=,|$)/g, "")
    found.set(name, `${resultOf(types, spelled(head))} (${spelled(params)})`)
  }
  return found
}

/**
 * What the calls in `ir` pass each function, by name, in the spelling of
 * `signaturesOf`: the operands the instruction has, which LLVM does not hold
 * to the `declare` beside it when a call names its own function type, and which
 * alone decide the registers. A function called in two ways keeps both.
 */
export const callsOf = (ir) => {
  const found = new Map()
  const types = typesOf(ir)
  for (const [, head, name, rest] of ir.matchAll(
    /^ +(?:%[\w.]+ = )?(?:tail |notail )?call (.*?)@([\w$.]+)\((.*)\)/gm
  )) {
    const params = topLevelParts(rest).map((argument) => argument.replace(/ \S+$/, ""))
    const call = `${resultOf(types, spelled(head))} (${spelled(params.join(", "))})`
    const earlier = found.get(name) ?? []
    found.set(name, earlier.includes(call) ? earlier : [...earlier, call])
  }
  return found
}

/**
 * Whether a call written to `nish` reaches a function clang compiled as `c`.
 * Nish extends a narrow integer on every target, where clang leaves it to the
 * callee on some, so an extension only Nish names is allowed and one only clang
 * names is not.
 */
export const passesAlike = (nish, c) => {
  if (nish === undefined || c === undefined) {
    return false
  }
  const ours = nish.split(", ")
  const theirs = c.split(", ")
  return (
    ours.length === theirs.length &&
    ours.every((part, i) => part === theirs[i] || part.replace(/ (?:sign|zero)ext/, "") === theirs[i])
  )
}
