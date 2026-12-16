// Typed JSON's `rest` option: a class names a `Map<string, JsonRaw>` field
// that keeps every key it does not declare, verbatim and in document order,
// and encoding writes them back after the declared fields. An OpenAPI
// document's `info` and `x-*` keys survive decode then encode. The rest
// field is filled whatever `ignoreUnknown` says; a renamed field's wire key,
// an optional key, a union's tag and `$ref` under `ref: true` are declared
// and never kept there; a repeated kept key, a kept key past `maxMapKeys`
// and a rest key that repeats a declared one on encoding are refused.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import {
  JSON_DECODE_DUPLICATE,
  JSON_DECODE_MAP_LIMIT,
  JSON_DECODE_OK,
  JSON_DECODE_UNKNOWN,
  JsonDecoder,
  JsonRaw,
  jsonDecode,
  jsonDecodeUnion,
  jsonEncode,
} from "nish/json-typed";
import { Suite } from "nish/testing";

/** A nested class with no rest field: it still refuses an unknown key. */
export class Contact {
  name: string = "";
}

/** The top of an OpenAPI document, as far as this test reads one. */
export class Api {
  static readonly json = { rest: "extra", optional: ["contact"] };
  openapi: string = "";
  paths: Map<string, JsonRaw>;
  contact: Contact | null = null;
  extra: Map<string, JsonRaw>;

  constructor() {
    this.paths = new Map<string, JsonRaw>();
    this.extra = new Map<string, JsonRaw>();
  }
}

/** A renamed field: its wire key is declared, its own name is not. */
export class Renamed {
  static readonly json = { rename: { version: "v" }, rest: "more" };
  version: i32 = 0;
  more: Map<string, JsonRaw>;

  constructor() {
    this.more = new Map<string, JsonRaw>();
  }
}

/** `$ref` is a declared key under `ref: true`, and kept otherwise. */
export class Schema {
  static readonly json = { ref: true, rest: "extra", optional: ["type"] };
  ref: string | null = null;
  type: string | null = null;
  extra: Map<string, JsonRaw>;

  constructor() {
    this.extra = new Map<string, JsonRaw>();
  }
}

export class Loose {
  static readonly json = { rest: "extra" };
  extra: Map<string, JsonRaw>;

  constructor() {
    this.extra = new Map<string, JsonRaw>();
  }
}

enum Kind {
  Path,
  Query,
}

export class PathParam {
  static readonly json = { tag: "path", rest: "extra" };
  readonly kind: Kind.Path = Kind.Path;
  name: string = "";
  extra: Map<string, JsonRaw>;

  constructor() {
    this.extra = new Map<string, JsonRaw>();
  }
}

export class QueryParam {
  static readonly json = { tag: "query" };
  readonly kind: Kind.Query = Kind.Query;
  name: string = "";
}

type Param = PathParam | QueryParam;

/** A union's previous value, which the decoder reuses when the variant matches. */
const queryParam = (): Param => new QueryParam();

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decoder = (text: string): JsonDecoder => {
  const src = bytes(text);
  return new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
};

const decode = <T>(text: string, out: T): i32 => {
  const d = decoder(text);
  jsonDecode(d, out);
  return d.failed;
};

const encode = <T>(value: T): string => {
  const w = new JsonWriter(new Array<u8>(1024), 0);
  jsonEncode(w, value);
  return w.text();
};

/** Whether the rest field holds these keys and texts, in order, as `k=v;` each. */
const restIs = (m: Map<string, JsonRaw>, expected: string): boolean => {
  const parts: string[] = [];
  for (const k of m.keys()) {
    const r: JsonRaw | undefined = m.get(k);
    parts.push(`${k}=${r === undefined ? "?" : r.text()};`);
  }
  return parts.join("") === expected;
};

/** Checks the rest field against `restIs`. */
const eqRest = (t: Suite, name: string, m: Map<string, JsonRaw>, expected: string): boolean =>
  t.ok(name, restIs(m, expected));

const raw = (text: string): JsonRaw => {
  const r = new JsonRaw();
  const src = bytes(text);
  r.setBytes(src, 0, toI32(src.length));
  return r;
};

const DOC: string =
  `{"openapi":"3.1.0",` +
  `"info":{"title":"Pets", "version":"1.0.0"},` +
  `"x-logo":{"url":"https://example.com/logo.png"},` +
  `"paths":{"/pets":{"get":{}}},` +
  `"x-tags":[1, 2, "three"],` +
  `"jsonSchemaDialect":"https://spec.openapis.org/oas/3.1/dialect/base"}`;

