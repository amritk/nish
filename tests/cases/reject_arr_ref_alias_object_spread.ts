// A spread copies a field, which is then a second name for the same array.
interface P {
  a: i32;
}

interface Holder {
  ps: P[];
}

export const main = (): i32 => {
  const p: P = { a: 2 };
  const first: P[] = [{ a: 1 }];
  const g: Holder = { ps: first };
  const h: Holder = { ...g };
  const r = g.ps[0];
  h.ps.push(p);
  return r.a;
};
