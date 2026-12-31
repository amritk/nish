// R7 walks what a call reaches: `peek` loads the atomic array the task updates.
import { AtomicI64Array, scope } from "nish/threads";
const bump = (a: AtomicI64Array): i64 => a.add(0, 1);
const peek = (a: AtomicI64Array): i64 => a.load(0);
export const main = (): i32 => {
  const a = new AtomicI64Array(4);
  const done: i64[] = [0];
  let seen: i64 = 0;
  {
    using s = scope();
    s.spawn(bump, a, done, 0);
    seen = peek(a);
  }
  return toI32(seen);
};
