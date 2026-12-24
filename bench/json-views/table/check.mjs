// Proves the table prototype against the typed decoder and against plain
// objects, over the documents and inputs drawn from a fixed seed.
//
//   node bench/json-views/table/check.mjs [--random 6000] [--edits 60000]
//
// First, every input decodes to the values, the code and the repair log that
// ../openapi.ts's jsonDecode gives. Then random edits go to the views and to
// plain objects side by side, which must stay equal, also as JSON text and
// after that text is decoded again.
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const { values: args } = parseArgs({
  options: { random: { type: "string", default: "6000" }, edits: { type: "string", default: "60000" } },
})
const build = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "build")
const read = (name) => new Uint8Array(fs.readFileSync(path.join(build, name)))
const load = async (loader, wasm) => {
  const { loadSync } = await import(path.join(build, loader))
  return loadSync(new WebAssembly.Module(read(wasm)), { bench: { random32: () => 7 } })
}
const views = await import(path.join(build, "json-views-table/side-0.mjs"))
const table = await load("json-views-table/openapi-table.mjs", "json-views-table/openapi-table.wasm")
const typed = await load("json-views/openapi.mjs", "json-views/openapi-coerce.wasm")
const encoder = new TextEncoder()

// A seeded generator: the same inputs and edits on every run.
let seed = 12345
const below = (n) => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
  return (seed >>> 8) % n
}
const pick = (from) => from[below(from.length)]

// ---- the decoder ------------------------------------------------------------

const decodeTable = (bytes) => {
  const n = table.decodeDirect(bytes)
  return n < 0 ? null : table.views().storage.TAPE.slice(0, n)
}

let repaired = 0
let stopped = 0
let inputs = 0
/** Decodes `bytes` both ways and compares the outcome, the repairs and the values. */
const compare = (bytes) => {
  inputs++
  typed.views().storage.INBOX.set(bytes)
  const text = typed.decodeToJson(bytes.length)
  const log = typed.views().storage.LOG
  const words = decodeTable(bytes)
  const what = () => new TextDecoder().decode(bytes.subarray(0, 300))
  assert.equal(log[0], 0, what())
  assert.notEqual(words, null, what())
  const count = Math.min(16, log[2])
  repaired += count > 0 ? 1 : 0
  stopped += log[1] !== 0 ? 1 : 0
  assert.deepEqual([...words.slice(3, 7)], [...log.slice(1, 5)], what())
  assert.deepEqual([...words.slice(8, 8 + 4 * count)], [...log.slice(5, 5 + 4 * count)], what())
  const root = new views.TapeDoc(words, bytes).root
  assert.deepEqual(JSON.parse(JSON.stringify(root)), JSON.parse(text), what())
}

