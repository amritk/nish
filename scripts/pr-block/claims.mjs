/** What each claim says, at the base and at the head, and how the two differ. */
import { linesInside, objectLiterals, readModule } from "./source.mjs"

export const SURVIVORS = "claims/survivors.json"

export const isClaimFile = (file) => /^claims\/[^/]+\.ts$/.test(file)

/**
 * The claims of one file: for each, everything of the file its meaning rests
 * on. A claim is only as strong as the helper that says which inputs count, so
 * a change to the helper is a change to the claim. The imports it uses are part
 * of it as well: `import { a as b }` decides which function `b` is.
 */
export const readClaims = (file, text) => {
  const { declarations, imports } = readModule(file, text)
  const claims = new Map()
  for (const claim of declarations.filter((declaration) => declaration.exported)) {
    const parts = new Set([claim])
    for (const part of parts) {
      for (const other of declarations.filter((d) => d.names.some((name) => part.uses.has(name)))) {
        parts.add(other)
      }
    }
    const used = [...imports].filter(([name]) => [...parts].some((part) => part.uses.has(name)))
    const code = declarations.filter((declaration) => parts.has(declaration))
    for (const name of claim.names) {
      claims.set(name, {
        name,
        file,
        about: used.map(([, imported]) => imported.name),
        text: [...used.map(([, imported]) => imported.text), ...code.map((d) => d.text)].join("\n\n"),
        spans: code.map((d) => d.span),
      })
    }
  }
  return claims
}

/** What changed between two maps, as `{ how, before, after }` in the order of their keys. */
const compare = (before, after, isSame) =>
  [...new Set([...before.keys(), ...after.keys()])].sort().flatMap((key) => {
    const [old, now] = [before.get(key), after.get(key)]
    if (old !== undefined && now !== undefined && isSame(old, now)) {
      return []
    }
    return {
      how: old === undefined ? "added" : now === undefined ? "deleted" : "edited",
      before: old,
      after: now,
    }
  })

const claimsOf = (file, text) => (text === undefined ? new Map() : readClaims(file, text))

/** The claims of one file that differ between its text at the base and at the head, either undefined. */
export const changedClaims = (file, before, after) =>
  compare(claimsOf(file, before), claimsOf(file, after), (a, b) => a.text === b.text)

const KEY = ["function", "line", "change", "occurrence"]

const survivorsOf = (text) => {
  const entries = new Map()
  for (const { span, fields } of text === undefined ? [] : objectLiterals(SURVIVORS, text)) {
    const entry = Object.fromEntries(fields)
    const key = JSON.stringify(KEY.map((name) => entry[name]))
    entries.set(key, { ...entry, spans: [span, ...(entries.get(key)?.spans ?? [])] })
  }
  return entries
}

/** The accepted gaps that differ between two texts of `claims/survivors.json`. */
export const changedSurvivors = (before, after) =>
  compare(
    survivorsOf(before),
    survivorsOf(after),
    (a, b) => a.reason === b.reason && a.result === b.result && a.spans.length === b.spans.length
  )

/** Where the shown text of `changes` sits: `+` the lines of the head's file, `-` those of the base's. */
export const linesOfChanges = (changes, before, after) => {
  const inside = (text, side) =>
    linesInside(
      text ?? "",
      changes.flatMap((change) => change[side]?.spans ?? [])
    )
  return { "-": inside(before, "before"), "+": inside(after, "after") }
}
