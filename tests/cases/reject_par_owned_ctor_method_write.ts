// A method the constructor calls on `this` is read for its writes as well as
// its stores: `reset` writes into the bytes it is handed, which are the
// caller's. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Box {
  src: u8[];
  own: u8[];
  constructor(src: u8[], p: i32) {
    this.src = src;
    this.own = new Array<u8>(4);
    this.reset(src, p);
  }
  reset(s: u8[], p: i32): void {
    this.src = s;
    s[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const b = new Box(src, p);
  return toI64(b.own.length);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
