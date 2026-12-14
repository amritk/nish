// A method the constructor calls on `this` is read for what the functions it
// calls write too: `reset` keeps `src` and hands it to `zero`, which writes
// it, so building the object writes the caller's bytes. Refused as a shared
// write.
import { parallelFrom } from "nish/threads";

const zero = (xs: u8[]): void => {
  xs[0] = 0;
};

class Box {
  src: u8[];
  seen: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.seen = new Array<u8>(4);
    this.reset(src);
  }
  reset(s: u8[]): void {
    this.src = s;
    zero(s);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const b = new Box(src);
  b.seen[0] = toU8(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
