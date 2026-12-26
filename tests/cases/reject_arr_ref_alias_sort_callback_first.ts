// The first element `sort` passes its callback is one of the array's too.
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
  bs.sort((g, h) => {
    const r = b.ps[0];
    g.ps.push(p);
    return r.a;
  });
  return bs.length;
};
