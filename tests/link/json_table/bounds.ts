// What a repeated key, a limit and a window of a larger buffer may cost, and
// what each leaves: the answer `jsonDecode` gives, in time that grows with the
// input.
import { JsonLimits } from "nish/json-tokenizer";
import {
  JsonCoerceDecoder,
  JsonDecoder,
  JsonRaw,
  JsonTable,
  jsonDecode,
  jsonDecodeCoerce,
  jsonDecodeTable,
  jsonDecodeTableCoerce,
} from "nish/json-typed";
import { AT_ROOT, AT_STOPPED, View, bytes } from "./view";

/** A map, a bounded number and a rest map. */
export class Keys {
  static readonly json = { rest: "extra", constraints: { n: { minimum: 5 } } };
  m: Map<string, i32>;
  n: i32 = 5;
  extra: Map<string, JsonRaw>;
  constructor() {
    this.m = new Map<string, i32>();
    this.extra = new Map<string, JsonRaw>();
  }
}

/** `Keys` read under `coerce`. */
export class SoftKeys {
  static readonly json = { coerce: true, rest: "extra", constraints: { n: { minimum: 5 } } };
  m: Map<string, i32>;
  n: i32 = 5;
  extra: Map<string, JsonRaw>;
  constructor() {
    this.m = new Map<string, i32>();
    this.extra = new Map<string, JsonRaw>();
  }
}

/** A record of two words. */
export class Pair {
  a: i32 = 0;
  b: i32 = 0;
}

/** A record that holds another. */
export class Outer {
  x: Pair;
  y: i32 = 0;
  constructor() {
    this.x = new Pair();
  }
}

/** A class whose default holds a `JsonRaw` of its own. */
export class Held {
  v: JsonRaw;
  k: i32 = 4;
  constructor() {
    this.v = new JsonRaw();
  }
}

/** Two optional keys whose defaults are a `JsonRaw`, at the top and one class down. */
export class Loose {
  static readonly json = { optional: ["raw", "held"] };
  raw: JsonRaw = new JsonRaw();
  held: Held = new Held();
}

/** A record of one large number. */
export class Big {
  n: i32 = 0;
}

/** A list of records, then a list of numbers the decoder reads back to compare. */
export class Items {
  static readonly json = { constraints: { u: { uniqueItems: true } } };
  items: Big[] = [];
  u: i32[] = [];
}

/** A list the decoder counts for `minItems`. */
export class Two {
  static readonly json = { constraints: { u: { minItems: 2 } } };
  u: i32[] = [];
}

/** Decodes `text` both ways with room for `maxMapKeys` keys and `maxWords` words, and prints both answers. */
const agree = (name: string, text: string, maxMapKeys: i32, maxWords: i32): void => {
  const json = bytes(text);
  const n = toI32(json.length);
  const d = new JsonDecoder(json, 0, n, new JsonLimits());
  d.maxMapKeys = maxMapKeys;
  const code = jsonDecode(d, new Keys());
  const object = `${code} at ${d.errorAt}, keyword ${d.failedKeyword}`;
  const e = new JsonDecoder(json, 0, n, new JsonLimits());
  e.maxMapKeys = maxMapKeys;
  const out = new JsonTable<Keys>();
  out.maxWords = maxWords;
  const answer = jsonDecodeTable(e, out);
  const table = `${answer} at ${e.errorAt}, keyword ${e.failedKeyword}`;
  console.log(`${name}: ${table}`);
  if (table !== object) {
    console.log(`  DIFFERS: ${object}`);
  }
};

