// An empty `if` block with code in the `else` is the test written the wrong
// way round (NL2858).
const clamp = (n: i32): i32 => {
  let r = n;
  if (n <= 10) {
  } else {
    r = 10;
  }
  return r;
};

export const main = (): i32 => clamp(3) - 3;
