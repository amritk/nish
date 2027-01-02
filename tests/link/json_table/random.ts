// Documents of every shape, right and wrong, decoded both ways: a table and the
// object `jsonDecode` fills must say the same, in the values, the code, the
// offset and, for a `coerce` class, the repair log. The seed is fixed, so a
// failure prints a document that fails again.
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
import { docObject, softObject } from "./objects";
import { Doc, Soft } from "./shapes";
import { MI_AT, docTable, docTexts, softTable, softTexts } from "./tables";
import { AT_CODE, AT_ERROR, AT_LOG, AT_REPAIRS, AT_ROOT, AT_STOPPED, View, bytes } from "./view";

const ROUNDS: i32 = 6000;

/** Each key with the kind of value it takes, in the letters `Draw.value` reads, where `=` comes before the values themselves. */
const DOC_KEYS: string =
  "A:i b:u c:l d:u e:f f:b s:s t:S tn:S inner:o link:O num:f raw:x xi:[i xu:[u xb:[b xl:[l xq:[u xf:[f xs:[s " +
  "xz:[s ins:[o tone:t tones:[t mi:{i mb:{b mf:{f ms:{s mc:{o mz:{i ev:v evs:[v names:w more:x";
/** `DOC_KEYS` that a `Doc` cannot be without. */
const REQUIRED: string = " A d raw xi xb xq xf mi mb mf mc ev evs ";
const SOFT_KEYS: string =
  "a:i b:u c:l d:u e:f f:b s:s t:S inner:o link:O num:f raw:x xi:[i xs:[s xf:[f ins:[o tone:t tones:[t mi:{i ms:{s mc:{o";

const JUNK: string =
  'null true false 0 1 2 -0 1.0 1e2 0.5 -7 4294967296 12345678901234567890 [] {} "" "true" "1" "0" "1.0" "yes" ' +
  '[1,"a"] {"a":{"b":[1]}} "\\u00e9\\n" "\\ud83d\\ude00" [ 1 tru "';
const NAMES: string = 'a b c é \\u0061 \\u00e9 a\\/b 200 longer-key $ref ab';

export const split = (words: string, by: i32): string[] => {
  const out: string[] = [];
  let from: i32 = 0;
  for (let i: i32 = 0; i < toI32(words.length); i += 1) {
    if (words.charCodeAt(i) === by) {
      out.push(words.slice(from, i));
      from = i + 1;
    }
  }
  out.push(words.slice(from));
  return out;
};

/** A seeded source of documents. */
export class Draw {
  x: u32;
  /** One value in this many is junk. */
  wrong: i32;

  constructor(seed: u32, wrong: i32) {
    this.x = seed;
    this.wrong = wrong;
  }

  below(n: i32): i32 {
    let x = this.x;
    x = x ^ (x << 13);
    x = x ^ (x >> 17);
    x = x ^ (x << 5);
    this.x = x;
    return n > 0 ? toI32(x % toU32(n)) : 0;
  }

  pick(words: string, by: i32): string {
    const all = split(words, by);
    const i = this.below(toI32(all.length));
    return i >= 0 && i < toI32(all.length) ? all[i] : "";
  }

  value(kind: string): string {
    if (this.below(this.wrong) === 0) {
      return this.pick(JUNK, 32);
    }
    const inner = kind.slice(1);
    switch (kind.charCodeAt(0)) {
      case 105:
        return this.pick("0 1 -1 2147483647 -2147483648 42", 32);
      case 117:
        return this.pick("0 1 7 4294967295", 32);
      case 108:
        return this.pick("0 -1 9223372036854775807 -9223372036854775808", 32);
      case 102:
        return this.pick("0 -0.5 1e3 2.25 1.10 0.1", 32);
      case 98:
        return this.pick("true false", 32);
      case 83:
        return this.below(4) === 0 ? "null" : this.value("s");
      case 115:
        return this.pick('"" "x" "text" "é" "q\\"q" "\\u00e9\\n" "a-longer-text"', 32);
      case 120:
        return this.pick('null 1.50 "r" [1,{"a":2}] {"k":"\\u0041"} true', 32);
      case 116:
        return this.pick("0 1 2", 32);
      case 79:
        return this.below(4) === 0 ? "null" : this.value("o");
      case 111:
        return this.pick('{"n":1} {"n":2,"s":"i"} {"s":"\\n","n":3} {"n":4,"s":""}', 32);
      case 118:
        return this.pick('{"type":"Open","path":"/a"} {"type":"Close","code":7} {"type":"Close","code":8} {"type":"Open","path":""}', 32);
      case 119:
        return this.pick('null "one" ["a","b"] [] "\\u00e9"', 32);
      case 103:
        return this.pick('null {"part":"r","n":4} {"part":"Square","s":"x"} {"n":1,"part":"r"}', 32);
      case 104:
        return this.pick('"red" "b\\u00fc" "bü"', 32);
      case 107:
        return this.pick('{"n":4} {} {"zz":[1,{}],"n":5} {"n":6,"zz":1}', 32);
      case 114:
        return this.pick('{"$ref":"#/a"} {"n":2} {"$ref":null,"n":3} {"n":4,"$ref":"\\u0023"} {}', 32);
      case 78:
        return this.below(4) === 0 ? "null" : this.value("[s");
      case 63:
        return this.below(4) === 0 ? "null" : this.value(inner);
      case 61:
        return this.pick(inner, 124);
      case 91:
        return this.list(inner);
      default:
        return this.map(inner);
    }
  }

