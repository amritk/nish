// A deterministic synthetic OpenAPI-shaped JSON document for the WP56
// generators (docs/wp56-flat-memory-generators.md, section 8): the same
// arguments always write the same bytes, so runs on two commits read one spec.
//
//   node bench/wp56-generator/make-spec.mjs <out.json> [--schemas N] [--bytes N]
//
// Every schema has the same number of properties, and the descriptions are
// padded until the document reaches `--bytes`, within one byte a schema.
import { writeFileSync } from "node:fs"
import { parseArgs } from "node:util"

const PROPERTIES = 30
const TYPES = ["string", "integer", "boolean", "number", "array"]
const REF = "$ref"
const WORDS = "the generated record holds one value that a client reads back from a server and keeps "

const die = (message) => {
  console.error(`make-spec: ${message}`)
  process.exit(2)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    schemas: { type: "string", default: "8000" },
    bytes: { type: "string", default: "25000000" },
  },
})
const [out] = positionals
const schemas = Number(values.schemas)
const bytes = Number(values.bytes)
if (out === undefined) {
  die("usage: make-spec.mjs <out.json> [--schemas N] [--bytes N]")
}
if (!Number.isInteger(schemas) || schemas < 1 || !Number.isInteger(bytes) || bytes < 1) {
  die("--schemas and --bytes are positive integers")
}

const schemaName = (i) => `Schema${String(i).padStart(5, "0")}`

/** Description text of exactly `length` bytes, starting at a place `seed` picks. */
const prose = (seed, length) => {
  const start = (seed * 7) % WORDS.length
  return WORDS.repeat(Math.ceil((length + start) / WORDS.length)).slice(start, start + length)
}

/** Schema `i`, with `extra` bytes of schema description beside its fixed-size properties. */
const makeSchema = (i, extra) => {
  const properties = {}
  for (let p = 0; p < PROPERTIES; p++) {
    // One property in six refers to another schema, as a real document's do.
    const shape =
      p % 6 === 5
        ? { [REF]: `#/components/schemas/${schemaName((i * 31 + p) % schemas)}` }
        : { type: TYPES[(i + p) % TYPES.length] }
    properties[`property${String(p).padStart(2, "0")}`] = {
      ...shape,
      description: prose(i + p, 40),
    }
  }
  return { type: "object", description: prose(i, extra), properties }
}

const render = (extra) => {
  const all = {}
  for (let i = 0; i < schemas; i++) {
    all[schemaName(i)] = makeSchema(i, extra)
  }
  return JSON.stringify({
    openapi: "3.1.0",
    info: { title: "WP56 generator bench", version: "1.0.0" },
    components: { schemas: all },
  })
}

// The text is ASCII, so its length is its size, and each byte of padding adds
// one byte a schema: one measured render fixes the padding.
const smallest = render(0).length
const padding = Math.floor((bytes - smallest) / schemas)
if (padding < 0) {
  die(`${schemas} schemas take at least ${smallest} bytes`)
}
const text = render(padding)
writeFileSync(out, text)
console.log(`${out}: ${schemas} schemas, ${text.length} bytes`)
