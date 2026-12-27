// `reduce` passes its callback each element of the array after the accumulator.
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
  const total = bs.reduce((sum: i32, g): i32 => {
    const r = b.ps[0];
    g.ps.push(p);
    return r.a > 0 ? 1 : sum;
  }, 0);
  return total;
};
