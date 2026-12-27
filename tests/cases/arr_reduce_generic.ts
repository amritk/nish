// WP105 S1: a `reduce` in a generic body is typed once per instance, so its
// start value takes the element type of each one. A program's own generic named
// `reduce` is not the array method, and may answer any type.
const anyOf = <T>(xs: T[]): string => `${xs.reduce((a, x) => (a > 0 ? a : 1), 0)}`;

const reduce = <A>(a: A, b: A): A => a;

export const main = (): i32 => {
  const whole: i32[] = [1, 2, 3];
  const parts: f64[] = [1.5, 2.5];
  console.log(`${anyOf(whole)} ${anyOf(parts)}`);
  console.log(reduce("a", "b"));
  return 0;
};
