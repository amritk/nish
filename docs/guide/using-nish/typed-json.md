# Typed JSON

`nish/json-typed` reads JSON straight into your own classes and writes them
back. `jsonDecode(d, out)` reads one JSON object into an object of a class you
declare, and `jsonEncode(w, value)` writes one back. There is nothing to
register and no schema to write: the compiler writes the code from the class's
fields at each call. A field can be an `i32`, `u32`, `i64`, `u64`, `f64`,
`boolean`, `string`, an `enum` of either kind, another class, a
[discriminated union](../language/unions.md) of classes, an array of any of those,
a `Map` with `string` keys whose values are any of those, or a `string`, a
class, a union, an array or a map with `| null`; a `JsonNumber`, which keeps a
number's text exactly; and a `JsonRaw`, which keeps any value's text. Any other
field type is refused at the call (NL2485), an `f32`, a `Set` and a `Map` whose
keys are not strings among them, and so is a value that is neither a class
nor such a union (NL2486). `jsonEncode` writes a union you hand it directly;
reading one back takes `jsonDecodeUnion`, [below](#tagged-unions).

If you already have a JSON Schema, `nish schema` writes the classes and the
options below from it: [Classes from a JSON Schema](schema-classes.md).

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";

class Player {
  name: string = "";
  score: i32 = 0;
}

class Team {
  players: Player[];
  captain: Player | null = null;

  constructor() {
    this.players = [];
  }
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"players":[{"name":"Ann","score":3}],"captain":null}`);
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  const team = new Team();
  const code = jsonDecode(d, team);
  if (code !== 0) {
    console.log(`error ${code} at byte ${d.errorAt}`);
    return 1;
  }
  const w = new JsonWriter(new Array<u8>(256), 0);
  jsonEncode(w, team);
  console.log(w.text()); // {"players":[{"name":"Ann","score":3}],"captain":null}
  return 0;
};
```

## What a strict decode refuses

Decoding is strict. Every field must be there, each key may appear once, a
number must fit its field (`1.5` is not an `i32`), and `null` goes only into a
field declared `| null`. A key the class has no field for is an error too,
unless you set `d.ignoreUnknown = true` before decoding. Nothing panics: the
first problem sets a negative code in `d.failed` and the byte it was found at
in `d.errorAt`, and `jsonDecode` returns it. [Error codes](#error-codes) lists
them all.

## Reusing a decoder and an object

Decoding into the same object again reuses what it already holds: nested
objects, arrays and any string that has not changed. A server can keep one
decoder and one object per connection, call `d.reset(body, 0, length)` per
request, and allocate nothing for a request that looks like the last. A class
the decoder has to create — an array element past the end of the array, or a
`| null` field that was `null` — is made with `new C()`, so its constructor
takes no parameters (NL2488). Encoding writes the fields in the order the
class declares them, exactly as `JSON.stringify` would.

## Enums, `u64` and maps

A `u64` keeps every digit up to 2^64 - 1, which a JavaScript number cannot,
and a negative number is a range error for it, `JSON_DECODE_RANGE`. A numeric
enum is read and written as its number, and a string enum as its member's string. A value that
is not one of the enum's members is a type error, `JSON_DECODE_TYPE`, and the
field keeps the member it held. That makes a string enum field the way to take
one of a fixed set of strings from input: the decoder checks it for you, and
allocates nothing to do it.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_TYPE, JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";

enum Role {
  Admin = "admin",
  Guest = "guest",
}

class Member {
  name: string = "";
  role: Role = Role.Guest;
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

const read = (text: string, m: Member): i32 => {
  const body = bytesOf(text);
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  return jsonDecode(d, m);
};

export const main = (): i32 => {
  const m = new Member();
  if (read(`{"name":"Ann","role":"admin"}`, m) !== 0) {
    return 1;
  }
  console.log(m.role === Role.Admin ? "an admin" : "a guest"); // an admin
  const w = new JsonWriter(new Array<u8>(256), 0);
  jsonEncode(w, m);
  console.log(w.text()); // {"name":"Ann","role":"admin"}

  const bad = new Member();
  const code = read(`{"name":"Bo","role":"root"}`, bad);
  console.log(`${code === JSON_DECODE_TYPE} ${String(bad.role)}`); // true guest
  return 0;
};
```

A field can't be `Role | null`, because an enum is never nullable (NL2010), and
a `Map` can't be keyed by an enum (NL2485); an array of one, `Role[]`, is fine. A
`Map<string, V>` is a JSON object whose keys you do not know in advance:
decoding empties the map and fills it in the order the keys arrive, a key given
twice is an error, and encoding writes the entries in the map's order.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";

enum Level {
  Low = 0,
  High = 9,
}

class Inventory {
  serial: u64 = 0;
  level: Level;
  stock: Map<string, i32>;

  constructor() {
    this.level = Level.Low;
    this.stock = new Map<string, i32>();
  }
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"serial":18446744073709551615,"level":9,"stock":{"apples":3,"pears":0}}`);
  const inv = new Inventory();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), inv);
  const w = new JsonWriter(new Array<u8>(256), 0);
  jsonEncode(w, inv);
  console.log(w.text()); // the same text back
  console.log(`${inv.stock.get("apples") ?? 0}`); // 3
  return code;
};
```

In a class of three or more fields, a key is matched to a field by its length
first and then, where three or more field names share that length, by its
byte at one position, before the whole key is compared, so a key is usually
compared with one name rather than with each in turn.

## Renamed and optional keys

When the JSON's keys are not the names you want for your fields, or some keys
may be left out, say so in one `static readonly json` object literal in the
class. `rename` gives a field the key it has on the wire, and `optional` lists
the fields whose key may be missing: a missing one sets the field back to its
default. The default is the field's initializer or, for a field with none, the
`[]`, `new Map()` or `new C()` with no arguments that its constructor assigns
it once, unconditionally. A missing key resets that value in place (the array
or map is emptied, the object's fields go back to their own defaults), so a
reference you kept to it sees the reset, and a class default needs a class
that takes no constructor arguments. Every other key is still required.

The literal is read by the compiler and is not a field, and it is the only
`static` a class may have. Each mistake in it is a compile error of its own,
reported where the class is declared. The reference
lists them: [Typed JSON](../../reference/language/builtins.md#typed-json-nishjson-typed).

## Numbers of any size: `JsonNumber`

A `JsonNumber` field keeps a number exactly as it was written, so a number
wider than a `u64` or with more digits than an `f64` comes back byte for byte.
Read it with `text()`, `isI64()` and `i64()`, `isU64()` and `u64()`, or
`f64()`, and set it with `setText`.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonNumber, jsonDecode, jsonEncode } from "nish/json-typed";

class Payment {
  static readonly json = { rename: { userId: "user_id" }, optional: ["note"] };
  amount: JsonNumber;
  note: string = "";
  userId: i32 = 0;

  constructor() {
    this.amount = new JsonNumber();
  }
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"user_id":7,"amount":12345678901234567890.123456789}`);
  const p = new Payment();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), p);
  const w = new JsonWriter(new Array<u8>(256), 0);
  jsonEncode(w, p);
  console.log(w.text()); // {"amount":12345678901234567890.123456789,"note":"","user_id":7}
  console.log(`${p.userId} ${p.amount.isU64()}`); // 7 false
  return code;
};
```

## Telling a missing key from a given one: `presence`

An optional field whose key was left out holds the same value as one whose key
was given its initializer. When you need to tell them apart — to apply a
partial update, say — `presence` names, for each field you want to know
about, a `boolean` field of the same class. Every decoding sets it to whether
the input gave that field's key, and a key given `null` counts as given.

A presence field has no key of its own: decoding never reads it from the input,
encoding leaves it out, and no other option may name it. Recording a field
allocates nothing, and a class that records none decodes exactly as fast as
before. Read the presence fields only when `jsonDecode` answered
`JSON_DECODE_OK`.

That is what a JSON Merge Patch (RFC 7396) needs. Make the patch a class of
its own, with every field optional and recorded, then copy across the fields
that were given. `null` on a `| null` field removes the member. `null` on a
field that is not `| null` fails the decode with `JSON_DECODE_TYPE`, so you
apply nothing.

An object field merges one level down by the same steps, and
an array is replaced whole. A patch that is not an object (`[1]`, `"x"`)
replaces the whole target in RFC 7396; here it fails the decode with
`JSON_DECODE_TYPE`, and you apply nothing. Decode each patch into a fresh
patch object: a decode refills arrays and maps in place, so a reused one
shares them with the target. `examples/merge-patch.ts` is the whole recipe.

<!-- nish:ok -->
```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JsonDecoder, jsonDecode } from "nish/json-typed";

