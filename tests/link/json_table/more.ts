// `More` and `MoreSoft` decoded as a table and as an object, which must say
// the same: over generated documents, and over every prefix of a whole one, so
// a decode stops inside each kind of value.
import { JsonLimits } from "nish/json-tokenizer";
import {
  JsonCoerceDecoder,
  JsonDecoder,
  JsonNumber,
  JsonRaw,
  JsonTable,
  jsonDecode,
  jsonDecodeCoerce,
  jsonDecodeTable,
  jsonDecodeTableCoerce,
} from "nish/json-typed";
import { Hue, More, MoreSoft, OfOne, OfTwo, Part, Shape, SoftShape, TagOne, TagTwo } from "./more-shapes";
import { Draw, Outcome, softHeader, softLog } from "./random";
import { Ev, Event, Inner, SoftInner, Tone } from "./shapes";
import { event, inner, quotedOrNull } from "./tables";
import { AT_CODE, AT_ERROR, AT_HASH, AT_ROOT, View, bytes, quoted } from "./view";

/** The texts each class numbers: the defaults of `word`, `num`, `xr`, `xm`, `Inner.s`, `mm` and `mr`, then `SoftSquare.s` and `rest`. */
const moreTexts = (): string[] => ["more", "0", "null", "0", "in", "0", "null"];
const moreSoftTexts = (): string[] => ["more", "0", "null", "0", "in", "0", "null", "side", "null"];

export const listOf = (v: View, row: i32, width: i32, item: (v: View, at: i32) => string): string => {
  const out: string[] = [];
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out.push(item(v, row + width + i * width));
  }
  return `[${out.join(" ")}]`;
};

/** A map's entries, each `width` words with its key, and how many its index loses. */
export const mapOf = (v: View, row: i32, width: i32, value: (v: View, at: i32) => string): string => {
  const out: string[] = [];
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    const at = row + 2 + i * width;
    out.push(`${v.quoted(at)}=${value(v, at + 2)}`);
  }
  return `{${out.join(" ")}} ${v.lost(row, width)}`;
};

export const word = (v: View, at: i32): string => `${v.word(at)}`;
const u32At = (v: View, at: i32): string => `${v.u32(at)}`;
const i64At = (v: View, at: i32): string => `${v.i64(at)}`;
const u64At = (v: View, at: i32): string => `${v.u64(at)}`;
export const textAt = (v: View, at: i32): string => v.quoted(at);
const textOrNullAt = (v: View, at: i32): string => v.nullable(at);
export const innerAt = (v: View, at: i32): string => (v.word(at) === 0 ? "null" : inner(v, v.word(at)));
const eventAt = (v: View, at: i32): string => event(v, v.word(at));
const i32sAt = (v: View, at: i32): string => listOf(v, v.word(at), 1, word);
const textsOrNullAt = (v: View, at: i32): string => (v.word(at) === 0 ? "null" : listOf(v, v.word(at), 2, textAt));
const i32MapAt = (v: View, at: i32): string => mapOf(v, v.word(at), 3, word);

/** `Round`, then `Square`. */
const shapeAt = (v: View, at: i32): string => {
  const row = v.word(at);
  if (row === 0) {
    return "null";
  }
  const record = v.word(row + 1);
  return v.word(row) === 0 ? `round ${v.word(record)}` : `square ${v.quoted(record)}`;
};

/** The fields both classes have, whose one-word slots start at `ones`. */
const shared = (v: View, at: i32, ones: i32): string[] => [
  `word=${v.quoted(at)} num=${v.quoted(at + 2)} hue=${v.word(ones)} hues=${i32sAt(v, ones + 1)}`,
  `xr=${listOf(v, v.word(ones + 2), 2, textAt)} xm=${listOf(v, v.word(ones + 3), 2, textAt)}`,
  `mu=${mapOf(v, v.word(ones + 4), 3, u32At)} ml=${mapOf(v, v.word(ones + 5), 4, i64At)}`,
  `mq=${mapOf(v, v.word(ones + 6), 4, u64At)} mt=${i32MapAt(v, ones + 7)} mh=${i32MapAt(v, ones + 8)}`,
  `ma=${mapOf(v, v.word(ones + 9), 3, i32sAt)} ms=${mapOf(v, v.word(ones + 10), 3, textsOrNullAt)}`,
  `mn=${mapOf(v, v.word(ones + 11), 3, innerAt)} mo=${mapOf(v, v.word(ones + 12), 4, textOrNullAt)}`,
  `mm=${mapOf(v, v.word(ones + 13), 4, textAt)} mr=${mapOf(v, v.word(ones + 14), 4, textAt)}`,
  `mi=${mapOf(v, v.word(ones + 15), 3, i32MapAt)} shape=${shapeAt(v, ones + 16)}`,
  `refers=${v.nullable(v.word(ones + 17))} ${v.word(v.word(ones + 17) + 2)}`,
  `us=${listOf(v, v.word(ones + 18), 2, textAt)} ub=${i32sAt(v, ones + 19)} ul=${listOf(v, v.word(ones + 20), 2, i64At)}`,
  `uq=${listOf(v, v.word(ones + 21), 2, u64At)} uu=${listOf(v, v.word(ones + 22), 1, u32At)} ui=${i32sAt(v, ones + 23)}`,
];

