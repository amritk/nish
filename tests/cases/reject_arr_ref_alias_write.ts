// The right side grows the array the left side names an element of.
interface P {
  a: i32;
}
const grow = (xs: P[]): i32 => {
  xs.push({ a: 3 });
  return 1;
};

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  ps[0].a = grow(qs);
  return ps.length;
};
