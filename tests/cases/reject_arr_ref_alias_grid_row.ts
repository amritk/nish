// A caller may pass an array and an array of arrays that holds it.
interface P {
  a: i32;
}

const read = (g: P[][], qs: P[]): i32 => {
  const r = g[0][0];
  qs.push({ a: 2 });
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [ps];
  return read(grid, ps);
};
