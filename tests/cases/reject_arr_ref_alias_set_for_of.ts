// After `s.add(b)`, an element of the set is a second name for `b`.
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
  const s = new Set<Box>();
  s.add(b);
  let n = 0;
  for (const g of s) {
    const r = b.ps[0];
    g.ps.push(p);
    n = n + r.a;
  }
  return n;
};
