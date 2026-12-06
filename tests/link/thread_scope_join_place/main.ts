// `s.join()` under an `if` might not run, and the block's end would then
// start the tasks where a failure has no one to answer: the join must be a
// statement of the scope's own block (NL2853).
import { scopeWithStack } from "nish/threads";

const twice = (n: i32): i32 => n * 2;

export const main = (): i32 => {
  const out: i32[] = [0];
  const wanted = out.length > 0;
  {
    using s = scopeWithStack(1024 * 1024);
    s.spawn(twice, 21, out, 0);
    if (wanted) {
      const joined = s.join();
      if (joined.isErr()) {
        return 1;
      }
    }
  }
  console.log(`${out[0]}`);
  return 0;
};
