// An atomic array two fields deep: `t`'s task reaches `a` as `o.i.a`, and the rule
// walks the fields of what a task is handed, so the pair is refused.
import { AtomicI64Array, scope } from "nish/threads";
class I {
  a: AtomicI64Array;
  constructor(a: AtomicI64Array) {
    this.a = a;
  }
}
class O {
  i: I;
  constructor(i: I) {
    this.i = i;
  }
}
const bump = (a: AtomicI64Array): i64 => a.add(0, 1);
const peek = (o: O): i64 => o.i.a.load(0);
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const o = new O(new I(a));
  const out: i64[] = [0];
  const seen: i64[] = [0];
  {
    using s = scope(), t = scope();
    s.spawn(bump, a, out, 0);
    t.spawn(peek, o, seen, 0);
  }
  console.log(`${seen[0]} ${a.load(0)}`);
  return 0;
};
