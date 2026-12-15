// Typed JSON over a union picked by kind: each variant `unwrap`s its one
// field, so `jsonDecodeUnion` looks at the value's first token
// (`unionKind`), and `jsonEncode` writes the field's value alone.
import { JsonWriter } from "nish/json"
import { JsonDecoder, jsonDecodeUnion, jsonEncode } from "nish/json-typed"

enum TypeKind {
  One,
  Many,
}

class TypeOne {
  static readonly json = { unwrap: "name" }
  readonly kind: TypeKind.One = TypeKind.One
  name: string = ""
}

class TypeMany {
  static readonly json = { unwrap: "names" }
  readonly kind: TypeKind.Many = TypeKind.Many
  names: string[] = []
}

type SchemaType = TypeOne | TypeMany

export const readType = (d: JsonDecoder, prev: SchemaType): SchemaType => jsonDecodeUnion(d, prev)

export const writeType = (w: JsonWriter, t: SchemaType): void => {
  jsonEncode(w, t)
}
