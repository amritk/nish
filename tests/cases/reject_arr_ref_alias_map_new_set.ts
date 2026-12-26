// `set` answers the new map it is called on, which then holds `b`.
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
  const m = new Map<string, Box>().set("k", b);
  const g = m.get("k");
  if (g === undefined) {
    return 1;
  }
  const r = b.ps[0];
  g.ps.push(p);
  return r.a;
};
