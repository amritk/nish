// `bitsToF32` reads 32 bits, so an f64 argument is a mistake, not a conversion.
export const test = (x: f64): f32 => {
  return bitsToF32(x);
};
