// `s.add(b)` answers `s`, so an element of `t` is a second name for `b`.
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
  const t = s.add(b);
  let n = 0;
  for (const g of t) {
    const r = b.ps[0];
    g.ps.push(p);
    n = n + r.a;
  }
  return n;
};
