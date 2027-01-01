// `new Port()` takes no arguments, but what its constructor assigns is known only by
// running it, and a table calls no constructor.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Port {
  value: i32

  constructor() {
    this.value = 80
  }
}

class Server {
  static readonly json = { optional: ["port"] }
  port: Port = new Port()
}

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<Server>())
}
