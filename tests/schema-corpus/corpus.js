/**
 * The corpus of `nish schema`'s validation keywords: one directory per keyword
 * family, whose generated class decodes each valid instance and fails each
 * invalid one with `JSON_DECODE_CONSTRAINT` at its pinned byte offset; and the
 * whole documents of `documents/`, which `documents.js` reads. Each module is
 * then round-tripped through `--emit-schema`, and the classes that come back
 * give every document the same answer.
 *
 *     node tests/schema-corpus/corpus.js --nish build/nish-test
 *     node tests/schema-corpus/corpus.js --nish build/nish-test --update
 *
 * `tests/run.js schema` runs it, and `--update` rewrites each golden.
 * `README.md` beside this file has the format of a family.
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { isDeepStrictEqual } from "node:util"

import { roundTrip } from "../schema/round-trip.js"
import {
  asciiJson,
  DECODE_CONSTRAINT,
  DECODE_MISSING,
  DECODE_TAG,
  DECODE_TYPE,
  decodeDocuments,
  KEYWORD_IDS,
  readFlags,
  runSchema,
} from "./decode.js"
import { readDocuments } from "./documents.js"

/** Every family there must be, so that a lost directory fails the run. */
const FAMILIES = [
  "array-items",
  "bounds",
  "const",
  "enum",
  "exact-bounds",
  "exact-numbers",
  "format",
  "formats-as-tags",
  "initial-values",
  "lengths",
  "map-properties",
  "multiple-of",
  "pattern",
]

/**
 * The properties no coerce class can hold, by family: a list or a map that may
 * not be empty, or a `JsonNumber` that may not be `0`, has no initial value to
 * repair to, and no `default` can give it one. The family's coerce class is
 * written without them.
 */
const NO_COERCE = {
  "array-items": ["tags", "pair"],
  "exact-bounds": ["tenth"],
  "map-properties": ["labels"],
}

/** The failures an instance may name that are no keyword's, and the code of each. */
const FAILURES = { type: DECODE_TYPE, missing: DECODE_MISSING, tag: DECODE_TAG }

const here = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const update = argv.includes("--update")
const nish = path.resolve(argv[argv.indexOf("--nish") + 1] ?? "")
if (!argv.includes("--nish")) {
  console.error("usage: node tests/schema-corpus/corpus.js --nish <binary> [--update]")
  process.exit(2)
}

let failed = 0
const fail = (message) => {
  failed++
  console.log(`FAIL ${message}`)
}

/** `text` with every number as its own spelling: `1.0` and `1` are two texts of one value. */
const exact = (text) =>
  JSON.parse(text, (_key, value, context) => (typeof value === "number" ? `number ${context.source}` : value))

/** What `row` encodes to, as `exact` reads it, without the properties its class was written without. */
const wanted = (row) => {
  const value = exact(row.encoded)
  for (const key of row.dropped ?? []) {
    delete value[key]
  }
  return value
}

/** Read one line of `instances.txt`, or throw naming it. */
const instance = (family, line) => {
  const valid = /^valid (.*?)(?: => (.*))?$/.exec(line)
  if (valid !== null) {
    return { text: valid[1], keyword: null, at: -1, encoded: valid[2] ?? valid[1] }
  }
  const invalid = /^(\w+) (\d+) (.*)$/.exec(line)
  if (invalid === null || !(Object.hasOwn(KEYWORD_IDS, invalid[1]) || Object.hasOwn(FAILURES, invalid[1]))) {
    throw new Error(`${family}/instances.txt: cannot read ${line}`)
  }
  return { text: invalid[3], keyword: invalid[1], at: Number(invalid[2]), encoded: null }
}

/**
 * The module `--coerce` writes for the schema in `dir`, with its root class
 * named `name`. A property with no initial value of its own gets a `default`,
 * its value in `sample`: a `default` changes nothing about what the schema
 * accepts. One refused even so is left out of the schema and named in
 * `dropped`. The schema's own text is used until then, since `JSON.parse`
 * rounds a bound no double holds. Returns `{ text, source, dropped, error }`:
 * the module, the schema it was written from, and why there is none.
 */
