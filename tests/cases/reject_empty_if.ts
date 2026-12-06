// An `if` with an empty block and no `else` tests its condition for nothing
// (NL2858).
const clamp = (n: i32): i32 => {
  const r = n;
  if (n > 10) {
  }
  return r;
};

export const main = (): i32 => clamp(3) - 3;
