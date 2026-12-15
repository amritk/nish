// A `u64` shift count at or above 2^63 is far past the 64 bits of the operand
// and warns as any count past the width does: it is masked to its low six
// bits, so this shifts by 63, not out of existence.
export const test = (): number => {
  const one: u64 = 1;
  const shifted = one << 9223372036854775871;
  return toI32(shifted >> 62);
};
