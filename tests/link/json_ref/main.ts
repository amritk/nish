// Typed JSON's `ref` option: an OpenAPI document's `$ref`s are read into a
// field and followed with `jsonResolveRef` through `components.schemas`. A
// chain is followed to its end and answers the table's own object; a loop, a
// ref to another document, a pointer that is not one entry name, a missing
// name and a chain past `JSON_REF_MAX_HOPS` each answer their code. A
// percent-escaped ref is decoded before its `~` is, and a bad escape or a NUL
// is a bad pointer. A class without the option still refuses `$ref` as an
// unknown key.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import {
  JSON_DECODE_DUPLICATE,
  JSON_DECODE_OK,
  JSON_DECODE_REF_CYCLE,
  JSON_DECODE_REF_DEPTH,
  JSON_DECODE_REF_EXTERNAL,
  JSON_DECODE_REF_MISSING,
  JSON_DECODE_REF_POINTER,
  JSON_DECODE_UNKNOWN,
  JSON_REF_MAX_HOPS,
  JsonDecoder,
  jsonDecode,
  jsonEncode,
  jsonResolveRef,
} from "nish/json-typed";
import { Suite } from "nish/testing";

/** An OpenAPI schema object, as far as this test reads one. */
export class Schema {
  static readonly json = { ref: true, optional: ["type", "properties", "items"] };
  ref: string | null = null;
  type: string | null = null;
  properties: Map<string, Schema> | null = null;
  items: Schema | null = null;
}

export class Components {
  schemas: Map<string, Schema>;

  constructor() {
    this.schemas = new Map<string, Schema>();
  }
}

export class Api {
  openapi: string = "";
  components: Components;

  constructor() {
    this.components = new Components();
  }
}

/** The same shape with no `ref` option: `$ref` is a key like any other. */
export class Plain {
  static readonly json = { optional: ["type"] };
  type: string | null = null;
}

const BASE: string = "#/components/schemas";
const refOf = (s: Schema): string | null => s.ref;

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decode = <T>(text: string, out: T): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecode(d, out);
  return d.failed;
};

const encode = <T>(value: T): string => {
  const w = new JsonWriter(new Array<u8>(1024), 0);
  jsonEncode(w, value);
  return w.text();
};

const DOC: string =
  `{"openapi":"3.1.0","components":{"schemas":{` +
  `"Pet":{"type":"object","properties":{"owner":{"$ref":"#/components/schemas/Owner"},` +
  `"tag":{"$ref":"#/components/schemas/Tag"},"kids":{"type":"array","items":{"$ref":"#/components/schemas/Pet"}}}},` +
  `"Owner":{"type":"object"},` +
  `"Tag":{"$ref":"#/components/schemas/Label"},` +
  `"Label":{"type":"string"},` +
  `"Loop1":{"$ref":"#/components/schemas/Loop2"},` +
  `"Loop2":{"$ref":"#/components/schemas/Loop1"},` +
  `"Self":{"$ref":"#/components/schemas/Self"},` +
  `"Remote":{"$ref":"https://example.com/pet.json#/components/schemas/Pet"},` +
  `"File":{"$ref":"other.yaml#/components/schemas/Pet"},` +
  `"Empty":{"$ref":""},` +
  `"Deep":{"$ref":"#/components/schemas/a/b"},` +
  `"Elsewhere":{"$ref":"#/paths/~1pets"},` +
  `"Bare":{"$ref":"#/components/schemas"},` +
  `"Prefix":{"$ref":"#/components/schemasPet"},` +
  `"Typo":{"$ref":"#/components/schemes/Pet"},` +
  `"Pct":{"$ref":"#/components/schemas/My%20Pet"},` +
  `"My Pet":{"type":"spaced"},` +
  `"PctTilde1":{"$ref":"#/components/schemas/a%7E1b"},` +
  `"PctTilde0":{"$ref":"#/components/schemas/c%7e0d"},` +
  `"PctSlash":{"$ref":"#/components/schemas/a%2Fb"},` +
  `"PctBase":{"$ref":"#%2Fcomponents%2Fschemas%2FOwner"},` +
  `"PctPct":{"$ref":"#/components/schemas/100%25"},` +
  `"100%":{"type":"percent"},` +
  `"100%25":{"type":"undecoded"},` +
  `"PctUtf8":{"$ref":"#/components/schemas/caf%C3%A9"},` +
  `"café":{"type":"accented"},` +
  `"PctBadUtf8":{"$ref":"#/components/schemas/caf%E9"},` +
  `"PctNul":{"$ref":"#/components/schemas/a%00b"},` +
  `"RawNul":{"$ref":"#/components/schemas/a\\u0000b"},` +
  `"a\\u0000b":{"type":"nul"},` +
  `"PctHex":{"$ref":"#/components/schemas/My%zzPet"},` +
  `"PctHex2":{"$ref":"#/components/schemas/My%2gPet"},` +
  `"PctShort":{"$ref":"#/components/schemas/My%2"},` +
  `"PctEnd":{"$ref":"#/components/schemas/My%"},` +
  `"PctHash":{"$ref":"%23/components/schemas/Owner"},` +
  `"BadTilde":{"$ref":"#/components/schemas/a~2b"},` +
  `"EndTilde":{"$ref":"#/components/schemas/a~"},` +
  `"Gone":{"$ref":"#/components/schemas/Nope"},` +
  `"a/b":{"type":"integer"},` +
  `"Slashed":{"$ref":"#/components/schemas/a~1b"},` +
  `"c~d":{"type":"boolean"},` +
  `"Tilded":{"$ref":"#/components/schemas/c~0d"},` +
  `"Both":{"$ref":"#/components/schemas/Owner","type":"kept"}` +
  `}}}`;