const coerceModule = (dir, name, flags, sample) => {
  let source = fs.readFileSync(path.join(dir, "schema.json"), "utf8")
  const schema = JSON.parse(source)
  const input = path.join(work, "coerce.json")
  const out = path.join(work, "coerce.ts")
  const dropped = []
  for (;;) {
    fs.writeFileSync(input, source)
    const run = runSchema(nish, work, input, out, [...flags, "--coerce", "--root", name])
    if (run.status === 0) {
      return { text: run.text, source, dropped, error: null }
    }
    const refused = /: #\/properties\/([^/:]+): no initial value is valid /.exec(run.stderr)?.[1]
    if (refused === undefined || sample[refused] === undefined) {
      return { text: null, source, dropped, error: run.stderr }
    }
    if (schema.properties[refused].default === undefined) {
      schema.properties[refused].default = sample[refused]
    } else {
      delete schema.properties[refused]
      schema.required = schema.required.filter((key) => key !== refused)
      dropped.push(refused)
    }
    source = JSON.stringify(schema)
  }
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-schema-corpus-"))
process.on("exit", () => fs.rmSync(work, { recursive: true, force: true }))

const modules = []
const documents = []
const families = fs
  .readdirSync(here, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "documents")
  .map((entry) => entry.name)
  .sort()
if (!isDeepStrictEqual(families, FAMILIES)) {
  fail(`the families are ${families.join(" ")}, not ${FAMILIES.join(" ")}`)
}
for (const family of families) {
  const dir = path.join(here, family)
  const name = JSON.parse(fs.readFileSync(path.join(dir, "schema.json"), "utf8")).title
  const flags = readFlags(dir)
  const texts = []
  // Twice: the module is a function of the schema and the flags alone.
  for (const round of ["first", "second"]) {
    const run = runSchema(nish, dir, "schema.json", path.join(work, `${round}.ts`), flags)
    if (run.status !== 0 || run.stderr !== "") {
      fail(`${family}: nish schema exited ${run.status}: ${run.stderr}`)
      break
    }
    texts.push(run.text)
  }
  if (texts.length !== 2) {
    continue
  }
  if (texts[0] !== texts[1]) {
    fail(`${family}: two runs wrote two modules`)
  }
  const golden = path.join(dir, "schema.ts.expected")
  if (update) {
    fs.writeFileSync(golden, texts[0])
  } else if (!fs.existsSync(golden) || fs.readFileSync(golden, "utf8") !== texts[0]) {
    fail(`${family}: the module is not schema.ts.expected (--update rewrites it)`)
  }
  modules.push({ name, text: texts[0], flags })
  const rows = fs
    .readFileSync(path.join(dir, "instances.txt"), "utf8")
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => instance(family, line))
  // The module must hold a check that a valid instance meets and an invalid one breaks.
  if (!rows.some((row) => row.keyword === null) || !rows.some((row) => row.keyword !== null)) {
    fail(`${family}: needs a valid and an invalid instance`)
  }
  for (const row of rows) {
    documents.push({ name, family, ...row })
  }
  // Whatever the instance, what a coerce class makes of it is one the strict
  // class accepts, and a valid one comes back as it was.
  const sample = JSON.parse(rows.find((row) => row.keyword === null)?.text ?? "{}")
  const coerce = coerceModule(dir, `${name}Coerce`, flags, sample)
  const expected = NO_COERCE[family] ?? []
  if (!isDeepStrictEqual(coerce.dropped, expected)) {
    fail(`${family}: --coerce is refused at [${coerce.dropped}], not [${expected}]`)
  }
  if (coerce.text === null) {
    fail(`${family}: --coerce writes no module: ${coerce.error}`)
  } else {
    // Without some of the properties, the class to agree with is the strict one of what is left.
    let strict = name
    if (coerce.dropped.length > 0) {
      strict = `${name}Kept`
      const input = path.join(work, "kept.json")
      fs.writeFileSync(input, coerce.source)
      const run = runSchema(nish, work, input, path.join(work, "kept.ts"), [...flags, "--root", strict])
      if (run.status !== 0) {
        fail(`${family}: nish schema exited ${run.status} without [${coerce.dropped}]: ${run.stderr}`)
        continue
      }
      modules.push({ name: strict, text: run.text, flags })
    }
    modules.push({ name: `${name}Coerce`, text: coerce.text, strict, flags: [...flags, "--coerce"] })
    for (const row of [...rows, { text: "{}", keyword: "missing" }]) {
      documents.push({ ...row, name: `${name}Coerce`, family, coerce: true, dropped: coerce.dropped })
    }
  }
  // A required field with no value to start from says so in the module, and
  // only such a class may start out breaking its own checks.
  documents.push({
    name,
    family,
    text: null,
    placeholder: texts[0].includes("// not valid against the schema"),
  })
}

