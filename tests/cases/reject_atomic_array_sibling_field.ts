// R7 across the two scopes of one `using`, through a holder's field: `h.a` is
// `a`, so the rule reads the field by type and refuses the pair.
import { AtomicI32Array, scope } from "nish/threads";
class Holder {
  a: AtomicI32Array;
  constructor(a: AtomicI32Array) {
    this.a = a;
  }
}
const bump = (a: AtomicI32Array): i32 => a.add(0, 1);
const peek = (a: AtomicI32Array): i32 => a.load(0);
export const main = (): i32 => {
  const a = new AtomicI32Array(4);
  const h = new Holder(a);
  const out: i32[] = [0];
  const seen: i32[] = [0];
  {
    using s = scope(), t = scope();
    s.spawn(bump, a, out, 0);
    t.spawn(peek, h.a, seen, 0);
  }
  console.log(`${seen[0]} ${a.load(0)}`);
  return 0;
};
