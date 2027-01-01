// A JSON object decoded into a table of words instead of objects, from
// `nish/json-typed`. The call becomes a call of a function of this module's
// own, `.json.table.Order`, which runs the record's body,
// `.json.table.Order.Order`, and runs it again when a map held a key twice:
// `Order` has no map, so here one run is always enough. The body is the field
// loop `jsonDecode` has, over the same readers; what differs is where a value
// goes: `alloc` gives the row of a record, `set` stores a word of it, `span`
// the offset and length of a string, and `flag` a boolean's bit. No call in it
// allocates an object or copies a string.
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Line {
  sku: string = ""
  count: i32 = 0
}

class Order {
  static readonly json = { optional: ["paid"] }
  id: string = ""
  total: f64 = 0
  lines: Line[] = []
  paid: boolean = false
}

export const order = (d: JsonDecoder, out: JsonTable<Order>): i32 => jsonDecodeTable(d, out)
