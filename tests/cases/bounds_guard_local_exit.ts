// The negative of `bounds_exit_guard` for a shadowed import: the `exit` that
// `pick` calls is its own local function, which returns, so the call does not
// end the path and the check on `xs[i]` stays.
import { exit } from "nish:process";

const pick = (xs: number[], i: number): number => {
  const exit = (code: number): void => {
    console.log(`ignored ${code}`);
  };
  if (i < 0 || i >= xs.length) {
    exit(3);
  }
  return xs[i];
};

export const stop = (): void => {
  exit(3);
};

export const test = (): number => pick([10, 20, 30], 2);
