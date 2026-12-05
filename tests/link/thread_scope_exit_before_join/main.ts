// A `return` between the scope's declaration and its `s.join()` would leave
// the block with the tasks never started, so it is refused (NL2854).
import { scopeWithStack } from "nish/threads";

const twice = (n: i32): i32 => n * 2;

export const main = (): i32 => {
  const out: i32[] = [0];
  const early = out.length > 1;
  {
    using s = scopeWithStack(1024 * 1024);
    s.spawn(twice, 21, out, 0);
    if (early) {
      return 2;
    }
    const joined = s.join();
    if (joined.isErr()) {
      return 1;
    }
  }
  console.log(`${out[0]}`);
  return 0;
};
