// Typed JSON's `constraints` option, each keyword decoded once passing and
// once failing. A failure prints `failed errorAt failedKeyword`: the code is
// JSON_DECODE_CONSTRAINT (-27), the offset is the value's first byte (an
// array's `[` for `uniqueItems`), and the keyword is its JSON_KEYWORD_*.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";
import { Lists } from "./arrays";
import { Big, Floats, Ints } from "./numbers";
import { Plain } from "./plain";
import { Evil, Levels, Names } from "./strings";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** Decodes `text` into `out` and gives `failed errorAt failedKeyword`. */
const decode = <T>(text: string, out: T): string => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecode(d, out);
  return `${d.failed} ${d.errorAt} ${d.failedKeyword}`;
};

const show = (name: string, result: string): void => {
  console.log(`${name}: ${result}`);
};

export const main = (): i32 => {
  show("ints pass", decode(`{"a":-5,"b":3999999999,"c":-9000000000,"d":9000000000000000000,"m":-9}`, new Ints()));
  show("minimum", decode(`{"a":-6}`, new Ints()));
  show("maximum", decode(`{"a": 6}`, new Ints()));
  show("exclusiveMinimum", decode(`{"b":1}`, new Ints()));
  show("exclusiveMaximum u32", decode(`{"b":4000000000}`, new Ints()));
  show("minimum i64", decode(`{"c":-9000000001}`, new Ints()));
  show("exclusiveMaximum i64", decode(`{"c":9000000000}`, new Ints()));
  show("maximum u64", decode(`{"d":9000000000000000001}`, new Ints()));
  show("maximum u64 past 2^63, unsigned", decode(`{"d":10000000000000000000}`, new Ints()));
  show("multipleOf", decode(`{"m":10}`, new Ints()));
  show("first failure wins", decode(`{"a":9,"m":10}`, new Ints()));

  show("floats pass", decode(`{"x":0.5,"y":0.999,"z":1.75}`, new Floats()));
  show("f64 minimum", decode(`{"x":0.4999}`, new Floats()));
  show("f64 maximum", decode(`{"x":1.5000001}`, new Floats()));
  show("f64 exclusiveMinimum", decode(`{"y":-1}`, new Floats()));
  show("f64 exclusiveMaximum", decode(`{"y":1e0}`, new Floats()));
  show("f64 multipleOf", decode(`{"z":0.3}`, new Floats()));

  show("JsonNumber pass", decode(`{"n":99999999999999999999999.9}`, new Big()));
  show("JsonNumber maximum, exact", decode(`{"n":100000000000000000000000.1}`, new Big()));
  show("JsonNumber minimum", decode(`{"n":-0.1}`, new Big()));
  show("JsonNumber multipleOf, exact", decode(`{"n":0.15}`, new Big()));

  show("strings pass", decode(`{"name":"\\u00e9t\\u00e9","code":"QX42","mail":"x@y.org","role":"admin","kind":"user","nick":null}`, new Names()));
  show("minLength", decode(`{"name":"a"}`, new Names()));
  show("maxLength counts code points", decode(`{"name":"abcde"}`, new Names()));
  show("pattern", decode(`{"code":"qx42"}`, new Names()));
  show("format", decode(`{"mail":"not a mail"}`, new Names()));
  show("enum", decode(`{"role":"guest"}`, new Names()));
  show("const", decode(`{"kind":"users"}`, new Names()));
  show("maxLength on a | null field", decode(`{"nick":"long"}`, new Names()));

  show("integer enum pass", decode(`{"level":-1,"version":2}`, new Levels()));
  show("integer enum", decode(`{"level":4}`, new Levels()));
  show("integer const", decode(`{"version":3}`, new Levels()));

  show("lists pass", decode(`{"tags":["a","b"],"ids":[1,2,3],"flags":[true,false],"big":[1,18000000000000000000],"props":{"k":1}}`, new Lists()));
  show("minItems", decode(`{"tags":[]}`, new Lists()));
  show("maxItems", decode(`{"tags":["a","b","c","d"]}`, new Lists()));
  show("uniqueItems strings", decode(`{"tags":["a","b","a"]}`, new Lists()));
  show("uniqueItems i32", decode(`{"ids": [1,2,1]}`, new Lists()));
  show("uniqueItems boolean", decode(`{"flags":[true,true]}`, new Lists()));
  show("uniqueItems u64", decode(`{"big":[18000000000000000000,18000000000000000000]}`, new Lists()));
  show("minProperties", decode(`{"props":{}}`, new Lists()));
  show("maxProperties", decode(`{"props":{"a":1,"b":2,"c":3}}`, new Lists()));
  show("null skips the checks", decode(`{"ids":null,"props":null}`, new Lists()));

  // At a bound a value passes; a value of the wrong type fails as it does
  // with no constraint, not as a constraint.
  show("at the integer bounds", decode(`{"a":-5,"m":-3}`, new Ints()) + " / " + decode(`{"a":5}`, new Ints()));
  show("at the f64 bounds", decode(`{"x":0.5}`, new Floats()) + " / " + decode(`{"x":1.5}`, new Floats()));
  show("at the length bounds", decode(`{"name":"ab"}`, new Names()) + " / " + decode(`{"name":"abcd"}`, new Names()));
  show("minLength, empty string", decode(`{"name":""}`, new Names()));
  show("maxLength, four astral code points pass", decode(`{"name":"\\ud83d\\ude00\\ud83d\\ude00\\ud83d\\ude00\\ud83d\\ude00"}`, new Names()));
  show("maxLength, five astral code points", decode(`{"name":"\\ud83d\\ude00\\ud83d\\ude00\\ud83d\\ude00\\ud83d\\ude00\\ud83d\\ude00"}`, new Names()));
  show("uniqueItems, one element", decode(`{"tags":["a"]}`, new Lists()));
  show("maxItems and uniqueItems both broken", decode(`{"tags":["a","a","a","a"]}`, new Lists()));
  show("wrong type is not a constraint failure", decode(`{"a":"x"}`, new Ints()));

  // 20,000 `a`s and a `b`: linear time answers at once, where a backtracking
  // matcher would not finish.
  let evil = "";
  for (let i: i32 = 0; i < 1000; i += 1) {
    evil = `${evil}aaaaaaaaaaaaaaaaaaaa`;
  }
  show("pattern in linear time", decode(`{"s":"${evil}b"}`, new Evil()));
  show("pattern in linear time, passing", decode(`{"s":"${evil}"}`, new Evil()));
  show("unconstrained", decode(`{"a":-99,"s":""}`, new Plain()));
  return 0;
};
