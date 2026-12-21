// A class with no constructor owns what its field initializers allocate: `[]`
// and `new Counter()` run when it is made, with nothing a caller holds, so a
// parallel body may write through them (`noteImplicitInit`,
// src/analysis/attributes.ts). The checksum is the serial loop's.
import { parallelMapInto } from "nish/threads";

class Counter {
  n: i32 = 0;
}

class Tally {
  seen: i32[] = [];
  hits: Counter = new Counter();
  add(v: i32): void {
    this.seen.push(v);
    if (v % 2 === 0) {
      this.hits.n = this.hits.n + 1;
    }
  }
}

const tally = (x: i32): i32 => {
  const t = new Tally();
  t.add(x);
  t.add(x + 1);
  t.add(x * 3);
  return toI32(t.seen.length) * 10 + t.hits.n;
};

export const main = (): i32 => {
  const n: i32 = 1000000;
  const src = new Array<i32>(n);
  for (let i: i32 = 0; i < toI32(src.length); i++) {
    src[i] = i;
  }
  const dst = new Array<i32>(n);
  parallelMapInto(src, dst, tally);
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < toI32(dst.length); i++) {
    sum = sum + toI64(dst[i]);
    serial = serial + toI64(tally(i));
  }
  console.log(`${dst[0]} ${dst[1]} ${sum} ${sum === serial}`);
  return 0;
};
