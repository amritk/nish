// Math.sign of a float is copysign(1, x), or the operand itself when it is a zero or
// NaN (`fcmp ueq x, 0`), so -0 stays -0 and NaN stays NaN, as in JavaScript. Of an integer it is the
// operand's own type: `(x > 0) - (x < 0)` when signed, `x != 0` when unsigned.
export const signF64 = (x: f64): f64 => Math.sign(x);
export const signI32 = (x: i32): i32 => Math.sign(x);
export const signU32 = (x: u32): u32 => Math.sign(x);
export const signWide = (x: i64): i64 => Math.sign(x);
export const signUWide = (x: u64): u64 => Math.sign(x);
export const signF32 = (x: f32): f32 => Math.sign(x);
export const signU8 = (x: u8): u8 => Math.sign(x);
export const signU16 = (x: u16): u16 => Math.sign(x);

export const main = (): i32 => {
  const zero = toF64(0);
  const one = toF64(1);
  console.log(`${signF64(toF64(-2.5))} ${signF64(toF64(7))} ${signF64(zero)} ${one / signF64(-zero)}`);
  console.log(`${signF64(zero / zero)} ${signF64(-one / zero)}`);
  const tiny: f64 = 5e-324;
  console.log(`${signF64(one / zero)} ${signF64(tiny)} ${signF64(-tiny)}`);
  console.log(`${signI32(-42)} ${signI32(0)} ${signI32(2147483647)} ${signI32(-2147483648)}`);
  const top: u32 = 4294967295;
  console.log(`${signU32(top)} ${signU32(toU32(0))}`);
  const low: i64 = -9000000000;
  const high: u64 = toU64(-1);
  console.log(`${signWide(low)} ${signWide(toI64(0))} ${signWide(-low)} ${signUWide(high)} ${signUWide(toU64(0))}`);
  const zero32 = toF32(0);
  const negZero32 = toF64(signF32(-zero32));
  console.log(`${signF32(toF32(-2.5))} ${signF32(toF32(3))} ${one / negZero32} ${signF32(zero32 / zero32)}`);
  const one32 = toF32(1);
  const tiny32 = toF32(1e-45);
  console.log(`${signF32(one32 / zero32)} ${signF32(-one32 / zero32)} ${signF32(tiny32)} ${signF32(-tiny32)}`);
  const byte: u8 = 255;
  const half: u16 = 65535;
  console.log(`${signU8(byte)} ${signU8(toU8(0))} ${signU16(half)} ${signU16(toU16(0))}`);
  return 0;
};