/** `agree` under `coerce`, where the answer is what stopped the decoding. */
const agreeSoft = (name: string, text: string, maxMapKeys: i32, maxWords: i32): void => {
  const json = bytes(text);
  const n = toI32(json.length);
  const c = new JsonCoerceDecoder(json, 0, n, new JsonLimits());
  c.d.maxMapKeys = maxMapKeys;
  const code = jsonDecodeCoerce(c, new SoftKeys());
  const object = `${code}, stopped ${c.stopped} at ${c.errorAt}, repairs ${c.repairCount}, keyword ${c.d.failedKeyword}`;
  const e = new JsonCoerceDecoder(json, 0, n, new JsonLimits());
  e.d.maxMapKeys = maxMapKeys;
  const out = new JsonTable<SoftKeys>();
  out.maxWords = maxWords;
  const answer = jsonDecodeTableCoerce(e, out);
  const table = `${answer}, stopped ${out.words[AT_STOPPED]} at ${e.errorAt}, repairs ${e.repairCount}, keyword ${e.d.failedKeyword}`;
  console.log(`${name}: ${table}`);
  if (table !== object) {
    console.log(`  DIFFERS: ${object}`);
  }
};

/** The header's three zero words and the three a strict table leaves 0, after records that did not fit. */
const header = (): void => {
  const json = bytes('{"x":{"a":7,"b":9},"y":5}');
  const out = new JsonTable<Outer>();
  out.maxWords = 16;
  const code = jsonDecodeTable(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out);
  const { words } = out;
  console.log(
    `past the limit: ${code}, words ${words[0]} ${words[1]} ${words[2]}, ${words[11]} ${words[12]} ${words[13]}`
  );
};

/** A list read back after the limit, where a record written past it would be taken for the count. */
const overrun = (): void => {
  const json = bytes('{"items":[{"n":1},{"n":300000000}],"u":[1,2]}');
  const start = Date.now();
  let limited: i32 = 0;
  for (let words: i32 = 16; words < 28; words += 2) {
    const out = new JsonTable<Items>();
    out.maxWords = words;
    if (jsonDecodeTable(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out) === -28) {
      limited += 1;
    }
  }
  console.log(`a list past the limit: ${limited} of 6 limited, in time ${Date.now() - start < 4000}`);
  const d = new JsonDecoder(bytes('{"u":[1,2]}'), 0, 11, new JsonLimits());
  const two = new JsonTable<Two>();
  two.maxWords = 16;
  console.log(`a counted list past the limit: ${jsonDecodeTable(d, two)}, failed ${d.failed}`);
};

/** What `text` leaves in a `Loose`, as `jsonDecode` and as `jsonDecodeTable` fill it. */
const loose = (text: string): void => {
  const json = bytes(text);
  const n = toI32(json.length);
  const o = new Loose();
  const code = jsonDecode(new JsonDecoder(json, 0, n, new JsonLimits()), o);
  const object = `${code} ${o.raw.text()} ${o.held.v.text()} ${o.held.k}`;
  const out = new JsonTable<Loose>();
  const answer = jsonDecodeTable(new JsonDecoder(json, 0, n, new JsonLimits()), out);
  const v = new View(out.words, out.used, json, ["null", "null"]);
  const row = v.word(AT_ROOT);
  const held = v.word(row + 2);
  console.log(`a raw default, ${text}: ${answer} ${v.string(row)} ${v.string(held)} ${v.word(held + 2)}`);
  console.log(`  jsonDecode: ${object}`);
};

/** One key `n` times over in one map: a walk of every earlier one for each would take minutes. */
const repeated = (n: i32): void => {
  const json = bytes('{"m":{');
  const entry = bytes('"');
  for (let i: i32 = 0; i < 200; i += 1) {
    entry.push(107);
  }
  for (const b of bytes('":1,')) {
    entry.push(b);
  }
  for (let i: i32 = 0; i < n; i += 1) {
    for (const b of entry) {
      json.push(b);
    }
  }
  for (const b of bytes('"z":1}}')) {
    json.push(b);
  }
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  d.maxMapKeys = n + 1;
  const start = Date.now();
  const code = jsonDecodeTable(d, new JsonTable<Keys>());
  console.log(`one key ${n} times: ${code}, in time ${Date.now() - start < 4000}`);
};