const moreTable = (v: View): string => {
  const at = v.word(AT_ROOT);
  const parts = shared(v, at, at + 4);
  parts.push(`me=${mapOf(v, v.word(at + 28), 3, eventAt)} skips=${v.word(v.word(at + 29))}`);
  return parts.join("\n  ");
};

const moreSoftTable = (v: View): string => {
  const at = v.word(AT_ROOT);
  const parts = shared(v, at, at + 6);
  parts.push(`raw=${v.nullable(at + 4)} rest=${mapOf(v, v.word(at + 30), 4, textAt)}`);
  return parts.join("\n  ");
};

export const items = (out: string[]): string => `[${out.join(" ")}]`;
const hue = (h: Hue): string => (h === Hue.Red ? "0" : "1");
export const tone = (t: Tone): string => (t === Tone.Soft ? "0" : t === Tone.Loud ? "1" : "2");
export const i32s = (xs: i32[]): string => items(xs.map((x: i32): string => `${x}`));
export const texts = (xs: string[]): string => items(xs.map((x: string): string => quoted(x)));
export const innerText = (o: Inner | null): string => (o === null ? "null" : `{${o.n} ${quoted(o.s)}}`);
export const softInnerText = (o: SoftInner | null): string => (o === null ? "null" : `{${o.n} ${quoted(o.s)}}`);

const eventText = (e: Event): string => {
  switch (e.kind) {
    case Ev.Open:
      return `open ${quoted(e.path)}`;
    case Ev.Close:
      return `close ${e.code}`;
  }
};

const shapeText = (s: Shape | null): string => {
  if (s === null) {
    return "null";
  }
  switch (s.part) {
    case Part.Round:
      return `round ${s.n}`;
    case Part.Square:
      return `square ${quoted(s.s)}`;
  }
};

const softShapeText = (s: SoftShape | null): string => {
  if (s === null) {
    return "null";
  }
  switch (s.part) {
    case Part.Round:
      return `round ${s.n}`;
    case Part.Square:
      return `square ${quoted(s.s)}`;
  }
};

/** A map's entries as `mapOf` writes them, with none lost. */
export const entries = <T>(m: Map<string, T>, value: (x: T) => string): string => {
  const out: string[] = [];
  for (const k of m.keys()) {
    out.push(quoted(k));
  }
  let i: i32 = 0;
  for (const x of m.values()) {
    out[i] = `${out[i]}=${value(x)}`;
    i += 1;
  }
  return `{${out.join(" ")}} 0`;
};

const u32Text = (x: u32): string => `${x}`;
const i32Text = (x: i32): string => `${x}`;
const i64Text = (x: i64): string => `${x}`;
const u64Text = (x: u64): string => `${x}`;
const rawText = (x: JsonRaw): string => quoted(x.text());
const numberText = (x: JsonNumber): string => quoted(x.text());
const textsOrNull = (xs: string[] | null): string => (xs === null ? "null" : texts(xs));
export const i32MapText = (m: Map<string, i32>): string => entries(m, i32Text);

const moreObject = (o: More): string => {
  const parts: string[] = [
    `word=${quoted(o.word)} num=${quoted(o.num.text())} hue=${hue(o.hue)} hues=${items(o.hues.map((x: Hue): string => hue(x)))}`,
    `xr=${items(o.xr.map((x: JsonRaw): string => rawText(x)))} xm=${items(o.xm.map((x: JsonNumber): string => numberText(x)))}`,
    `mu=${entries(o.mu, u32Text)} ml=${entries(o.ml, i64Text)}`,
    `mq=${entries(o.mq, u64Text)} mt=${entries(o.mt, tone)} mh=${entries(o.mh, hue)}`,
    `ma=${entries(o.ma, i32s)} ms=${entries(o.ms, textsOrNull)}`,
    `mn=${entries(o.mn, innerText)} mo=${entries(o.mo, quotedOrNull)}`,
    `mm=${entries(o.mm, numberText)} mr=${entries(o.mr, rawText)}`,
    `mi=${entries(o.mi, i32MapText)} shape=${shapeText(o.shape)}`,
    `refers=${quotedOrNull(o.refers.ref)} ${o.refers.n}`,
    `us=${texts(o.us)} ub=${items(o.ub.map((x: boolean): string => (x ? "1" : "0")))} ul=${items(o.ul.map((x: i64): string => i64Text(x)))}`,
    `uq=${items(o.uq.map((x: u64): string => u64Text(x)))} uu=${items(o.uu.map((x: u32): string => u32Text(x)))} ui=${i32s(o.ui)}`,
    `me=${entries(o.me, eventText)} skips=${o.skips.n}`,
  ];
  return parts.join("\n  ");
};

