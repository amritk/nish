// A `u64` constant is read from its digits, never through a double, so a
// literal past 2^53 is exact, and one past 2^63 is the unsigned number it
// spells: it prints and compares as that, never as a negative i64.
const MASK: u64 = 0x1111111111111111;
const ALL: u64 = 0xFFFF_FFFF_FFFF_FFFF;
const TOP: u64 = 0x8000000000000000;
const THIRD: u64 = ALL / 3;
const TOP_ABOVE: boolean = TOP > MASK;

const spread = (x: u64): u64 => {
  return x & MASK;
};

export const main = (): number => {
  console.log(MASK);
  console.log(ALL);
  console.log(TOP);
  console.log(THIRD);
  console.log(TOP_ABOVE);
  console.log(spread(ALL));
  console.log(ALL > toU64(1));
  return 0;
};
