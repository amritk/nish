/**
 * The whole documents of the schema corpus (docs/wp62-json-schema-classes.md
 * §8.2): this repository's two schemas, an OpenAPI 3.1 document and a schema
 * SchemaStore lists. `corpus.js` runs them beside the keyword families.
 *
 * A document either is accepted, and is held to its module and its warnings,
 * or is refused, and is held to its diagnostic. Either way every keyword of
 * its schemas is counted as typed, checked, kept or refused, and the counts
 * are held to the table of README.md.
 */
import fs from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"

import { readFlags, runSchema } from "./decode.js"

/**
 * Every document: the directory of its files, the schema it reads when that is
 * not a copy beside them, and the classes `instances.txt` decodes with.
 */
const DOCUMENTS = [
  { name: "package", schema: "schemas/package.schema.json" },
  { name: "capabilities-lock", schema: "schemas/capabilities-lock.schema.json" },
  { name: "metadata-types", classes: ["A", "B", "Envelope"] },
  { name: "changesets", classes: ["Config"] },
]

/** The file beside this one whose table holds the counts. */
const COUNTS = "README.md"
const COUNTS_HEADER = "| Document | Typed | Checked | Kept | Refused | Examples |"

/**
 * What §4 of the note says becomes of each keyword the generator accepts. An
 * annotation a warning names, a `default` among them, is kept, and the `const` of a union's tag is typed.
 */
const OUTCOMES = {
  typed: [
    "$schema",
    "$defs",
    "$ref",
    "default",
    "type",
    "items",
    "properties",
    "required",
    "additionalProperties",
    "oneOf",
    "anyOf",
    "discriminator",
  ],
  checked: ["minLength", "const", "enum", "pattern", "uniqueItems"],
  kept: ["$id", "$comment", "title", "description", "examples"],
}

/**
 * The keywords whose value maps names to schemas, holds one schema, or lists
 * several, whether or not the generator reads them: a schema under a refused
 * keyword is counted too.
 */
const NAMED = new Set(["properties", "$defs", "definitions", "patternProperties", "dependentSchemas"])
const SINGLE = new Set([
  "items",
  "additionalItems",
  "additionalProperties",
  "contains",
  "contentSchema",
  "else",
  "if",
  "not",
  "propertyNames",
  "then",
  "unevaluatedItems",
  "unevaluatedProperties",
])
const LISTED = new Set(["oneOf", "anyOf", "allOf", "prefixItems"])

/** The refused keywords of the documents that hold no schema. `walk` fails on a keyword no list names. */
const LEAVES = new Set(["format", "minItems"])

/** The most keywords a document may need taken out of it before the rest is accepted. */
const MOST_REFUSALS = 60

