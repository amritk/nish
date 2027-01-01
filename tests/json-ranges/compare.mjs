/**
 * Holds the ranges `tests/link/std_json_value_ranges/reference.ts` prints
 * against the ones `scripts/gen-json-ranges.mjs` recorded from jsonc-parser,
 * in UTF-16 units, the units jsonc-parser counts and Spectral reports in.
 */

/**
 * Where the two differ and both are kept as they are: the document, the JSON
 * Pointer, which range, and the one Nish answers, in UTF-16 units. A difference
 * that is not listed fails the check, and so does another answer at a listed
 * place, and an entry that no longer differs.
 *
 * Every one follows from a repeated key. Both parsers keep its last value, but
 * `@stoplight/json` looks a path up in a tree that keeps every member, and
 * answers the first member with the key: the place of a value the document no
 * longer has. `parseRanged` gives the range of the value it holds, which is
 * what `start` and `end` say they answer, so a finding there names the text
 * that caused it. A path inside the last value is at no place at all, or at an
 * unrelated one, in `@stoplight/json`'s tree.
 */
export const KNOWN_DIFFERENCES = [
  { document: "a repeated key", pointer: "/a", range: "value", answer: "27..36" },
  { document: "a repeated key", pointer: "/a/c", range: "value", answer: "33..35" },
  { document: "a repeated key", pointer: "/a/c", range: "key", answer: "28..31" },
  { document: "y_object_duplicated_key.json", pointer: "/a", range: "value", answer: "13..16" },
  { document: "y_object_duplicated_key_and_value.json", pointer: "/a", range: "value", answer: "13..16" },
]

/**
 * `ranges.json` from its text, or a fixture of no documents, which
 * `rangeProblems` refuses, when the text is missing, is not JSON or has not the
 * shape the generator writes.
 */
export const readFixture = (text) => {
  try {
    const { documents } = JSON.parse(text)
    if (documents.every((one) => typeof one.text === "string" && one.ranges.every(Array.isArray))) {
      return { documents }
    }
  } catch {
    // Said by `rangeProblems`, which names the command that rewrites the file.
  }
  return { documents: [] }
}

/** The documents `reference.ts` takes as arguments: each document's UTF-8 bytes in hex. */
export const documentArguments = (recorded) =>
  recorded.documents.map(({ text }) => Buffer.from(text, "utf8").toString("hex"))

/** The JSON Pointer of a path; the generator spells its own with this too, so both sides name a value alike. */
export const pointerOf = (steps) =>
  steps.map((step) => `/${String(step).replaceAll("~", "~0").replaceAll("/", "~1")}`).join("")

/** The steps of a path as `reference.ts` prints it: `/i<index>` or `/k<hex>` each. */
const stepsOf = (printed) =>
  printed
    .split("/")
    .slice(1)
    .map((step) =>
      step.startsWith("i") ? step.slice(1) : Buffer.from(step.slice(1), "hex").toString("utf8")
    )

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
  return (offset) => at.get(offset) ?? `byte ${offset}, not at a character`
}

/** Rows of `[pointer, start, end, keyStart, keyEnd]`, no key's two when there is none, as `<value or key> <pointer>` to `<start>..<end>`. */
const rangeMap = (rows) => {
  const ranges = new Map()
  for (const [pointer, start, end, keyStart, keyEnd] of rows) {
    ranges.set(`value ${pointer}`, `${start}..${end}`)
    if (keyStart !== undefined) {
      ranges.set(`key ${pointer}`, `${keyStart}..${keyEnd}`)
    }
  }
  return ranges
}

/** `document`'s ranges as jsonc-parser gave them, which are offsets and lengths. */
const wantedRanges = ({ ranges }) =>
  rangeMap(
    ranges.map(([pointer, offset, length, keyOffset, keyLength]) => [
      pointer,
      offset,
      offset + length,
      keyOffset,
      keyOffset + keyLength,
    ])
  )

/** One value as `reference.ts` prints it: its path, its two offsets, and its key's two if it has one. */
const RANGE_LINE = /^\$\S*(?: -?\d+){2}(?:(?: -?\d+){2})?$/

/** The ranges in `lines`, one document's as `reference.ts` prints them. */
const printedRanges = (text, lines) => {
  const units = unitsOf(text)
  return rangeMap(
    lines.map((line) => {
      const [printed, ...offsets] = line.split(" ")
      return [pointerOf(stepsOf(printed)), ...offsets.map((offset) => units(Number(offset)))]
    })
  )
}

/**
 * What is wrong with `output`, what `reference.ts` printed for
 * `documentArguments(recorded)`, one message each; none when every range is
 * jsonc-parser's or a known difference. `documents` is the corpus `recorded`
 * was generated from, and a fixture that is not of it, or is empty, is a
 * problem too, so no comparison of nothing passes.
 */
export const rangeProblems = (documents, recorded, output, known = KNOWN_DIFFERENCES) => {
  const problems = []
  const spelled = (list) => JSON.stringify(list.map(({ name, text }) => [name, text]))
  if (documents.length === 0 || spelled(documents) !== spelled(recorded.documents)) {
    problems.push("ranges.json is not of corpus.mjs's documents: run node scripts/gen-json-ranges.mjs")
  }
  const sections = output.split(/^document /m).slice(1)
  if (sections.length !== recorded.documents.length) {
    problems.push(`${sections.length} documents printed, ${recorded.documents.length} recorded`)
  }
  const unused = new Map(
    known.map(({ document, pointer, range, answer }) => [`${document}: ${range} ${pointer}`, answer])
  )
  for (const [i, document] of recorded.documents.entries()) {
    const [error, ...lines] = (sections[i] ?? "").split("\n").filter((line) => line.length > 0)
    if (document.ranges.length === 0) {
      problems.push(`${document.name}: no range is recorded`)
    }
    if (error !== "0") {
      problems.push(`${document.name}: Nish answers ${error ?? "nothing"}`)
      continue
    }
    const unread = lines.find((line) => !RANGE_LINE.test(line))
    if (unread !== undefined) {
      problems.push(`${document.name}: Nish prints ${JSON.stringify(unread)}, which is no range`)
      continue
    }
    const wanted = wantedRanges(document)
    const printed = printedRanges(document.text, lines)
    for (const at of new Set([...wanted.keys(), ...printed.keys()])) {
      const want = wanted.get(at) ?? "none"
      const got = printed.get(at) ?? "none"
      if (want === got) {
        continue
      }
      const place = `${document.name}: ${at}`
      const answer = unused.get(place)
      unused.delete(place)
      if (answer !== got) {
        const listed = answer === undefined ? "" : `, and the known difference is ${answer}`
        problems.push(`${place}: Nish ${got}, jsonc-parser ${want}${listed}`)
      }
    }
  }
  for (const entry of unused.keys()) {
    problems.push(`${entry}: a known difference that no longer differs`)
  }
  return problems
}
