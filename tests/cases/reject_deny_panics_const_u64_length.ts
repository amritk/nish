// A u64 constant at 2^63 or above is held as its bits, a negative i64; the
// advice for an unchecked `new Array` length reads it as the u64 it is, not
// as a negative constant.
const BIG: u64 = 0x8000000000000000;

export const main = (): void => {
  const xs = new Array<i32>(BIG);
  console.log(xs.length);
};
