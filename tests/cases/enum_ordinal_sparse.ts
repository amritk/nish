// The values 1, 2 and 5 are not their own ordinals, so `enumOrdinal` is a
// `switch` from value to index whose arms meet in a `phi`. A member named in
// the call needs neither: `enumOrdinal(Width.Quad)` is the constant 2.
enum Width {
  Byte = 1,
  Half = 2,
  Quad = 5,
}

const ordinal = (width: Width): i32 => enumOrdinal(width);

const named = (): i32 => enumOrdinal(Width.Quad);

export const main = (): i32 => {
  const widths: Width[] = [Width.Byte, Width.Half, Width.Quad];
  for (const width of widths) {
    console.log(ordinal(width));
  }
  console.log(named());
  console.log(enumCount(Width.Byte));
  return 0;
};
