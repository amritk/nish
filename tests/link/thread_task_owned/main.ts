// A task may build objects that own what their field initializers and a
// helper allocated, and write through them: neither is memory another task
// or the parent can see (`noteImplicitInit`, `returnsForeign`,
// src/analysis/attributes.ts).
import { scope } from "nish/threads";

class Counter {
  n: i32 = 0;
}

class Tally {
  seen: i32[] = [];
  hits: Counter = new Counter();
}

const ring = (n: i32): i32[] => new Array<i32>(n);

class Ring {
  cells: i32[];
  constructor(n: i32) {
    this.cells = ring(n);
  }
}

const work = (p: i32): i64 => {
  const t = new Tally();
  const r = new Ring(4);
  let k: i32 = 0;
  while (k < 1000) {
    t.seen.push(k);
    t.hits.n = t.hits.n + p;
    r.cells[k % 4] = k;
    k += 1;
  }
  return toI64(t.hits.n) + toI64(t.seen.length) + toI64(r.cells[3]);
};

export const main = (): i32 => {
  const out: i64[] = [0, 0, 0];
  {
    using s = scope();
    s.spawn(work, 1, out, 0);
    s.spawn(work, 2, out, 1);
    s.spawn(work, 3, out, 2);
  }
  console.log(`${out[0]} ${out[1]} ${out[2]}`);
  return 0;
};