const escaped = (key) => key.replace(/~/g, "~0").replace(/\//g, "~1")
const segments = (pointer) =>
  pointer
    .split("/")
    .slice(1)
    .map((part) => decodeURIComponent(part).replace(/~1/g, "/").replace(/~0/g, "~"))

/** The value `pointer` (`#/a/b`) names in `document`, or undefined. */
const resolve = (document, pointer) => segments(pointer).reduce((at, key) => at?.[key], document)

/** The pointer of what holds the value at `pointer`. */
const parentOf = (pointer) => pointer.slice(0, pointer.lastIndexOf("/"))

/** Whether `pointer` is one of `roots` or under one. */
const under = (pointer, roots) => roots.some((root) => pointer === root || pointer.startsWith(`${root}/`))

/** Whether some list says what `keyword` holds: an `x-` extension holds no schema. */
const isKnown = (keyword) =>
  keyword.startsWith("x-") ||
  [NAMED, SINGLE, LISTED, LEAVES].some((set) => set.has(keyword)) ||
  Object.values(OUTCOMES).some((keywords) => keywords.includes(keyword))

/** Call `visit(pointer, keyword, value)` for every keyword of `schema`, in schema positions alone. */
const walk = (schema, pointer, visit) => {
  if (schema === null || typeof schema !== "object") {
    return
  }
  for (const [keyword, value] of Object.entries(schema)) {
    const at = `${pointer}/${escaped(keyword)}`
    if (!isKnown(keyword)) {
      throw new Error(`${at}: documents.js does not say whether \`${keyword}\` holds a schema`)
    }
    visit(at, keyword, value)
    if (NAMED.has(keyword)) {
      for (const [name, entry] of Object.entries(value)) {
        walk(entry, `${at}/${escaped(name)}`, visit)
      }
    } else if (SINGLE.has(keyword)) {
      walk(value, at, visit)
    } else if (LISTED.has(keyword)) {
      for (const [i, entry] of value.entries()) {
        walk(entry, `${at}/${i}`, visit)
      }
    }
  }
}

/** Every keyword of `document`, as `{ at, keyword, value }`: an OpenAPI document's are its components'. */
const keywordsOf = (document) => {
  const found = []
  const visit = (at, keyword, value) => found.push({ at, keyword, value })
  if (document.openapi === undefined) {
    walk(document, "#", visit)
  } else {
    for (const [name, schema] of Object.entries(document.components.schemas)) {
      walk(schema, `#/components/schemas/${escaped(name)}`, visit)
    }
  }
  return found
}

/** The pointers of the `const`s that are a union's tags, which become the tag and no check. */
const tagsOf = (document, keywords) =>
  keywords
    .filter((row) => row.keyword === "discriminator")
    .flatMap(({ at, value }) => {
      const union = resolve(document, parentOf(at))
      return union.oneOf.map((branch) => `${branch.$ref}/properties/${escaped(value.propertyName)}/const`)
    })

/** How many keywords of `document` have each outcome, given what is refused and what was warned about. */
const count = (document, refused, warnings) => {
  const keywords = keywordsOf(document)
  const tags = tagsOf(document, keywords)
  const counts = { typed: 0, checked: 0, kept: 0, refused: 0 }
  for (const { at, keyword } of keywords) {
    let outcome = Object.keys(OUTCOMES).find((key) => OUTCOMES[key].includes(keyword))
    if (under(at, refused)) {
      outcome = "refused"
    } else if (keyword.startsWith("x-") && keyword !== "x-nish") {
      outcome = "kept"
    } else if (keyword === "default" && warnings.includes(`: ${at}: `)) {
      outcome = "kept"
    } else if (tags.includes(at)) {
      outcome = "typed"
    }
    if (outcome === undefined) {
      throw new Error(`${at}: OUTCOMES in documents.js does not say what becomes of \`${keyword}\``)
    }
    counts[outcome]++
  }
  return counts
}

/** Delete what `pointer` names, and a property from its object's `required` too. */
const remove = (document, pointer) => {
  const keys = segments(pointer)
  const last = keys.pop()
  const parent = keys.reduce((at, key) => at[key], document)
  delete parent[last]
  if (keys.pop() === "properties") {
    const object = keys.reduce((at, key) => at[key], document)
    if (object.required !== undefined) {
      object.required = object.required.filter((key) => key !== last)
    }
  }
}

/**
 * Take out of `document` what the generator refuses, one diagnostic at a time,
 * until it accepts what is left. Returns `{ refused, reduced, stderr, error }`:
 * the pointers taken out, without those under another, and what was left.
 */
const refusals = (generate, document, flags) => {
  const reduced = structuredClone(document)
  let refused = []
  for (let round = 0; round < MOST_REFUSALS; round++) {
    const run = generate(JSON.stringify(reduced), flags)
    if (run.status === 0) {
      return { refused, reduced, stderr: run.stderr, error: null }
    }
    const pointer = /: (#\/\S+): /.exec(run.stderr)?.[1]
    if (pointer === undefined || resolve(reduced, pointer) === undefined) {
      return { refused, reduced, stderr: "", error: `cannot take out what is refused: ${run.stderr}` }
    }
    remove(reduced, pointer)
    refused = [...refused.filter((at) => !under(at, [pointer])), pointer]
  }
  return { refused, reduced, stderr: "", error: `still refused after ${MOST_REFUSALS} keywords` }
}

/**
 * One class with a property per schema of `reduced` that has `examples`, and a
 * document per example: `{ module, rows, total, error }`, `total` counting
 * the examples that stand on something refused too. An object a property was
 * taken out of is read as open, since an example may still give that property.
 */
const examplesOf = (generate, name, document, reduced, refused) => {
  const root = `${name.replace(/(^|-)(\w)/g, (_all, _dash, letter) => letter.toUpperCase())}Examples`
  const all = keywordsOf(document).filter((row) => row.keyword === "examples")
  const left = all.filter((row) => resolve(reduced, row.at) !== undefined)
  const total = all.reduce((sum, row) => sum + row.value.length, 0)
  if (left.length === 0) {
    return { module: null, rows: [], total, error: null }
  }
  const wrapper = structuredClone(reduced)
  delete wrapper.required
  for (const at of refused) {
    const properties = parentOf(at)
    if (properties.endsWith("/properties")) {
      const object = resolve(wrapper, parentOf(properties))
      delete object.additionalProperties
    }
  }
  for (const [i, { at }] of left.entries()) {
    wrapper.properties[`example${i}`] = Object.fromEntries([["$ref", parentOf(at)]])
  }
  const run = generate(JSON.stringify(wrapper), ["--root", root])
  const rows = left.flatMap(({ value }, i) =>
    value.map((example) => ({ name: root, text: JSON.stringify({ [`example${i}`]: example }) }))
  )
  return {
    module: { name: root, text: run.text, flags: [] },
    rows,
    total,
    error: run.status === 0 ? null : run.stderr,
  }
}

/**
 * The documents under `here`, checked as far as the generator alone can be.
 * `instance` reads one line of an `instances.txt`, `fail` reports a failure
 * and `update` rewrites the goldens. Returns the modules and the documents
 * `decodeDocuments` takes, and the lines to print.
 */
export const readDocuments = ({ nish, here, work, update, fail, instance }) => {
  const repo = path.resolve(here, "../..")
  const modules = []
  const documents = []
  const report = []
  const schema = (cwd, input, flags) => runSchema(nish, cwd, input, path.join(work, "document.ts"), flags)
  const generate = (source, flags) => {
    fs.writeFileSync(path.join(work, "document.json"), source)
    return schema(work, "document.json", flags)
  }
  /** Hold `text` to the golden `file`, where no file stands for no text. */
  const golden = (file, text) => {
    const name = path.relative(here, file)
    if (update && text !== "") {
      fs.writeFileSync(file, text)
    } else if (update) {
      fs.rmSync(file, { force: true })
    } else if ((fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "") !== text) {
      fail(`${name}: is not what nish schema prints (--update rewrites it):\n${text}`)
    }
  }

  const listed = fs.readdirSync(path.join(here, "documents")).sort()
  const known = DOCUMENTS.map((entry) => entry.name).sort()
  if (!isDeepStrictEqual(listed, known)) {
    fail(`the documents are ${listed.join(" ")}, not ${known.join(" ")}`)
  }
  const readme = fs.readFileSync(path.join(here, COUNTS), "utf8").split("\n")
  // The header, its rule and one row per document, as far as the table goes.
  const table = readme.slice(readme.indexOf(COUNTS_HEADER))
  const counts = table.slice(
    0,
    table.findIndex((line) => !line.startsWith("|"))
  )
  for (const { name, schema: ours, classes } of DOCUMENTS) {
    const dir = path.join(here, "documents", name)
    const cwd = ours === undefined ? dir : repo
    const input = ours ?? "schema.json"
    const flags = readFlags(dir)
    const first = schema(cwd, input, flags)
    const second = schema(cwd, input, flags)
    if (first.text !== second.text || first.stderr !== second.stderr) {
      fail(`${name}: two runs gave two answers`)
    }
    // Only an accepted document has classes to decode with.
    const accepted = classes !== undefined
    if (first.status !== (accepted ? 0 : 1)) {
      fail(`${name}: nish schema exited ${first.status}: ${first.stderr}`)
      continue
    }
    golden(path.join(dir, accepted ? "schema.warn" : "schema.err"), first.stderr)
    golden(path.join(dir, "schema.ts.expected"), first.text ?? "")

    const document = JSON.parse(fs.readFileSync(path.join(cwd, input), "utf8"))
    const omitted = flags.filter((_flag, i) => flags[i - 1] === "--omit")
    const others = flags.filter((flag, i) => flag !== "--omit" && flags[i - 1] !== "--omit")
    const { refused, reduced, stderr, error } = refusals(generate, document, others)
    if (error !== null) {
      fail(`${name}: ${error}`)
      continue
    }
    // So an `--omit` the generator no longer needs fails the run.
    if (accepted && !isDeepStrictEqual([...refused].sort(), [...omitted].sort())) {
      fail(`${name}: args omits ${omitted.join(" ")}, and what is refused is ${refused.join(" ")}`)
    }
    const { typed, checked, kept, refused: lost } = count(document, refused, stderr)
    const examples = examplesOf(generate, name, document, reduced, refused)
    if (examples.error !== null) {
      fail(`${name}: the class of its examples: ${examples.error}`)
      continue
    }
    const row = `| \`${name}\` | ${typed} | ${checked} | ${kept} | ${lost} | ${examples.rows.length} of ${examples.total} |`
    report.push(row)
    if (!counts.includes(row)) {
      fail(`${name}: the table of ${COUNTS} has no row ${row}`)
    }
    if (examples.module !== null) {
      modules.push(examples.module)
      documents.push(...examples.rows.map((example) => ({ ...example, family: name, keyword: null, at: -1 })))
    }
    if (!accepted) {
      continue
    }
    modules.push({ name: `document-${name}`, text: first.text, classes, flags })
    let decodes = classes[0]
    const rows = []
    for (const line of fs.readFileSync(path.join(dir, "instances.txt"), "utf8").split("\n")) {
      if (line.startsWith("class ")) {
        decodes = line.slice("class ".length)
      } else if (line !== "" && !line.startsWith("#")) {
        rows.push({ name: decodes, family: name, ...instance(`documents/${name}`, line) })
      }
    }
    if (!rows.some((entry) => entry.keyword === null) || !rows.some((entry) => entry.keyword !== null)) {
      fail(`${name}: needs a valid and an invalid instance`)
    }
    documents.push(...rows)
    documents.push(...classes.map((entry) => ({ name: entry, family: name, text: null, placeholder: false })))
  }
  // A row for a document that is gone, or a second one with old counts.
  for (const line of counts
    .slice(2)
    .filter((entry, i, rows) => !report.includes(entry) || rows.indexOf(entry) !== i)) {
    fail(`the table of ${COUNTS} has a row no document gives: ${line}`)
  }
  return { modules, documents, report }
}
