// R7 names an array class only for a call that touches one: `bump` updates the
// scalar alone, so its refusal says "an atomic", as it does with no array.
import { AtomicI32, AtomicI32Array, scope } from "nish/threads";
class Hits {
  bins: AtomicI32Array;
  total: AtomicI32;
  constructor(bins: AtomicI32Array, total: AtomicI32) {
    this.bins = bins;
    this.total = total;
  }
}
const bump = (n: AtomicI32): i32 => n.add(1);
const work = (h: Hits): i32 => h.bins.add(0, 1);
export const main = (): i32 => {
  const h = new Hits(new AtomicI32Array(2), new AtomicI32(0));
  const done: i32[] = [0];
  let seen = 0;
  {
    using s = scope();
    s.spawn(work, h, done, 0);
    seen = bump(h.total);
  }
  return seen + done[0];
};
