// A module `nish schema` wrote (tests/schema/basic.json, regenerated and
// compared by tests/run.js's schema section) decodes as its schema says:
// required keys, optional ones that start at their default, a renamed
// reserved word, nested and array-of-object classes, and the root's
// `additionalProperties: false` as `unknown: "error"`. Each class keeps its
// own rule under both settings of the decoder's `ignoreUnknown`: the root
// refuses an unknown key, the address beside it steps over one, and the
// address's `geo`, which says `additionalProperties: false`, refuses one.
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_MISSING, JSON_DECODE_OK, JSON_DECODE_TYPE, JSON_DECODE_UNKNOWN, JsonDecoder, jsonDecode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { User } from "./user";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decodeWith = (text: string, out: User, ignoreUnknown: boolean): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  d.ignoreUnknown = ignoreUnknown;
  jsonDecode(d, out);
  return d.failed;
};

const decode = (text: string, out: User): i32 => decodeWith(text, out, false);

const REQUIRED: string = `{"id":4294967295,"name":"Bo","tags":["a"],"address":{"street":"Main","zip":12345,"extra":1}}`;

export const main = (): i32 => {
  const t = new Suite("schema_decode");

  const u = new User();
  t.eqI32("required only: decodes", decode(REQUIRED, u), JSON_DECODE_OK);
  t.ok("required only: the u32 holds its maximum", u.id === 4294967295);
  t.eqStr("required only: the string", u.name, "Bo");
  t.ok("required only: optional fields start at their defaults",
    u.score === 1.5 && u.active && u.email_address === "" && u.phones.length === 0 && u.class_ === "");
  t.ok("required only: the nested class ignores an unknown key", u.address.zip === 12345);

  const full = new User();
  t.eqI32("full: decodes",
    decode(`{"id":1,"name":"A","tags":[],"address":{},"score":2,"active":false,` +
      `"email_address":"a@b","phones":[{"number":"1"},{"number":"2"}],"class":"x"}`, full), JSON_DECODE_OK);
  t.ok("full: the renamed key lands in its field", full.class_ === "x");
  t.ok("full: an array of objects decodes", full.phones.length === 2 && full.phones[1].number === "2");
  t.ok("full: given optional values replace the defaults", full.score === 2 && !full.active);

  t.eqI32("additionalProperties false: an unknown key is refused",
    decode(`{"id":1,"name":"A","tags":[],"address":{},"zzz":1}`, new User()), JSON_DECODE_UNKNOWN);
  for (const ignore of [false, true]) {
    const setting = ignore ? "ignoreUnknown on" : "ignoreUnknown off";
    t.eqI32(`${setting}: the root still refuses an unknown key`,
      decodeWith(`{"id":1,"name":"A","tags":[],"address":{},"zzz":1}`, new User(), ignore), JSON_DECODE_UNKNOWN);
    t.eqI32(`${setting}: the address still steps over one`,
      decodeWith(`{"id":1,"name":"A","tags":[],"address":{"extra":1,"geo":{"lat":2}}}`, new User(), ignore),
      JSON_DECODE_OK);
    t.eqI32(`${setting}: the geo inside the address still refuses one`,
      decodeWith(`{"id":1,"name":"A","tags":[],"address":{"geo":{"lat":2,"x":3}}}`, new User(), ignore),
      JSON_DECODE_UNKNOWN);
  }
  t.eqI32("required: a missing key is refused",
    decode(`{"id":1,"tags":[],"address":{}}`, new User()), JSON_DECODE_MISSING);
  t.eqI32("type: a string for the integer is refused",
    decode(`{"id":"x","name":"A","tags":[],"address":{}}`, new User()), JSON_DECODE_TYPE);
  return t.done();
};
