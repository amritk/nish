// An empty `else` does nothing; it is a branch whose code was never written
// (NL2858).
const clamp = (n: i32): i32 => {
  let r = n;
  if (n > 10) {
    r = 10;
  } else {
  }
  return r;
};

export const main = (): i32 => clamp(3) - 3;
