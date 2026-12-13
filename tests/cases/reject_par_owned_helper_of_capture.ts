// A helper's answer is owned by the object that stores it only when the helper
// is handed no pointer: `wrap(s)` answers a fresh array, but one that holds
// the caller's bytes, so `put` writes them. Refused as a shared write.
import { parallelFrom } from "nish/threads";

const wrap = (s: u8[]): u8[][] => [s];

class W {
  xs: u8[][];
  constructor(s: u8[]) {
    this.xs = wrap(s);
  }
  put(p: i32): void {
    this.xs[0][0] = toU8(p);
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
