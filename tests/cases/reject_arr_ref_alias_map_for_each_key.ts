// `forEach` passes its callback each key of the map after its value.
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
  m.forEach((v, g) => {
    const r = b.ps[0];
    g.ps.push(p);
    console.log(r.a);
  });
  return 0;
};