class User {
  name: string = "";
  email: string | null = null;
}

class UserPatch {
  static readonly json = {
    optional: ["name", "email"],
    presence: { name: "hasName", email: "hasEmail" },
  };
  name: string = "";
  email: string | null = null;
  hasName: boolean = false;
  hasEmail: boolean = false;
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const user = new User();
  user.name = "Ada";
  user.email = "ada@example.com";
  const body = bytesOf(`{"email":null}`);
  const patch = new UserPatch();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), patch);
  if (code !== JSON_DECODE_OK) {
    return 1;
  }
  if (patch.hasName) {
    user.name = patch.name;
  }
  if (patch.hasEmail) {
    user.email = patch.email;
  }
  console.log(`${user.name} ${user.email === null}`); // Ada true
  return 0;
};
```

## Following a `$ref`

An OpenAPI document points from one schema to another with
`{ "$ref": "#/components/schemas/Pet" }`. By default `$ref` is a key like any
other, so a class with no field for it refuses it as unknown. The option
`ref: true` gives it a field: the class's `ref`, a `string | null` initialized
to `null`, reads `$ref` (optional) and is written back as `"$ref"`.

Decoding still reads the input once and keeps the ref as text. Once the whole
document is decoded, `jsonResolveRef` follows the ref through a table you name,
and on through that entry's own ref, to the first schema that has none. It
answers the table's own object, so nothing is copied:

```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode, jsonResolveRef } from "nish/json-typed";

