// A slot an array literal fills is a second name for what is written there.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [ps];
  const r = ps[0];
  const qs = grid[0];
  qs.push({ a: 2 });
  return r.a;
};