const moreSoftObject = (o: MoreSoft): string => {
  const raw = o.raw;
  const parts: string[] = [
    `word=${quoted(o.word)} num=${quoted(o.num.text())} hue=${hue(o.hue)} hues=${items(o.hues.map((x: Hue): string => hue(x)))}`,
    `xr=${items(o.xr.map((x: JsonRaw): string => rawText(x)))} xm=${items(o.xm.map((x: JsonNumber): string => numberText(x)))}`,
    `mu=${entries(o.mu, u32Text)} ml=${entries(o.ml, i64Text)}`,
    `mq=${entries(o.mq, u64Text)} mt=${entries(o.mt, tone)} mh=${entries(o.mh, hue)}`,
    `ma=${entries(o.ma, i32s)} ms=${entries(o.ms, textsOrNull)}`,
    `mn=${entries(o.mn, softInnerText)} mo=${entries(o.mo, quotedOrNull)}`,
    `mm=${entries(o.mm, numberText)} mr=${entries(o.mr, rawText)}`,
    `mi=${entries(o.mi, i32MapText)} shape=${softShapeText(o.shape)}`,
    `refers=${quotedOrNull(o.refers.ref)} ${o.refers.n}`,
    `us=${texts(o.us)} ub=${items(o.ub.map((x: boolean): string => (x ? "1" : "0")))} ul=${items(o.ul.map((x: i64): string => i64Text(x)))}`,
    `uq=${items(o.uq.map((x: u64): string => u64Text(x)))} uu=${items(o.uu.map((x: u32): string => u32Text(x)))} ui=${i32s(o.ui)}`,
    `raw=${raw === null ? "null" : rawText(raw)} rest=${entries(o.rest, rawText)}`,
  ];
  return parts.join("\n  ");
};

const strict = (json: u8[]): Outcome => {
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new More();
  const code = jsonDecode(d, object);
  const expected = `${code} at ${d.errorAt}, keyword ${d.failedKeyword}\n${code === 0 ? moreObject(object) : ""}`;
  d.reset(json, 0, toI32(json.length));
  // `reset` leaves it, and the table has to say it again.
  d.failedKeyword = 0;
  const out = new JsonTable<More>();
  const answer = jsonDecodeTable(d, out);
  const v = new View(out.words, out.used, json, moreTexts());
  const said = answer === v.word(AT_CODE) && (answer === 0) === (v.word(AT_ROOT) !== 0);
  const table = `${said ? "" : "header: "}${answer} at ${v.word(AT_ERROR)}, keyword ${d.failedKeyword}\n${answer === 0 ? moreTable(v) : ""}`;
  return new Outcome(table, expected, code);
};

const soft = (json: u8[]): Outcome => {
  const c = new JsonCoerceDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new MoreSoft();
  const code = jsonDecodeCoerce(c, object);
  const expected = `${code} ${moreSoftObject(object)}\n${softLog(c)}`;
  c.reset(json, 0, toI32(json.length));
  const out = new JsonTable<MoreSoft>();
  const answer = jsonDecodeTableCoerce(c, out);
  const v = new View(out.words, out.used, json, moreSoftTexts());
  return new Outcome(`${answer} ${moreSoftTable(v)}\n${softHeader(v)}`, expected, code);
};

/** Each key with the kind of value `Draw.value` writes for it. */
const KEYS: string =
  "word:s num:f hue:h hues:[h xr:[x xm:[f mu:{u ml:{l mq:{u mt:{t mh:{h ma:{[i ms:{N mn:{O mo:{S mm:{f mr:{x mi:{{i " +
  "shape:g refers:r us:[s ub:[b ul:[l uq:[u uu:[u ui:[i";
const MORE_KEYS: string = " me:{v skips:k";
const SOFT_KEYS: string = " raw:x zz:x yy:[x xx:f";

