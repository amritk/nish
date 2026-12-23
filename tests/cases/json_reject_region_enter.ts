// Typed JSON: a function that decodes with an older decoder cannot run inside a
// region somebody holds. The pattern the decoder's first check compiles would be
// freed with the region, while the decoder still holds it (JSON-25).
import { Region, enterWith, free, region } from "nish:region";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Coded {
  static readonly json = { constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" } } };
  code: string = "";
}

class Box {
  n: i32 = 0;
}

const make = (): Box => new Box();

const read = (b: Box, d: JsonDecoder): i32 => jsonDecode(d, new Coded());

export const main = (): i32 => {
  const d = new JsonDecoder([], 0, 0, new JsonLimits());
  const held: Region<Box> = region(make);
  const r = enterWith(held, d, read);
  free(held);
  return r;
};
