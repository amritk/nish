// A module `nish schema --coerce` wrote from tests/schema/coerce.json
// (regenerated and compared by tests/run.js's schema section) decodes with
// jsonDecodeCoerce: a value that converts is converted, one that does not
// takes its field's default, an array over `maxItems` or with a repeat starts
// over empty, and the same holds in every class the root reaches:
// a nested object, an array element, a map value and a variant of a
// nullable union.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JsonCoerceDecoder, jsonDecodeCoerce, jsonEncode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { Cat, Order, OrderPetTag } from "./order";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** The reason a strict decode would have given, 0 when nothing was repaired. */
const decode = (text: string, out: Order): i32 => {
  const src = bytes(text);
  const d = new JsonCoerceDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecodeCoerce(d, out);
  return d.reason;
};

const encode = (order: Order): string => {
  const w = new JsonWriter(new Array<u8>(1024), 0);
  jsonEncode(w, order);
  return w.text();
};

const CLEAN: string =
  `{"id":7,"status":"done","rate":0.25,"paid":true,"note":"n","price":1.25,"tags":["a","b"],` +
  `"ship":{"city":"Oslo","zip":150},"lines":[{"sku":"ab","count":2}],"places":{"home":{"city":"Bergen","zip":500}},` +
  `"pet":{"kind":"cat","lives":9},"parent":null}`;

const LOOSE: string =
  `{"id":"7","status":"done","rate":"0.25","paid":1,"note":5,"price":1.255,"tags":["a","a","b","c"],` +
  `"ship":{"city":12,"zip":"150"},"lines":[{"sku":"abcde","count":"2"}],"places":{"home":{"city":true,"zip":1}},` +
  `"pet":{"kind":"cat","lives":"9"},"parent":null}`;

export const main = (): i32 => {
  const t = new Suite("schema_coerce");

  const clean = new Order();
  t.eqI32("clean: nothing to repair", decode(CLEAN, clean), JSON_DECODE_OK);
  t.eqStr("clean: encodes as it was read", encode(clean), CLEAN);

  const loose = new Order();
  t.ok("loose: the decoder says it repaired", decode(LOOSE, loose) !== JSON_DECODE_OK);
  t.ok("loose: numbers in strings convert", loose.id === 7 && loose.rate === 0.25);
  t.ok("loose: 1 reads as true", loose.paid);
  const note = loose.note;
  t.ok("loose: a number reads as the string it was written in", note !== null && note === "5");
  t.eqStr("loose: each class it reaches is repaired too",
    encode(loose),
    `{"id":7,"status":"done","rate":0.25,"paid":true,"note":"5","price":0,"tags":[],` +
      `"ship":{"city":"12","zip":150},"lines":[{"sku":"","count":2}],"places":{"home":{"city":"true","zip":100}},` +
      `"pet":{"kind":"cat","lives":9},"parent":null}`);

  // Neither field starts at the default a repair has to give it.
  const bad = new Order();
  bad.paid = true;
  bad.pet = new Cat();
  t.ok("bad: the decoder says it repaired",
    decode(`{"id":0,"status":"lost","rate":1e999,"paid":"yes","note":[],"price":0.005,"pet":{"kind":"cow"}}`, bad) !== JSON_DECODE_OK);
  t.ok("bad: below the minimum takes the smallest value", bad.id === 1);
  t.ok("bad: no enum value takes the first", bad.status === "open");
  t.ok("bad: a number past the double range takes its default", bad.rate === 0.5);
  t.ok("bad: `yes` is no boolean", !bad.paid);
  t.ok("bad: a missing array starts empty, its @default unused", bad.tags.length === 0);
  t.ok("bad: an unknown tag on a nullable union reads as null", bad.pet === null);

  const pets = new Order();
  decode(`{"pet":{"name":7,"kind":"dog"},"parent":{"id":"9"}}`, pets);
  const pet = pets.pet;
  t.ok("union: a variant is repaired", pet !== null && pet.kind === OrderPetTag.Dog && pet.name === "7");
  const parent = pets.parent;
  t.ok("recursive: the class it nests is repaired", parent !== null && parent.id === 9);
  return t.done();
};
