// `sort` passes its callback two elements of the array.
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
    h.ps.push(p);
    return r.a;
  });
  return bs.length;
};
