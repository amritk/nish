/**
 * One program that decodes JSON documents with the classes `nish schema`
 * wrote: the corpus (`tests/schema-corpus/corpus.js`) and the JSON Schema Test
 * Suite (`tests/json-schema-suite/drive.js`) both read their verdicts here.
 *
 * Every module is imported by the one program, so a class generated twice, or
 * a name two modules both take at the top level of the program, fails the
 * build (docs/wp62-json-schema-classes.md §8.2, step 8).
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

/** `JSON_DECODE_TYPE` of `nish/json-typed`: a value of another JSON type. */
export const DECODE_TYPE = -20
/** `JSON_DECODE_RANGE` of `nish/json-typed`: a number the field's type does not hold. */
export const DECODE_RANGE = -21
/** `JSON_DECODE_MISSING` of `nish/json-typed`: a field the object lacks. */
export const DECODE_MISSING = -24
/** `JSON_DECODE_TAG` of `nish/json-typed`: a union's tag that names no variant. */
export const DECODE_TAG = -26
/** `JSON_DECODE_CONSTRAINT` of `nish/json-typed`. */
export const DECODE_CONSTRAINT = -27

/** The ids `JsonDecoder.failedKeyword` takes (`std/json-typed.ts`). */
export const KEYWORD_IDS = {
  minimum: 1,
  maximum: 2,
  exclusiveMinimum: 3,
  exclusiveMaximum: 4,
  multipleOf: 5,
  minLength: 6,
  maxLength: 7,
  pattern: 8,
  format: 9,
  enum: 10,
  // A `const` is written as the one-value `enum` it is.
  const: 10,
  minItems: 12,
  maxItems: 13,
  uniqueItems: 14,
  minProperties: 15,
  maxProperties: 16,
}

/** The buffer an instance is encoded into: a longer one fails the run by name. */
const ENCODED_BYTES = 65536

