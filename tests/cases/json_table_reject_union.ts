// A table's header names the row of one class, so a tagged union has no table of its own.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

enum Kind {
  A,
  B,
}

class A {
  readonly kind: Kind.A = Kind.A
}

class B {
  readonly kind: Kind.B = Kind.B
}

type AB = A | B

export const main = (): i32 => {
  const src: u8[] = []
  const d = new JsonDecoder(src, 0, 0, new JsonLimits())
  return jsonDecodeTable(d, new JsonTable<AB>())
}
