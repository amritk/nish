// Two names for a slot of one array of arrays may be one array.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const grid: P[][] = [[{ a: 1 }]];
  const first = grid[0];
  const again = grid[0];
  const r = first[0];
  again.push({ a: 2 });
  return r.a;
};
