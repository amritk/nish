// The negative of `bounds_panic_guard` for a local name: `panic` here is a
// local function that returns, so `panic("ignored")` does not end the path and
// the check on `xs[i]` stays.
const pick = (xs: number[], i: number): number => {
  const panic = (message: string): void => {
    console.log(message);
  };
  if (i < 0 || i >= xs.length) {
    panic("ignored");
  }
  return xs[i];
};

export const test = (): number => pick([10, 20, 30], 2);
