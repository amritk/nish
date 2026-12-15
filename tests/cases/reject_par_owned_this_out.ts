// An object the body builds is its own only while its constructor hands
// `this` nowhere: `W` stores itself in the caller's `Hold`, so a write into
// the array it allocated is a write another element can see. Refused as a
// shared write.
import { parallelFrom } from "nish/threads";

class Hold {
  w: W | null = null;
}

class W {
  xs: u8[];
  constructor(h: Hold) {
    this.xs = new Array<u8>(4);
    h.w = this;
  }
}

const f = (h: Hold, p: i32): i64 => {
  const w = new W(h);
  w.xs[0] = toU8(p);
  return toI64(p);
};

export const main = (): i32 => {
  const h = new Hold();
  const r = parallelFrom(64, (p) => f(h, p));
  return toI32(r[0]);
};
