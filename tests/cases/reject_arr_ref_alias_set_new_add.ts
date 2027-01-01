// `add` answers the new set it is called on, which then holds `b`.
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
  const s = new Set<Box>().add(b);
  let n = 0;
  for (const g of s) {
    const r = b.ps[0];
    g.ps.push(p);
    n = n + r.a;
  }
  return n;
};
