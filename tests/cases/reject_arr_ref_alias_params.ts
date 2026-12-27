// A caller may pass one array for both parameters.
interface P {
  a: i32;
}

const read = (xs: P[], ys: P[]): i32 => {
  const r = xs[0];
  ys.push({ a: 2 });
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  return read(ps, ps);
};
