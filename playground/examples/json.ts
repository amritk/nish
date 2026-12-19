// Reading and writing JSON with typed records: `jsonDecode` fills a class
// from its fields' names and types, and `jsonEncode` writes one back.
import { JsonWriter } from "nish/json"
import { JsonLimits } from "nish/json-tokenizer"
import { JSON_DECODE_OK, JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed"

class Item {
  price: f64 = 0
  name: string = ""
  qty: i32 = 0
}

class Order {
  id: i32 = 0
  items: Item[]

  constructor() {
    this.items = []
  }
}

class Total {
  total: f64 = 0
  id: i32 = 0
  count: i32 = 0
}

const input: string = `{"id": 7, "items": [
  {"name": "tea", "price": 3.5, "qty": 2},
  {"name": "scone", "price": 2.25, "qty": 4}
]}`

const bytes = (s: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out.push(toU8(s.charCodeAt(i)))
  }
  return out
}

export const main = (): i32 => {
  const src = bytes(input)
  const decoder = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits())
  const order = new Order()
  jsonDecode(decoder, order)
  if (decoder.failed !== JSON_DECODE_OK) {
    console.log(`not an order: ${decoder.failed}`)
    return 1
  }
  const result = new Total()
  result.id = order.id
  for (const item of order.items) {
    result.count += item.qty
    result.total += item.price * toF64(item.qty)
  }
  const w = new JsonWriter(new Array<u8>(256), 0)
  jsonEncode(w, result)
  console.log(w.text())
  return 0
}
