// A caller may pass one array of arrays for both, so a slot of `g` and a slot of `h` may be one array.
interface P {
  a: i32;
}

const read = (g: P[][], h: P[][]): i32 => {
  const r = g[0][0];
  h[0].push({ a: 2 });
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [ps];
  return read(grid, grid);
};