  list(kind: string): string {
    const out: string[] = [];
    const n = this.below(4);
    for (let i: i32 = 0; i < n; i += 1) {
      out.push(this.value(kind));
    }
    return `[${out.join(",")}]`;
  }

  map(kind: string): string {
    const out: string[] = [];
    const big = this.below(20) === 0;
    const n = big ? 9 + this.below(30) : this.below(4);
    for (let i: i32 = 0; i < n; i += 1) {
      const repeat = this.below(big ? 400 : 8) === 0;
      out.push(`"${repeat ? this.pick(NAMES, 32) : `k${i}`}":${this.value(kind)}`);
    }
    return `{${out.join(",")}}`;
  }

  /** An object of `keys`, some left out, some twice, sometimes cut short. */
  document(keys: string, required: string): string {
    const out: string[] = [];
    for (const entry of split(keys, 32)) {
      const colon = entry.indexOf(":");
      const key = entry.slice(0, colon);
      const kept = required.includes(` ${key} `) ? this.below(150) !== 0 : this.below(3) !== 0;
      if (kept) {
        out.push(`"${key}":${this.value(entry.slice(colon + 1))}`);
      }
      if (this.below(300) === 0) {
        out.push(`"${key}":${this.pick(JUNK, 32)}`);
      }
    }
    const text = `{${out.join(this.below(5) === 0 ? " , " : ",")}}`;
    return this.below(40) === 0 ? text.slice(0, this.below(toI32(text.length))) : text;
  }
}

/** What both decodes of one document say, and how the decode ended. */
export class Outcome {
  table: string;
  object: string;
  code: i32;

  constructor(table: string, object: string, code: i32) {
    this.table = table;
    this.object = object;
    this.code = code;
  }
}

const strict = (json: u8[]): Outcome => {
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new Doc();
  const code = jsonDecode(d, object);
  const expected = `${code} at ${d.errorAt}\n${code === 0 ? docObject(object) : ""}`;
  d.reset(json, 0, toI32(json.length));
  const out = new JsonTable<Doc>();
  const answer = jsonDecodeTable(d, out);
  const v = new View(out.words, out.used, json, docTexts());
  const root = v.word(AT_ROOT);
  const lost = root === 0 ? 0 : v.lost(v.word(root + MI_AT), 3);
  const said = answer === v.word(AT_CODE) && (answer === 0) === (root !== 0) && lost === 0;
  const text = answer === 0 ? docTable(v) : "";
  return new Outcome(`${said ? "" : `header, or ${lost} keys lost: `}${answer} at ${v.word(AT_ERROR)}\n${text}`, expected, code);
};

/** How a coerced decode ended and what it repaired, as `softHeader` reads them from a table. */
export const softLog = (c: JsonCoerceDecoder): string => {
  const out: string[] = [`${c.stopped} ${c.errorAt} ${c.repairCount}`];
  for (let i: i32 = 0; i < c.repairCount && i < c.maxRepairs; i += 1) {
    out.push(`${c.repairAt(i)} ${c.repairCode(i)} ${c.repairKeyword(i)} ${c.repairAction(i)}`);
  }
  return out.join("\n");
};

export const softHeader = (v: View): string => {
  const out: string[] = [`${v.word(AT_STOPPED)} ${v.word(AT_ERROR)} ${v.word(AT_REPAIRS)}`];
  const log = v.word(AT_LOG);
  for (let i: i32 = 0; log !== 0 && i < v.word(log); i += 1) {
    const at = log + 1 + i * 4;
    out.push(`${v.word(at)} ${v.word(at + 1)} ${v.word(at + 2)} ${v.word(at + 3)}`);
  }
  return out.join("\n");
};

const soft = (json: u8[]): Outcome => {
  const c = new JsonCoerceDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new Soft();
  const code = jsonDecodeCoerce(c, object);
  const expected = `${code} ${softObject(object)}\n${softLog(c)}`;
  c.reset(json, 0, toI32(json.length));
  const out = new JsonTable<Soft>();
  const answer = jsonDecodeTableCoerce(c, out);
  const v = new View(out.words, out.used, json, softTexts());
  return new Outcome(`${answer} ${softTable(v)}\n${softHeader(v)}`, expected, v.word(AT_STOPPED));
};

/** Runs every round, and prints how many documents of each sort agreed. */
export const random = (): i32 => {
  const strictly = new Draw(2463534242, 400);
  const softly = new Draw(88172645, 9);
  let whole: i32 = 0;
  let refused: i32 = 0;
  let twice: i32 = 0;
  for (let i: i32 = 0; i < ROUNDS; i += 1) {
    const isStrict = i % 2 === 0;
    const text = isStrict ? strictly.document(DOC_KEYS, REQUIRED) : softly.document(SOFT_KEYS, "");
    const o = isStrict ? strict(bytes(text)) : soft(bytes(text));
    if (o.table !== o.object) {
      console.log(`FAIL  random: ${text}\n  the table: ${o.table}\n  the object: ${o.object}`);
      return 1;
    }
    whole += o.code === 0 ? 1 : 0;
    refused += o.code === 0 ? 0 : 1;
    twice += o.code === -23 ? 1 : 0;
  }
  console.log(`random: ${ROUNDS} documents agree: ${whole} whole, ${refused} stopped, ${twice} of them at a repeated key`);
  return 0;
};
