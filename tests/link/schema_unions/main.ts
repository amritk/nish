// A module `nish schema` wrote from tests/schema/unions.json (regenerated and
// compared by tests/run.js's schema section) decodes as its schema says: a
// union from `oneOf` picks its variant by the `const` each branch gives its
// tag key, a union named by `$ref` is one type wherever it is used, a
// `| null` union holds `null` or a variant, a recursive union decodes through
// an array, and encode writes each variant's tag back.
import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JSON_DECODE_TAG, JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { Node, NodeTag, PetTag, Zoo, ZooShapeTag } from "./zoo";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decode = (text: string, out: Zoo): i32 => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  jsonDecode(d, out);
  return d.failed;
};

const encode = (zoo: Zoo): string => {
  const w = new JsonWriter(new Array<u8>(512), 0);
  jsonEncode(w, zoo);
  return w.text();
};

const DOG: string =
  `{"pet":{"type":"dog","good":true},"shape":{"w":2,"kind":"square"},` +
  `"maybe":{"type":"cat","lives":9},` +
  `"tree":{"op":"branch","children":[{"op":"leaf","value":1},{"op":"branch","children":[]}]}}`;

export const main = (): i32 => {
  const t = new Suite("schema_unions");

  const fresh = new Zoo();
  t.ok("fresh: a required union starts as its first variant",
    fresh.pet.kind === PetTag.Cat && fresh.shape.kind === ZooShapeTag.Circle && fresh.tree.kind === NodeTag.Leaf);
  t.ok("fresh: a nullable union starts null", fresh.maybe === null);

  const zoo = new Zoo();
  t.eqI32("dog: decodes", decode(DOG, zoo), JSON_DECODE_OK);
  const pet = zoo.pet;
  t.ok("dog: the tag picks the variant", pet.kind === PetTag.Dog && pet.good);
  const shape = zoo.shape;
  t.ok("dog: a tag after the other fields picks the variant", shape.kind === ZooShapeTag.Square && shape.w === 2);
  const maybe = zoo.maybe;
  t.ok("dog: the same $ref union holds another variant behind | null",
    maybe !== null && maybe.kind === PetTag.Cat && maybe.lives === 9);
  const tree = zoo.tree;
  const none: Node[] = [];
  const kids = tree.kind === NodeTag.Branch ? tree.children : none;
  t.ok("dog: a recursive union decodes through an array",
    kids.length === 2 && kids[1].kind === NodeTag.Branch);
  t.eqStr("dog: encode writes each tag first",
    encode(zoo),
    `{"pet":{"type":"dog","good":true},"shape":{"kind":"square","w":2},"maybe":{"type":"cat","lives":9},` +
      `"tree":{"op":"branch","children":[{"op":"leaf","value":1},{"op":"branch","children":[]}]}}`);

  t.eqI32("tag: an unknown tag is refused",
    decode(`{"pet":{"type":"cow"},"shape":{"kind":"circle","r":1},"tree":{"op":"leaf"}}`, new Zoo()),
    JSON_DECODE_TAG);
  return t.done();
};