const JUNK = [
  ..."null true false 0 1 2 -0 1.0 1e2 0.5 12345678901234567890 [] {}".split(" "),
  ...['""', '"true"', '"false"', '"1"', '"0"', '"1.0"', '" 1"', '"yes"', '[1,"a"]', '{"a":{"b":[1]}}'],
  ...['"é"', '"\\u00e9\\n"', '"\\ud83d\\ude00"'],
]
const KEYS = ["a", "b", "é", "\\u0061", "a\\/b", "200", "", "longer-key", "$ref"]
const junk = () => pick(JUNK)
const str = () => (below(6) ? pick(['"x"', '"some text"', '"é"', '"q\\"q"', '""']) : junk())
const flag = () => (below(4) ? pick(["true", "false"]) : junk())
const list = (item) => (depth) => {
  const n = depth < 0 ? 0 : below(4)
  return `[${Array.from({ length: n }, () => (below(9) ? item(depth) : junk())).join(",")}]`
}
const map = (value) => (depth) => {
  const big = depth >= 0 && below(30) === 0
  const some = big ? 20 : below(4)
  const n = depth < 0 ? 0 : some
  const entry = (_, i) => {
    const key = big && below(80) ? `k${i}` : pick(KEYS)
    return `"${key}":${below(9) ? value(depth) : junk()}`
  }
  return `{${Array.from({ length: n }, entry).join(",")}}`
}
const nullable = (value) => (depth) => (depth < 0 || below(6) === 0 ? "null" : value(depth))
/** An object with some of `fields`, some wrong, some twice, sometimes out of order. */
const object = (fields) => (depth) => {
  const out = []
  for (const [key, value] of Object.entries(fields)) {
    const r = below(10)
    if (r >= 4) {
      out.push(`"${key}":${r === 9 ? junk() : value(depth - 1)}`)
      if (below(25) === 0) {
        out.push(`"${key}":${junk()}`)
      }
    }
  }
  if (below(6) === 0) {
    out.push(`"zzz":${junk()}`)
  }
  return `{${(below(4) ? out : out.reverse()).join(below(5) ? "," : " , ")}}`
}
const strs = list(str)
const schema = (depth) => (depth < 0 ? "{}" : schemaObject(depth))
const schemaObject = object({
  // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
  ...{ $ref: str, type: str, format: str, description: str, title: str },
  ...{ nullable: flag, readOnly: flag, deprecated: flag },
  ...{ items: nullable(schema), required: strs, properties: nullable(map(schema)) },
  ...{ allOf: list(schema), oneOf: list(schema), anyOf: list(schema) },
})
const content = nullable(map(object({ schema: nullable(schema) })))
const parameter = object({
  // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
  ...{ $ref: str, name: str, in: str, description: str },
  ...{ required: flag, deprecated: flag, schema: nullable(schema) },
})
// biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
const body = object({ $ref: str, description: str, required: flag, content })
// biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
const response = object({ $ref: str, description: str, content })
const operation = object({
  ...{ operationId: str, summary: str, description: str, tags: strs, deprecated: flag },
  ...{ requestBody: nullable(body), parameters: list(parameter), responses: nullable(map(response)) },
})
const verb = nullable(operation)
const pathItem = object({
  ...{ get: verb, put: verb, post: verb, delete: verb, patch: verb },
  parameters: list(parameter),
})
const parts = {
  openapi: str,
  info: object({ title: str, version: str }),
  paths: map(pathItem),
  components: object({
    schemas: nullable(map(schema)),
    parameters: nullable(map(parameter)),
    responses: nullable(map(response)),
  }),
}
const whole = (depth) =>
  `{${Object.entries(parts)
    .map(([key, value]) => `"${key}":${value(depth)}`)
    .join(",")}}`
const document = () => (below(4) ? whole(5) : object(parts)(5))

for (const doc of ["digitalocean", "cloudflare"]) {
  compare(read(`json-views-docs/${doc}.json`))
}
for (let i = 0; i < Number(args.random); i++) {
  compare(encoder.encode(document()))
}
// Four documents cut at every byte, then with every byte replaced.
for (let i = 0; i < 4; i++) {
  let text = document()
  while (text.length < 900 || text.length > 2500) {
    text = document()
  }
  const bytes = encoder.encode(text)
  for (let k = 0; k < bytes.length; k++) {
    compare(bytes.slice(0, k))
    const changed = bytes.slice()
    changed[k] = pick([34, 44, 58, 91, 93, 123, 125, 48, 92, 255, 32])
    compare(changed)
  }
}
for (const text of ["null", "true", "[]", "{}", "1", '"x"', "", " ", "{} x", '{"a"']) {
  compare(encoder.encode(text))
}
console.log(`decoder: ${inputs} inputs equal, ${repaired} with repairs and ${stopped} stopped early`)

// ---- the edits --------------------------------------------------------------