class Schema {
  static readonly json = { ref: true, optional: ["type"] };
  ref: string | null = null;
  type: string | null = null;
}

class Components {
  schemas: Map<string, Schema>;

  constructor() {
    this.schemas = new Map<string, Schema>();
  }
}

const bytesOf = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(
    `{"schemas":{"Pet":{"type":"object"},"Animal":{"$ref":"#/components/schemas/Pet"}}}`,
  );
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  const c = new Components();
  if (jsonDecode(d, c) !== 0) {
    return 1;
  }
  const animal = c.schemas.get("Animal");
  if (animal === undefined) {
    return 1;
  }
  const pet = jsonResolveRef(c.schemas, "#/components/schemas", animal,
    (s: Schema): string | null => s.ref);
  if (pet.ok) {
    const type = pet.value.type;
    if (type !== null) {
      console.log(type); // object
    }
  }
  return 0;
};
```

A ref is accepted only as the prefix, a `/` and one entry name, where `~1`
reads as `/` and `~0` as `~`. A ref is a URI fragment, so it is
percent-decoded first: `#/components/schemas/My%20Pet` names the entry
`My Pet`, and `%7E1` reads as `~1`, so as `/`. A `%2F` decodes to a `/`
between names, one level too deep. The decoded name must match a key
byte for byte. Every other ref answers an `Err` with its code, and nothing
outside the table is read:

| Code | The ref |
| --- | --- |
| `JSON_DECODE_REF_EXTERNAL` | does not start with `#`: another file or a URL, which is never fetched |
| `JSON_DECODE_REF_POINTER` | points elsewhere in the document or more than one level down, or holds a `%` without two hex digits, a NUL (raw or `%00`) or a bad `~` |
| `JSON_DECODE_REF_MISSING` | names an entry the table does not have |
| `JSON_DECODE_REF_CYCLE` | leads back to an entry the chain has already passed |
| `JSON_DECODE_REF_DEPTH` | has not ended after `JSON_REF_MAX_HOPS` (32) hops |

A pointer into a member of an entry, such as
`#/components/schemas/Pet/properties/name`, is not followed yet
([#3265](https://github.com/amritk/nish/issues/3265)). Neither is a ref to
another document: resolve those yourself, and use `jsonResolveRef` for the
refs inside one document.

## Tagged unions

A field, an array element or a whole document can be a
[discriminated union](../language/unions.md) of classes. On the wire it is the
variant's object with its tag key first, and the tag's value is the name of its
enum member, or the member's string when the tags come from a string enum
(`Circle = "circle"` writes `"circle"`); a variant's `tag` option writes another string (`tag: ""` is
the same as no `tag`), and `rename`
renames the tag key. Every variant must use the same key (NL2721) and a
different string (NL2720). A `tag` on a class no union holds does nothing, and
a JSON call on that class alone refuses its enum-member field.

`jsonDecode` fills the object you give it, but which variant a document holds
is only known once its tag is read, so a union is decoded with
`jsonDecodeUnion(d, prev)`, written with no type argument; `jsonDecode` refuses
a union (NL2719). It answers the object it decoded into: `prev`
itself when the tag matches, otherwise a new variant. On a failure it answers
`prev`, with the code in `d.failed`. That holds only at the top: a union field,
array element or `Map` value inside the document may already hold the new
variant, half read, so check `d.failed` before using anything it decoded. The tag may come anywhere in the object;
when it is not the first key the decoder reads ahead to find it. A tag that is
missing, not a string or no variant's is `JSON_DECODE_TAG`.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecodeUnion, jsonEncode } from "nish/json-typed";

enum Ev {
  Open,
  Close,
}

class Open {
  static readonly json = { rename: { kind: "type" }, tag: "open" };
  readonly kind: Ev.Open = Ev.Open;
  path: string = "";
}

class Close {
  static readonly json = { rename: { kind: "type" } };
  readonly kind: Ev.Close = Ev.Close;
  code: i32 = 0;
}

type Event = Open | Close;

const none = (): Event => new Close();

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"path":"/tmp/a","type":"open"}`);
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  const event = jsonDecodeUnion(d, none());
  if (d.failed !== 0) {
    return 1;
  }
  if (event.kind === Ev.Open) {
    console.log(event.path); // /tmp/a
  }
  const w = new JsonWriter(new Array<u8>(128), 0);
  jsonEncode(w, event);
  console.log(w.text()); // {"type":"open","path":"/tmp/a"}
  return 0;
};
```

