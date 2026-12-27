// WP105 S1: a `reduce` in a generic body is typed once per instance, so its
// start value takes the element type of each one. A program's own generic named
// `reduce` is not the array method, and may answer any type.
const lastOf = <T>(xs: T[]): T => xs.reduce((a, x) => x, 0);

const reduce = <A>(a: A, b: A): A => a;

export const main = (): i32 => {
  const whole: i32[] = [1, 2, 3];
  const parts: f64[] = [1.5, 2.5];
  console.log(`${lastOf(whole)} ${lastOf(parts)}`);
  console.log(reduce("a", "b"));
  return 0;
};
