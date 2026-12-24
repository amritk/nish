/**
 * Holds what `tests/link/std_json_recover/reference.ts` prints against what
 * `scripts/gen-json-recover.mjs` recorded from jsonc-parser: every error and
 * every value, in order, at offsets in UTF-16 units, the units jsonc-parser
 * counts.
 */

/** How `reference.ts` can read: comments accepted, as `@stoplight/json` does, or each one an error. */
export const MODES = ["comments", "strict"]

/**
 * `recovered.json` from its text, or a fixture of no documents, which
 * `recoverProblems` refuses, when the text is missing, is not JSON or has not
 * the shape the generator writes.
 */
export const readFixture = (text) => {
  try {
    const { documents } = JSON.parse(text)
    const isRows = (rows) => Array.isArray(rows) && rows.every(Array.isArray)
    if (documents.every((one) => typeof one.text === "string" && isRows(one.errors) && isRows(one.rows))) {
      return { documents }
    }
  } catch {
    // Said by `recoverProblems`, which names the command that rewrites the file.
  }
  return { documents: [] }
}

/** The documents `reference.ts` takes as arguments: each document's UTF-8 bytes in hex. */
export const documentArguments = (recorded) =>
  recorded.documents.map(({ text }) => Buffer.from(text, "utf8").toString("hex"))

/**
 * The hex of `text`'s bytes as a Nish string holds them: UTF-8, and a
 * surrogate with no other half as three bytes of its own. `Buffer.from` would
 * make every one of those U+FFFD, and so make any two of them equal.
 */
const hexOf = (text) =>
  [...text]
    .map((character) => {
      const code = character.codePointAt(0)
      const bytes =
        code >= 0xd800 && code <= 0xdfff
          ? [0xe0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63)]
          : character
      return Buffer.from(bytes).toString("hex")
    })
    .join("")

/**
 * `recorded` as the `--emit-ts` output answers it. A string there is text, so
 * each of the three bytes of a surrogate with no other half is U+FFFD. Only
 * the rows change: a document spells such a surrogate as an escape.
 */
export const asEmitted = (recorded) => ({
  documents: recorded.documents.map((one) => ({
    ...one,
    rows: JSON.parse(JSON.stringify(one.rows), (_, value) =>
      typeof value === "string" ? value.replace(/\p{Surrogate}/gu, "\ufffd\ufffd\ufffd") : value
    ),
  })),
})

/** Offsets into `text`'s UTF-8 bytes as offsets in UTF-16 units; one inside a character is named, never rounded. */
const unitsOf = (text) => {
  const at = new Map([[0, 0]])
  let bytes = 0
  let units = 0
  for (const character of text) {
    bytes += Buffer.byteLength(character)
    units += character.length
    at.set(bytes, units)
  }
  return (offset) => at.get(offset) ?? `byte-${offset}-inside-a-character`
}

const pathOf = (steps) =>
  steps.map((step) => (typeof step === "number" ? `/i${step}` : `/k${hexOf(step)}`)).join("")

/** What `reference.ts` prints for `document` when it answers what jsonc-parser does, offsets in units. */
const wantedLines = ({ errors, strict, rows }, mode) => [
  rows.length === 0 ? "none" : "tree",
  ...(mode === "strict" ? (strict ?? errors) : errors).map(
    ([name, offset, length]) => `error ${name} ${offset} ${offset + length}`
  ),
  ...rows.map(([steps, start, end, shown, ...key]) =>
    [`$${pathOf(steps)}`, shown.startsWith("s") ? `s${hexOf(shown.slice(1))}` : shown, start, end, ...key].join(" ")
  ),
]

/** An error or a value as `reference.ts` prints it: two words, and two offsets, or four for a member. */
const LINE = /^((?:error|\$\S*) \S+)((?: \d+){2}(?: \d+ \d+)?)$/

/** `line` with its offsets in units, and a number as JavaScript spells it: Nish keeps the text it was written as. */
const inUnits = (units, line) => {
  const read = LINE.exec(line)
  if (read === null) {
    return line
  }
  const said = read[1].replace(/ n(-?\d\S*)$/, (_, number) => ` n${String(Number(number))}`)
  const offsets = read[2].trim().split(" ")
  return [said, ...offsets.map((offset) => units(Number(offset)))].join(" ")
}

/**
 * What is wrong with `output`, what `reference.ts` printed for `mode` and
 * `documentArguments(recorded)`, one message per document, which names its
 * first wrong line; none when every line is jsonc-parser's. `documents` is the
 * corpus `recorded` was generated from, and a fixture that is not of it, or is
 * empty, is a problem too, so no comparison of nothing passes.
 */
export const recoverProblems = (documents, recorded, mode, output) => {
  const problems = []
  const spelled = (list) => JSON.stringify(list.map(({ name, text }) => [name, text]))
  if (documents.length === 0 || spelled(documents) !== spelled(recorded.documents)) {
    problems.push("recovered.json is not of corpus.mjs's documents: run node scripts/gen-json-recover.mjs")
  }
  const sections = output.split(/^document /m).slice(1)
  if (sections.length !== recorded.documents.length) {
    problems.push(`${sections.length} documents printed, ${recorded.documents.length} recorded`)
  }
  for (const [i, document] of recorded.documents.entries()) {
    const units = unitsOf(document.text)
    const wanted = wantedLines(document, mode)
    const printed = (sections[i] ?? "")
      .split("\n")
      .filter((line) => line.length > 0)
      .map((line) => inUnits(units, line))
    const longest = Math.max(wanted.length, printed.length)
    const at = Array.from({ length: longest }, (_, k) => k).find((k) => wanted[k] !== printed[k])
    if (at !== undefined) {
      problems.push(`${document.name}: Nish "${printed[at] ?? "nothing"}", jsonc-parser "${wanted[at] ?? "nothing"}"`)
    }
  }
  return problems
}