A recursive union, such as an expression tree whose variants hold other
expressions, works too: each union gets one decoding and one encoding
function that every use calls. A `Map<string, Expr>` field holds a union as
its values, and each value is decoded and encoded through that same function.

## Values told apart by their JSON kind

Some formats put different kinds of value in one field with no tag at all. A
JSON Schema's `type` is `"string"` or `["string", "null"]`, and its
`additionalProperties` is `true` or a schema. Give each variant
`unwrap`, naming the one field it has besides its tag: the variant is then read
and written as that field's value alone, and the union's decoder picks the
variant from the value's first character, `"` for a string, `[` for an array,
`{` for an object, `t` or `f` for a `boolean`, and `-` or a digit for a number.
Each variant must be a different kind, and either every variant of a union is
unwrapped or none is. `null` is no variant's kind: make the field `| null`.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecodeUnion, jsonEncode } from "nish/json-typed";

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
  names: string[] = [];
}

type SchemaType = TypeOne | TypeMany;

const none = (): SchemaType => new TypeOne();

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`["string","null"]`);
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  const t = jsonDecodeUnion(d, none());
  if (d.failed !== 0) {
    return 1;
  }
  if (t.kind === TypeKind.Many) {
    console.log(t.names.length); // 2
  }
  const w = new JsonWriter(new Array<u8>(64), 0);
  jsonEncode(w, t);
  console.log(w.text()); // ["string","null"]
  return 0;
};
```

A value of a kind no variant takes is `JSON_DECODE_TYPE`.

## Any value: `JsonRaw`

A `JsonRaw` field takes any one JSON value, of any kind, and keeps it as the
text it was written in, like Go's `json.RawMessage`: use it for a schema's
`default`, `example`, `const` or `enum`. The value is still checked: malformed
text and anything past your `JsonLimits` fail the decode as they would
anywhere else. A repeated key inside it is kept, not refused. Read it with
`text()`, and parse that with `nish/json-value` when you need to look inside;
set it with `setBytes`, which answers whether the bytes are one JSON value.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonRaw, jsonDecode, jsonEncode } from "nish/json-typed";

class Property {
  static readonly json = { rename: { fallback: "default" } };
  name: string = "";
  fallback: JsonRaw = new JsonRaw();
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"name":"tags","default":["a", {"b": 1}]}`);
  const p = new Property();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), p);
  console.log(p.fallback.text()); // ["a", {"b": 1}]
  const w = new JsonWriter(new Array<u8>(128), 0);
  jsonEncode(w, p);
  console.log(w.text()); // {"name":"tags","default":["a", {"b": 1}]}
  return code;
};
```

## Keeping unknown keys: `rest`

A class refuses a key it does not declare, or skips it under `ignoreUnknown`.
A class can decide for itself, whatever the decoder says: `unknown: "ignore"`
in its `static readonly json` skips such a key and `unknown: "error"` refuses
it with `JSON_DECODE_UNKNOWN`. The option holds for that class's own
keys only: a class it nests keeps its own, or follows the decoder if it has
none.
Documents such as OpenAPI's are open-ended (an `info` object, vendor `x-*`
keys, keys from a newer version of the spec), and either way decoding then
encoding loses them. The option `rest: "extra"` names a
`Map<string, JsonRaw>` field that keeps them instead: every undeclared key,
with its value's text verbatim, in the order the document gives them.
Encoding writes them back after the declared fields.

<!-- nish:ok -->
```ts
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonRaw, jsonDecode, jsonEncode } from "nish/json-typed";

class Api {
  static readonly json = { rest: "extra" };
  openapi: string = "";
  extra: Map<string, JsonRaw>;

  constructor() {
    this.extra = new Map<string, JsonRaw>();
  }
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"info":{"title":"Pets"},"openapi":"3.1.0","x-logo":"pets.png"}`);
  const api = new Api();
  const code = jsonDecode(new JsonDecoder(body, 0, toI32(body.length), new JsonLimits()), api);
  console.log(`${api.extra.size} kept`); // 2 kept
  const w = new JsonWriter(new Array<u8>(128), 0);
  jsonEncode(w, api);
  console.log(w.text()); // {"openapi":"3.1.0","info":{"title":"Pets"},"x-logo":"pets.png"}
  return code;
};
```

The rest field is not a key itself, and decoding clears it first, so an
object decoded into again keeps only the new document's keys. A declared key
never lands there: a renamed field's key, an optional one, a union variant's
tag, and `$ref` under `ref: true`. A key given twice fails with
`JSON_DECODE_DUPLICATE`, and kept keys count against `maxMapKeys`. The field
may not be optional, renamed or a presence field, and an `unwrap` variant
cannot have one.

