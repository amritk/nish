// A decode into a class of numbers writes the decoder it is handed: one the
// caller holds is shared, so decoding with it in a parallel body is refused
// as a shared write, as it was before decodes were followed through the
// decoder's methods.
import { parallelFrom } from "nish/threads";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Point {
  x: i32 = 0;
  y: i32 = 0;
}

const f = (d: JsonDecoder, p: i32): i64 => {
  const pt = new Point();
  const rc = jsonDecode(d, pt);
  return toI64(pt.x + p + rc);
};

export const main = (): i32 => {
  const src: u8[] = [123, 125];
  const d = new JsonDecoder(src, 0, 2, new JsonLimits());
  const r = parallelFrom(64, (p) => f(d, p));
  return toI32(r[0]);
};
