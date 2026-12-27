// `findIndex` passes its callback each element of the array.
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
  const bs: Box[] = [b];
  const _x = bs.findIndex((g) => {
    const r = b.ps[0];
    g.ps.push(p);
    return r.a > 0;
  });
  return bs.length;
};