## Checking values as they are read: `constraints`

A type says a field is a string or an `i32`; a schema usually says more. The
option `constraints` maps a field to the JSON Schema keywords it must meet,
and the decoder checks each one right after it reads that field's value. A
value that breaks one fails the decode with `JSON_DECODE_CONSTRAINT`,
`errorAt` at the value's first byte (an array's `[`, a map's `{`), and the
keyword in `failedKeyword`, one of the `JSON_KEYWORD_*` constants.

<!-- nish:ok -->
```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Signup {
  static readonly json = {
    constraints: {
      name: { minLength: 2, maxLength: 20 },
      code: { pattern: "^[A-Z]{2}[0-9]+$" },
      age: { minimum: 13, maximum: 130 },
      tags: { maxItems: 3, uniqueItems: true },
    },
  };
  name: string = "";
  code: string = "";
  age: i32 = 0;
  tags: string[];

  constructor() {
    this.tags = [];
  }
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"name":"Ada","code":"QX42","age":12,"tags":["a"]}`);
  const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
  jsonDecode(d, new Signup());
  console.log(`${d.failed} ${d.errorAt} ${d.failedKeyword}`); // -27 34 1
  return 0;
};
```

The keywords are `minimum`, `maximum`, `exclusiveMinimum`,
`exclusiveMaximum` and `multipleOf` on a number; `minLength`, `maxLength`
(in code points), `pattern` and `format` on a string; `enum` and `const` on a
string or an integer; `minItems` and `maxItems` on an array, and
`uniqueItems` on an array of integers, strings or booleans; and `minProperties` and `maxProperties` on a `Map`. The compiler refuses a
keyword a field's type cannot take, a value of the wrong kind, a `minimum`
above its `maximum` (and the same for the lengths, item and property counts), a pattern `nish/regex` cannot compile and a format
`nish/json-format` does not know. `format` gives
[`nish/json-format`](standard-library.md#nishjson-format)'s answers, so
`hostname`, and the domain of an `email`, do not decode an
`xn--` label. `hostname` alone refuses a last label of only digits (`1.2.3.4`). A `NaN` fails every bound, a `null` in a
`| null` field is not checked, and the first failure in the document is the
one reported. A decoder compiles a pattern the first time it checks
it and keeps it, so for many inputs keep one decoder and `reset` it. A match
takes time linear in the string. `multipleOf` on an `f64`
or a `JsonNumber` divides the number's text digit by digit, and `1e1000000` is
nine bytes and a million digits, so `JsonLimits.maxMultipleOfSteps` bounds
[what one input can spend](#limits) on it. Encoding checks nothing, and a
field with no constraints gets no check: the checks live in
`nish/json-constraints`, which is linked only into a program whose classes
give `constraints`, and is never imported by hand.

## Taking what can be read: `coerce`

A decode is strict by default: the first value of the wrong type fails it.
`coerce: true` turns that around. A decode into the class always answers
`JSON_DECODE_OK` and leaves a correct instance. A value that converts
without loss is converted, and any other value is skipped and its field
takes its default. A `coerce` class is decoded with a `JsonCoerceDecoder`
and `jsonDecodeCoerce(d, out)`, which keep the repair state, so a strict
`JsonDecoder` carries none of it:

| The field | What converts |
| --- | --- |
| an integer type | a string holding a JSON number, and a number written with a fraction or exponent, when its value, read exactly from its text, is a whole number in the type's range: `"7"`, `7.0` and `1.5e1` convert, `7.5` does not |
| `f64` | a string holding a JSON number; a number past the double range, such as `1e999`, takes its default |
| `boolean` | `"true"` and `"false"`, and `1` and `0` written just so, as a number or in a string: `1.0`, `1e0` and `-0` take the default |
| `string` | a number, `true` or `false`, as the text it was written in |

The number grammar is JSON's, so `" 1"`, `"0x10"` and `"1e"` stay strings
and their field takes its default. A missing key takes its default too. A
repeated key of a class keeps its first value, one repeated in a `Map` stops
the reading there, and an unknown key is skipped, or kept when the class has
a [`rest`](#keeping-unknown-keys-rest) field. A `null`
in a field that is not `| null` takes its default, and so does a value that
breaks one of the class's `constraints`.

<!-- nish:ok -->
```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JsonCoerceDecoder, jsonDecodeCoerce, jsonPointerAt } from "nish/json-typed";

