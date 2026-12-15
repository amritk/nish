// bitsToF32 reads 32 bits as an f32: one `bitcast`, never a conversion, and the
// inverse of f32ToBits for every pattern but a NaN: under Node a NaN pattern
// gives some NaN, and `--deterministic` reads every NaN back as 0x7FC00000, so a
// NaN is checked as a NaN.
export const float = (b: i32): f32 => bitsToF32(b);

const roundTrip = (b: i32): string => `${f32ToBits(float(b)) === b}`;

export const main = (): i32 => {
  // 0, -0, the smallest and the largest subnormal, 1.5, +inf, -inf.
  console.log(`${roundTrip(0)} ${roundTrip(-2147483648)} ${roundTrip(1)} ${roundTrip(0x007fffff)}`);
  console.log(`${roundTrip(0x3fc00000)} ${roundTrip(0x7f800000)} ${roundTrip(-8388608)}`);
  const half = float(0x3fc00000);
  console.log(`${half === toF32(1.5)} ${float(0) === -float(-2147483648)} ${float(1) > toF32(0)}`);
  const inf = float(0x7f800000);
  console.log(`${inf > toF32(3.4e38)} ${-inf === float(-8388608)}`);
  const nan = float(0x7fc00001);
  console.log(`${nan !== nan} ${float(-4194304) !== float(-4194304)}`);
  return 0;
};
