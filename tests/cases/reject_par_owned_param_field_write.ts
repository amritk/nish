// An object that keeps its caller's bytes in one field may write its other
// fields, but not that one: `poke` writes into `src`, which the constructor
// filled from its argument. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Cursor {
  src: u8[];
  seen: i32[];
  constructor(src: u8[]) {
    this.src = src;
    this.seen = new Array<i32>(4);
  }
  poke(p: i32): void {
    this.seen[0] = p;
    this.src[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const c = new Cursor(src);
  c.poke(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