/** `text` with everything past ASCII as a JSON escape, so a byte offset is a string index. */
export const asciiJson = (text) =>
  text.replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`)

/** The flags in the `args` file of the directory `dir`, or none when it has no such file. */
export const readFlags = (dir) => {
  const file = path.join(dir, "args")
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\s+/).filter(Boolean) : []
}

/** `nish schema input -o out ...flags` run in `cwd`; `text` is the module, or null when none was written. */
export const runSchema = (nish, cwd, input, out, flags) => {
  fs.rmSync(out, { force: true })
  const run = spawnSync(nish, ["schema", input, "-o", out, ...flags], {
    cwd,
    encoding: "utf8",
    timeout: 60_000,
  })
  return {
    status: run.status,
    stderr: run.stderr,
    text: fs.existsSync(out) ? fs.readFileSync(out, "utf8") : null,
  }
}

/** The driver: per class, one function that decodes a text and one that encodes a new instance. */
const programText = (modules, documents) => {
  const classes = modules.filter((m) => m.strict === undefined).flatMap((m) => m.classes ?? [m.name])
  const coerced = modules.filter((m) => m.strict !== undefined)
  const also = coerced.length > 0 ? ["JsonCoerceDecoder", "jsonDecodeCoerce"] : []
  const lines = [
    'import { JsonLimits } from "nish/json-tokenizer"',
    `import { ${["JsonDecoder", "jsonDecode", "jsonEncode", ...also].join(", ")} } from "nish/json-typed"`,
    'import { JsonWriter } from "nish/json"',
  ]
  for (const { name, classes: exported } of modules) {
    lines.push(`import { ${(exported ?? [name]).join(", ")} } from "./${name}"`)
  }
  lines.push(
    "const bytes = (s: string): u8[] => {",
    "  const out = new Array<u8>(toI32(s.length))",
    "  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {",
    "    out[i] = toU8(s.charCodeAt(i))",
    "  }",
    "  return out",
    "}"
  )
  for (const name of classes) {
    lines.push(
      `const decode${name} = (src: u8[], length: i32): void => {`,
      "  const d = new JsonDecoder(src, 0, length, new JsonLimits())",
      `  const out = new ${name}()`,
      "  jsonDecode(d, out)",
      `  const w = new JsonWriter(new Array<u8>(${ENCODED_BYTES}), 0)`,
      "  if (d.failed === 0) {",
      "    jsonEncode(w, out)",
      "  }",
      "  console.log(`${d.failed} ${d.errorAt} ${d.failedKeyword} ${w.failed} ${w.text()}`)",
      "}",
      `const initial${name} = (): void => {`,
      `  const w = new JsonWriter(new Array<u8>(${ENCODED_BYTES}), 0)`,
      `  jsonEncode(w, new ${name}())`,
      `  decode${name}(w.buf, w.end)`,
      "}",
      `const text${name} = (text: string): void => {`,
      "  const src = bytes(text)",
      `  decode${name}(src, toI32(src.length))`,
      "}"
    )
  }
  for (const { name, strict } of coerced) {
    lines.push(
      `const text${name} = (text: string): void => {`,
      "  const src = bytes(text)",
      "  const c = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits())",
      `  const out = new ${name}()`,
      "  jsonDecodeCoerce(c, out)",
      `  const w = new JsonWriter(new Array<u8>(${ENCODED_BYTES}), 0)`,
      "  jsonEncode(w, out)",
      `  decode${strict}(w.buf, w.end)`,
      "}"
    )
  }
  lines.push("export const main = (): i32 => {")
  for (const { name, text } of documents) {
    lines.push(text === null ? `  initial${name}()` : `  text${name}(${JSON.stringify(text)})`)
  }
  lines.push("  return 0", "}", "")
  return lines.join("\n")
}

/**
 * Decode each document with its class, in one program.
 *
 * `modules` is `[{ name, text }]`: a root class and the module that exports
 * it, or a file's name, its text and the `classes` to import from it. A module
 * with a `strict`, the name of another module's class, holds a
 * coerce class: its document is decoded with `jsonDecodeCoerce` and encoded
 * again, and the answer is what the strict class makes of that encoding.
 * `documents` is `[{ name, text }]`, where a `text` of null stands for
 * what a new instance of the class encodes to. Returns `{ error, results }`,
 * one `{ failed, at, keyword, encoded }` per document, `encoded` being null
 * for one the writer had no room for; `error` is null, or
 * what the build or the run printed.
 */
export const decodeDocuments = (nish, dir, modules, documents) => {
  fs.mkdirSync(path.join(dir, "ir"), { recursive: true })
  for (const { name, text } of modules) {
    fs.writeFileSync(path.join(dir, `${name}.ts`), text)
  }
  for (const { name, text } of documents) {
    if (text !== null && asciiJson(text) !== text) {
      return { error: `${name}: ${text} is not printable ASCII`, results: [] }
    }
  }
  const main = path.join(dir, "main.ts")
  const program = path.join(dir, "main")
  fs.writeFileSync(main, programText(modules, documents))
  const built = spawnSync(
    nish,
    [main, "--link", program, "--profile", "debug", "-o", `${path.join(dir, "ir")}${path.sep}`],
    { encoding: "utf8", timeout: 300_000 }
  )
  if (built.status !== 0) {
    return {
      error: `build exited ${built.status}: ${built.stderr}${built.stdout}`.slice(0, 4000),
      results: [],
    }
  }
  const run = spawnSync(program, [], { encoding: "utf8", timeout: 60_000, maxBuffer: 64 * 1024 * 1024 })
  const lines = run.stdout.split("\n").slice(0, -1)
  if (run.status !== 0 || lines.length !== documents.length) {
    return {
      error: `exit ${run.status}, ${lines.length} of ${documents.length} answers: ${run.stderr}`,
      results: [],
    }
  }
  const results = lines.map((line) => {
    const [failed, at, keyword, full, ...encoded] = line.split(" ")
    return {
      failed: Number(failed),
      at: Number(at),
      keyword: Number(keyword),
      encoded: full === "0" ? encoded.join(" ") : null,
    }
  })
  return { error: null, results }
}
