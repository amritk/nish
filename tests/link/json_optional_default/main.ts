// Typed JSON's optional fields with a constructor-assigned default, and the
// per-class `unknown` option. A field with no initializer is optional when
// its constructor assigns it `[]`, `new Map()`, `new C()` or
// `new JsonNumber()` once; a missing key resets the object in place to what
// a new one holds, so a decoder reused across inputs answers for each input
// alone. `unknown: "ignore"` or `"error"` decides an unknown key for its
// class whatever the decoder's `ignoreUnknown` says.
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JSON_DECODE_UNKNOWN, JsonDecoder, JsonNumber, jsonDecode } from "nish/json-typed";
import { Suite } from "nish/testing";

/** A nested default: its own literal initializers and a `[]` its constructor assigns. */
export class Inner {
  n: i32 = 7;
  s: string = "s";
  xs: i32[];

  constructor() {
    this.xs = [];
  }
}

/** Every kind of constructor default, optional. */
export class Opt {
  static readonly json = { optional: ["xs", "names", "map", "inner", "num"] };
  id: i32 = 0;
  xs: i32[];
  names: string[];
  map: Map<string, i32>;
  inner: Inner;
  num: JsonNumber;

  constructor() {
    this.xs = [];
    this.names = [];
    this.map = new Map<string, i32>();
    this.inner = new Inner();
    this.num = new JsonNumber();
  }
}

/** No `unknown` option: an unknown key here is the decoder's to decide. */
export class Plain {
  a: i32 = 0;
}

/** An unknown key is an error here, whatever the decoder says. */
export class Strict {
  static readonly json = { unknown: "error", optional: ["plain"] };
  a: i32 = 0;
  plain: Plain = new Plain();
}

/** An unknown key is stepped over here, whatever the decoder says. */
export class Loose {
  static readonly json = { unknown: "ignore", optional: ["plain"] };
  a: i32 = 0;
  inner: Strict = new Strict();
  plain: Plain = new Plain();
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decode = <T>(text: string, out: T, ignore: boolean): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  d.ignoreUnknown = ignore;
  jsonDecode(d, out);
  return d.failed;
};

const FULL: string =
  `{"id":1,"xs":[1,2,3],"names":["a","b"],"map":{"k":1,"j":2},` +
  `"inner":{"n":9,"s":"t","xs":[4]},"num":12345678901234567890123}`;

export const main = (): i32 => {
  const t = new Suite("json_optional_default");

  const o = new Opt();
  t.eqI32("full: decodes", decode(FULL, o, false), JSON_DECODE_OK);
  t.ok("full: each field holds the input's value",
    o.xs.length === 3 && o.names.length === 2 && o.map.size === 2 && o.inner.n === 9 && o.inner.xs.length === 1);
  t.eqStr("full: the number holds its text", o.num.text(), "12345678901234567890123");

  const empty = new Opt();
  t.eqI32("new: decodes only the required key", decode(`{"id":0}`, empty, false), JSON_DECODE_OK);
  t.ok("new: each field holds its default",
    empty.xs.length === 0 && empty.names.length === 0 && empty.map.size === 0 &&
    empty.inner.n === 7 && empty.inner.s === "s" && empty.inner.xs.length === 0);
  t.eqStr("new: the number holds 0", empty.num.text(), "0");

  // The same object decoded again: every missing key resets its field.
  const kept = o.xs;
  t.eqI32("again: decodes only the required key", decode(`{"id":2}`, o, false), JSON_DECODE_OK);
  t.eqI32("again: the array is empty", toI32(o.xs.length), 0);
  t.eqI32("again: the string array is empty", toI32(o.names.length), 0);
  t.eqI32("again: the map is empty", toI32(o.map.size), 0);
  t.eqStr("again: the nested object holds a new one's literals", `${o.inner.n} ${o.inner.s}`, "7 s");
  t.eqI32("again: and its array is empty", toI32(o.inner.xs.length), 0);
  t.eqStr("again: the number holds 0", o.num.text(), "0");
  t.ok("again: the reset is in place, so a kept reference sees it", kept === o.xs && kept.length === 0);

  // A key given resets nothing else, and a longer number reuses nothing it must not.
  t.eqI32("partial: decodes", decode(`{"id":3,"xs":[5],"num":-1.5e3}`, o, false), JSON_DECODE_OK);
  t.ok("partial: the given keys hold the input", o.xs.length === 1 && o.xs[0] === 5);
  t.eqStr("partial: the number holds its text", o.num.text(), "-1.5e3");

  // Two values share one nested object: a missing key in either resets it.
  const other = new Opt();
  other.inner = o.inner;
  o.inner.n = 9;
  t.eqI32("shared: decodes only the required key", decode(`{"id":4}`, other, false), JSON_DECODE_OK);
  t.eqI32("shared: a reset reaches the other value's field", o.inner.n, 7);

  t.eqI32("error: an unknown key is an error when the decoder ignores them",
    decode(`{"a":1,"b":2}`, new Strict(), true), JSON_DECODE_UNKNOWN);
  t.eqI32("error: a known key decodes", decode(`{"a":1}`, new Strict(), true), JSON_DECODE_OK);
  const loose = new Loose();
  t.eqI32("ignore: an unknown key is stepped over when the decoder refuses them",
    decode(`{"b":{"c":[1]},"a":3,"inner":{"a":4}}`, loose, false), JSON_DECODE_OK);
  t.eqI32("ignore: the known key decodes", loose.a, 3);
  t.eqI32("ignore: a nested class keeps its own policy",
    decode(`{"a":1,"inner":{"z":1}}`, new Loose(), false), JSON_DECODE_UNKNOWN);
  t.eqI32("ignore: a nested class without the option follows the decoder",
    decode(`{"plain":{"a":1,"z":1}}`, new Loose(), false), JSON_DECODE_UNKNOWN);
  t.eqI32("error: a nested class without the option follows the decoder",
    decode(`{"a":1,"plain":{"a":1,"z":1}}`, new Strict(), true), JSON_DECODE_OK);

  return t.done();
};
