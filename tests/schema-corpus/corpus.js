/**
 * The corpus of `nish schema`'s validation keywords: one directory per keyword
 * family, whose generated class decodes each valid instance and fails each
 * invalid one with `JSON_DECODE_CONSTRAINT` at its pinned byte offset.
 *
 *     node tests/schema-corpus/corpus.js --nish build/nish-test
 *     node tests/schema-corpus/corpus.js --nish build/nish-test --update
 *
 * `tests/run.js schema` runs it, and `--update` rewrites each `schema.ts.expected`.
 * `README.md` beside this file has the format of a family.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { isDeepStrictEqual } from "node:util"
import { asciiJson, DECODE_CONSTRAINT, decodeDocuments, KEYWORD_IDS } from "./decode.js"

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

/** Read one line of `instances.txt`, or throw naming it. */
const instance = (family, line) => {
  const valid = /^valid (.*?)(?: => (.*))?$/.exec(line)
  if (valid !== null) {
    return { text: valid[1], keyword: null, at: -1, encoded: valid[2] ?? valid[1] }
  }
  const invalid = /^(\w+) (\d+) (.*)$/.exec(line)
  if (invalid === null || !Object.hasOwn(KEYWORD_IDS, invalid[1])) {
    throw new Error(`${family}/instances.txt: cannot read ${line}`)
  }
  return { text: invalid[3], keyword: invalid[1], at: Number(invalid[2]), encoded: null }
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-schema-corpus-"))
process.on("exit", () => fs.rmSync(work, { recursive: true, force: true }))

const modules = []
const documents = []
const families = fs
  .readdirSync(here, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
if (!isDeepStrictEqual(families, FAMILIES)) {
  fail(`the families are ${families.join(" ")}, not ${FAMILIES.join(" ")}`)
}
for (const family of families) {
  const dir = path.join(here, family)
  const name = JSON.parse(fs.readFileSync(path.join(dir, "schema.json"), "utf8")).title
  const args = path.join(dir, "args")
  const flags = fs.existsSync(args) ? fs.readFileSync(args, "utf8").split(/\s+/).filter(Boolean) : []
  const texts = []
  // Twice: the module is a function of the schema and the flags alone.
  for (const round of ["first", "second"]) {
    const out = path.join(work, `${round}.ts`)
    fs.rmSync(out, { force: true })
    const run = spawnSync(nish, ["schema", "schema.json", "-o", out, ...flags], {
      cwd: dir,
      encoding: "utf8",
      timeout: 60_000,
    })
    if (run.status !== 0 || run.stderr !== "") {
      fail(`${family}: nish schema exited ${run.status}: ${run.stderr}`)
      break
    }
    texts.push(fs.readFileSync(out, "utf8"))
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
  modules.push({ name, text: texts[0] })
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
  // A required field with no value to start from says so in the module, and
  // only such a class may start out breaking its own checks.
  documents.push({
    name,
    family,
    text: null,
    placeholder: texts[0].includes("// not valid against the schema"),
  })
}

// `exact-bounds` and `exact-numbers` compare a `JsonNumber`, whose decode the panic rule refuses
// until #3610 is closed.
const { error, results } = decodeDocuments(nish, work, modules, documents, ["--allow-panics"])
if (error !== null) {
  fail(`the program: ${error}`)
}
for (const [i, got] of results.entries()) {
  const want = documents[i]
  if (want.text === null) {
    const code = want.placeholder ? DECODE_CONSTRAINT : 0
    if (got.failed !== code) {
      fail(`${want.family}: a new instance decodes to ${got.failed}, not ${code}`)
    }
  } else if (want.keyword !== null) {
    const id = KEYWORD_IDS[want.keyword]
    if (got.failed !== DECODE_CONSTRAINT || got.at !== want.at || got.keyword !== id) {
      fail(
        `${want.family}: ${want.text}: got ${got.failed} at ${got.at} (keyword ${got.keyword}), not ` +
          `${DECODE_CONSTRAINT} at ${want.at} (${want.keyword}, keyword ${id})`
      )
    }
  } else if (got.failed !== 0) {
    fail(
      `${want.family}: ${want.text}: got ${got.failed} at ${got.at} (keyword ${got.keyword}), not a valid document`
    )
  } else if (got.encoded === null || !isDeepStrictEqual(exact(got.encoded), exact(want.encoded))) {
    fail(`${want.family}: ${want.text}: encodes to ${got.encoded}, not ${asciiJson(want.encoded)}`)
  }
}
for (const keyword of Object.keys(KEYWORD_IDS)) {
  if (!documents.some((row) => row.keyword === keyword)) {
    fail(`${keyword}: no family has an instance it refuses`)
  }
}
const invalid = documents.filter((row) => row.text !== null && row.keyword !== null).length
const valid = documents.filter((row) => row.text !== null && row.keyword === null).length
console.log(`${families.length} families, ${valid} valid and ${invalid} invalid instances, ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
