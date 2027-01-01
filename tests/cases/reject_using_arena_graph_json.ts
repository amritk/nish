// `jsonDecode` is written by the compiler for the type it fills, so its source is
// not what runs: the text it allocates goes into `note`, which outlives the block.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Note {
  text: string = "";
}

export const main = (): i32 => {
  const note = new Note();
  let failed: i32 = 0;
  {
    using a = arena();
    const d = new JsonDecoder([], 0, 0, new JsonLimits());
    failed = jsonDecode(d, note);
  }
  return failed;
};
