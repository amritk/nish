// NL2856: an `if` whose two branches run the same code tests its condition
// for nothing.
const sign = (n: i32): i32 => {
  if (n < 0) {
    return 1;
  } else {
    return 1;
  }
};

export const main = (): i32 => sign(-4) - 1;
