// `jsonDecodeTable` beside `jsonDecode`: the words of each small table, what a
// reader makes of them, and the object `jsonDecode` fills from the same JSON.
// `random.ts` holds the two together over generated documents, and `more.ts`
// does it for the kinds of field and the options the classes here leave out.
import { JsonLimits } from "nish/json-tokenizer";
import {
  JSON_DECODE_TABLE_LIMIT,
  JsonCoerceDecoder,
  JsonDecoder,
  JsonTable,
  jsonDecode,
  jsonDecodeCoerce,
  jsonDecodeTable,
  jsonDecodeTableCoerce,
} from "nish/json-typed";
import { bounds } from "./bounds";
import { Flat, flat } from "./flat";
import { more } from "./more";
import { named } from "./named";
import { docObject, softObject } from "./objects";
import { random } from "./random";
import { Doc, Soft } from "./shapes";
import { MI_AT, docTable, docTexts, softTable, softTexts } from "./tables";
import { tight } from "./tight";
import { AT_CODE, AT_ERROR, AT_FIRST_ROW, AT_LOG, AT_REPAIRS, AT_ROOT, AT_STOPPED, View, bytes } from "./view";

/** The table's words but for the map key, which differs from run to run. */
const dump = (v: View): string => {
  const out: string[] = [];
  for (let i: i32 = 0; i < v.used; i += 1) {
    out.push(i >= 4 && i < 8 ? "*" : `${v.word(i)}`);
  }
  return out.join(" ");
};

/** Decodes `text` both ways as a `Doc` and prints the table, and the object when it differs. */
const strict = (name: string, text: string, words: boolean): void => {
  const json = bytes(text);
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new Doc();
  const code = jsonDecode(d, object);
  const at = d.errorAt;
  d.reset(json, 0, toI32(json.length));
  const out = new JsonTable<Doc>();
  const answer = jsonDecodeTable(d, out);
  const v = new View(out.words, out.used, json, docTexts());
  console.log(`${name}: ${answer}, root ${v.word(AT_ROOT)}, code ${v.word(AT_CODE)}, at ${v.word(AT_ERROR)}`);
  if (words) {
    console.log(`  ${dump(v)}`);
  }
  if (answer !== code || v.word(AT_CODE) !== code || v.word(AT_ERROR) !== at) {
    console.log(`  DIFFERS: jsonDecode answers ${code} at ${at}`);
  }
  if (code === 0) {
    const table = docTable(v);
    console.log(`  ${table}`);
    const expected = docObject(object);
    if (table !== expected) {
      console.log(`  DIFFERS: ${expected}`);
    }
  }
};

/** `strict` for `Soft`, with its repair log. */
const soft = (name: string, text: string, words: boolean): void => {
  const json = bytes(text);
  const c = new JsonCoerceDecoder(json, 0, toI32(json.length), new JsonLimits());
  const object = new Soft();
  const code = jsonDecodeCoerce(c, object);
  const expected = `${code} ${softObject(object)}\n  stopped ${c.stopped}, ${c.repairCount} repairs, at ${c.errorAt}`;
  c.reset(json, 0, toI32(json.length));
  const out = new JsonTable<Soft>();
  const answer = jsonDecodeTableCoerce(c, out);
  const v = new View(out.words, out.used, json, softTexts());
  console.log(`${name}: ${answer}, root ${v.word(AT_ROOT)}, code ${v.word(AT_CODE)}`);
  if (words) {
    console.log(`  ${dump(v)}`);
  }
  const fields = `${softTable(v)}\n  stopped ${v.word(AT_STOPPED)}, ${v.word(AT_REPAIRS)} repairs, at ${v.word(AT_ERROR)}`;
  console.log(`  ${fields}`);
  const log = v.word(AT_LOG);
  for (let i: i32 = 0; log !== 0 && i < v.word(log); i += 1) {
    const at = log + 1 + i * 4;
    console.log(`  repair at ${v.word(at)}: ${v.word(at + 1)} ${v.word(at + 2)} ${v.word(at + 3)}`);
  }
  if (`${answer} ${fields}` !== expected) {
    console.log(`  DIFFERS: ${expected}`);
  }
};

const FULL: string =
  '{"A":5,"b":4294967295,"c":-9223372036854775808,"d":18446744073709551615,"e":-1.25e2,"f":false,' +
  '"s":"q\\"\\u00e9","t":"\u00e9","tn":"","inner":{"n":3,"s":"i"},"link":{"n":4},"num":12.50,"raw":[1,{"z":2}],' +
  '"xi":[1,-2,3],"xu":[4294967295],"xb":[true,false],"xl":[-1,2],"xq":[1],"xf":[1.5,-0.25],"xs":["","b\\n"],"xz":[],' +
  '"ins":[{"n":1},{"n":2,"s":""}],"tone":2,"tones":[0,1],"mi":{"k":1,"":2},"mb":{"y":true,"n":false},' +
  '"mf":{"h":0.5},"ms":{"p":"v"},"mc":{"q":{"n":9}},"mz":{},"ev":{"type":"Close","code":8},' +
  '"evs":[{"type":"Open","path":"/a"},{"type":"Close","code":1}],"names":["u","v"],"zz":[null],"yy":"w"}';

