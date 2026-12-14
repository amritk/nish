// An object built inside another keeps its caller's bytes in the field its
// own constructor filled: `Reader` holds a `Scanner` whose `src` is the
// caller's, and `clobber` writes `this.scan.src`. Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Scanner {
  src: u8[];
  stack: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.stack = new Array<u8>(4);
  }
}

class Reader {
  scan: Scanner;
  constructor(src: u8[]) {
    this.scan = new Scanner(src);
  }
  clobber(p: i32): void {
    this.scan.stack[0] = toU8(p);
    this.scan.src[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const r = new Reader(src);
  r.clobber(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
