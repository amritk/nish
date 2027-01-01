/**
 * The JSON Schema Test Suite, read through `nish schema`
 * (docs/wp62-json-schema-classes.md §12, S4).
 *
 *   node tests/json-schema-suite/drive.js --nish <binary>            every case, held to left-out.txt
 *   node tests/json-schema-suite/drive.js --nish <binary> --update   rewrite left-out.txt
 *
 * Each group of cases.txt is wrapped as the one required field `v` of an
 * object schema, a class is generated for it, and every instance is decoded
 * as that field. An upstream schema that names no `type` gets each type its
 * keyword constrains, one class per type. A test is matched when every class
 * that can hold its instance agrees with upstream's `valid`; what no class can
 * hold is left out, and left-out.txt is exactly that list: a line too many
 * fails as a line too few does.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  asciiJson,
  DECODE_CONSTRAINT,
  DECODE_MISSING,
  DECODE_RANGE,
  DECODE_TYPE,
  decodeDocuments,
  KEYWORD_IDS,
} from "../schema-corpus/decode.js"

const here = import.meta.dirname
const leftOutFile = path.join(here, "left-out.txt")

/** The files of the keywords `nish schema` writes as constraints. The rest are for `std/` (README.md says which). */
const KEYWORDS = new Set([
  "const",
  "enum",
  "uniqueItems",
  "multipleOf",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "minLength",
  "maxLength",
  "pattern",
  "minItems",
  "maxItems",
  "minProperties",
  "maxProperties",
  "optional/bignum",
  "optional/float-overflow",
])

const arrayOf = (type) => ({ type: "array", items: { type } })
const NUMBERS = [{ type: "number" }, { type: "integer" }]
const ARRAYS = [arrayOf("integer"), arrayOf("string"), arrayOf("boolean")]
const MAPS = [{ type: "object", additionalProperties: { type: "integer" } }]
/** The types a keyword constrains, for a schema that names none. */
const TYPES_OF = {
  minimum: NUMBERS,
  maximum: NUMBERS,
  exclusiveMinimum: NUMBERS,
  exclusiveMaximum: NUMBERS,
  multipleOf: NUMBERS,
  minLength: [{ type: "string" }],
  maxLength: [{ type: "string" }],
  pattern: [{ type: "string" }],
  minItems: ARRAYS,
  maxItems: ARRAYS,
  uniqueItems: ARRAYS,
  minProperties: MAPS,
  maxProperties: MAPS,
}

const REASON_TYPE = "an instance of another JSON type than the field"
const REASON_MIXED = "an array of more than one element type, which a field's element type does not say"
const REASON_NESTED = "an array of arrays or objects, on which `nish schema` refuses `uniqueItems`"
const REASON_INTEGER =
  "a number a machine integer does not read: a fraction, an exponent, or one past its range"

/** The JSON type of a value read by `readJson`. */
const kindOf = (value) => {
  if (JSON.isRawJSON(value)) {
    return "number"
  }
  if (value === null) {
    return "null"
  }
  return Array.isArray(value) ? "array" : typeof value
}

/** `text` as JSON whose numbers keep their spelling through `JSON.stringify`. */
const readJson = (text) =>
  JSON.parse(text, (_key, value, context) =>
    typeof value === "number" ? JSON.rawJSON(context.source) : value
  )

/** Whether a machine integer reads the number spelled `text`: digits alone, inside an `i64` (`JSON_DECODE_RANGE`). */
const isMachineInteger = (text) => /^-?\d+$/.test(text) && BigInt.asIntN(64, BigInt(text)) === BigInt(text)

/**
 * Whether a field of `schema` can hold `value` at all, whatever its
 * constraints say. `exact` is `--exact-numbers`, where an integer is a
 * `JsonNumber` and reads every spelling.
 */
const holds = (schema, value, exact) => {
  const kind = kindOf(value)
  if (schema.type === undefined) {
    // `const` and `enum`: the generator infers the type from the values.
    const values = schema.enum ?? [schema.const]
    if (
      kind === "number" &&
      values.every((v) => kindOf(v) === "number" && Number.isInteger(Number(v.rawJSON)))
    ) {
      return isMachineInteger(value.rawJSON)
    }
    return values.some((v) => kindOf(v) === kind)
  }
  if (schema.type === "integer") {
    return (
      kind === "number" && (exact ? Number.isInteger(Number(value.rawJSON)) : isMachineInteger(value.rawJSON))
    )
  }
  if (schema.type === "array" && schema.items !== undefined) {
    return kind === "array" && value.every((item) => holds(schema.items, item, exact))
  }
  if (schema.type === "object" && schema.additionalProperties !== undefined) {
    return (
      kind === "object" &&
      Object.values(value).every((item) => holds(schema.additionalProperties, item, exact))
    )
  }
  return kind === schema.type
}