/** `n` small inputs at the start of a large buffer: a search to its end for each would take many seconds. */
const windows = (n: i32): void => {
  const text = bytes('{"m":{},"z":"q"}');
  const json = new Array<u8>(33554432);
  for (let i: i32 = 0; i < toI32(text.length) && i < toI32(json.length); i += 1) {
    json[i] = text[i];
  }
  const d = new JsonDecoder(json, 0, toI32(text.length), new JsonLimits());
  const out = new JsonTable<Keys>();
  const start = Date.now();
  let code: i32 = 0;
  for (let i: i32 = 0; i < n; i += 1) {
    d.reset(json, 0, toI32(text.length));
    code |= jsonDecodeTable(d, out);
  }
  console.log(`${n} windows: ${code}, in time ${Date.now() - start < 4000}`);
};

/** A rest key whose value is cut or misspelt: when the key was given before, that is the first error. */
const restAgain = (text: string): void => {
  agree(text, text, 99, 1000);
  agreeSoft(`coerce, ${text}`, text, 99, 1000);
};

/** The decoder was only given its input. */
const FRESH: i32 = 0;
/** `fail` was called on it. */
const TOLD: i32 = 1;
/** It decoded the input once already, and nobody reset it. */
const USED: i32 = 2;
/** `USED`, with room for more map keys since. */
const RAISED: i32 = 3;
/** Its first two tokens were read, so the object is a value inside another. */
const STEPPED: i32 = 4;
/** Its count of map keys does not start at 0. */
const COUNTED: i32 = 5;

/** A decoder that reached `before`. */
const spoilt = (json: u8[], off: i32, len: i32, limits: JsonLimits, before: i32): JsonDecoder => {
  const d = new JsonDecoder(json, 0, 0, limits);
  d.reset(json, off, len);
  d.maxMapKeys = 1;
  if (before === TOLD) {
    d.fail(-99, 3);
  } else if (before === USED || before === RAISED) {
    jsonDecode(d, new Keys());
  } else if (before === STEPPED) {
    d.tok.next();
    d.tok.next();
  } else if (before === COUNTED) {
    d.mapKeys = 1;
  }
  if (before === RAISED) {
    d.maxMapKeys = 9;
  }
  return d;
};

/** `spoilt` under `coerce`. */
const spoiltSoft = (json: u8[], off: i32, len: i32, limits: JsonLimits, before: i32): JsonCoerceDecoder => {
  const c = new JsonCoerceDecoder(json, 0, 0, limits);
  c.reset(json, off, len);
  c.d.maxMapKeys = 1;
  if (before === TOLD) {
    c.d.fail(-99, 3);
  } else if (before === USED || before === RAISED) {
    jsonDecodeCoerce(c, new SoftKeys());
  } else if (before === STEPPED) {
    c.d.tok.next();
    c.d.tok.next();
  } else if (before === COUNTED) {
    c.d.mapKeys = 1;
  }
  if (before === RAISED) {
    c.d.maxMapKeys = 9;
  }
  return c;
};

/** A table's room, which an input nobody reads must not set. */
const room = (words: i32): string => (words <= 128 ? "little room" : `ROOM FOR ${words}`);

/** Decodes with a decoder that can no longer read its input from the start, strict and under `coerce`. */
const refused = (name: string, json: u8[], off: i32, len: i32, limits: JsonLimits, before: i32): void => {
  const d = spoilt(json, off, len, limits, before);
  const code = jsonDecode(d, new Keys());
  const object = `${code} at ${d.errorAt}`;
  const e = spoilt(json, off, len, limits, before);
  const out = new JsonTable<Keys>();
  const answer = jsonDecodeTable(e, out);
  const table = `${answer} at ${e.errorAt}`;
  console.log(`${name}: ${table}, ${room(toI32(out.words.length))}`);
  if (table !== object) {
    console.log(`  DIFFERS: ${object}`);
  }
  const c = spoiltSoft(json, off, len, limits, before);
  const softCode = jsonDecodeCoerce(c, new SoftKeys());
  const softObject = `${softCode}, stopped ${c.stopped} at ${c.errorAt}, repairs ${c.repairCount}`;
  const f = spoiltSoft(json, off, len, limits, before);
  const soft = new JsonTable<SoftKeys>();
  const softAnswer = jsonDecodeTableCoerce(f, soft);
  const softTable = `${softAnswer}, stopped ${soft.words[AT_STOPPED]} at ${f.errorAt}, repairs ${f.repairCount}`;
  console.log(`  coerce: ${softTable}, ${room(toI32(soft.words.length))}`);
  if (softTable !== softObject) {
    console.log(`  DIFFERS: ${softObject}`);
  }
};

