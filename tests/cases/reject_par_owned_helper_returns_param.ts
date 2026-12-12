// A helper answers only fresh memory when every `return` does: `pick` answers
// a new array on one path and its parameter on the other, so the array `W`
// stores may be the caller's. Refused as a shared write.
import { parallelFrom } from "nish/threads";

const pick = (s: u8[], k: i32): u8[] => (k > 0 ? s : new Array<u8>(1));

class W {
  xs: u8[];
  constructor(s: u8[]) {
    this.xs = pick(s, 1);
  }
  put(p: i32): void {
    this.xs[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const w = new W(src);
  w.put(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
