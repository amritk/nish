// A decode into a class of numbers writes the fields of the object it fills:
// one the caller holds is shared, so filling it in a parallel body is
// refused as a shared write, even with a decoder the body made.
import { parallelFrom } from "nish/threads";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

class Point {
  x: i32 = 0;
  y: i32 = 0;
}

const f = (src: u8[], pt: Point, p: i32): i64 => {
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  const rc = jsonDecode(d, pt);
  return toI64(pt.x + p + rc);
};

export const main = (): i32 => {
  const src: u8[] = [123, 125];
  const pt = new Point();
  const r = parallelFrom(64, (p) => f(src, pt, p));
  return toI32(r[0]);
};
