// A missing key gives an optional field its default, and a table writes that from
// the class's own defaults: `new Port(80)` is what a constructor makes of an argument.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Port {
  value: i32

  constructor(value: i32) {
    this.value = value
  }
}

class Server {
  static readonly json = { optional: ["port"] }
  port: Port = new Port(80)
}

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<Server>())
}
