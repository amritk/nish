// `bitsToF32` reads 32 bits: an i64 is not narrowed for it, so it is refused.
export const test = (x: i64): f32 => {
  return bitsToF32(x);
};
