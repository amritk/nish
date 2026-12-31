// R7 names no class for a call that touches several: `both` updates the array
// and the scalar, so its refusal says "an atomic".
import { AtomicI32, AtomicI32Array, scope } from "nish/threads";
class Hits {
  bins: AtomicI32Array;
  total: AtomicI32;
  constructor(bins: AtomicI32Array, total: AtomicI32) {
    this.bins = bins;
    this.total = total;
  }
}
const both = (h: Hits): i32 => h.bins.add(0, 1) + h.total.add(1);
const work = (h: Hits): i32 => h.bins.add(0, 1);
export const main = (): i32 => {
  const h = new Hits(new AtomicI32Array(2), new AtomicI32(0));
  const done: i32[] = [0];
  let seen = 0;
  {
    using s = scope();
    s.spawn(work, h, done, 0);
    seen = both(h);
  }
  return seen + done[0];
};
