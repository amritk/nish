// `Tight` and `TightSoft` decoded as a table and as an object, which must say
// the same: once past each constraint, then over generated documents.
import { JsonLimits } from "nish/json-tokenizer";
import {
  JsonCoerceDecoder,
  JsonDecoder,
  JsonTable,
  jsonDecode,
  jsonDecodeCoerce,
  jsonDecodeTable,
  jsonDecodeTableCoerce,
} from "nish/json-typed";
import { entries, i32MapText, i32s, innerAt, innerText, items, listOf, mapOf, softInnerText, textAt, texts, tone, word } from "./more";
import { Draw, Outcome, softHeader, softLog, split } from "./random";
import { Inner, SoftInner, Tone } from "./shapes";
import { quotedOrNull } from "./tables";
import { Tight, TightSoft } from "./tight-shapes";
import { AT_CODE, AT_ERROR, AT_ROOT, View, bytes, quoted } from "./view";

/** The texts either class numbers: the defaults of `code`, `role`, `kind` and `Inner.s`. */
const tightTexts = (): string[] => ["AB1", "admin", "user", "in"];

const rateAt = (v: View, at: i32): string => `${v.f64(at)}`;
const listOrNull = (v: View, at: i32, item: (v: View, at: i32) => string): string =>
  v.word(at) === 0 ? "null" : listOf(v, v.word(at), 1, item);

const tightTable = (v: View): string => {
  const at = v.word(AT_ROOT);
  return [
    `code=${v.quoted(at)} mail=${v.nullable(at + 2)} role=${v.quoted(at + 4)} kind=${v.quoted(at + 6)}`,
    `rate=${v.f64(at + 8)} num=${v.nullable(at + 10)} level=${v.word(at + 12)} step=${v.word(at + 13)}`,
    `tags=${listOf(v, v.word(at + 14), 2, textAt)} many=${listOrNull(v, at + 15, word)}`,
    `ins=${listOrNull(v, at + 16, innerAt)}`,
    `tones=${listOrNull(v, at + 17, word)}`,
    `maybe=${v.word(at + 18) === 0 ? "null" : mapOf(v, v.word(at + 18), 3, word)}`,
    `flags=${mapOf(v, v.word(at + 19), 3, word)} rates=${mapOf(v, v.word(at + 20), 4, rateAt)}`,
  ].join("\n  ");
};

const flagText = (x: boolean): string => (x ? "1" : "0");
const rateText = (x: f64): string => `${x}`;

const tightObject = (o: Tight): string => {
  const num = o.num;
  const many = o.many;
  const ins = o.ins;
  const tones = o.tones;
  const maybe = o.maybe;
  return [
    `code=${quoted(o.code)} mail=${quotedOrNull(o.mail)} role=${quoted(o.role)} kind=${quoted(o.kind)}`,
    `rate=${o.rate} num=${num === null ? "null" : quoted(num.text())} level=${o.level} step=${o.step}`,
    `tags=${texts(o.tags)} many=${many === null ? "null" : i32s(many)}`,
    `ins=${ins === null ? "null" : items(ins.map((x: Inner): string => innerText(x)))}`,
    `tones=${tones === null ? "null" : items(tones.map((x: Tone): string => tone(x)))}`,
    `maybe=${maybe === null ? "null" : i32MapText(maybe)}`,
    `flags=${entries(o.flags, flagText)} rates=${entries(o.rates, rateText)}`,
  ].join("\n  ");
};

const tightSoftObject = (o: TightSoft): string => {
  const num = o.num;
  const many = o.many;
  const ins = o.ins;
  const tones = o.tones;
  const maybe = o.maybe;
  return [
    `code=${quoted(o.code)} mail=${quotedOrNull(o.mail)} role=${quoted(o.role)} kind=${quoted(o.kind)}`,
    `rate=${o.rate} num=${num === null ? "null" : quoted(num.text())} level=${o.level} step=${o.step}`,
    `tags=${texts(o.tags)} many=${many === null ? "null" : i32s(many)}`,
    `ins=${ins === null ? "null" : items(ins.map((x: SoftInner): string => softInnerText(x)))}`,
    `tones=${tones === null ? "null" : items(tones.map((x: Tone): string => tone(x)))}`,
    `maybe=${maybe === null ? "null" : i32MapText(maybe)}`,
    `flags=${entries(o.flags, flagText)} rates=${entries(o.rates, rateText)}`,
  ].join("\n  ");
};

