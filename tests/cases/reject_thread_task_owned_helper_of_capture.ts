// A task owns what a helper answers only when the helper is handed no
// pointer: `wrap(s)` answers a fresh array that holds the parent's bytes, so
// the write through it is one the other tasks can see. Refused.
import { scope } from "nish/threads";

const wrap = (s: u8[]): u8[][] => [s];

class W {
  xs: u8[][];
  constructor(s: u8[]) {
    this.xs = wrap(s);
  }
}

const work = (s: u8[]): i64 => {
  const w = new W(s);
  w.xs[0][0] = toU8(s.length);
  return toI64(s.length);
};

export const main = (): i32 => {
  const src: u8[] = [7, 8, 9];
  const out: i64[] = [0, 0];
  {
    using s = scope();
    s.spawn(work, src, out, 0);
    s.spawn(work, src, out, 1);
  }
  return toI32(out[0]);
};
