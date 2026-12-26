// A slot of a `slice` holds what a slot of its array does.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [];
  grid.push(ps);
  const some = grid.slice(0, 1);
  const qs = some[0];
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
