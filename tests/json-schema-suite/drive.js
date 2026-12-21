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
  DECODE_RANGE,
  DECODE_TYPE,
  decodeDocuments,
} from "../schema-corpus/decode.js"

const here = import.meta.dirname
const leftOutFile = path.join(here, "left-out.txt")

/** Files whose formats `nish schema` does not know: `std/json-pointer.ts` reads them (tests/link/std_json_pointer). */
const NOT_KEYWORDS = new Set(["optional/format/json-pointer", "optional/format/relative-json-pointer"])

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

/** The decode error a field of `field` answers for `value`, given whether the field can hold it. */
const refusalCode = (held, field, value) => {
  if (held) {
    return DECODE_CONSTRAINT
  }
  return kindOf(value) === "number" && field.type !== "string" ? DECODE_RANGE : DECODE_TYPE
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
  const documents = []
  /** Per document, the test it answers for. */
  const asked = []
  /** Every test of the groups that are read, `{ label, valid, seen, reason }`. */
  const tests = []
  const lines = fs.readFileSync(path.join(here, "cases.txt"), "utf8").split("\n")
  for (const line of lines) {
    const space = line.indexOf(" ")
    const file = line.slice(0, space)
    if (line === "" || line.startsWith("#") || NOT_KEYWORDS.has(file)) {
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
    for (const { field, flags, added } of variantsOf(group.schema)) {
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
      for (const entry of groupTests) {
        const held = holds(field, entry.test.data, flags.includes("--exact-numbers"))
        // A field refuses another JSON type, so an instance upstream refuses
        // is still answered, unless the type is one this driver added.
        if (!held && (added || entry.test.valid)) {
          continue
        }
        entry.seen = true
        documents.push({ name, text: asciiJson(JSON.stringify({ v: entry.test.data })) })
        asked.push({
          label: entry.label,
          valid: entry.test.valid,
          object: field.type === "object",
          code: refusalCode(held, field, entry.test.data),
        })
      }
    }
    if (!read) {
      leftOut.push(`${label}: refused, ${[...refusals].join("; ")}`)
      continue
    }
    if (refusals.size > 0) {
      problems.push(`${label}: only some of its types are refused: ${[...refusals].join("; ")}`)
    }
    tests.push(...groupTests)
    for (const entry of groupTests) {
      if (!entry.seen) {
        const numbers = [entry.test.data].flat().every((v) => kindOf(v) === "number")
        leftOut.push(`${entry.label}: ${numbers ? REASON_INTEGER : REASON_TYPE}`)
      }
    }
  }
  const { error, results } = decodeDocuments(compiler, path.join(scratch, "program"), modules, documents, [
    // #3610: a JsonNumber compared to a bound that is no f64 has a site the prover cannot discharge.
    "--allow-panics",
  ])
  if (error !== null) {
    problems.push(error)
  }
  for (const [i, result] of results.entries()) {
    const { label, valid, object, code } = asked[i]
    if (valid ? result.failed !== 0 : result.failed === 0) {
      problems.push(
        `${label}: upstream says ${valid ? "valid" : "invalid"}, the decoder answered ${result.failed}`
      )
    } else if (!valid && !object && result.failed !== code) {
      problems.push(`${label}: refused with ${result.failed}, not ${code}`)
    } else if (!valid && !object && result.at !== '{"v":'.length) {
      problems.push(`${label}: refused at byte ${result.at}, not at the value`)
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
  const refused = leftOut.length - (tests.length - matched)
  process.stdout.write(
    `${matched} tests matched, ${tests.length - matched} left out for their instance, ${refused} groups refused, ${problems.length} problems\n`
  )
  return problems.length === 0 ? 0 : 1
}

process.exitCode = main(process.argv.slice(2))
