// R7 across the two scopes of one `using`, through a ternary: either arm may
// be `a`, so the rule reads the argument by type and refuses the pair.
import { AtomicI32Array, scope } from "nish/threads";
const bump = (a: AtomicI32Array): i32 => a.add(0, 1);
const peek = (a: AtomicI32Array): i32 => a.load(0);
export const main = (): i32 => {
  const a = new AtomicI32Array(4);
  const a2 = new AtomicI32Array(4);
  const flag = a2.load(0) === 0;
  const out: i32[] = [0];
  const seen: i32[] = [0];
  {
    using s = scope(), t = scope();
    s.spawn(bump, a, out, 0);
    t.spawn(peek, flag ? a : a2, seen, 0);
  }
  console.log(`${seen[0]} ${a.load(0)}`);
  return 0;
};
