// A module `nish schema` wrote from tests/schema/refs.json (regenerated and
// compared by tests/run.js's schema section) decodes as its schema says: a
// `$ref` used twice is one class, a recursive tree decodes through an array
// and through `| null`, a node reaches back to the root, a map from
// `additionalProperties` and nullables from `[T, "null"]` and `anyOf` hold
// `null` or a value, and an object default starts as its default.
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_MISSING, JSON_DECODE_OK, JsonDecoder, jsonDecode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { Address, Order } from "./order";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decode = (text: string, out: Order): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecode(d, out);
  return d.failed;
};

const MINIMAL: string = `{"id":"1","billing":{"street":"Main"},"tree":{"label":"root"}}`;

export const main = (): i32 => {
  const t = new Suite("schema_refs");

  const o = new Order();
  t.eqI32("minimal: decodes", decode(MINIMAL, o), JSON_DECODE_OK);
  t.eqStr("minimal: the referenced class holds its field", o.billing.street, "Main");
  t.ok("minimal: nullables start null", o.notes === null && o.gift === null && o.tags === null);
  t.ok("minimal: the map starts empty", o.prices.size === 0);
  t.eqStr("minimal: the object default starts as its default", o.settings.mode, "fast");
  t.ok("minimal: the tree's links start empty", o.tree.children.length === 0 && o.tree.next === null);

  const full = new Order();
  t.eqI32("full: decodes",
    decode(`{"id":"2","billing":{"street":"B"},"shipping":{"street":"S","city":"C"},` +
      `"tree":{"label":"r","children":[{"label":"a","children":[{"label":"aa"}]}],` +
      `"next":{"label":"n"},"order":{"id":"3","billing":{"street":"X"},"tree":{"label":"t"}}},` +
      `"prices":{"tea":1.5,"cake":3},"notes":"hi","discount":10,"gift":{"street":"G"},"tags":["x"]}`, full),
    JSON_DECODE_OK);
  const shipping: Address = full.shipping;
  t.eqStr("full: the same $ref names the same class twice", shipping.city, "C");
  t.ok("full: the tree recurses through an array",
    full.tree.children.length === 1 && full.tree.children[0].children.length === 1);
  const next = full.tree.next;
  t.ok("full: the tree recurses through | null", next !== null && next.label === "n");
  const back = full.tree.order;
  t.ok("full: a node reaches back to the root class", back !== null && back.id === "3");
  t.ok("full: the map holds its entries", full.prices.size === 2 && (full.prices.get("cake") ?? 0) === 3);
  const notes = full.notes;
  t.ok("full: a nullable string holds its value", notes !== null && notes === "hi");
  const gift = full.gift;
  t.ok("full: a nullable class from oneOf holds its value", gift !== null && gift.street === "G");

  const nulls = new Order();
  t.eqI32("nulls: decodes",
    decode(`{"id":"4","billing":{"street":"B"},"tree":{"label":"r","next":null},"notes":null,"gift":null,"tags":null}`,
      nulls), JSON_DECODE_OK);
  t.ok("nulls: an explicit null decodes as null", nulls.notes === null && nulls.gift === null && nulls.tags === null);

  t.eqI32("required: a referenced class's missing key is refused",
    decode(`{"id":"5","billing":{},"tree":{"label":"r"}}`, new Order()), JSON_DECODE_MISSING);
  return t.done();
};
