// A class that holds a builder has no JSON either: its other fields would have
// one, and the builder's private fields must not reach the text.
import { Builder, builder } from "nish:string"
import { JsonWriter } from "nish/json"
import { jsonEncode } from "nish/json-typed"

class Page {
  title: string
  body: Builder

  constructor(title: string, body: Builder) {
    this.title = title
    this.body = body
  }
}

export const main = (): i32 => {
  const buf: u8[] = []
  const w = new JsonWriter(buf, 0)
  jsonEncode(w, new Page("index", builder()))
  return 0
}
