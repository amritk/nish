// R7 follows the task's argument into its fields: `arg.hits`.
import { AtomicI64Array, scope } from "nish/threads";
class Pair {
  hits: AtomicI64Array;
  misses: AtomicI64Array;
  constructor(hits: AtomicI64Array, misses: AtomicI64Array) {
    this.hits = hits;
    this.misses = misses;
  }
}
const bump = (p: Pair): i64 => p.hits.add(0, 1);
export const main = (): i32 => {
  const p = new Pair(new AtomicI64Array(4), new AtomicI64Array(4));
  const done: i64[] = [0];
  {
    using s = scope();
    s.spawn(bump, p, done, 0);
    p.misses.sub(0, 1);
  }
  return toI32(p.hits.load(0));
};
