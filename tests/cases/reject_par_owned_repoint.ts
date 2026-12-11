// A class with no constructor owns what its initializers allocate only until
// a method stores something else there: `repoint` puts the caller's bytes in
// `xs`, so `put` writes them. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class W {
  xs: u8[] = [];
  repoint(s: u8[]): void {
    this.xs = s;
  }
  put(p: i32): void {
    this.xs[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const w = new W();
  w.repoint(src);
  w.put(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