/** A whole document for both classes but for `me`, whose every prefix is decoded. */
const WHOLE: string =
  '"word":"w\\u00e9","num":1.50,"hue":"red","hues":["b\\u00fc","red"],"xr":[[1,{"a":"b"}],"r",true],"xm":[1,2.50],' +
  '"mu":{"a":4294967295},"ml":{"a":-9223372036854775808},"mq":{"a":18446744073709551615},"mt":{"a":2},"mh":{"a":"red"},' +
  '"ma":{"a":[1,2],"b":[]},"ms":{"a":null,"b":["x"]},"mn":{"a":null,"b":{"n":1,"s":"i"}},"mo":{"a":null,"b":"c"},' +
  '"mm":{"a":1.50},"mr":{"a":{"z":[1]},"b":false},"mi":{"a":{"b":1}},"shape":{"part":"r","n":3},"refers":{"$ref":"#/a","n":2},' +
  '"us":["a","b"],"ub":[true,false],"ul":[1,-1],"uq":[1,2],"uu":[1,2],"ui":[1,2]';

/** Whether the table and the object of `text` say the same, which it prints when they do not. */
const agrees = (isStrict: boolean, text: string): i32 => {
  const o = isStrict ? strict(bytes(text)) : soft(bytes(text));
  if (o.table !== o.object) {
    console.log(`FAIL  more: ${text}\n  the table: ${o.table}\n  the object: ${o.object}`);
    return -1;
  }
  return o.code === 0 ? 1 : 0;
};

/** Decodes every prefix of `text`, and prints how many were whole. */
const prefixes = (isStrict: boolean, text: string): boolean => {
  let whole: i32 = 0;
  for (let n: i32 = 0; n <= toI32(text.length); n += 1) {
    const one = agrees(isStrict, text.slice(0, n));
    if (one < 0) {
      return false;
    }
    whole += one;
  }
  console.log(`${isStrict ? "more" : "more soft"}: ${text.length + 1} prefixes agree, ${whole} whole`);
  return true;
};

const ROUNDS: i32 = 3000;

const generated = (isStrict: boolean, draw: Draw): boolean => {
  let whole: i32 = 0;
  for (let i: i32 = 0; i < ROUNDS; i += 1) {
    const one = agrees(isStrict, draw.document(`${KEYS}${isStrict ? MORE_KEYS : SOFT_KEYS}`, ""));
    if (one < 0) {
      return false;
    }
    whole += one;
  }
  console.log(`${isStrict ? "more" : "more soft"}: ${ROUNDS} documents agree, ${whole} whole`);
  return true;
};

/** A string, a number and the strings of a class and of a variant that `coerce` gives up on: each takes its default. */
const REPAIRED: string =
  '{"word":[],"num":"x","xm":["x",1.50],"mm":{"a":"y","b":2},"shape":{"part":"Square","s":[]},"mn":{"a":{"s":[]}},"hues":["green"]}';

const repaired = (): boolean => {
  const agreed = agrees(false, REPAIRED) >= 0;
  console.log(`more soft: four defaults agree ${agreed}`);
  return agreed;
};

const oneOf = (v: OfOne): i32 => (v.part === Part.Round ? v.n : 0);
const twoOf = (v: OfTwo): i32 => (v.part === Part.Round ? v.n : 0);

/** Whether two classes that differ in the text of their tag alone have layouts of two hashes. */
const tagged = (): boolean => {
  const one = new JsonTable<TagOne>();
  const two = new JsonTable<TagTwo>();
  const first = bytes('{"part":"one","n":1}');
  const second = bytes('{"part":"two","n":1}');
  const codes =
    jsonDecodeTable(new JsonDecoder(first, 0, toI32(first.length), new JsonLimits()), one) |
    jsonDecodeTable(new JsonDecoder(second, 0, toI32(second.length), new JsonLimits()), two);
  const differ = one.words[AT_HASH] !== two.words[AT_HASH];
  console.log(`tags: ${codes}, ${oneOf(new TagOne())} and ${twoOf(new TagTwo())}, hashes differ ${differ}`);
  return differ;
};

/** Runs them all, and answers whether the two decodes agreed throughout. */
export const more = (): boolean =>
  tagged() &&
  repaired() &&
  prefixes(true, `{${WHOLE},"me":{"a":{"type":"Close","code":2}},"skips":{"zz":[1],"n":4}}`) &&
  prefixes(false, `{${WHOLE},"raw":[1,{"b":"c"}],"zz":[1,"two"],"yy":false,"xx":12.50,"ww":"v"}`) &&
  generated(true, new Draw(1181783497, 400)) &&
  generated(false, new Draw(521288629, 9));
