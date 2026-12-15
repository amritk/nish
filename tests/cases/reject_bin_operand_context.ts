// A binary operator's operands take their type from *each other*, and an
// integer context around the operator never reaches them (only a float one
// does, `f64_literal_float_sibling`): `1 + 2` is not a literal, it is a sum of
// two `i32` literals that the `u8` annotation does not reach. Write
// `const b: u8 = toU8(3)`, or annotate the operands one at a time.
export const main = (): i32 => {
  const b: u8 = 1 + 2;
  return toI32(b);
};
