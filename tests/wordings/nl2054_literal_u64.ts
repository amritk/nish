// NL2054: An unsigned exponent literal past 2^53 was already rounded by the parser, and the message names the width.
export const main = (): i32 => {
  const x: u64 = 2e16;
  return 0;
};
