// R7 across the two scopes of one `using`, with an exchange: the task of `t`
// takes the count natively before `s`'s tasks add to it, under Node after.
import { AtomicI64Array, scope } from "nish/threads";
const bump = (a: AtomicI64Array): i64 => {
  for (let i: i32 = 0; i < 100000; i++) {
    a.add(0, 1);
  }
  return 0;
};
const peek = (a: AtomicI64Array): i64 => a.exchange(0, 0);
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const out: i64[] = [0];
  const seen: i64[] = [0];
  {
    using s = scope(), t = scope();
    s.spawn(bump, a, out, 0);
    t.spawn(peek, a, seen, 0);
  }
  console.log(`${seen[0]} ${a.load(0)}`);
  return 0;
};