const strict = (json: u8[]): Outcome => {
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new Tight();
  const code = jsonDecode(d, object);
  const expected = `${code} at ${d.errorAt}, keyword ${d.failedKeyword}\n${code === 0 ? tightObject(object) : ""}`;
  d.reset(json, 0, toI32(json.length));
  // `reset` leaves it, and the table has to say it again.
  d.failedKeyword = 0;
  const out = new JsonTable<Tight>();
  const answer = jsonDecodeTable(d, out);
  const v = new View(out.words, out.used, json, tightTexts());
  const said = answer === v.word(AT_CODE) && (answer === 0) === (v.word(AT_ROOT) !== 0);
  const table = `${said ? "" : "header: "}${answer} at ${v.word(AT_ERROR)}, keyword ${d.failedKeyword}\n${answer === 0 ? tightTable(v) : ""}`;
  return new Outcome(table, expected, code);
};

/** The repair log comes first, so a case can print it alone. */
const soft = (json: u8[]): Outcome => {
  const c = new JsonCoerceDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new TightSoft();
  const code = jsonDecodeCoerce(c, object);
  const expected = `${code}, ${softLog(c)}\n${tightSoftObject(object)}`;
  c.reset(json, 0, toI32(json.length));
  const out = new JsonTable<TightSoft>();
  const answer = jsonDecodeTableCoerce(c, out);
  const v = new View(out.words, out.used, json, tightTexts());
  return new Outcome(`${answer}, ${softHeader(v)}\n${tightTable(v)}`, expected, code);
};

/** The outcome of `text`, or `null` once it has printed how the two decodes differ. */
const agreed = (isStrict: boolean, text: string): Outcome | null => {
  const o = isStrict ? strict(bytes(text)) : soft(bytes(text));
  if (o.table !== o.object) {
    console.log(`FAIL  tight: ${text}\n  the table: ${o.table}\n  the object: ${o.object}`);
    return null;
  }
  return o;
};

/** One document past one constraint: the strict answer, and the first repair of `coerce`. */
const past = (name: string, text: string): boolean => {
  const strictly = agreed(true, text);
  const softly = agreed(false, text);
  if (strictly === null || softly === null) {
    return false;
  }
  const first = strictly.table.slice(0, strictly.table.indexOf("\n"));
  const lines = split(softly.table, 10);
  console.log(`tight ${name}: ${first}; soft ${toI32(lines.length) > 1 ? lines[1] : ""}`);
  return true;
};

/** Each constrained value with one in several that its constraint refuses. */
const KEYS: string =
  'code:="AB1"|"ZZ90"|"\\u0041B7"|"QQ1"|"AB2"|"ab1" mail:="a@b.co"|null|"c@d.org"|"x.y@b.co"|"nobody" ' +
  'role:="admin"|"member"|"\\u0061dmin"|"member"|"guest" kind:="user"|"us\\u0065r"|"user"|"user"|"team" ' +
  "rate:=0.25|0.5|1|2|9.75|10 num:?f level:=1|2|3|1|2|4 step:=0|5|10|-5|7 " +
  "tags:=[]|[\"a\"]|[\"a\",\"b\"]|[\"a\"]|[1,2,3] many:=null|[1]|[1,2]|[3]|[] ins:?[o tones:?[t " +
  'maybe:=null|{"a":1}|{"a":1,"b":2}|{"b":1}|{} flags:={}|{"a":true}|{"a":false,"b":true}|{"c":true}|{"a":true,"b":true,"c":true} rates:{f';

const ROUNDS: i32 = 3000;

const generated = (isStrict: boolean, draw: Draw): boolean => {
  let whole: i32 = 0;
  for (let i: i32 = 0; i < ROUNDS; i += 1) {
    const o = agreed(isStrict, draw.document(KEYS, ""));
    if (o === null) {
      return false;
    }
    whole += o.code === 0 ? 1 : 0;
  }
  console.log(`${isStrict ? "tight" : "tight soft"}: ${ROUNDS} documents agree, ${whole} whole`);
  return true;
};

/** Runs them all, and answers whether the two decodes agreed throughout. */
export const tight = (): boolean =>
  past("pattern", '{"code":"ab1"}') &&
  past("format on a field that may be null", '{"mail":"nobody"}') &&
  past("null past a format", '{"mail":null}') &&
  past("enum", '{"role":"guest"}') &&
  past("enum of i32", '{"level":4}') &&
  past("const", '{"kind":"team"}') &&
  past("exclusiveMinimum", '{"rate":0}') &&
  past("exclusiveMaximum", '{"rate":10}') &&
  past("multipleOf", '{"rate":0.3}') &&
  past("multipleOf of i32", '{"step":7}') &&
  past("maxItems", '{"tags":["a","b","c"]}') &&
  past("minItems on a list that may be null", '{"many":[]}') &&
  past("maxItems on a list that may be null", '{"many":[1,2,3]}') &&
  past("minProperties on a map that may be null", '{"maybe":{}}') &&
  past("maxProperties", '{"flags":{"a":true,"b":false,"c":true}}') &&
  generated(true, new Draw(362436069, 400)) &&
  generated(false, new Draw(88675123, 9));
