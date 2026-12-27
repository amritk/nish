// `pop` answers what a slot of its array held.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const grid: P[][] = [];
  grid.push(ps);
  const qs = grid.pop();
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
