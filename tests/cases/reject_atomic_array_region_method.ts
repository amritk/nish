// R7 sees through a method that forwards to the atomic array: `Stats.hit`.
import { AtomicI64Array, scope } from "nish/threads";
class Stats {
  hits: AtomicI64Array;
  constructor() {
    this.hits = new AtomicI64Array(4);
  }
  hit(): i64 {
    return this.hits.add(0, 1);
  }
}
const bump = (st: Stats): i64 => st.hit();
export const main = (): i32 => {
  const st = new Stats();
  const done: i64[] = [0];
  {
    using s = scope();
    s.spawn(bump, st, done, 0);
    st.hit();
  }
  return toI32(st.hits.load(0));
};