/** Every way a decoder can have failed, or moved on, before it is given a table. */
const failedFirst = (): void => {
  const limits = new JsonLimits();
  const small = bytes("{}");
  refused("a window before the input", small, -40000000, 2, limits, FRESH);
  refused("a window at the lowest offset", small, -2147483648, 2, limits, FRESH);
  refused("a window past the input", small, 2000000000, 2, limits, FRESH);
  refused("a window of a negative length", small, 0, -2000000000, limits, FRESH);
  refused("a window whose end overflows", small, 2, 2147483647, limits, FRESH);
  const large = bytes("{}");
  for (let i: i32 = 0; i < 400000; i += 1) {
    large.push(32);
  }
  const tight = new JsonLimits();
  tight.maxTotalBytes = 1024;
  refused("more bytes than maxTotalBytes", large, 0, toI32(large.length), tight, FRESH);
  refused("failed by its caller", large, 0, toI32(large.length), limits, TOLD);
  const keys = bytes('{"m":{"p":1,"q":{"m":{"r":1,"r":2}}}}');
  const n = toI32(keys.length);
  refused("stopped at the key limit before", keys, 0, n, limits, USED);
  refused("stopped at the key limit before, now raised", keys, 0, n, limits, RAISED);
  const inner = bytes('{"x":{"m":{},"p":1,"p":2}}');
  refused("inside another object, at the key limit", inner, 0, toI32(inner.length), limits, STEPPED);
  const rest = bytes('{"m":{},"p":1,"p":2}');
  refused("one map key counted before", rest, 0, toI32(rest.length), limits, COUNTED);
  const cut = bytes('{"m":{"p":tru}}');
  refused("stopped by a broken token before", cut, 0, toI32(cut.length), limits, USED);
  const typed = bytes('{"m":{"p":"x"}}');
  refused("stopped by a wrong type before", typed, 0, toI32(typed.length), limits, USED);
  refused("decoded to its end before", small, 0, 2, limits, USED);
};

/** Runs every check of this file. */
export const bounds = (): void => {
  agree("rest key repeated at the key limit", '{"m":{},"p":1,"p":2}', 1, 1000);
  agree("rest key past the key limit", '{"m":{},"p":1,"q":2}', 1, 1000);
  agree("map key repeated past the key limit", '{"m":{"p":1,"p":2}}', 1, 1000);
  agree("repeated key in a small table", '{"m":{"p":1,"p":2}}', 9, 60);
  agree("constraint after a repeated key", '{"m":{"p":1,"p":2},"n":1}', 9, 1000);
  restAgain('{"m":{},"p":1,"p":[1,');
  restAgain('{"m":{},"p":1,"p":tru}');
  restAgain('{"m":{},"p":1,"p":');
  restAgain('{"m":{},"q":0,"p\\n":1,"\\u0070\\u000a":[1,');
  restAgain('{"m":{},"a":0,"b":0,"c":0,"d":0,"e":0,"f":0,"g":0,"h":0,"i":0,"j":0,"j":tru}');
  restAgain('{"m":{},"p":1,"q":[1,');
  restAgain('{"m":{"p":1,"p":[1,');
  restAgain('{"m":{"p":1,"p":tru}}');
  agreeSoft("coerce, rest key repeated at the key limit", '{"m":{},"p":1,"p":2}', 1, 1000);
  agreeSoft("coerce, repeated key in a small table", '{"m":{"p":1,"p":2}}', 9, 60);
  agreeSoft("coerce, constraint after a repeated key", '{"m":{"p":1,"p":2},"n":1}', 9, 1000);
  header();
  overrun();
  loose("{}");
  loose('{"raw":[1],"held":{"v":true,"k":2}}');
  repeated(30000);
  windows(4000);
  failedFirst();
};
