// R7 across the two scopes of one `using`, with void arrow tasks that
// capture the atomic arrays: `t`'s store reads `a` before or after `s`'s add.
import { AtomicI32Array, scope } from "nish/threads";
export const main = (): i32 => {
  const a = new AtomicI32Array(4);
  const b = new AtomicI32Array(4);
  {
    using s = scope(), t = scope();
    s.spawn(() => {
      a.add(0, 1);
    });
    t.spawn(() => {
      b.store(0, a.load(0));
    });
  }
  console.log(`${a.load(0)} ${b.load(0)}`);
  return 0;
};
