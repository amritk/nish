// A `for ... of` variable is a second name for a slot of what it walks.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const grid: P[][] = [[{ a: 1 }]];
  const first = grid[0];
  const r = first[0];
  for (const row of grid) {
    row.push({ a: 2 });
  }
  return r.a;
};
