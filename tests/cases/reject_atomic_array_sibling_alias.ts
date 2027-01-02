// R7 across the two scopes of one `using`, through an alias: `b` is `a` under
// another name, so the rule reads it by type and refuses the pair.
import { AtomicI64Array, scope } from "nish/threads";
const bump = (a: AtomicI64Array): i64 => a.add(0, 1);
const peek = (a: AtomicI64Array): i64 => a.load(0);
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const b = a;
  const out: i64[] = [0];
  const seen: i64[] = [0];
  {
    using s = scope(), t = scope();
    s.spawn(bump, a, out, 0);
    t.spawn(peek, b, seen, 0);
  }
  console.log(`${seen[0]} ${a.load(0)}`);
  return 0;
};