class Order {
  static readonly json = { coerce: true };
  id: i32 = -1;
  paid: boolean = false;
  note: string = "";
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const body = bytesOf(`{"id":"42","paid":"yes","note":7}`);
  const d = new JsonCoerceDecoder(body, 0, toI32(body.length), new JsonLimits());
  const o = new Order();
  jsonDecodeCoerce(d, o); // JSON_DECODE_OK
  console.log(`${o.id} ${o.paid} ${o.note}`); // 42 false 7
  for (let i: i32 = 0; i < d.repairCount && i < d.maxRepairs; i += 1) {
    const where = jsonPointerAt(body, 0, toI32(body.length), d.repairAt(i));
    console.log(`${where} ${d.repairCode(i)} ${d.repairAction(i)}`);
  }
  return 0;
};
```

That prints `/id -20 1`, `/paid -20 2` and `/note -20 1`. Each repair is
logged in the order the decode made it:

- `repairAt(i)` is where the value starts, or the object's `}` for a missing
  key;
- `repairCode(i)` says what was wrong, as one of the [codes](#error-codes)
  below. It is not always the code a strict decode of the same text gives;
- `repairKeyword(i)` is the constraint's `JSON_KEYWORD_*`, otherwise 0;
- `repairAction(i)` is `JSON_REPAIR_CONVERTED`, `JSON_REPAIR_DEFAULTED` or
  `JSON_REPAIR_DROPPED`.

`JSON_DECODE_RANGE` is a fraction, or a number outside the range, for an
integer or numeric enum field (`7.5` or `"7.5"`), and a number too large for an
`f64` (`1e999` or `"1e999"`). It is also a whole number written like `7.0`
without quotes, which an integer field converts to 7. `JSON_DECODE_TYPE` covers
a string that did convert, a whole number that is none of an enum's members, and
`2` for a `boolean`.

The log keeps the first `maxRepairs` entries, 16 unless set, and
`repairCount` counts them all, so a hostile body cannot grow it.
`jsonPointerAt` turns an offset into a JSON Pointer only when it is asked,
after the decode. `stopped` is the error that stopped the reading, such as a
body cut short; every field after that point takes its default. A stop is not
a repair, so `repairCount` can be 0 for a body that is not JSON at all.
`reason` and `errorAt` name the first problem of either kind: test
`d.reason === 0` to know that the whole body was read and nothing in it was
repaired. A skipped unknown key sets none of them. One that a
[`rest`](#keeping-unknown-keys-rest) field keeps can: given twice, it is a
repair with `JSON_DECODE_DUPLICATE`, and past `maxMapKeys` it stops the reading
with `JSON_DECODE_MAP_LIMIT`.

A field's default is its initializer, so the compiler refuses a scalar,
`string` or enum field of a `coerce` class that has none (NL2902). A class
field is reset in place, an array gets no elements, and a union must be
`| null`. Every class one decode reaches must be a `coerce` class, or none
of them may be (NL2903), and `jsonDecode` refuses a `coerce` class and
`jsonDecodeCoerce` a class without the option (NL2903).
`jsonDecodeUnion` does not coerce in this version.
A `coerce` class gives no `unknown`, and the option itself is `true` or
`false` (NL2901).

## Decoding into a table

`jsonDecodeTable` reads the same JSON with the same checks as `jsonDecode`, and
writes a `JsonTable<T>` instead of objects: one array of `i32` words, in which
a string read from the input is its place there. Use it for a
large document that another program will read a small part of, such as a page
that views it from JavaScript:

<!-- nish:ok -->
```ts
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed";

class Item {
  sku: string = "";
  count: i32 = 0;
}

class Order {
  id: string = "";
  items: Item[] = [];
}

