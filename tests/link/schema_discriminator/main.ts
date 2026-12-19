// Modules `nish schema` wrote from tests/schema/discriminator.json and
// tests/schema/all-of.json (regenerated and compared by tests/run.js's schema
// section) decode as their schemas say: an OpenAPI `discriminator` picks the
// variant by its `propertyName`, under the name its `mapping` gives or else
// the schema's own name, and refuses a tag neither names; a flat `allOf`
// decodes as one class holding every branch's fields.
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_DECODE_OK, JSON_DECODE_TAG, JsonDecoder, jsonDecode } from "nish/json-typed";
import { Suite } from "nish/testing";
import { Doc } from "./doc";
import { Owner, PetTag } from "./pets";

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

const decoder = (text: string): JsonDecoder => {
  const src = bytes(text);
  return new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
};

const decodeOwner = (text: string, out: Owner): i32 => {
  const d = decoder(text);
  jsonDecode(d, out);
  return d.failed;
};

const decodeDoc = (text: string, out: Doc): i32 => {
  const d = decoder(text);
  jsonDecode(d, out);
  return d.failed;
};

export const main = (): i32 => {
  const t = new Suite("schema_discriminator");

  const dog = new Owner();
  t.eqI32("dog: decodes", decodeOwner(`{"pet":{"bark":true,"petType":"Dog"}}`, dog), JSON_DECODE_OK);
  const pet = dog.pet;
  t.ok("dog: the discriminator picks the variant by the schema's name", pet.kind === PetTag.Dog && pet.bark);

  const cat = new Owner();
  t.eqI32("kitty: decodes", decodeOwner(`{"pet":{"petType":"kitty","name":"Tom"}}`, cat), JSON_DECODE_OK);
  const kitty = cat.pet;
  t.ok("kitty: the mapping's name picks the variant", kitty.kind === PetTag.Kitty && kitty.name === "Tom");

  t.eqI32("bird: a tag no variant names is refused",
    decodeOwner(`{"pet":{"petType":"bird"}}`, new Owner()), JSON_DECODE_TAG);
  t.eqI32("Cat: a schema the mapping renamed is refused by its old name",
    decodeOwner(`{"pet":{"petType":"Cat"}}`, new Owner()), JSON_DECODE_TAG);

  const doc = new Doc();
  t.eqI32("allOf: decodes", decodeDoc(`{"item":{"id":7,"name":"box","tags":["a","b"]}}`, doc), JSON_DECODE_OK);
  const item = doc.item;
  t.ok("allOf: one class holds every branch's fields",
    item.id === 7 && item.name === "box" && item.tags.length === 2 && item.tags[1] === "b");
  t.ok("allOf: a field one branch requires is required",
    decodeDoc(`{"item":{"name":"box"}}`, new Doc()) !== JSON_DECODE_OK);
  return t.done();
};
