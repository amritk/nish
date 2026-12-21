// Fastest S3 (#3442): the Ok-expected hint changes no rule of `isOk()`: a
// call with an argument is still refused, by nish and by tsc alike.
const half = (n: i32): Result<i32, string> => (n % 2 !== 0 ? Err("odd") : Ok(n / 2));

export const main = (): i32 => {
  const r = half(8);
  // @ts-expect-error TS2554: tsc refuses the argument too
  if (r.isOk(true)) {
    return 1;
  }
  return 0;
};
