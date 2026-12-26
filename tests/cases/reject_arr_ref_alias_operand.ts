// A later argument grows the array an earlier one read an element of.
interface P {
  a: i32;
}
const grow = (xs: P[]): i32 => {
  xs.push({ a: 3 });
  return 1;
};
const sum = (p: P, n: i32): i32 => p.a + n;

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = ps;
  return sum(ps[0], grow(qs));
};
