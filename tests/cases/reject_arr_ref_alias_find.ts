// The box `find` answers is the one in the array, so its `ps` is that box's `ps`.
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
  const g = bs.find((x) => x.ps.length === 1);
  if (g === undefined) {
    return 1;
  }
  const r = b.ps[0];
  g.ps.push(p);
  return r.a;
};