const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const src = bytesOf(`{"id":"A7","items":[{"sku":"pen","count":3}]}`);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  const table = new JsonTable<Order>();
  const code = jsonDecodeTable(d, table);
  if (code !== JSON_DECODE_OK) {
    console.log(`error ${code} at ${d.errorAt}`);
    return 1;
  }
  console.log(`${table.used} words`);
  return 0;
};
```

The words are `table.words`, up to `table.used`, and their meaning is the
[JSON table format](https://github.com/amritk/nish/blob/main/docs/json-views.md). Nish has no reader for a table yet:
decode into objects with `jsonDecode` when this program uses the values.

- **The input stays part of the table.** A string read from it is an offset into
  `table.source`, so keep those bytes, unchanged, for as long as the table. A
  string that is its field's default is not in them: its slot holds a number and
  the length -1, or offset 0 and length 0 for the default `""` of a field that
  is not `| null`.
- **A `coerce` class** is decoded with `jsonDecodeTableCoerce(c, table)`, which
  repairs and logs what `jsonDecodeCoerce` does.
- **Memory.** `table.maxWords` is the most words a table may take. Set it
  before you decode a body you do not trust: past it the answer is
  `JSON_DECODE_TABLE_LIMIT`. While it runs, the decoder can use as many words
  again, and up to eight times as many more for a body that gives a map key
  twice or whose maps have more keys between them than `maxMapKeys`.
- **A table can be decoded into again**, and reuses its words.

The compiler refuses two kinds of table (NL2919):

- **A root that has no row**: a tagged union, a `JsonRaw` or a `JsonNumber`.
  Wrap the union in a class with one field.
- **An optional field whose default needs a constructor to run**: `new C(...)`
  with arguments, or `new C()` of a class the compiler cannot write down
  without running it. The error names the field or the constructor in the way.
  A constructor that assigns a number or calls a function is refused, and so are
  `n: i32 = LIMIT` and `d: D | null = new D()`. The usual fix is to leave the
  constructor out and start each field as a literal, `n: i32 = 7`.

## Limits

A body from the network is as large and as deep as its sender likes, so every
decode has a budget. Five are fields of the `JsonLimits` you hand the decoder,
and one is on the decoder itself (on `d.d` for a `JsonCoerceDecoder`):

| Limit | Default | What it bounds | Past it |
| --- | --- | --- | --- |
| `maxDepth` | 128 | objects and arrays open at once | `JSON_TOK_ERR_DEPTH` |
| `maxStringBytes` | 1,048,576 | the bytes of one string or key, escapes as written | `JSON_TOK_ERR_STRING_LIMIT` |
| `maxNumberBytes` | 256 | the bytes of one number | `JSON_TOK_ERR_NUMBER_LIMIT` |
| `maxTotalBytes` | 16,777,216 | the bytes of the whole input | `JSON_TOK_ERR_TOTAL_LIMIT` |
| `maxMultipleOfSteps` | 16,777,216 | the steps of division every `multipleOf` on an `f64` or a `JsonNumber` takes, over the whole input | `JSON_DECODE_CONSTRAINT` |
| `d.maxMapKeys` | 4,096 | the keys every `Map` takes, over the whole input | `JSON_DECODE_MAP_LIMIT` |

Set the `JsonLimits` fields before you make the decoder: it copies them, so a
change afterwards does nothing to it. A limit below zero counts as zero. The
last two budgets are shared by everything one input holds, and `d.reset`
starts both again.

- **Depth.** `maxDepth` is also how deep the decoder recurses, so keep it to a
  few thousand at most. The writer stops at 64 levels: classes, arrays and
  maps nested deeper than that decode, but `jsonEncode` fails on them with
  `JSON_WRITE_TOO_DEEP`. The text inside a `JsonRaw` does not count.
- **`multipleOf`.** Raise `maxMultipleOfSteps` for a large body of numbers
  with long exponents, and lower it to spend less on a hostile one.
- **Map keys.** Set `maxMapKeys` to `0` (or below) and no map may take a key at
  all: an empty map is then the only one accepted.

## Error codes

`jsonDecode` answers one of these and leaves it in `d.failed`.
`jsonDecodeUnion` answers the object, so read `d.failed` for its code.
`d.errorAt` is a byte offset into the array you handed the decoder:

| Code | Value | What raises it | `errorAt` |
| --- | --- | --- | --- |
| `JSON_DECODE_OK` | 0 | nothing: the value was read whole | -1 |
| `JSON_DECODE_TYPE` | -20 | a value of the wrong JSON type, `null` for a field that is not `\| null`, a top-level value that is not an object (for a union [told apart by JSON kind](#values-told-apart-by-their-json-kind), one of a kind no variant takes; for a class with `unwrap` decoded by itself, one that is not the value it unwraps), or a string or whole number that is none of an enum's members | the value |
| `JSON_DECODE_RANGE` | -21 | a number an integer or numeric enum field cannot hold: a fraction, an exponent, or one outside its range (for a `u64`, any with a minus sign, `-0` included) | the number |
| `JSON_DECODE_UNKNOWN` | -22 | a key the class has no field for, when `d.ignoreUnknown` is `false` or the class says `unknown: "error"`; never for a class with `unknown: "ignore"` or a [`rest`](#keeping-unknown-keys-rest) field | the key |
| `JSON_DECODE_DUPLICATE` | -23 | a key given twice, in an object or a `Map`; a skipped key, and the keys inside a `JsonRaw`, are not checked | the second key |
| `JSON_DECODE_MISSING` | -24 | an object without a key the class requires | the object's `}` |
| `JSON_DECODE_MAP_LIMIT` | -25 | more keys than `d.maxMapKeys`, over every map in the input | the first key past it |
| `JSON_DECODE_TAG` | -26 | a [tagged union](#tagged-unions)'s tag that is missing, is not a string, or names no variant; or, decoding one variant's class by itself, a tag that is not that variant's (one that is missing is `JSON_DECODE_MISSING` there) | the tag's value, or the object's `{` when it is missing |
| `JSON_DECODE_CONSTRAINT` | -27 | a value that breaks one of its field's [`constraints`](#checking-values-as-they-are-read-constraints); `d.failedKeyword` says which. Also a `multipleOf` that `maxMultipleOfSteps` left no steps to check | the value |
| `JSON_DECODE_TABLE_LIMIT` | -28 | a [table](#decoding-into-a-table) of more words than `maxWords`, or JSON too long for its offsets; `jsonDecodeTable` and `jsonDecodeTableCoerce` answer it over any other code, and `d.failed` does not hold it | wherever the decoding left it |
| `JSON_DECODE_REF_EXTERNAL` | -40 | a [`$ref`](#following-a-ref) that does not start with `#` | not set |
| `JSON_DECODE_REF_POINTER` | -41 | a `$ref` that does not name one entry of the table, or is badly escaped | not set |
| `JSON_DECODE_REF_MISSING` | -42 | a `$ref` to an entry the table does not have | not set |
| `JSON_DECODE_REF_CYCLE` | -43 | a chain of refs that comes back to an entry it passed | not set |
| `JSON_DECODE_REF_DEPTH` | -44 | a chain of refs that has not ended after `JSON_REF_MAX_HOPS` (32) hops | not set |

The five `JSON_DECODE_REF_*` codes are the `Err` of `jsonResolveRef`, which
reads no text, so they never appear in `d.failed` and have no offset.

Text that is not JSON, or that is past `maxDepth`, `maxStringBytes`,
`maxNumberBytes` or `maxTotalBytes`, gives the tokenizer's own code instead, one
of the `JSON_TOK_ERR_*` constants
[`nish/json-tokenizer`](standard-library.md#nishjson-tokenizer) exports, from
-1 to -13. A decode stops at the first problem it meets, so text that is not
JSON can still answer one of the codes above: `{"n":"x",}` read into a class
whose `n` is an `i32` is `JSON_DECODE_TYPE`, for the string that comes before
the stray comma. The tokenizer's codes are:

| Code | Value | What raises it |
| --- | --- | --- |
| `JSON_TOK_ERR_SYNTAX` | -1 | a byte that cannot stand where it stands |
| `JSON_TOK_ERR_TRUNCATED` | -2 | the input ends inside a value, or is empty |
| `JSON_TOK_ERR_TRAILING` | -3 | something after the value other than blanks |
| `JSON_TOK_ERR_UTF8` | -4 | a string that is not UTF-8 |
| `JSON_TOK_ERR_ESCAPE` | -5 | a backslash escape JSON does not have |
| `JSON_TOK_ERR_SURROGATE` | -6 | half of a `\u` surrogate pair |
| `JSON_TOK_ERR_CONTROL` | -7 | a raw control character in a string |
| `JSON_TOK_ERR_NUMBER` | -8 | a number without a digit it needs, such as `1.` or `1e` before a `,`, or `-Infinity`; cut off by the end of the input, it is `JSON_TOK_ERR_TRUNCATED` |
| `JSON_TOK_ERR_DEPTH` | -9 | `maxDepth` |
| `JSON_TOK_ERR_STRING_LIMIT` | -10 | `maxStringBytes` |
| `JSON_TOK_ERR_NUMBER_LIMIT` | -11 | `maxNumberBytes` |
| `JSON_TOK_ERR_TOTAL_LIMIT` | -12 | `maxTotalBytes` |
| `JSON_TOK_ERR_WINDOW` | -13 | an offset and a length that are not inside the array |

A [`coerce`](#taking-what-can-be-read-coerce) decode answers
`JSON_DECODE_OK` whatever it read, and the first problem's code is in
`d.reason`:

- a repair gives `JSON_DECODE_TYPE`, `JSON_DECODE_RANGE`,
  `JSON_DECODE_DUPLICATE`, `JSON_DECODE_MISSING`, `JSON_DECODE_TAG` or
  `JSON_DECODE_CONSTRAINT`, and the reading goes on;
- `JSON_DECODE_MAP_LIMIT`, every `JSON_TOK_ERR_*` code, and
  `JSON_DECODE_DUPLICATE` for a key repeated in a `Map` stop the reading, so
  the code is in `d.stopped` too;
- `JSON_DECODE_UNKNOWN` does not appear, because an unknown key is skipped or
  kept by a `rest` field. A kept one that is repeated is a repair with
  `JSON_DECODE_DUPLICATE`, not a stop.

## The helpers behind `jsonEncode`

`nish/json-typed` also exports `jsonEncodeI32Array` and its siblings for the
other element types, `jsonEncodeStringOrNull`, `jsonEncodeU64`,
`jsonEncodeNumber` and `jsonEncodeRaw`. They are the helpers the code written
for `jsonEncode` calls, not an API for your program: call `jsonEncode` on a
class, or use a [`JsonWriter`](standard-library.md#nishjson) to write JSON by
hand.

## Under Node

`jsonDecode`, `jsonDecodeCoerce`, `jsonDecodeUnion`, `jsonDecodeTable`,
`jsonDecodeTableCoerce` and `jsonEncode` need the compiler: under Node, where
the types are erased, they end the program with an error. The rules in full are in
[Typed JSON](../../reference/language/builtins.md#typed-json-nishjson-typed).
