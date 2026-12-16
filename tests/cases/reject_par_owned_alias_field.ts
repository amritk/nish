// A field filled from a parameter is the caller's even when the constructor
// reaches it by another name: `at` is handed the same bytes as `src`, so a
// write into `at` writes the caller's memory. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Pair {
  src: u8[];
  at: u8[];
  own: u8[];
  constructor(src: u8[]) {
    const alias = src;
    this.src = src;
    this.at = alias;
    this.own = new Array<u8>(4);
  }
  put(p: i32): void {
    this.own[0] = toU8(p);
    this.at[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const q = new Pair(src);
  q.put(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
