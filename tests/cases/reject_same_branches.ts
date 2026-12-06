// Both branches of this `if` return the same value, so the test of `n`
// decides nothing: one of them was meant to be different (NL2856).
const sign = (n: i32): i32 => {
  if (n < 0) {
    return 1;
  } else {
    return 1;
  }
};

export const main = (): i32 => sign(-4) - 1;
