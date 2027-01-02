// R7 is by type: an alias through `?:` is refused, whichever arm it takes.
import { AtomicI64Array, scope } from "nish/threads";
const bump = (a: AtomicI64Array): i64 => a.add(0, 1);
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const b = new AtomicI64Array(4);
  const done: i64[] = [0];
  const flip: boolean = done.length > 0;
  {
    using s = scope();
    s.spawn(bump, a, done, 0);
    const c = flip ? b : a;
    c.add(0, 1);
  }
  return toI32(a.load(0));
};
