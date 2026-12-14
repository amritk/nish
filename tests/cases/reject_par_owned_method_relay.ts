// A method the constructor calls on `this` is read through the methods it
// calls on `this` in turn: `relay` hands its argument to `adopt`, which puts
// it in `seen`, the field the constructor allocated, so `put` writes the
// caller's bytes. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Box {
  src: u8[];
  seen: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.seen = new Array<u8>(4);
    this.relay(src);
  }
  adopt(s: u8[]): void {
    this.seen = s;
  }
  relay(s: u8[]): void {
    this.adopt(s);
  }
  put(p: i32): void {
    this.seen[0] = toU8(p);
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
