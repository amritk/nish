/**
 * std-json-schema-file: a schema split over five files, loaded and compiled
 * through `std/json-schema-file.ts`, with the root fence up.
 *
 * Each of the `n` rounds makes a loader, sets its root and compiles
 * `order.yaml`. That file names two more, one of them twice, and one of those
 * names the last two, so a round resolves, opens, reads and parses three YAML
 * files and two JSON ones, and the compile goes on once for each depth of file
 * it finds. Then one order is checked, so a reference that led nowhere would
 * show in the output.
 *
 * The root is one fixed directory under `/tmp`, because resolving a path costs
 * more the deeper it is, and a count must not depend on where the checkout is.
 * The files are written on every run, so the first run counts like the rest.
 * Two runs at the same time share them, and either can then fail.
 */
import { SCHEMA_VALID, SchemaCompiler } from "nish/json-schema"
import { SchemaFileLoader } from "nish/json-schema-file"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument } from "nish/json-value"
import { mkdirSync, writeFileSync } from "nish:fs"

const ROOT: string = "/tmp/nish-bench-json-schema-file"

const ORDER: string = `# An order, and the files it is made of.
$schema: https://json-schema.org/draft/2020-12/schema
type: object
required: [id, lines, ship]
properties:
  id: {type: string, pattern: "^ord_[a-z0-9]{8}$"}
  state:
    enum:
      - open
      - paid
      - sent
  lines:
    type: array
    minItems: 1
    items:
      $ref: parts/line.yaml
  ship:
    $ref: parts/place.json
  bill:
    $ref: parts/place.json
additionalProperties: false
`

const LINE: string = `$schema: https://json-schema.org/draft/2020-12/schema
type: object
required: [sku, qty, price]
properties:
  sku: {$ref: "names.yml#/$defs/sku"}
  qty: {type: integer, minimum: 1, maximum: 99}
  price: {$ref: "money.json"}
`

const NAMES: string = `$defs:
  sku: {type: string, minLength: 3}
  town: {type: string, minLength: 1}
`

const MONEY: string = `{"type": "number", "exclusiveMinimum": 0}`

const PLACE: string = `{
  "type": "object",
  "required": ["name"],
  "properties": {
    "name": {"$ref": "names.yml#/$defs/town"},
    "within": {"$ref": "place.json"}
  }
}`

const VALUE: string = `{"id":"ord_a1b2c3d4","state":"paid","lines":[{"sku":"ABC-1","qty":2,"price":19.99}],"ship":{"name":"Leeds","within":{"name":"England"}}}`

/** Whether every file of the schema is written under `ROOT`. */
const written = (): boolean => {
  // The directories stay between runs, so an error here is most often that they exist.
  mkdirSync(ROOT).isOk()
  mkdirSync(ROOT + "/parts").isOk()
  const order = writeFileSync(ROOT + "/order.yaml", ORDER).isOk()
  const line = writeFileSync(ROOT + "/parts/line.yaml", LINE).isOk()
  const names = writeFileSync(ROOT + "/parts/names.yml", NAMES).isOk()
  const money = writeFileSync(ROOT + "/parts/money.json", MONEY).isOk()
  const place = writeFileSync(ROOT + "/parts/place.json", PLACE).isOk()
  return order && line && names && money && place
}

export const main = (): i32 => {
  const n: i32 = 100 // bench:n
  if (!written()) {
    console.log("std-json-schema-file: cannot write its files under " + ROOT)
    return 1
  }
  const values = new JsonDocument(new JsonLimits())
  const value = values.parseText(VALUE)
  let valid: i32 = 0
  let work: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const files = new SchemaFileLoader(new SchemaCompiler())
    if (!files.setRoot(ROOT)) {
      console.log("std-json-schema-file: no root at " + ROOT)
      return 1
    }
    const compiled = files.compileFile(ROOT + "/order.yaml")
    if (compiled.isErr()) {
      console.log(compiled.error)
      return 1
    }
    const answer = compiled.value.validate(values, value)
    if (answer.state === SCHEMA_VALID) {
      valid += 1
    }
    work += toU64(answer.work)
  }
  console.log(`${valid} ${work}`)
  return 0
}
