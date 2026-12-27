// WP105 S1: under `--number-mode f64` a bare literal is an `f64`, so the start
// value of a fold over `i32` elements takes the element's type instead.
export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  console.log(`${xs.reduce((a, x) => (x > a ? x : a), 0)}`);
  return 0;
};