export const main = (): i32 => {
  const t = new Suite("json_rest");

  // An OpenAPI document: `info` and `x-*` keys go to `extra`, in order.
  const api = new Api();
  t.eqI32("decode: the document decodes", decode(DOC, api), JSON_DECODE_OK);
  t.eqStr("decode: declared fields are read", api.openapi, "3.1.0");
  eqRest(t, "decode: every other key is kept verbatim, in document order", api.extra,
    `info={"title":"Pets", "version":"1.0.0"};x-logo={"url":"https://example.com/logo.png"};` +
      `x-tags=[1, 2, "three"];jsonSchemaDialect="https://spec.openapis.org/oas/3.1/dialect/base";`
  );
  const out = encode(api);
  t.eqStr(
    "encode: declared fields first, then the kept keys",
    out,
    `{"openapi":"3.1.0","paths":{"/pets":{"get":{}}},"contact":null,` +
      `"info":{"title":"Pets", "version":"1.0.0"},"x-logo":{"url":"https://example.com/logo.png"},` +
      `"x-tags":[1, 2, "three"],"jsonSchemaDialect":"https://spec.openapis.org/oas/3.1/dialect/base"}`
  );
  const again = new Api();
  t.eqI32("round trip: what it writes decodes", decode(out, again), JSON_DECODE_OK);
  t.eqStr("round trip: and writes the same text", encode(again), out);

  // Decoding into a reused object keeps only this document's keys.
  t.eqI32("reuse: a second document decodes", decode(`{"openapi":"3.0.3","paths":{},"x-new":true}`, api), JSON_DECODE_OK);
  eqRest(t, "reuse: the first document's keys are gone", api.extra, "x-new=true;");

  // `ignoreUnknown` changes nothing for a class with a rest field, and a
  // nested class without one keeps its own rule.
  const d = decoder(`{"openapi":"3","paths":{},"x-a":1,"contact":{"name":"n","x-b":2}}`);
  d.ignoreUnknown = true;
  const loose = new Api();
  jsonDecode(d, loose);
  t.eqI32("ignoreUnknown: decodes", d.failed, JSON_DECODE_OK);
  eqRest(t, "ignoreUnknown: the rest field still keeps its keys", loose.extra, "x-a=1;");
  t.eqI32(
    "nested: a class without a rest field refuses an unknown key",
    decode(`{"openapi":"3","paths":{},"contact":{"name":"n","x-b":2}}`, new Api()),
    JSON_DECODE_UNKNOWN
  );

  // An optional field's key is declared, given or not.
  const opt = new Api();
  t.eqI32("optional: given, decodes", decode(`{"openapi":"3","paths":{},"contact":{"name":"n"}}`, opt), JSON_DECODE_OK);
  eqRest(t, "optional: its key is not kept", opt.extra, "");

  // A renamed field's wire key is declared; its source name is not.
  const ren = new Renamed();
  t.eqI32("rename: decodes", decode(`{"version":2,"v":1}`, ren), JSON_DECODE_OK);
  t.eqI32("rename: the wire key is the field", ren.version, 1);
  eqRest(t, "rename: the field's own name is kept", ren.more, "version=2;");
  t.eqStr("rename: and written after the field", encode(ren), `{"v":1,"version":2}`);

  // `$ref` is declared under `ref: true`, and kept by a class without it.
  const s = new Schema();
  t.eqI32("ref: decodes", decode(`{"$ref":"#/a","x-r":0}`, s), JSON_DECODE_OK);
  eqRest(t, "ref: `$ref` is the field, not a kept key", s.extra, "x-r=0;");
  const l = new Loose();
  t.eqI32("ref off: decodes", decode(`{"$ref":"#/a","x":{}}`, l), JSON_DECODE_OK);
  eqRest(t, "ref off: `$ref` is kept", l.extra, `$ref="#/a";x={};`);

  // A union's tag is declared, wherever it sits; keys before it are kept.
  const pd = decoder(`{"x-a":1,"name":"id","kind":"path","x-b":[]}`);
  const p: Param = jsonDecodeUnion(pd, queryParam());
  t.eqI32("tag: a late tag decodes", pd.failed, JSON_DECODE_OK);
  if (p.kind === Kind.Path) {
    eqRest(t, "tag: keys before and after the tag are kept, not the tag", p.extra, "x-a=1;x-b=[];");
    t.eqStr("tag: written after the tag and the fields", encode(p), `{"kind":"path","name":"id","x-a":1,"x-b":[]}`);
  } else {
    t.ok("tag: the variant is PathParam", false);
  }

  // Refusals.
  t.eqI32("duplicate: a kept key given twice is refused", decode(`{"x":1,"x":2}`, new Loose()), JSON_DECODE_DUPLICATE);
  t.eqI32("duplicate: a declared key given twice still is", decode(`{"v":1,"v":2}`, new Renamed()), JSON_DECODE_DUPLICATE);
  const few = decoder(`{"a":1,"b":2,"c":3}`);
  few.maxMapKeys = 2;
  jsonDecode(few, new Loose());
  t.eqI32("maxMapKeys: kept keys count against it", few.failed, JSON_DECODE_MAP_LIMIT);
  const two = decoder(`{"a":1,"b":2}`);
  two.maxMapKeys = 2;
  jsonDecode(two, new Loose());
  t.eqI32("maxMapKeys: up to it decodes", two.failed, JSON_DECODE_OK);
  t.eqI32("bad value: a malformed kept value fails the decoding", decode(`{"a":[1,}`, new Loose()) === JSON_DECODE_OK ? 1 : 0, 0);

  // A kept key that repeats a declared one is written twice, and refused.
  const clash = new Renamed();
  clash.more.set("v", raw("7"));
  const twice = encode(clash);
  t.eqStr("encode: a kept key equal to a declared one is written twice", twice, `{"v":0,"v":7}`);
  t.eqI32("encode: and the result does not decode", decode(twice, new Renamed()), JSON_DECODE_DUPLICATE);

  return t.done();
};
