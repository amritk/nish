// An object literal gives a literal its field's type (#4503), which is a hint
// and never a conversion: 256 is refused in a `u8` field, not wrapped to 0.
interface Pixel {
  b: u8;
}

export const main = (): i32 => {
  const p: Pixel = { b: 256 };
  return toI32(p.b);
};
