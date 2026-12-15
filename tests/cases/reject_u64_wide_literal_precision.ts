// 2^64 is one past `u64`'s maximum, in decimal and in hex with separators.
export const run = (): u64 => {
  const a: u64 = 18446744073709551616;
  const b: u64 = 0x1_0000_0000_0000_0000;
  return a + b;
};
