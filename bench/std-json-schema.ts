// The run-time JSON Schema validator (std/json-schema.ts): a schema of the
// common keywords, compiled and then asked about values that satisfy it and
// values that do not.
//
// Each round compiles the schema once and validates 64 orders 4 times each.
// The schema holds `type`, `properties`, `required`, `additionalProperties`,
// `enum`, `const`, `pattern`, `format`, the length, range, item and member
// counts, `multipleOf`, `uniqueItems`, `items`, `prefixItems`, `contains`,
// `patternProperties`, `anyOf`, `oneOf`, `not`, `if`, and two `$ref`s, one of
// them recursive. One order in 4 breaks one rule, in a way the order's index
// picks. Rounds take turns: one stops at a value's first error, the next asks
// for all of them. The program prints how many answers were valid and invalid, and the sum of the
// errors and the steps charged.
import { SCHEMA_DRAFT_2020_12, SCHEMA_INVALID, SCHEMA_VALID, SchemaCompiler } from "nish/json-schema"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument, JsonValue } from "nish/json-value"

const ORDERS: i32 = 64

const SCHEMA: string = `{
  "type": "object",
  "required": ["id", "state", "lines", "ship"],
  "additionalProperties": false,
  "properties": {
    "id": {"type": "string", "pattern": "^ord_[a-z0-9]{8}$"},
    "email": {"type": "string", "format": "email", "maxLength": 64},
    "state": {"enum": ["open", "paid", "sent"]},
    "version": {"const": 2},
    "lines": {"type": "array", "minItems": 1, "maxItems": 8, "items": {"$ref": "#/$defs/line"}},
    "tags": {"type": "array", "uniqueItems": true, "contains": {"const": "web"}, "items": {"type": "string", "minLength": 2}},
    "span": {"type": "array", "prefixItems": [{"type": "integer"}, {"type": "integer"}], "items": false},
    "ship": {"$ref": "#/$defs/place"},
    "pay": {"oneOf": [{"required": ["card"]}, {"required": ["iban"]}]},
    "extra": {"type": "object", "maxProperties": 4, "patternProperties": {"^x-": {"type": "string"}}, "not": {"required": ["secret"]}}
  },
  "if": {"properties": {"state": {"const": "paid"}}},
  "then": {"required": ["pay"]},
  "$defs": {
    "line": {
      "type": "object",
      "required": ["sku", "qty", "price"],
      "properties": {
        "sku": {"type": "string", "pattern": "^[A-Z]{3}-[0-9]+$"},
        "qty": {"type": "integer", "minimum": 1, "maximum": 99},
        "price": {"type": "number", "exclusiveMinimum": 0, "multipleOf": 0.01}
      }
    },
    "place": {
      "type": "object",
      "required": ["name"],
      "properties": {
        "name": {"type": "string", "minLength": 1},
        "zip": {"anyOf": [{"type": "string"}, {"type": "null"}]},
        "within": {"$ref": "#/$defs/place"}
      }
    }
  }
}`

/** Order `i`: valid, or with one mistake when `i % 4` is 3. */
const order = (i: i32): string => {
  const wrong: i32 = i % 4 === 3 ? (i / 4) % 8 : -1
  const id = wrong === 0 ? "ORD-1" : `ord_a1b2c3${10 + i}`
  const known = i % 2 === 0 ? "paid" : "open"
  const state = wrong === 1 ? "lost" : known
  const qty = wrong === 2 ? "0" : `${1 + (i % 9)}`
  const price = wrong === 3 ? "4.125" : `${1 + i}.25`
  const tags = wrong === 4 ? `"web","web"` : `"web","t${i}"`
  const span = wrong === 5 ? "1,2,3" : `${i},${i + 1}`
  const place = wrong === 6 ? `{"name":""}` : `{"name":"Leeds","zip":null,"within":{"name":"England"}}`
  const extra = wrong === 7 ? `"x-note":7` : `"x-note":"gift ${i}"`
  return `{"id":"${id}","email":"ada${i}@example.com","state":"${state}","version":2,"lines":[{"sku":"ABC-${i}","qty":${qty},"price":${price}},{"sku":"XYZ-7","qty":2,"price":19.99}],"tags":[${tags}],"span":[${span}],"ship":{"name":"Ada","zip":"LS1","within":${place}},"pay":{"card":"4242"},"extra":{${extra}}}`
}

export const main = (): i32 => {
  const n: i32 = 10 // bench:n
  const values = new JsonDocument(new JsonLimits())
  const orders: JsonValue[] = []
  const parts: string[] = []
  for (let i: i32 = 0; i < ORDERS; i++) {
    parts.push(order(i))
  }
  const list = values.parseText(`[${parts.join(",")}]`)
  for (let i: i32 = 0; i < ORDERS; i++) {
    orders.push(values.at(list, i))
  }
  let valid: u64 = 0
  let invalid: u64 = 0
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const schema = new JsonDocument(new JsonLimits())
    const compiler = new SchemaCompiler()
    compiler.setDialect(SCHEMA_DRAFT_2020_12)
    compiler.setAssertFormats(true)
    compiler.setAllErrors(round % 2 !== 0)
    const compiled = compiler.compile(schema, schema.parseText(SCHEMA))
    if (compiled.isErr()) {
      console.log(compiled.error)
      return 1
    }
    for (let pass: i32 = 0; pass < 4; pass++) {
      for (const value of orders) {
        const answer = compiled.value.validate(values, value)
        if (answer.state === SCHEMA_VALID) {
          valid += 1
        } else if (answer.state === SCHEMA_INVALID) {
          invalid += 1
        } else {
          console.log(answer.reason)
          return 1
        }
        sum += toU64(answer.errors.length) + toU64(answer.work)
      }
    }
  }
  console.log(`${valid} ${invalid} ${sum}`)
  return 0
}
