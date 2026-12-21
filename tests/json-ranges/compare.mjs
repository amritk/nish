/**
 * Holds the ranges `tests/link/std_json_value_ranges/reference.ts` prints
 * against the ones `scripts/gen-json-ranges.mjs` recorded from jsonc-parser,
 * in UTF-16 units, the units jsonc-parser counts and Spectral reports in.
 */

/**
 * Where the two differ and both are kept as they are: the document, the JSON
 * Pointer, and which range. A difference that is not listed fails the check,
 * and so does an entry that no longer differs.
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
  { document: "a repeated key", pointer: "/a", range: "value" },
  { document: "a repeated key", pointer: "/a/c", range: "value" },
  { document: "a repeated key", pointer: "/a/c", range: "key" },
  { document: "y_object_duplicated_key.json", pointer: "/a", range: "value" },
  { document: "y_object_duplicated_key_and_value.json", pointer: "/a", range: "value" },
]

/** The arguments `reference.ts` takes: each document's UTF-8 bytes in hex. */
export const documentArguments = (recorded) =>
  recorded.documents.map(({ text }) => Buffer.from(text, "utf8").toString("hex"))

/** The JSON Pointer of a path as `reference.ts` prints it. */
const pointerOf = (printed) =>
  printed
    .split("/")
    .slice(1)
    .map((step) =>
      step.startsWith("i")
        ? `/${step.slice(1)}`
        : `/${Buffer.from(step.slice(1), "hex").toString("utf8").replaceAll("~", "~0").replaceAll("/", "~1")}`
    )
    .join("")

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

/** `document`'s ranges as jsonc-parser gave them: `<value or key> <pointer>` to `<start>..<end>`. */
const wantedRanges = ({ ranges }) => {
  const wanted = new Map()
  for (const [pointer, offset, length, keyOffset, keyLength] of ranges) {
    wanted.set(`value ${pointer}`, `${offset}..${offset + length}`)
    if (keyOffset !== undefined) {
      wanted.set(`key ${pointer}`, `${keyOffset}..${keyOffset + keyLength}`)
    }
  }
  return wanted
}

/** The ranges in `lines`, one document's as `reference.ts` prints them, in the form of `wantedRanges`. */
const printedRanges = (text, lines) => {
  const units = unitsOf(text)
  const printed = new Map()
  for (const line of lines) {
    const [path, start, end, keyStart, keyEnd] = line.split(" ")
    const pointer = pointerOf(path)
    printed.set(`value ${pointer}`, `${units(Number(start))}..${units(Number(end))}`)
    if (keyStart !== undefined) {
      printed.set(`key ${pointer}`, `${units(Number(keyStart))}..${units(Number(keyEnd))}`)
    }
  }
  return printed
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
  const unused = new Set(known.map(({ document, pointer, range }) => `${document}: ${range} ${pointer}`))
  for (const [i, document] of recorded.documents.entries()) {
    const [error, ...lines] = (sections[i] ?? "").split("\n").filter((line) => line.length > 0)
    if (document.ranges.length === 0) {
      problems.push(`${document.name}: no range is recorded`)
    }
    if (error !== "0") {
      problems.push(`${document.name}: parseRanged answers ${error ?? "nothing"}`)
      continue
    }
    const wanted = wantedRanges(document)
    const printed = printedRanges(document.text, lines)
    for (const at of new Set([...wanted.keys(), ...printed.keys()])) {
      const want = wanted.get(at) ?? "none"
      const got = printed.get(at) ?? "none"
      if (want !== got && !unused.delete(`${document.name}: ${at}`)) {
        problems.push(`${document.name}: ${at}: parseRanged ${got}, jsonc-parser ${want}`)
      }
    }
  }
  for (const entry of unused) {
    problems.push(`${entry}: a known difference that no longer differs`)
  }
  return problems
}
