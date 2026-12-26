// `fill` stores `ps` in the slots of `grid`.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const other: P[] = [];
  const grid: P[][] = [other];
  grid.fill(ps);
  const r = ps[0];
  grid[0].push({ a: 2 });
  return r.a;
};
