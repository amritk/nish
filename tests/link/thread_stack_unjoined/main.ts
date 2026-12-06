// A `scopeWithStack` scope nothing joins is refused (NL2852): its join can
// fail to start a thread, and the join the block's end makes cannot hand that
// failure to anyone, so the program joins it itself with `s.join()`.
import { scopeWithStack } from "nish/threads";

const twice = (n: i32): i32 => n * 2;

export const main = (): i32 => {
  const out: i32[] = [0];
  {
    using s = scopeWithStack(1024 * 1024);
    s.spawn(twice, 21, out, 0);
  }
  console.log(`${out[0]}`);
  return 0;
};
