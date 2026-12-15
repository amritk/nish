// A method the constructor calls on `this` is read through its own stores:
// `adopt` puts its argument in `own`, the field the constructor allocated,
// so the caller's bytes are in `own` too and `put` writes them. Refused as a
// shared write.
import { parallelFrom } from "nish/threads";

class Box {
  src: u8[];
  own: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.own = new Array<u8>(4);
    this.adopt(src);
  }
  adopt(s: u8[]): void {
    this.own = s;
  }
  put(p: i32): void {
    this.own[0] = toU8(p);
  }
}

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
