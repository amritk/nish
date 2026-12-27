// Typed JSON: a function that decodes with the decoder it is handed cannot build
// a region. The pattern the decoder's first check compiles would live in the
// region and be freed with it, while the decoder still holds it (JSON-25).
import { Region, free, regionWith } from "nish:region";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Coded {
  static readonly json = { constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" } } };
  code: string = "";
}

const read = (d: JsonDecoder): Coded => {
  const out = new Coded();
  jsonDecode(d, out);
  return out;
};

export const main = (): i32 => {
  const d = new JsonDecoder([], 0, 0, new JsonLimits());
  const held: Region<Coded> = regionWith(d, read);
  free(held);
  return d.failed;
};