const BARE: string =
  '{"A":1,"d":2,"raw":null,"xi":[],"xb":[],"xq":[],"xf":[],"mi":{},"mb":{},"mf":{},"mc":{},"ev":{"type":"Open","path":""},"evs":[]}';

/** `BARE` with `text` in the place of its empty `mi`. */
const withMi = (text: string): string => {
  const empty = '"mi":{}';
  const at = BARE.indexOf(empty);
  return `${BARE.slice(0, at)}${text}${BARE.slice(at + empty.length)}`;
};

/** A `Doc` whose `mi` holds `n` keys, which is past the eight a map needs for an index. */
const manyKeys = (n: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(i % 3 === 0 ? `"k\\u00e9${i}":${i}` : `"k${i}":${i}`);
  }
  return withMi(`"mi":{${parts.join(",")}}`);
};

/** Looks up every key of a big map through its index, and one it does not hold. */
const index = (n: i32): void => {
  const json = bytes(manyKeys(n));
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const out = new JsonTable<Doc>();
  const code = jsonDecodeTable(d, out);
  const v = new View(out.words, out.used, json, docTexts());
  const row = v.word(v.word(AT_ROOT) + MI_AT);
  const absent = v.word(row + 1) > 0 ? v.find(row, 3, bytes("absent")) : -1;
  console.log(`index: ${code}, ${v.word(row)} keys, ${v.word(row + 1)} places, ${v.lost(row, 3)} lost, absent ${absent}`);
};

/** A table of the room `words`, which a full document does not fit. */
const limited = (words: i32): void => {
  const json = bytes(FULL);
  const d = new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());
  const out = new JsonTable<Doc>();
  out.maxWords = words;
  const code = jsonDecodeTable(d, out);
  const root = out.used > AT_ROOT ? out.words[AT_ROOT] : 0;
  const header = out.used >= AT_FIRST_ROW ? `code ${out.words[AT_CODE]}` : "no header";
  console.log(`limit ${words}: ${code === JSON_DECODE_TABLE_LIMIT}, root ${root}, ${header}`);
};

/** A table decoded into again under the lower limit `words`, which it had outgrown. */
const lowered = (words: i32): void => {
  const json = bytes(FULL);
  const out = new JsonTable<Doc>();
  const first = jsonDecodeTable(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out);
  out.maxWords = words;
  const code = jsonDecodeTable(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out);
  const within = out.used <= words && toI32(out.words.length) <= words;
  console.log(`limit lowered to ${words}: ${first}, then ${code}, within it ${within}`);
};

const smallest = (): void => {
  const json = bytes('{"done":true,"name":"ab"}');
  const out = new JsonTable<Flat>();
  const code = flat(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out);
  const words: string[] = [];
  for (let i: i32 = AT_ROOT; i < out.used && i < toI32(out.words.length); i += 1) {
    words.push(`${out.words[i]}`);
  }
  console.log(`flat ${code}: ${words.join(" ")}`);
};

export const main = (): i32 => {
  smallest();
  strict("full", FULL, true);
  strict("bare", BARE, true);
  strict("wrong type", '{"A":"5"}', true);
  strict("missing", '{"A":5}', false);
  strict("cut", '{"A":5,"b"', false);
  strict("duplicate field", '{"A":5,"A":6}', false);
  strict("duplicate key", withMi('"mi":{"p":1,"q":2,"\\u0070":3}'), false);
  strict("duplicate key, then worse", withMi('"mi":{"p":1,"p":2},"xi":4'), false);
  soft("soft", '{"a":"12","b":-1,"c":"x","d":1.0,"e":"2.5","f":1,"s":7,"t":"","inner":[],"link":{"n":"3"},"num":"6","raw":[ ],"xi":["1",2],"xs":["a",3],"ins":[{"n":1},4],"tone":9,"tones":[2,"0"],"mi":{"k":"5"},"ms":{"u":true},"mc":{"w":{"s":1}}}', true);
  soft("soft empty", "{}", true);
  soft("soft stopped", '{"a":1,"s":"b","xs":["c"', false);
  soft("soft duplicate", '{"a":1,"a":2,"mi":{"p":1,"p":2}}', false);
  index(8);
  index(9);
  index(300);
  limited(0);
  limited(14);
  limited(64);
  lowered(64);
  bounds();
  named();
  return more() && tight() ? random() : 1;
};
