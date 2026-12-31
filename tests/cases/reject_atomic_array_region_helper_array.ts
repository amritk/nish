// R7 names the class a call touches, not the first atomic its task holds:
// `touch` updates the array, which the task's argument holds second.
import { AtomicI32, AtomicI32Array, scope } from "nish/threads";
class Hits {
  total: AtomicI32;
  bins: AtomicI32Array;
  constructor(total: AtomicI32, bins: AtomicI32Array) {
    this.total = total;
    this.bins = bins;
  }
}
const touch = (a: AtomicI32Array): i32 => a.add(0, 1);
const work = (h: Hits): i32 => h.total.add(1);
export const main = (): i32 => {
  const h = new Hits(new AtomicI32(0), new AtomicI32Array(2));
  const done: i32[] = [0];
  let seen = 0;
  {
    using s = scope();
    s.spawn(work, h, done, 0);
    seen = touch(h.bins);
  }
  return seen + done[0];
};
