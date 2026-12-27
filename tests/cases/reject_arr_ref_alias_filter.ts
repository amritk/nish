// A slot of a `filter` holds what a slot of its array does.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [];
  grid.push(ps);
  const some = grid.filter((row: P[]): boolean => row.length > 0);
  const qs = some[0];
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
