// Typed JSON's `coerce: true`: a decode into the class answers OK with a
// correct instance whatever the input held. What converts losslessly is
// converted (a number in a string, an integral float, "true", a number read
// as a string); a value that cannot be is stepped over and its field takes
// its default; a missing key takes its default, a duplicate's value is
// dropped and an unknown key ignored. `reason` and `errorAt` name the first
// repair, `stopped` the problem reading stopped at, and the repair log each
// repair in order. A coerce class is decoded through `JsonCoerceDecoder` and
// `jsonDecodeCoerce`; `Strict` is a class without the option, decoded through
// `JsonDecoder`, which refuses what `Loose` repairs.
import { jsonPointerEscape } from "nish/json-pointer";
import { JSON_TOK_END, JSON_TOK_NUMBER, JsonLimits, JsonTokenizer } from "nish/json-tokenizer";
import {
  JSON_DECODE_CONSTRAINT,
  JSON_DECODE_DUPLICATE,
  JSON_DECODE_MISSING,
  JSON_DECODE_OK,
  JSON_DECODE_RANGE,
  JSON_DECODE_TYPE,
  JSON_KEYWORD_MAXIMUM,
  JSON_REPAIR_CONVERTED,
  JSON_REPAIR_DEFAULTED,
  JSON_REPAIR_DROPPED,
  JsonCoerceDecoder,
  JsonDecoder,
  JsonNumber,
  jsonDecode,
  jsonDecodeCoerce,
  jsonPointerAt,
} from "nish/json-typed";
import { Suite } from "nish/testing";

/** A nested coerce class: it repairs inside itself. */
export class Inner {
  static readonly json = { coerce: true };
  n: i32 = 7;
  s: string = "s";
}

/** Every kind of field a coerce class may have, each with its default. */
export class Loose {
  static readonly json = { coerce: true };
  id: i32 = -1;
  big: u64 = 9;
  ratio: f64 = 0.5;
  on: boolean = false;
  name: string = "none";
  tags: string[];
  inner: Inner;
  note: string | null;

  constructor() {
    this.tags = [];
    this.inner = new Inner();
    this.note = null;
  }
}

/** A coerce class with a bound: a value past it takes the default. */
export class Bounded {
  static readonly json = { coerce: true, constraints: { age: { maximum: 130 } } };
  age: i32 = 0;
}

/** Integers at the edges of their types. */
export class Ints {
  static readonly json = { coerce: true };
  w: i64 = 1;
  u: u32 = 2;
  big: u64 = 3;
  n: i32 = 4;
}

/** A number kept as its text, under `coerce`. */
export class Text {
  static readonly json = { coerce: true };
  n: JsonNumber;

  constructor() {
    this.n = new JsonNumber();
  }
}

/** `Loose` without `coerce`: the strict twin. */
export class Strict {
  id: i32 = -1;
  on: boolean = false;
  name: string = "none";
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decoder = (text: string): JsonCoerceDecoder => {
  const src = bytes(text);
  return new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits());
};

const strict = (text: string): JsonDecoder => {
  const src = bytes(text);
  return new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
};

/** One line per logged repair: offset, code, action. */
const log = (d: JsonCoerceDecoder): string => {
  let out = "";
  for (let i: i32 = 0; i < d.repairCount && i < d.maxRepairs; i += 1) {
    out = out + `${d.repairAt(i)}:${d.repairCode(i)}:${d.repairAction(i)};`;
  }
  return out;
};