/** `value` with every number in it spelled `1`, which every number type reads. */
const asOnes = (value) =>
  JSON.parse(JSON.stringify(value), (_key, inner) => (typeof inner === "number" ? JSON.rawJSON("1") : inner))

/** Why no class of a group, read as `variants`, can hold `value`. */
const reasonOf = (schema, variants, value) => {
  if (variants.some(({ field }) => holds(field, asOnes(value), false))) {
    // Another spelling of its numbers would do.
    return REASON_INTEGER
  }
  if (Array.isArray(value)) {
    const kinds = new Set(value.map(kindOf))
    if (kinds.size > 1) {
      return REASON_MIXED
    }
    if (schema.uniqueItems === true && (kinds.has("array") || kinds.has("object"))) {
      return REASON_NESTED
    }
  }
  return REASON_TYPE
}

/** The keywords of `schema` that a decode error can name. */
const keywordsOf = (schema) => Object.keys(schema).filter((key) => KEYWORD_IDS[key] !== undefined)

/**
 * The refusal the decoder owes `value`, whose text starts at byte `at`: its
 * code, its byte, and the keywords that may have caused it. `held` says
 * whether the field can hold the value.
 */
const refusalOf = (held, field, value, exact, at) => {
  if (held && field.properties !== undefined) {
    // A class with fields: the error is the first bad field's own, or the missing one's at the `}`.
    const text = asciiJson(JSON.stringify(value))
    for (const [key, inner] of Object.entries(value)) {
      const schema = field.properties[key]
      const allowed = schema === undefined ? undefined : (schema.enum ?? [schema.const])
      if (allowed !== undefined && !allowed.includes(inner)) {
        const name = `${asciiJson(JSON.stringify(key))}:`
        return {
          code: DECODE_CONSTRAINT,
          at: at + text.indexOf(name) + name.length,
          keywords: keywordsOf(schema),
        }
      }
    }
    return { code: DECODE_MISSING, at: at + text.length - 1, keywords: [] }
  }
  if (held) {
    return { code: DECODE_CONSTRAINT, at, keywords: keywordsOf(field) }
  }
  if (kindOf(value) !== "number" || field.type === "string") {
    return { code: DECODE_TYPE, at, keywords: [] }
  }
  // A JsonNumber reads every number, and `multipleOf` refuses the fractions.
  return { code: exact ? DECODE_CONSTRAINT : DECODE_RANGE, at, keywords: ["multipleOf"] }
}

/** The field schemas a group is read as, each with its flags and whether its type was added here. */
const variantsOf = (schema) => {
  const { $schema: _dialect, ...own } = schema
  const keyword = Object.keys(own).find((key) => TYPES_OF[key] !== undefined)
  if (own.type !== undefined) {
    // Upstream's integers are unbounded, as only a JsonNumber is.
    return [{ field: own, flags: own.type === "integer" ? ["--exact-numbers"] : [], added: false }]
  }
  // `prefixItems` is a type of its own, a tuple.
  if (
    own.const !== undefined ||
    own.enum !== undefined ||
    own.prefixItems !== undefined ||
    keyword === undefined
  ) {
    return [{ field: own, flags: [], added: false }]
  }
  return TYPES_OF[keyword].map((type) => ({ field: { ...type, ...own }, flags: [], added: true }))
}

