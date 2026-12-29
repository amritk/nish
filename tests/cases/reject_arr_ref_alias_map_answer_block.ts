// `map` answers an array of what its callback returns, here `b.ps`.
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
  const b = new Box([{ a: 1 }]);
  const bs: Box[] = [b];
  const cs = bs.map((g): P[] => {
    return g.ps;
  });
  const r = b.ps[0];
  const qs = cs[0];
  qs.push({ a: 2 });
  return r.a;
};
