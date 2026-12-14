// A field the constructor allocated is the object's own only until a method
// stores something else there: `repoint` puts the caller's bytes in `seen`,
// beside the `src` field that holds them already, so `mark` writes them.
// Refused as a shared write.
import { parallelFrom } from "nish/threads";

class Cursor {
  src: u8[];
  seen: u8[];
  constructor(src: u8[]) {
    this.src = src;
    this.seen = new Array<u8>(4);
  }
  repoint(): void {
    this.seen = this.src;
  }
  mark(p: i32): void {
    this.seen[0] = toU8(p);
  }
}

const f = (src: u8[], p: i32): i64 => {
  const c = new Cursor(src);
  c.repoint();
  c.mark(p);
  return toI64(p);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const r = parallelFrom(64, (p) => f(src, p));
  return toI32(r[0]);
};
