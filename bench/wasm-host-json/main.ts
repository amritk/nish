// The typed-JSON decode of an orders document, built as a wasm-host module:
// the page writes the document's UTF-8 into INBOX and calls `decode` with its
// length. bench/wasm-host-json/run.mjs times it under each wasm link mode.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, jsonDecode } from "nish/json-typed"

class Order {
  id: i64 = 0
  customer: string = ""
  status: string = ""
  total: f64 = 0
  quantity: i32 = 0
  paid: boolean = false
}

class Orders {
  orders: Order[] = []
}

export const INBOX = new Array<u8>(1048576)

// Storage is a place, not a value, so the decoder reads a copy (one memcpy).
const take = (buf: u8[], n: i32): u8[] => {
  if (n >= 0 && n <= buf.length) {
    return buf.slice(0, n)
  }
  return []
}

export const decode = (n: i32): f64 => {
  if (n < 0 || n > toI32(INBOX.length)) {
    return -1
  }
  const src = take(INBOX, n)
  const d = new JsonDecoder(src, 0, n, new JsonLimits())
  const doc = new Orders()
  const code = jsonDecode(d, doc)
  if (code !== 0) {
    return toF64(-1 - code)
  }
  let sum: f64 = 0
  for (const o of doc.orders) {
    sum += o.total + toF64(o.quantity) + toF64(o.id) + toF64(o.customer.length) + toF64(o.status.length)
    if (o.paid) {
      sum += 1
    }
  }
  return sum
}