const whole = readDocuments({ nish, here, work, update, fail, instance })
modules.push(...whole.modules)
documents.push(...whole.documents)

const { error, results } = decodeDocuments(nish, work, modules, documents)
if (error !== null) {
  fail(`the program: ${error}`)
}

// §8.1: every module comes back from its own schema, and what it is generated
// into gives each document the same answer, down to the offset and the text.
const back = path.join(work, "back")
fs.mkdirSync(back)
const reversed = []
for (const module of modules) {
  const trip = roundTrip({ nish, work: back, module: module.text, flags: module.flags })
  if (trip.error !== null) {
    fail(`${module.name}: round trip: ${trip.error}`)
  }
  if (trip.module !== null) {
    reversed.push({ ...module, text: trip.module })
  }
}
if (reversed.length === modules.length) {
  const again = decodeDocuments(nish, back, reversed, documents)
  if (again.error !== null) {
    fail(`the program of the reversed schemas: ${again.error}`)
  }
  for (const [i, got] of again.results.entries()) {
    if (!isDeepStrictEqual(got, results[i])) {
      const { family, name, text } = documents[i]
      fail(
        `${family}: ${name} of the reversed schema: ${text}: ${JSON.stringify(got)}, not ${JSON.stringify(results[i])}`
      )
    }
  }
}
for (const [i, got] of results.entries()) {
  const want = documents[i]
  if (want.text === null) {
    const code = want.placeholder ? DECODE_CONSTRAINT : 0
    if (got.failed !== code) {
      fail(`${want.family}: a new instance decodes to ${got.failed}, not ${code}`)
    }
  } else if (want.coerce && want.keyword !== null) {
    if (got.failed !== 0) {
      fail(`${want.family}: ${want.text}: coerces to a document that fails with ${got.failed} at ${got.at}`)
    }
  } else if (want.keyword !== null) {
    // A failure that is no keyword's leaves `failedKeyword` at 0.
    const code = FAILURES[want.keyword] ?? DECODE_CONSTRAINT
    const id = KEYWORD_IDS[want.keyword] ?? 0
    if (got.failed !== code || got.at !== want.at || got.keyword !== id) {
      fail(
        `${want.family}: ${want.text}: got ${got.failed} at ${got.at} (keyword ${got.keyword}), not ` +
          `${code} at ${want.at} (${want.keyword}, keyword ${id})`
      )
    }
  } else if (got.failed !== 0) {
    fail(
      `${want.family}: ${want.text}: got ${got.failed} at ${got.at} (keyword ${got.keyword}), not a valid document`
    )
  } else if (
    // An `examples` entry of a schema must decode, and has no other text to compare.
    want.encoded !== undefined &&
    (got.encoded === null || !isDeepStrictEqual(exact(got.encoded), wanted(want)))
  ) {
    fail(`${want.family}: ${want.text}: encodes to ${got.encoded}, not ${asciiJson(want.encoded)}`)
  }
}
for (const keyword of Object.keys(KEYWORD_IDS)) {
  if (!documents.some((row) => row.keyword === keyword && !row.coerce)) {
    fail(`${keyword}: no family has an instance it refuses`)
  }
}
const coerced = documents.filter((row) => row.coerce).length
const invalid = documents.filter((row) => !row.coerce && row.text !== null && row.keyword !== null).length
const valid = documents.filter((row) => !row.coerce && row.text !== null && row.keyword === null).length
console.log(["| Document | Typed | Checked | Kept | Refused | Examples |", ...whole.report].join("\n"))
console.log(
  `${families.length} families, ${whole.report.length} documents, ${valid} valid and ${invalid} invalid instances, ${coerced} coerced, ${reversed.length} modules round-tripped, ${failed} failed`
)
process.exit(failed === 0 ? 0 : 1)
