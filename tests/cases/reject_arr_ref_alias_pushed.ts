// After `grid.push(ps)`, a slot of `grid` is a second name for `ps`.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [];
  grid.push(ps);
  const r = ps[0];
  grid[0].push({ a: 2 });
  return r.a;
};
