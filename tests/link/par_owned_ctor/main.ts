// A parallel body may build objects that own what their constructors
// allocate, and write through them, while it reads bytes its caller holds: a
// `Box` holding a string it was built with, a `Stack` whose array its
// constructor allocates, and a `Reader` that owns a `Stack`. The body writes
// no memory its caller can see, so nothing older than an element can come to
// hold what the element allocated, and each element gives it back
// (`elementContained`, src/features/parallel/parallel.ts). Before, a store of an allocation
// counted as an escape whenever the body could reach a pointer it was given,
// and this was refused (NL2352). The checksum is the serial loop's, and the
// caller's bytes read the same after `churn()` reuses the freed memory.
import { parallelFrom } from "nish/threads";

class Box {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
}

class Stack {
  slots: i32[];
  depth: i32;
  constructor(n: i32) {
    this.slots = new Array<i32>(n);
    this.depth = 0;
  }
  push(v: i32): void {
    if (this.depth >= 0 && this.depth < toI32(this.slots.length)) {
      this.slots[this.depth] = v;
      this.depth = this.depth + 1;
    }
  }
}

class Reader {
  stack: Stack;
  constructor(n: i32) {
    this.stack = new Stack(n);
  }
  read(x: i32): i32 {
    this.stack.push(x);
    this.stack.push(x % 7);
    return this.stack.depth;
  }
}

const width = (src: u8[], p: i32): i64 => {
  const b = new Box(`${p}`);
  const r = new Reader(4);
  const depth = r.read(toI32(src[p % src.length]));
  return toI64(b.s.length + depth + r.stack.slots[1]);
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
  const got = parallelFrom(n, (p) => width(src, p));
  churn();
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < toI32(got.length); i++) {
    sum = sum + got[i];
    serial = serial + width(src, i);
  }
  console.log(`${got[0]} ${got[199999]} ${sum} ${sum === serial} ${src[4095]}`);
  return 0;
};
