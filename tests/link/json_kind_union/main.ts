// Typed JSON over an OpenAPI-shaped schema. `type` is a string or an array of
// strings, `additionalProperties` a boolean or a schema: each is a union whose
// variants `unwrap` one field, so `jsonDecodeUnion` picks the variant by the
// JSON kind of the next token (one byte of lookahead, nothing read twice) and
// `jsonEncode` writes the field's value alone. `default` holds any one value
// as a `JsonRaw`, checked under the decoder's `JsonLimits` and written back
// verbatim (`fallback`, renamed: `default` is a keyword). Each line that ends in `true`/`false` after the encoding says
// whether it is the input again.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonRaw, jsonDecode, jsonDecodeUnion, jsonEncode } from "nish/json-typed";

enum TypeKind {
  One,
  Many,
}

class TypeOne {
  static readonly json = { unwrap: "name" };
  readonly kind: TypeKind.One = TypeKind.One;
  name: string = "";
}

class TypeMany {
  static readonly json = { unwrap: "names" };
  readonly kind: TypeKind.Many = TypeKind.Many;
  names: string[];
  constructor() {
    const none: string[] = [];
    this.names = none;
  }
}

type SchemaType = TypeOne | TypeMany;

enum ExtraKind {
  Allow,
  Shape,
}

class ExtraAllow {
  static readonly json = { unwrap: "allow" };
  readonly kind: ExtraKind.Allow = ExtraKind.Allow;
  allow: boolean = true;
}

class ExtraShape {
  static readonly json = { unwrap: "shape" };
  readonly kind: ExtraKind.Shape = ExtraKind.Shape;
  shape: Schema;
  constructor() {
    this.shape = new Schema();
  }
}

type Extra = ExtraAllow | ExtraShape;

class Schema {
  static readonly json = {
    rename: { fallback: "default" },
    optional: ["type", "additionalProperties", "fallback"],
  };
  type: SchemaType | null = null;
  additionalProperties: Extra | null = null;
  fallback: JsonRaw | null = null;
}

const bytes = (text: string): u8[] => {
  const src = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(src.length) && i < toI32(text.length); i += 1) {
    src[i] = toU8(text.charCodeAt(i));
  }
  return src;
};

const decoder = (text: string, depth: i32): JsonDecoder => {
  const src = bytes(text);
  const limits = new JsonLimits();
  limits.maxDepth = depth;
  return new JsonDecoder(src, 0, toI32(src.length), limits);
};

const schema = (label: string, text: string, depth: i32): void => {
  const d = decoder(text, depth);
  const s = new Schema();
  const code = jsonDecode(d, s);
  const w = new JsonWriter(new Array<u8>(512), 0);
  jsonEncode(w, s);
  console.log(`${label} ${code} ${d.errorAt} ${w.text()} ${w.text() === text}`);
};

const oneType = (): SchemaType => new TypeOne();

const typeOf = (label: string, text: string, prev: SchemaType): SchemaType => {
  const d = decoder(text, 16);
  const got = jsonDecodeUnion(d, prev);
  const w = new JsonWriter(new Array<u8>(128), 0);
  jsonEncode(w, got);
  console.log(`${label} ${d.failed} ${d.errorAt} ${got === prev} ${w.text()}`);
  return got;
};

export const main = (): i32 => {
  schema("one", `{"type":"string"}`, 16);
  schema("many", `{"type":["string","null"]}`, 16);
  schema("open", `{"type":"object","additionalProperties":true}`, 16);
  schema("closed", `{"type":"object","additionalProperties":false}`, 16);
  schema(
    "shaped",
    `{"type":"object","additionalProperties":{"type":["integer","null"],"default":7}}`,
    16,
  );
  schema("default", `{"type":"string","default":{"a":[1,2.5e3,"x\\u0041",true,null],"b":{}}}`, 16);
  schema("default str", `{"default":"x"}`, 16);
  schema("default null", `{"default":null}`, 16);
  // A wrong kind is refused where it starts: a number is no `type`, a string
  // no `additionalProperties`.
  schema("type number", `{"type":5}`, 16);
  schema("type object", `{"type":{}}`, 16);
  schema("extra string", `{"additionalProperties":"yes"}`, 16);
  schema("type null", `{"type":null}`, 16);
  // A raw value is held to the decoder's limits and must be one well-formed value.
  schema("raw deep", `{"default":[[[[1]]]]}`, 4);
  schema("raw fits", `{"default":[[1]]}`, 4);
  schema("raw bad", `{"default":[1,]}`, 16);
  // A raw value's keys are kept as given, a duplicate among them included:
  // only a typed object's keys are fields.
  schema("raw dup", `{"default":{"a":1,"a":2}}`, 16);
  const long = bytes(`{"default":"abcdefgh"}`);
  const limits = new JsonLimits();
  limits.maxStringBytes = 4;
  const dl = new JsonDecoder(long, 0, toI32(long.length), limits);
  console.log(`raw long ${jsonDecode(dl, new Schema())} ${dl.errorAt}`);
  // The union alone: `prev` is reused when its variant is the input's kind.
  const t = oneType();
  typeOf("reuse", `"string"`, t);
  const many = typeOf("swap", `["a","b"]`, t);
  typeOf("reuse many", `["c"]`, many);
  typeOf("bool", `true`, t);
  // `setBytes` takes one value with blanks around it, and nothing else.
  const r = new JsonRaw();
  const src = bytes(` [1, {"k": "v"}] `);
  console.log(`set ${r.setBytes(src, 0, toI32(src.length))} ${r.text()}`);
  const two = bytes(`1 2`);
  console.log(`set two ${r.setBytes(two, 0, toI32(two.length))} ${r.text()}`);
  const s = new Schema();
  s.fallback = r;
  const w = new JsonWriter(new Array<u8>(128), 0);
  jsonEncode(w, s);
  console.log(`set encode ${w.text()}`);
  return 0;
};
