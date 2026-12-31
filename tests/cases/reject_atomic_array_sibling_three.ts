// R7 across the three scopes of one `using`: `t`'s task is judged in the
// region of `r`, the first declarator, though it is spawned before it.
import { AtomicI64Array, scope } from "nish/threads";
const bump = (a: AtomicI64Array): i64 => a.add(0, 1);
const peek = (a: AtomicI64Array): i64 => a.load(0);
const other = (x: i32): i32 => x + 1;
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const out: i64[] = [0];
  const mid: i32[] = [0];
  const seen: i64[] = [0];
  {
    using r = scope(), s = scope(), t = scope();
    t.spawn(peek, a, seen, 0);
    s.spawn(other, 3, mid, 0);
    r.spawn(bump, a, out, 0);
  }
  console.log(`${seen[0]}`);
  return 0;
};
