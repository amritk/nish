// After `m.set(b, 1)`, `m.keys()` holds a second name for `b`.
interface P {
  a: i32;
}

class Box {
  ps: P[];

  constructor(ps: P[]) {
    this.ps = ps;
  }
}

export const main = (): i32 => {
  const p: P = { a: 2 };
  const b = new Box([{ a: 1 }]);
  const m = new Map<Box, i32>();
  m.set(b, 1);
  let n = 0;
  for (const g of m.keys()) {
    const r = b.ps[0];
    g.ps.push(p);
    n = n + r.a;
  }
  return n;
};
