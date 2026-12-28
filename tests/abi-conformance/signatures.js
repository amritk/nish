/** How a C function's parameters and result are passed, read out of clang's IR and out of Nish's in one spelling. */

/** What clang writes and Nish does not, or the other way round, that passes nothing differently. */
const SAYS_NOTHING =
  / (?:noundef|dso_local|dead_on_unwind|writable|nocapture|readonly|local_unnamed_addr|noalias|hidden)(?=[ ,])/g

/**
 * The signature of every function `ir` has a line of `kind` (`define` or
 * `declare`) for, by name: attributes that change what is passed kept, names of
 * parameters dropped, and a typed pointer spelled `ptr`, as clang 18 has it.
 */
export const signaturesOf = (ir, kind) => {
  const found = new Map()
  for (const [, head, name, rest] of ir.matchAll(new RegExp(`^${kind} (.*?)@([\\w$.]+)\\((.*)\\)`, "gm"))) {
    const spelled = (text) =>
      ` ${text} `
        .replace(SAYS_NOTHING, "")
        .replace(/[%\w.]+\*+/g, "ptr")
        .trim()
    const params = rest.replace(/ %[\w.]+(?=,|$)/g, "")
    found.set(name, `${spelled(head)} (${spelled(params)})`)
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