const main = (argv) => {
  const nish = argv[argv.indexOf("--nish") + 1]
  if (!argv.includes("--nish") || nish === undefined) {
    process.stderr.write("usage: node tests/json-schema-suite/drive.js --nish <binary> [--update]\n")
    return 2
  }
  const compiler = path.resolve(nish)
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-json-schema-suite-"))
  const problems = []
  const leftOut = []
  const modules = []
  let refused = 0
  /** Every document to decode, with the test it answers for. */
  const documents = []
  /** Every test of the groups that are read, `{ label, valid, seen, reason }`. */
  const tests = []
  const lines = fs.readFileSync(path.join(here, "cases.txt"), "utf8").split("\n")
  for (const line of lines) {
    const space = line.indexOf(" ")
    const file = line.slice(0, space)
    if (line === "" || line.startsWith("#") || !KEYWORDS.has(file)) {
      continue
    }
    const group = readJson(line.slice(space + 1))
    const label = `${file}: ${group.description}`
    const groupTests = group.tests.map((test) => ({
      label: `${label}: ${test.description}`,
      test,
      seen: false,
    }))
    const refusals = new Set()
    let read = false
    const variants = variantsOf(group.schema)
    for (const { field, flags, added } of variants) {
      const name = `Suite${modules.length}`
      const schema = {
        ["$schema"]: "https://json-schema.org/draft/2020-12/schema",
        type: "object",
        properties: { v: field },
        required: ["v"],
      }
      const input = path.join(scratch, "in.json")
      const output = path.join(scratch, "out.ts")
      fs.writeFileSync(input, asciiJson(JSON.stringify(schema)))
      const run = spawnSync(compiler, ["schema", input, "-o", output, "--root", name, ...flags], {
        encoding: "utf8",
        timeout: 60_000,
      })
      if (run.status !== 0) {
        const refusal = /#\S*: .*/.exec(run.stderr)
        if (run.status !== 1 || refusal === null) {
          problems.push(`${label}: exit ${run.status}: ${run.stderr}`)
        } else {
          refusals.add(refusal[0])
        }
        continue
      }
      read = true
      modules.push({ name, text: fs.readFileSync(output, "utf8") })
      const exact = flags.includes("--exact-numbers")
      for (const entry of groupTests) {
        const held = holds(field, entry.test.data, exact)
        // A field refuses another JSON type, so an instance upstream refuses
        // is still answered, unless the type is one this driver added.
        if (!held && (added || entry.test.valid)) {
          continue
        }
        entry.seen = true
        documents.push({
          name,
          text: asciiJson(JSON.stringify({ v: entry.test.data })),
          label: entry.label,
          refusal: entry.test.valid ? null : refusalOf(held, field, entry.test.data, exact, '{"v":'.length),
        })
      }
    }
    if (!read) {
      refused++
      leftOut.push(`${label}: refused, ${[...refusals].join("; ")}`)
      continue
    }
    if (refusals.size > 0) {
      problems.push(`${label}: only some of its types are refused: ${[...refusals].join("; ")}`)
    }
    tests.push(...groupTests)
    for (const entry of groupTests) {
      if (!entry.seen) {
        leftOut.push(`${entry.label}: ${reasonOf(group.schema, variants, entry.test.data)}`)
      }
    }
  }
  const { error, results } = decodeDocuments(compiler, path.join(scratch, "program"), modules, documents)
  if (error !== null) {
    problems.push(error)
  }
  for (const [i, result] of results.entries()) {
    const { label, refusal } = documents[i]
    if ((refusal === null) !== (result.failed === 0)) {
      problems.push(
        `${label}: upstream says ${refusal === null ? "valid" : "invalid"}, the decoder answered ${result.failed}`
      )
    } else if (refusal !== null && result.failed !== refusal.code) {
      problems.push(`${label}: refused with ${result.failed}, not ${refusal.code}`)
    } else if (refusal !== null && result.at !== refusal.at) {
      problems.push(`${label}: refused at byte ${result.at}, not ${refusal.at}`)
    } else if (
      refusal?.code === DECODE_CONSTRAINT &&
      !refusal.keywords.some((k) => KEYWORD_IDS[k] === result.keyword)
    ) {
      problems.push(`${label}: refused by keyword ${result.keyword}, not ${refusal.keywords.join(" or ")}`)
    }
  }
  fs.rmSync(scratch, { recursive: true, force: true })
  if (argv.includes("--update")) {
    fs.writeFileSync(leftOutFile, `${leftOut.join("\n")}\n`)
  }
  const listed = fs.readFileSync(leftOutFile, "utf8").split("\n").slice(0, -1)
  for (const line of leftOut.filter((l) => !listed.includes(l))) {
    problems.push(`left out and not listed in left-out.txt: ${line}`)
  }
  for (const line of listed.filter((l) => !leftOut.includes(l))) {
    problems.push(`listed in left-out.txt and not left out: ${line}`)
  }
  for (const problem of problems) {
    process.stderr.write(`${problem}\n`)
  }
  const matched = tests.filter((t) => t.seen).length
  process.stdout.write(
    `${matched} tests matched, ${tests.length - matched} left out for their instance, ${refused} groups refused, ${problems.length} problems\n`
  )
  return problems.length === 0 ? 0 : 1
}

process.exitCode = main(process.argv.slice(2))