export const main = (): i32 => {
  const t = new Suite("json_coerce");

  const clean = new Loose();
  const c = decoder(`{"id":1,"big":2,"ratio":1.5,"on":true,"name":"a","tags":["x"],"inner":{"n":1,"s":"b"},"note":"n"}`);
  t.eqI32("clean: decodes", jsonDecodeCoerce(c, clean), JSON_DECODE_OK);
  t.eqI32("clean: no repair", c.repairCount, 0);
  t.eqI32("clean: no reason", c.reason, JSON_DECODE_OK);
  t.eqI32("clean: no stop", c.stopped, JSON_DECODE_OK);
  t.eqI32("clean: errorAt is -1", c.errorAt, -1);

  // Each lossless conversion.
  const o = new Loose();
  const d = decoder(`{"id":"42","big":"18446744073709551615","ratio":"2.5","on":"true","name":12,"tags":[true,3],"inner":{"n":3.0,"s":false},"note":null}`);
  t.eqI32("convert: decodes", jsonDecodeCoerce(d, o), JSON_DECODE_OK);
  t.eqI32("convert: a number in a string", o.id, 42);
  t.ok("convert: a u64 in a string", `${o.big}` === "18446744073709551615");
  t.ok("convert: a float in a string", o.ratio === 2.5);
  t.ok("convert: \"true\"", o.on);
  t.eqStr("convert: a number read as a string keeps its text", o.name, "12");
  t.eqStr("convert: array elements", `${o.tags[0]} ${o.tags[1]}`, "true 3");
  t.eqStr("convert: in a nested class", `${o.inner.n} ${o.inner.s}`, "3 false");
  t.eqI32("convert: nine repairs, one a value", d.repairCount, 9);
  t.eqI32("convert: the reason is the first", d.reason, JSON_DECODE_TYPE);
  t.eqI32("convert: errorAt is the first's offset", d.errorAt, 6);
  t.eqI32("convert: each converted", d.repairAction(0), JSON_REPAIR_CONVERTED);
  t.eqI32("convert: no stop", d.stopped, JSON_DECODE_OK);

  // What cannot convert takes its default.
  const bad = new Loose();
  bad.id = 5;
  bad.big = toU64(77);
  bad.ratio = 9.0;
  bad.on = true;
  bad.name = "x";
  bad.tags = ["q"];
  bad.inner.n = 1;
  bad.inner.s = "z";
  bad.note = "x";
  const b = decoder(`{"id":1.5,"on":2,"name":{"a":[1]},"inner":[1,2],"big":-1,"id":3,"zz":1}`);
  t.eqI32("default: decodes", jsonDecodeCoerce(b, bad), JSON_DECODE_OK);
  t.eqI32("default: a non-integral float defaults", bad.id, -1);
  t.ok("default: a 2 for a boolean defaults", !bad.on);
  t.eqStr("default: an object for a string defaults", bad.name, "none");
  t.eqStr("default: an array for a class defaults it", `${bad.inner.n} ${bad.inner.s}`, "7 s");
  t.ok("default: a negative u64 defaults", bad.big === toU64(9));
  t.ok("default: a missing nullable field is null", bad.note === null);
  t.ok("default: a missing f64 takes its initializer", bad.ratio === 0.5);
  t.eqI32("default: a missing array is empty", toI32(bad.tags.length), 0);
  t.eqI32("default: reason is the first problem", b.reason, JSON_DECODE_RANGE);
  t.eqI32("default: errorAt is its offset", b.errorAt, 6);
  t.eqStr("default: the log", log(b),
    `6:${JSON_DECODE_RANGE}:${JSON_REPAIR_DEFAULTED};` +
    `15:${JSON_DECODE_TYPE}:${JSON_REPAIR_DEFAULTED};` +
    `24:${JSON_DECODE_TYPE}:${JSON_REPAIR_DEFAULTED};` +
    `42:${JSON_DECODE_TYPE}:${JSON_REPAIR_DEFAULTED};` +
    `54:${JSON_DECODE_RANGE}:${JSON_REPAIR_DEFAULTED};` +
    `57:${JSON_DECODE_DUPLICATE}:${JSON_REPAIR_DROPPED};` +
    `70:${JSON_DECODE_MISSING}:${JSON_REPAIR_DEFAULTED};` +
    `70:${JSON_DECODE_MISSING}:${JSON_REPAIR_DEFAULTED};` +
    `70:${JSON_DECODE_MISSING}:${JSON_REPAIR_DEFAULTED};`);

  // An integer converts only when its type holds it exactly: each edge, one
  // past it, a float too big and a negative unsigned take the default.
  const edges: string[] = [
    `"w":"9223372036854775807"`, "9223372036854775807", `${JSON_REPAIR_CONVERTED}`,
    `"w":"-9223372036854775808"`, "-9223372036854775808", `${JSON_REPAIR_CONVERTED}`,
    `"w":"9223372036854775808"`, "1", `${JSON_DECODE_RANGE}`,
    `"w":"-9223372036854775809"`, "1", `${JSON_DECODE_RANGE}`,
    `"w":"1e300"`, "1", `${JSON_DECODE_RANGE}`,
    `"w":1e300`, "1", `${JSON_DECODE_RANGE}`,
    `"w":"1e3"`, "1000", `${JSON_REPAIR_CONVERTED}`,
    `"u":"4294967295"`, "4294967295", `${JSON_REPAIR_CONVERTED}`,
    `"u":"4294967296"`, "2", `${JSON_DECODE_RANGE}`,
    `"u":"-1"`, "2", `${JSON_DECODE_RANGE}`,
    `"u":-1.0`, "2", `${JSON_DECODE_RANGE}`,
    `"big":"-1"`, "3", `${JSON_DECODE_RANGE}`,
    `"big":"-0"`, "0", `${JSON_REPAIR_CONVERTED}`,
    `"big":1e300`, "3", `${JSON_DECODE_RANGE}`,
    `"n":"2147483648"`, "4", `${JSON_DECODE_RANGE}`,
    `"n":"-2147483648"`, "-2147483648", `${JSON_REPAIR_CONVERTED}`,
    // Read from the text, never through an f64 (§5.2): 2^53 + 1 and
    // 2^64 - 1 written with a fraction or an exponent keep every digit.
    `"w":"9007199254740993.0"`, "9007199254740993", `${JSON_REPAIR_CONVERTED}`,
    `"w":9007199254740993.0`, "9007199254740993", `${JSON_REPAIR_CONVERTED}`,
    `"w":"1.0e18"`, "1000000000000000000", `${JSON_REPAIR_CONVERTED}`,
    `"w":-92233720368547758.08e2`, "-9223372036854775808", `${JSON_REPAIR_CONVERTED}`,
    `"w":92233720368547758.08e2`, "1", `${JSON_DECODE_RANGE}`,
    `"w":"1.5"`, "1", `${JSON_DECODE_RANGE}`,
    `"w":1e-400`, "1", `${JSON_DECODE_RANGE}`,
    `"big":"18446744073709551615.0"`, "18446744073709551615", `${JSON_REPAIR_CONVERTED}`,
    `"big":1844674407370955161.6e1`, "3", `${JSON_DECODE_RANGE}`,
    `"big":-0.0`, "0", `${JSON_REPAIR_CONVERTED}`,
    `"big":-1e0`, "3", `${JSON_DECODE_RANGE}`,
    `"n":2.147483647e9`, "2147483647", `${JSON_REPAIR_CONVERTED}`,
  ];
  for (let i: i32 = 0; i + 2 < toI32(edges.length); i += 3) {
    const ed = decoder("{" + edges[i] + "}");
    const eo = new Ints();
    eo.w = toI64(5);
    eo.u = toU32(6);
    eo.big = toU64(7);
    eo.n = 8;
    t.eqI32("edge: decodes " + edges[i], jsonDecodeCoerce(ed, eo), JSON_DECODE_OK);
    const key = edges[i].substring(1, edges[i].indexOf("\"", 1));
    const got = key === "w" ? `${eo.w}` : key === "u" ? `${eo.u}` : key === "big" ? `${eo.big}` : `${eo.n}`;
    t.eqStr("edge: value " + edges[i], got, edges[i + 1]);
    const want = edges[i + 2];
    const seen = want === `${JSON_REPAIR_CONVERTED}`
      ? `${ed.repairAction(0)}`
      : ed.repairAction(0) === JSON_REPAIR_DEFAULTED ? `${ed.repairCode(0)}` : "not defaulted";
    t.eqStr("edge: logged " + edges[i], seen, want);
  }

  // A boolean converts from "true"/"false" and from 1/0, as a number or in a string.
  const bools: string[] = ["1", "true", "0", "false", `"1"`, "true", `"0"`, "false", `"false"`, "false", `"true"`, "true"];
  for (let i: i32 = 0; i + 1 < toI32(bools.length); i += 2) {
    const bdd = decoder(`{"on":` + bools[i] + "}");
    const bo2 = new Loose();
    // Preset to the opposite of the answer, so a value left alone fails.
    bo2.on = bools[i + 1] !== "true";
    t.eqI32("bool: decodes " + bools[i], jsonDecodeCoerce(bdd, bo2), JSON_DECODE_OK);
    t.eqStr("bool: value " + bools[i], `${bo2.on}`, bools[i + 1]);
    t.eqI32("bool: converted " + bools[i], bdd.repairAction(0), JSON_REPAIR_CONVERTED);
    t.eqI32("bool: at the value " + bools[i], bdd.repairAt(0), 6);
  }

  // Only those four spellings: any other way of writing 1 or 0 is not a
  // boolean, and the field keeps its default (#3514).
  const notBools: string[] = [`"1.0"`, "1.0", `"1e0"`, "1e0", `"01"`, `" 1"`, `"0.0"`, "0e0", "-0", `"-0"`, "2", `"yes"`];
  for (let i: i32 = 0; i < toI32(notBools.length); i += 1) {
    const nd = decoder(`{"on":` + notBools[i] + "}");
    const no = new Loose();
    // Preset to true: the default `false` shows the value was not read as 1.
    no.on = true;
    t.eqI32("not a bool: decodes " + notBools[i], jsonDecodeCoerce(nd, no), JSON_DECODE_OK);
    t.eqBool("not a bool: takes the default " + notBools[i], no.on, false);
    t.eqI32("not a bool: defaulted " + notBools[i], nd.repairAction(0), JSON_REPAIR_DEFAULTED);
    t.eqI32("not a bool: as a type error " + notBools[i], nd.repairCode(0), JSON_DECODE_TYPE);
  }

  // A number past the double range is out of range: the f64 field keeps its
  // initializer, as the log's DEFAULTED says, and never holds an infinity (#3512).
  const huge: string[] = ["1e999", "-1e999", `"1e999"`, `"-1e400"`];
  for (let i: i32 = 0; i < toI32(huge.length); i += 1) {
    const hd = decoder(`{"ratio":` + huge[i] + "}");
    const ho = new Loose();
    ho.ratio = 9.0;
    t.eqI32("huge: decodes " + huge[i], jsonDecodeCoerce(hd, ho), JSON_DECODE_OK);
    t.ok("huge: the initializer " + huge[i], ho.ratio === 0.5);
    t.eqI32("huge: defaulted " + huge[i], hd.repairAction(0), JSON_REPAIR_DEFAULTED);
    t.eqI32("huge: as out of range " + huge[i], hd.repairCode(0), JSON_DECODE_RANGE);
  }
  const small = decoder(`{"ratio":"1e-400"}`);
  const smallo = new Loose();
  t.eqI32("huge: an underflow decodes", jsonDecodeCoerce(small, smallo), JSON_DECODE_OK);
  t.ok("huge: an underflow is zero, as strict reads it", smallo.ratio === 0.0);
  t.eqI32("huge: an underflow is converted", small.repairAction(0), JSON_REPAIR_CONVERTED);

  // A JsonNumber keeps a number's text exactly, a number in a string too,
  // even one no f64 holds; a string that is not a number takes the default.
  const texts: string[] = ["1e400", `"1e400"`, `"-0.10"`, "12345678901234567890123", `"x"`, "true"];
  const textWant: string[] = ["1e400", "1e400", "-0.10", "12345678901234567890123", "0", "0"];
  const textAct: i32[] = [0, JSON_REPAIR_CONVERTED, JSON_REPAIR_CONVERTED, 0, JSON_REPAIR_DEFAULTED, JSON_REPAIR_DEFAULTED];
  for (let i: i32 = 0; i < toI32(texts.length) && i < toI32(textWant.length) && i < toI32(textAct.length); i += 1) {
    const td = decoder(`{"n":` + texts[i] + "}");
    const to = new Text();
    t.eqI32("number text: decodes " + texts[i], jsonDecodeCoerce(td, to), JSON_DECODE_OK);
    t.eqStr("number text: holds " + texts[i], to.n.text(), textWant[i]);
    t.eqI32("number text: logged " + texts[i], td.repairAction(0), textAct[i]);
  }

  // A missing key is logged at the object's `}`; an array for a class is one
  // repair, its fields defaulted with no entry each.
  const m = decoder(`{"id":1}`);
  const mo = new Loose();
  t.eqI32("missing: decodes", jsonDecodeCoerce(m, mo), JSON_DECODE_OK);
  t.eqI32("missing: reason", m.reason, JSON_DECODE_MISSING);
  t.eqI32("missing: errorAt is the }", m.errorAt, 7);

  // A truncated input stops reading; every later field takes its default.
  const s = decoder(`{"id":4,"name":"q`);
  const so = new Loose();
  so.name = "old";
  t.eqI32("stop: still OK", jsonDecodeCoerce(s, so), JSON_DECODE_OK);
  t.eqI32("stop: the field read before stands", so.id, 4);
  t.eqStr("stop: the interrupted field defaults", so.name, "none");
  t.ok("stop: stopped names the tokenizer's error", s.stopped < 0);
  t.eqI32("stop: and is the reason", s.reason, s.stopped);
  t.eqI32("stop: errorAt is the end the string ran into", s.errorAt, 17);

  // The log keeps maxRepairs entries; the count goes on.
  const many = decoder(`{"id":"1","big":"2","ratio":"3","on":"true","name":1}`);
  many.maxRepairs = 2;
  t.eqI32("cap: decodes", jsonDecodeCoerce(many, new Loose()), JSON_DECODE_OK);
  t.eqI32("cap: every repair counted, the three missing keys too", many.repairCount, 8);
  t.eqI32("cap: past the log answers -1", many.repairAt(2), -1);

  // jsonPointerAt names a log entry's value after the decode.
  const btext = bytes(`{"id":1.5,"on":2,"name":{"a":[1]},"inner":[1,2],"big":-1,"id":3,"zz":1}`);
  const at = (text: u8[], i: i32): string => jsonPointerAt(text, 0, toI32(text.length), i);
  t.eqStr("pointer: a field", at(btext, b.repairAt(0)), "/id");
  t.eqStr("pointer: a class's value", at(btext, b.repairAt(3)), "/inner");
  t.eqStr("pointer: a missing key names its object", at(btext, b.repairAt(6)), "");
  const dtext = bytes(`{"id":"42","big":"18446744073709551615","ratio":"2.5","on":"true","name":12,"tags":[true,3],"inner":{"n":3.0,"s":false},"note":null}`);
  let paths = "";
  for (let i: i32 = 0; i < d.repairCount && i < d.maxRepairs; i += 1) {
    paths = paths + at(dtext, d.repairAt(i)) + " ";
  }
  t.eqStr("pointer: each converted value, nested ones included", paths,
    "/id /big /ratio /on /name /tags/0 /tags/1 /inner/n /inner/s ");
  const esc = bytes(`{"a/b":{"c~d":[0,{"e":1}]}}`);
  t.eqStr("pointer: ~ and / escaped, indices counted", at(esc, 22), "/a~1b/c~0d/1/e");
  t.eqStr("pointer: the root", at(esc, 0), "");
  t.eqStr("pointer: an array's ] names the array", at(esc, 24), "/a~1b/c~0d");
  // jsonPointerAt escapes keys itself; nish/json-pointer is the escape its spec covers.
  t.eqStr("pointer: keys escaped as jsonPointerEscape writes them", at(esc, 22),
    "/" + jsonPointerEscape("a/b") + "/" + jsonPointerEscape("c~d") + "/1/e");

  // A number in a string converts exactly when the tokenizer reads its text
  // as one JSON number: coerce's own number check agrees with the grammar.
  const shapes: string[] = ["0", "-0", "12", "1.5", "-2.5e3", "1E+2", "01", "1.", ".5", "+1",
    "-", "1e", "1e+", "0x10", "--1", "1.5.5", "Infinity", "NaN", ""];
  for (let i: i32 = 0; i < toI32(shapes.length); i += 1) {
    const s: string = shapes[i];
    const sb = bytes(s);
    const tok = new JsonTokenizer(sb, 0, toI32(sb.length), new JsonLimits());
    const isNumber: boolean = tok.next() === JSON_TOK_NUMBER && tok.next() === JSON_TOK_END;
    const sd = decoder(`{"ratio":"` + s + `"}`);
    t.eqI32("shape: decodes " + s, jsonDecodeCoerce(sd, new Loose()), JSON_DECODE_OK);
    t.eqBool("shape: converted iff the tokenizer reads a number: " + s,
      sd.repairAction(0) === JSON_REPAIR_CONVERTED, isNumber);
  }

  // A value that fails a constraint takes its default, logged with its keyword.
  const bd = decoder(`{"age":200}`);
  const bo = new Bounded();
  bo.age = 9;
  t.eqI32("constraint: decodes", jsonDecodeCoerce(bd, bo), JSON_DECODE_OK);
  t.eqI32("constraint: the field takes its default", bo.age, 0);
  t.eqI32("constraint: logged as a constraint", bd.repairCode(0), JSON_DECODE_CONSTRAINT);
  t.eqI32("constraint: with its keyword", bd.repairKeyword(0), JSON_KEYWORD_MAXIMUM);
  t.eqI32("constraint: defaulted", bd.repairAction(0), JSON_REPAIR_DEFAULTED);
  const bk = decoder(`{"age":"42"}`);
  t.eqI32("constraint: a converted value in bounds decodes", jsonDecodeCoerce(bk, bo), JSON_DECODE_OK);
  t.eqI32("constraint: and is kept", bo.age, 42);

  // A strict decoder refuses what a coerce decoder repairs, and a coerce
  // decoder reset for another input starts its log afresh.
  t.eqI32("strict: a string for an i32 is a type error",
    jsonDecode(strict(`{"id":"1"}`), new Strict()), JSON_DECODE_TYPE);
  t.eqI32("strict: an unknown key is an error", jsonDecode(strict(`{"zz":1}`), new Strict()), -22);
  const r = decoder(`{"id":"1"}`);
  jsonDecodeCoerce(r, new Loose());
  const again = bytes(`{"id":1,"on":true,"name":"a"}`);
  r.reset(again, 0, toI32(again.length));
  t.eqI32("reset: a clean input decodes", jsonDecodeCoerce(r, new Loose()), JSON_DECODE_OK);
  t.eqI32("reset: the log starts afresh", r.repairCount, 5);
  t.eqI32("reset: the reason is the new input's", r.reason, JSON_DECODE_MISSING);

  return t.done();
};