/** `n` schemas `C0` to `C<n-1>`, each a ref to the next, and `C<n>` the end of the chain. */
const chain = (n: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(`"C${i}":{"$ref":"#/components/schemas/C${i + 1}"}`);
  }
  parts.push(`"C${n}":{"type":"end"}`);
  return `{"openapi":"3.1.0","components":{"schemas":{${parts.join(",")}}}}`;
};

/** `n` schemas in one loop: `L0` to `L<n-1>`, and the last a ref back to `L0`. */
const ring = (n: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(`"L${i}":{"$ref":"#/components/schemas/L${i + 1 < n ? i + 1 : 0}"}`);
  }
  return `{"openapi":"3.1.0","components":{"schemas":{${parts.join(",")}}}}`;
};

/** `s`'s text, or `"null"`. */
const text = (s: string | null): string => (s === null ? "null" : s);

/** The entry `name` of `props`, or `null`. */
const entry = (props: Map<string, Schema> | null, name: string): Schema | null => {
  if (props === null) {
    return null;
  }
  const s = props.get(name);
  return s === undefined ? null : s;
};

/** The code `name`'s ref answers, or `JSON_DECODE_OK`. */
const codeOf = (table: Map<string, Schema>, name: string): i32 => {
  const s = table.get(name);
  if (s === undefined) {
    return 1;
  }
  const r = jsonResolveRef(table, BASE, s, refOf);
  return r.ok ? JSON_DECODE_OK : r.error;
};

/** The `type` the chain from `name` ends at, or `"?"`. */
const typeOf = (table: Map<string, Schema>, name: string): string => {
  const s = table.get(name);
  if (s === undefined) {
    return "?";
  }
  const r = jsonResolveRef(table, BASE, s, refOf);
  if (!r.ok) {
    return "?";
  }
  const ty = r.value.type;
  return ty === null ? "null" : ty;
};

