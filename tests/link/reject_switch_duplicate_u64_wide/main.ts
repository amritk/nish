// A duplicate `u64` label at or above 2^63 is quoted by its unsigned value,
// as the source spells it, not by the negative number its bits read as in i64.
const pick = (x: u64): i32 => {
  switch (x) {
    case 18446744073709551615:
      return 1;
    case 0xffffffffffffffff:
      return 2;
    default:
      return 0;
  }
};

export const main = (): i32 => pick(toU64(1));
