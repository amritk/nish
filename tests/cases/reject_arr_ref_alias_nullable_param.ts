// A parameter that may be null may still be the other's array, though only its alias is narrowed.
interface P {
  a: i32;
}

const read = (xs: P[], ys: P[] | null): i32 => {
  const out = ys;
  const r = xs[0];
  if (out !== null) {
    out.push({ a: 2 });
  }
  return r.a;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  return read(ps, ps);
};
