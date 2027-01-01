// `map` answers an array of what its callback answers, here `b` itself.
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
  const cs = bs.map((g) => g);
  const r = b.ps[0];
  const h = cs[0];
  h.ps.push(p);
  return r.a;
};
