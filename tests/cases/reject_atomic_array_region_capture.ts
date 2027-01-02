// R7 covers a capture: the arrow task reaches `a` without an argument.
import { AtomicI32Array, scope } from "nish/threads";
export const main = (): i32 => {
  const a = new AtomicI32Array(4);
  const done: i32[] = [0];
  {
    using s = scope();
    s.spawn((n: i32): i32 => a.add(0, n), 1, done, 0);
    a.add(0, 2);
  }
  return a.load(0);
};