const isMap = (v) => v instanceof views.EMap || v instanceof Map
const isList = (v) => v instanceof views.EList || v instanceof views.EStrs || Array.isArray(v)
const fieldsOf = (v) => {
  const own = Object.getOwnPropertyDescriptors(Object.getPrototypeOf(v))
  return v.constructor === Object ? Object.keys(v) : Object.keys(own).filter((k) => own[k].get !== undefined)
}
/** The plain copy of a view: objects, arrays and Maps, read through its public face. */
const plain = (v) => {
  if (v === null || typeof v !== "object") {
    return v
  }
  if (isMap(v)) {
    return new Map(Array.from(v, ([k, x]) => [k, plain(x)]))
  }
  if (isList(v)) {
    return Array.from(v, plain)
  }
  return Object.fromEntries(fieldsOf(v).map((k) => [k, plain(v[k])]))
}
/** A plain copy as JSON.parse would give it: Maps become objects. */
const jsonOf = (v) => {
  if (v === null || typeof v !== "object") {
    return v
  }
  if (Array.isArray(v)) {
    return v.map(jsonOf)
  }
  return Object.fromEntries(Array.from(v instanceof Map ? v : Object.entries(v), ([k, x]) => [k, jsonOf(x)]))
}
const BLANK = {
  // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
  ...{ $ref: "", type: "given", format: "", description: "", title: "" },
  ...{ nullable: false, readOnly: false, deprecated: false },
  ...{ items: null, required: [], properties: null, allOf: [], oneOf: [], anyOf: [] },
}
const text = () => pick(["", "short", "é", "a much longer value than was there ".repeat(1 + below(20))])
const done = { text: 0, flag: 0, list: 0, map: 0, record: 0, cleared: 0 }

const editMap = (view, model) => {
  const keys = [...model.keys()]
  done.map++
  assert.equal(view.size, model.size)
  assert.equal(view.get("nope"), undefined)
  if (keys.length > 0) {
    const key = pick(keys)
    const op = below(4)
    if (op === 0) {
      assert.equal(view.delete(key), model.delete(key))
    } else {
      const value = plain(view.get(keys[0]))
      const at = op === 1 ? key : `new${below(6)}`
      view.set(at, value)
      model.set(at, structuredClone(value))
    }
  }
}
const editList = (view, model, holdsText) => {
  done.list++
  const op = model.length > 1 ? below(3) : 1
  const i = below(Math.max(1, model.length))
  if (op === 0) {
    assert.deepEqual(plain(view.pop()), model.pop())
  } else if (holdsText) {
    const s = text()
    const at = op === 1 ? model.length : i
    view.splice(at, op - 1, s, s)
    model.splice(at, op - 1, s, s)
  } else if (model.length > 0) {
    view.splice(i, 1)
    model.splice(i, 1)
  }
}
/** Follows a random way down both sides and changes the same thing at its end. */
const edit = (root, plainRoot) => {
  let view = root
  let model = plainRoot
  for (let depth = 0; view !== null; depth++) {
    const stop = below(5) === 0
    if (isMap(view)) {
      if (stop || model.size === 0) {
        return editMap(view, model)
      }
      const key = pick([...model.keys()])
      view = view.get(key)
      model = model.get(key)
    } else if (isList(view)) {
      const holdsText = view instanceof views.EStrs || typeof model[0] === "string"
      if (stop || model.length === 0 || holdsText) {
        return editList(view, model, holdsText)
      }
      const i = below(model.length)
      view = view.at(i)
      model = model[i]
    } else {
      const key = pick(Object.keys(model))
      const was = model[key]
      let next = was
      if (typeof was === "string") {
        done.text++
        next = text()
      } else if (typeof was === "boolean") {
        done.flag++
        next = !was
      } else if (was === null && key === "items") {
        done.record++
        next = BLANK
      } else if (was !== null && !Array.isArray(was) && depth > 0 && below(25) === 0) {
        done.cleared++
        next = null
      }
      if (next !== was || typeof was === "string") {
        view[key] = structuredClone(next)
        model[key] = structuredClone(next)
        return
      }
      view = view[key]
      model = was
    }
  }
}

const edited = read("json-views-docs/digitalocean.json")
const api = new views.TapeDoc(decodeTable(edited), edited).root
const expected = plain(api)
for (let i = 1; i <= Number(args.edits); i++) {
  edit(api, expected)
  if (i % 10000 === 0) {
    assert.deepEqual(plain(api), expected)
  }
}
assert.deepEqual(plain(api), expected)
const written = JSON.stringify(api)
assert.deepEqual(JSON.parse(written), jsonOf(expected))
const again = encoder.encode(written)
assert.deepEqual(plain(new views.TapeDoc(decodeTable(again), again).root), expected)
console.log(`edits: ${args.edits} tries, equal after`, done)
