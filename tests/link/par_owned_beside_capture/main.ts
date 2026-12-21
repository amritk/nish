// A parallel body may build an object that keeps its caller's bytes in one
// field and writes another it allocated itself: `Cursor` holds `src` beside
// the `seen` array its constructor allocates, and `step` writes `seen` and
// its own counters while it only reads `src`. The mark the `new` leaves on the
// object covers only the field the constructor fills from its argument
// (`markCovers` in src/analysis/attributes.ts), so a write into `seen` writes nothing
// the caller can see. Before, the whole object was taken as the caller's, and
// this was refused. The checksum is the serial loop's, and the
// caller's bytes read the same after `churn()` reuses the freed memory.
import { parallelFrom } from "nish/threads";

class Cursor {
  src: u8[];
  seen: i32[];
  pos: i32;
  constructor(src: u8[], at: i32) {
    this.src = src;
    this.seen = new Array<i32>(4);
    this.pos = at;
  }
  step(): i32 {
    const at = this.pos;
    if (at < 0 || at >= toI32(this.src.length)) {
      return 0;
    }
    const b = toI32(this.src[at]);
    const slot = b % 4;
    if (slot >= 0 && slot < toI32(this.seen.length)) {
      this.seen[slot] = this.seen[slot] + 1;
    }
    this.pos = at + 1;
    return b;
  }
}

const tally = (src: u8[], p: i32): i64 => {
  const c = new Cursor(src, p % 4000);
  let sum: i64 = 0;
  for (let i = 0; i < 8; i++) {
    sum = sum + toI64(c.step());
  }
  return sum * 10 + toI64(c.seen[1]);
};

const churn = (): i32 => {
  const kept: string[] = [];
  let t = 0;
  for (let i = 0; i < 6000; i++) {
    const s = `kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk${i}`;
    kept.push(s);
    t = t + s.length;
  }
  return t + kept.length - 6000;
};

export const main = (): i32 => {
  const src: u8[] = [];
  for (let i = 0; i < 4096; i++) {
    src.push(toU8(i % 251));
  }
  const n: i32 = 200000;
  const got = parallelFrom(n, (p) => tally(src, p));
  churn();
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < toI32(got.length); i++) {
    sum = sum + got[i];
    serial = serial + tally(src, i);
  }
  console.log(`${got[0]} ${got[199999]} ${sum} ${sum === serial} ${src[4095]}`);
  return 0;
};
