// A guard that calls the imported `misuse` is a contract its callers can
// discharge. Here the call reaches the local `misuse`, which returns, so there
// is no contract and the check on `xs[i]` stays.
import { misuse } from "nish:panic";

const pick = (xs: i32[], i: i32): i32 => {
  const misuse = (message: string): void => {
    console.log(message);
  };
  if (i < 0 || i >= xs.length) {
    misuse("ignored");
  }
  return xs[i];
};

export const stop = (): void => {
  misuse("stopped");
};

export const test = (): i32 => pick([10, 20, 30], 2);
