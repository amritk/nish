// Typed JSON's `constraints` option (std/json-constraints.ts) under an
// instruction count: a record whose fields carry every keyword family, the
// bounds and `multipleOf` on integers, `f64` and `JsonNumber`, string lengths,
// a pattern, formats, `enum` and `const`, item and property counts and
// `uniqueItems` on each element type, decoded `n` times from one passing
// document and from one failing document per keyword. It prints the sum of
// what it decoded and of each failure's code, offset and keyword, so a check
// that passes a bad value or refuses a good one moves the number.
import { JsonLimits } from "nish/json-tokenizer"
import { JSON_DECODE_CONSTRAINT, JsonDecoder, JsonNumber, jsonDecode } from "nish/json-typed"

export class Order {
  static readonly json = {
    optional: [
      "qty",
      "seq",
      "stamp",
      "total",
      "rate",
      "step",
      "price",
      "id",
      "mail",
      "when",
      "key",
      "host",
      "status",
      "kind",
      "level",
      "nick",
      "tags",
      "ids",
      "seqs",
      "stamps",
      "totals",
      "flags",
      "meta",
    ],
    constraints: {
      qty: { minimum: 1, maximum: 1000, multipleOf: 1 },
      seq: { exclusiveMinimum: 0, exclusiveMaximum: 4000000000 },
      stamp: { minimum: -9000000000, maximum: 9000000000 },
      total: { maximum: 9000000000000000000 },
      rate: { minimum: 0.0, exclusiveMaximum: 1.0 },
      step: { multipleOf: 0.25 },
      price: { minimum: 0, maximum: 100000000000000000000, multipleOf: 0.01 },
      id: { minLength: 4, maxLength: 16, pattern: "^[A-Z]{2}-[0-9]+$" },
      mail: { format: "email" },
      when: { format: "date-time" },
      key: { format: "uuid" },
      host: { format: "ipv4" },
      status: { enum: ["open", "paid", "shipped"] },
      kind: { const: "order" },
      level: { enum: [1, 2, 3] },
      nick: { maxLength: 8 },
      tags: { minItems: 1, maxItems: 4, uniqueItems: true },
      ids: { uniqueItems: true },
      seqs: { uniqueItems: true },
      stamps: { uniqueItems: true },
      totals: { uniqueItems: true },
      flags: { uniqueItems: true },
      meta: { minProperties: 1, maxProperties: 3 },
    },
  }
  qty: i32 = 1
  seq: u32 = 1
  stamp: i64 = 0
  total: u64 = 0
  rate: f64 = 0.0
  step: f64 = 0.0
  price: JsonNumber = new JsonNumber()
  id: string = ""
  mail: string = ""
  when: string = ""
  key: string = ""
  host: string = ""
  status: string = ""
  kind: string = ""
  level: i32 = 1
  nick: string | null = null
  tags: string[] = []
  ids: i32[] = []
  seqs: u32[] = []
  stamps: i64[] = []
  totals: u64[] = []
  flags: boolean[] = []
  meta: Map<string, i32> | null = null
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i++) {
    out[i] = toU8(s.charCodeAt(i))
  }
  return out
}

const PASS: string = `{"qty":250,"seq":3999999999,"stamp":-8999999999,"total":9000000000000000000,"rate":0.75,"step":2.5,"price":12345678901234567.89,"id":"AB-123456","mail":"orders@example.org","when":"2026-12-19T10:20:30Z","key":"123e4567-e89b-12d3-a456-426614174000","host":"192.168.10.254","status":"shipped","kind":"order","level":3,"nick":"pat","tags":["red","green","blue","cyan"],"ids":[9,3,7,1,5,8,2,6,4,0],"seqs":[4000000,30,2000000000,1],"stamps":[-5,9000000000,-9000000000,0],"totals":[1,18000000000000000000,7],"flags":[true,false],"meta":{"a":1,"b":2,"c":3}}`

/** One document per keyword, each breaking only that keyword. */
const failing = (): string[] => [
  `{"qty":0}`,
  `{"qty":1001}`,
  `{"seq":0}`,
  `{"seq":4000000000}`,
  `{"stamp":-9000000001}`,
  `{"total":9000000000000000001}`,
  `{"rate":-0.5}`,
  `{"rate":1.0}`,
  `{"step":0.3}`,
  `{"price":100000000000000000000.01}`,
  `{"price":1.005}`,
  `{"id":"AB1"}`,
  `{"id":"AB-12345678901234"}`,
  `{"id":"ab-1234"}`,
  `{"mail":"orders.example.org"}`,
  `{"when":"2026-13-19T10:20:30Z"}`,
  `{"key":"123e4567-e89b-12d3-a456-42661417400g"}`,
  `{"host":"192.168.10.256"}`,
  `{"status":"lost"}`,
  `{"kind":"refund"}`,
  `{"level":4}`,
  `{"nick":"patricia9"}`,
  `{"tags":[]}`,
  `{"tags":["a","b","c","d","e"]}`,
  `{"tags":["red","green","red"]}`,
  `{"ids":[9,3,7,1,5,8,2,6,4,3]}`,
  `{"seqs":[4000000,30,4000000]}`,
  `{"stamps":[-5,9000000000,-5]}`,
  `{"totals":[18000000000000000000,1,18000000000000000000]}`,
  `{"flags":[false,true,false]}`,
  `{"meta":{}}`,
  `{"meta":{"a":1,"b":2,"c":3,"d":4}}`,
]

/** The JSON_KEYWORD_* each of `failing()`'s documents breaks, in order. */
const KEYWORDS: readonly i32[] = [
  1, 2, 3, 4, 1, 2, 1, 4, 5, 2, 5, 6, 7, 8, 9, 9, 9, 9, 10, 11, 10, 7, 12, 13, 14, 14, 14, 14, 14, 14, 15, 16,
]

export const main = (): i32 => {
  const n: i32 = 180 // bench:n
  const pass = bytes(PASS)
  const bad: u8[][] = []
  for (const text of failing()) {
    bad.push(bytes(text))
  }
  if (bad.length !== KEYWORDS.length) {
    console.log(`${bad.length} failing documents and ${KEYWORDS.length} keywords`)
    return 1
  }
  let sum: f64 = 0.0
  let failures: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const order = new Order()
    const d = new JsonDecoder(pass, 0, toI32(pass.length), new JsonLimits())
    jsonDecode(d, order)
    if (d.failed !== 0) {
      console.log(`failed ${d.failed} at ${d.errorAt} on keyword ${d.failedKeyword}`)
      return 1
    }
    sum += toF64(order.qty) + toF64(order.seq) + toF64(order.stamp) + toF64(order.total % 1000)
    sum += order.rate + order.step + toF64(order.level) + toF64(order.id.length) + toF64(order.tags.length)
    for (const x of order.ids) {
      sum += toF64(x)
    }
    for (const x of order.stamps) {
      sum += toF64(x)
    }
    for (let i: i32 = 0; i < toI32(bad.length) && i < toI32(KEYWORDS.length); i++) {
      const src = bad[i]
      const f = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits())
      jsonDecode(f, new Order())
      if (f.failed !== JSON_DECODE_CONSTRAINT || f.failedKeyword !== KEYWORDS[i]) {
        console.log(`document ${i}: failed ${f.failed} at ${f.errorAt} on keyword ${f.failedKeyword}`)
        return 1
      }
      failures += toI64(f.errorAt) * 31 + toI64(f.failedKeyword)
    }
  }
  console.log(`${sum} ${failures}`)
  return 0
}
