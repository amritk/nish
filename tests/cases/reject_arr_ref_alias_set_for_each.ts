// `forEach` passes its callback each element of the set.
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
  s.forEach((g) => {
    const r = b.ps[0];
    g.ps.push(p);
    console.log(r.a);
  });
  return 0;
};
