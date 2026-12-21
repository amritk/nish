// A parallel body may build an object that holds another, each keeping its
// caller's bytes in one field and writing fields it allocated itself: a
// `Reader` holds a `Scanner`, whose constructor allocates its `stack`, keeps
// `src`, and then calls its own `reset`, which stores `src` again. The marks
// are read through each constructor and through the method the constructor
// calls on `this` (`markCovers`, `methodKeeps` in src/analysis/attributes.ts), so only
// `reader.scan.src` is the caller's, and `take` writes the scanner's `stack`,
// its counters and the reader's `failed`, nothing the caller can see. Before,
// the `reset` call made the scanner hold anything, and this was refused. The
// checksum is the serial loop's, and the caller's bytes read the same after
// `churn()` reuses the freed memory.
import { parallelFrom } from "nish/threads";

class Scanner {
  src: u8[];
  stack: u8[];
  pos: i32;
  depth: i32;
  constructor(src: u8[], at: i32) {
    this.stack = new Array<u8>(8);
    this.src = src;
    this.pos = 0;
    this.depth = 0;
    this.reset(src, at);
  }
  reset(src: u8[], at: i32): void {
    this.src = src;
    this.pos = at;
    this.depth = 0;
  }
  next(): i32 {
    const at = this.pos;
    if (at < 0 || at >= toI32(this.src.length)) {
      return -1;
    }
    const b = toI32(this.src[at]);
    const d = this.depth;
    if (d >= 0 && d < toI32(this.stack.length)) {
      this.stack[d] = toU8(b);
      this.depth = d + 1;
    } else {
      this.depth = 0;
    }
    this.pos = at + 1;
    return b;
  }
}

class Reader {
  scan: Scanner;
  failed: i32 = 0;
  constructor(src: u8[], at: i32) {
    this.scan = new Scanner(src, at);
  }
  take(): i32 {
    const k = this.scan.next();
    if (k < 0) {
      this.failed = 1;
    }
    return k;
  }
}

const tally = (src: u8[], p: i32): i64 => {
  const r = new Reader(src, p % 4100);
  let sum: i64 = 0;
  for (let i = 0; i < 12; i++) {
    const k = r.take();
    if (k >= 0) {
      sum = sum + toI64(k);
    }
  }
  return sum * 100 + toI64(r.scan.depth) * 10 + toI64(r.failed);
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
