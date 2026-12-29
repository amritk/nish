// After `grid[0] = ps`, a slot of `grid` is a second name for `ps`.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [[]];
  grid[0] = ps;
  const qs = grid[0];
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
