// Typed JSON: a function that decodes with an older decoder is refused inside a
// `using a = arena()` block too (NL2424), not only the decode written there. The
// decoder keeps the pattern its first check compiles, which the release would
// free under it (JSON-25).
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Coded {
  static readonly json = { constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" } } };
  code: string = "";
}

const decodeOnce = (d: JsonDecoder): i32 => jsonDecode(d, new Coded());

export const main = (): i32 => {
  const d = new JsonDecoder([], 0, 0, new JsonLimits());
  let failed: i32 = 0;
  for (let i: i32 = 0; i < 2; i += 1) {
    using a = arena();
    failed = decodeOnce(d);
  }
  return failed;
};
