// `set` copies the arrays `from` holds into the slots of `grid`.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const other: P[] = [];
  const from: P[][] = [ps];
  const grid: P[][] = [other];
  grid.set(from);
  const r = from[0][0];
  grid[0].push({ a: 2 });
  return r.a;
};
