// `i64`'s extremes as constants: the maximum is a literal past 2^53 read
// exactly, and the minimum is the one literal past the range a constant may
// write, under the minus that makes it fit.
const MIN: i64 = -9223372036854775808;
const MAX: i64 = 9223372036854775807;
const MAX_TOO: i64 = -(MIN + 1);

const clamp = (x: i64): i64 => {
  return x < MIN + 1 ? MIN + 1 : x;
};

export const main = (): number => {
  console.log(MIN);
  console.log(MAX);
  console.log(MAX_TOO === MAX);
  console.log(clamp(MIN));
  return 0;
};
