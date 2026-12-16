// A constructor that hands `this` to a plain function as an argument is read
// as a whole: `fill` may store the caller's bytes in any field, so the
// object is the caller's and `put` writes it. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Box {
  src: u8[];
  own: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.own = new Array<u8>(4);
    fill(this, src);
  }
  put(p: i32): void {
    this.own[0] = toU8(p);
  }
}

const fill = (b: Box, s: u8[]): void => {
  b.own = s;
};

const f = (src: u8[], p: i32): i64 => {
  const b = new Box(src);
  b.put(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