export const main = (): i32 => {
  const t = new Suite("json_ref");

  const api = new Api();
  t.eqI32("decode: the document decodes", decode(DOC, api), JSON_DECODE_OK);
  const schemas = api.components.schemas;

  const pet = schemas.get("Pet");
  const owner = schemas.get("Owner");
  t.ok("decode: a schema with no `$ref` holds null", pet !== undefined && pet.ref === null);
  if (pet !== undefined && owner !== undefined) {
    const props = pet.properties;
    const field = entry(props, "owner");
    t.eqStr("decode: a field's `$ref` is kept as text", field === null ? "?" : text(field.ref), "#/components/schemas/Owner");
    if (field !== null) {
      const r = jsonResolveRef(schemas, BASE, field, refOf);
      t.ok("resolve: a ref answers the table's own object, not a copy", r.ok && r.value === owner);
    }
    const kids = entry(props, "kids");
    const items: Schema | null = kids === null ? null : kids.items;
    if (items !== null) {
      const r = jsonResolveRef(schemas, BASE, items, refOf);
      t.ok("resolve: a ref back to the schema that holds it is no loop", r.ok && r.value === pet);
    } else {
      t.ok("resolve: a ref back to the schema that holds it is no loop", false);
    }
    const self = jsonResolveRef(schemas, BASE, pet, refOf);
    t.ok("resolve: a value with no ref is its own answer", self.ok && self.value === pet);
  } else {
    t.ok("decode: Pet and Owner are in the table", false);
  }

  t.eqStr("resolve: a chain is followed to its end", typeOf(schemas, "Tag"), "string");
  t.eqStr("resolve: `~1` names an entry with a `/`", typeOf(schemas, "Slashed"), "integer");
  t.eqStr("resolve: `~0` names an entry with a `~`", typeOf(schemas, "Tilded"), "boolean");
  t.eqStr("resolve: a sibling of `$ref` is decoded, and the target answers", typeOf(schemas, "Both"), "object");
  const both = schemas.get("Both");
  t.eqStr("decode: a sibling of `$ref` is kept", both === undefined ? "?" : text(both.type), "kept");

  t.eqI32("cycle: two schemas that name each other", codeOf(schemas, "Loop1"), JSON_DECODE_REF_CYCLE);
  t.eqI32("cycle: a schema that names itself", codeOf(schemas, "Self"), JSON_DECODE_REF_CYCLE);
  t.eqI32("external: a URL is refused, never fetched", codeOf(schemas, "Remote"), JSON_DECODE_REF_EXTERNAL);
  t.eqI32("external: a file is refused, never read", codeOf(schemas, "File"), JSON_DECODE_REF_EXTERNAL);
  t.eqI32("external: an empty ref", codeOf(schemas, "Empty"), JSON_DECODE_REF_EXTERNAL);
  t.eqI32("pointer: two levels below the table", codeOf(schemas, "Deep"), JSON_DECODE_REF_POINTER);
  t.eqI32("pointer: elsewhere in the document", codeOf(schemas, "Elsewhere"), JSON_DECODE_REF_POINTER);
  t.eqI32("pointer: the table itself", codeOf(schemas, "Bare"), JSON_DECODE_REF_POINTER);
  t.eqI32("pointer: the table's name run into an entry's", codeOf(schemas, "Prefix"), JSON_DECODE_REF_POINTER);
  t.eqI32("pointer: another table of the same length", codeOf(schemas, "Typo"), JSON_DECODE_REF_POINTER);
  t.eqStr("percent: `%20` reads as a space", typeOf(schemas, "Pct"), "spaced");
  t.eqStr("percent: `%7E1` reads as `~1`, so as `/`", typeOf(schemas, "PctTilde1"), "integer");
  t.eqStr("percent: a lower-case `%7e0` reads as `~0`, so as `~`", typeOf(schemas, "PctTilde0"), "boolean");
  t.eqStr("percent: escapes in the table's prefix decode too", typeOf(schemas, "PctBase"), "object");
  t.eqStr("percent: `%25` is a `%` in the name, decoded once", typeOf(schemas, "PctPct"), "percent");
  t.eqStr("percent: UTF-8 escapes name a non-ASCII entry", typeOf(schemas, "PctUtf8"), "accented");
  const spaced = schemas.get("My Pet");
  const pct = schemas.get("Pct");
  if (spaced !== undefined && pct !== undefined) {
    const r = jsonResolveRef(schemas, BASE, pct, refOf);
    t.ok("percent: a decoded ref answers the table's own object", r.ok && r.value === spaced);
  } else {
    t.ok("percent: a decoded ref answers the table's own object", false);
  }
  t.eqI32("percent: `%2F` is a `/` between tokens, one level too deep", codeOf(schemas, "PctSlash"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: `%00` is refused", codeOf(schemas, "PctNul"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: a raw NUL is refused", codeOf(schemas, "RawNul"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: a `%` before a byte that is not hex", codeOf(schemas, "PctHex"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: a `%` whose second byte is not hex", codeOf(schemas, "PctHex2"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: a `%` and one hex digit at the end", codeOf(schemas, "PctShort"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: a `%` at the end", codeOf(schemas, "PctEnd"), JSON_DECODE_REF_POINTER);
  t.eqI32("percent: an escape that is not UTF-8 names no key", codeOf(schemas, "PctBadUtf8"), JSON_DECODE_REF_MISSING);
  t.eqI32("percent: `%23` is not a fragment's `#`", codeOf(schemas, "PctHash"), JSON_DECODE_REF_EXTERNAL);
  t.eqI32("pointer: a `~` that is not `~0` or `~1`", codeOf(schemas, "BadTilde"), JSON_DECODE_REF_POINTER);
  t.eqI32("pointer: a `~` at the end", codeOf(schemas, "EndTilde"), JSON_DECODE_REF_POINTER);
  t.eqI32("missing: a name the table lacks", codeOf(schemas, "Gone"), JSON_DECODE_REF_MISSING);

  const atCap = new Api();
  t.eqI32("depth: a chain of JSON_REF_MAX_HOPS refs decodes", decode(chain(JSON_REF_MAX_HOPS), atCap), JSON_DECODE_OK);
  t.eqStr("depth: a chain of JSON_REF_MAX_HOPS refs is followed", typeOf(atCap.components.schemas, "C0"), "end");
  const past = new Api();
  t.eqI32("depth: one more ref decodes", decode(chain(JSON_REF_MAX_HOPS + 1), past), JSON_DECODE_OK);
  t.eqI32("depth: one more ref is refused", codeOf(past.components.schemas, "C0"), JSON_DECODE_REF_DEPTH);
  const big = new Api();
  t.eqI32("depth: a loop longer than the cap decodes", decode(ring(JSON_REF_MAX_HOPS + 8), big), JSON_DECODE_OK);
  t.eqI32("depth: a loop longer than the cap ends at the cap", codeOf(big.components.schemas, "L0"), JSON_DECODE_REF_DEPTH);
  const small = new Api();
  // The value a chain starts from has no name, so a loop through it shows as
  // one when the chain names its second entry again: a loop one shorter than
  // the cap does so on the cap's last hop.
  t.eqI32("cycle: a loop one shorter than the cap decodes", decode(ring(JSON_REF_MAX_HOPS - 1), small), JSON_DECODE_OK);
  t.eqI32("cycle: a loop one shorter than the cap is a loop", codeOf(small.components.schemas, "L0"), JSON_DECODE_REF_CYCLE);

  const one = new Schema();
  t.eqI32("decode: `$ref` twice is a duplicate", decode(`{"$ref":"#/a","$ref":"#/b"}`, one), JSON_DECODE_DUPLICATE);
  const unchanged = new Schema();
  t.eqI32("decode: a key `ref` is unknown", decode(`{"ref":"#/a"}`, unchanged), JSON_DECODE_UNKNOWN);
  t.eqI32("off: a class without the option refuses `$ref` as unknown", decode(`{"$ref":"#/a"}`, new Plain()), JSON_DECODE_UNKNOWN);

  const out = new Schema();
  out.ref = "#/components/schemas/Pet";
  t.eqStr("encode: writes the field under `$ref`", encode(out), `{"$ref":"#/components/schemas/Pet","type":null,"properties":null,"items":null}`);
  const back = new Schema();
  t.eqI32("encode: what it writes decodes", decode(encode(out), back), JSON_DECODE_OK);
  t.eqStr("encode: and holds the same ref", text(back.ref), "#/components/schemas/Pet");

  return t.done();
};
