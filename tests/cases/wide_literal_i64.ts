// An `i64` literal in a function body is read from its digits, never through
// a double, so one past 2^53 is the integer written: `i64`'s extremes as
// locals and as call arguments, decimal and other radixes, and the first odd
// integer a double cannot hold.
const show = (lo: i64, hi: i64): void => {
  console.log(`${lo} ${hi}`);
};

const least = (): i64 => {
  return -9223372036854775808;
};

// The overflow prover reads the operand of this minus as a wrapped i64 (2^63
// is past i64's maximum), and must treat it as no literal at all.
const above = (k: i64): i64 => {
  if (k >= 0 && k < 10) {
    return -9223372036854775808 + k;
  }
  return 0;
};

export const main = (): number => {
  const lo: i64 = -9223372036854775808;
  const hi: i64 = 9_223_372_036_854_775_807;
  const odd: i64 = 9007199254740993;
  console.log(lo);
  console.log(hi);
  console.log(odd);
  console.log(odd === 9007199254740992);
  show(-9223372036854775808, 0x7FFF_FFFF_FFFF_FFFF);
  show(-0x7FFFFFFFFFFFFFFF, 0o777777777777777777777);
  show(-9223372036854775807, 9223372036854775807);
  console.log(least() === lo);
  console.log(above(7));
  return 0;
};
