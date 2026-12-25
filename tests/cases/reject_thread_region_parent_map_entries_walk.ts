// The parent may not walk a table a task reads before the join, and the walk of
// a `Map`'s entries is out of reach for a second reason: `for...of` over a `Map`
// is refused before its head is read. Pinned so that accepting that loop meets
// the region rule here.
import { scope } from "nish/threads";

class Index {
  counts: Map<string, i32>;
  seen: Set<i32>;

  constructor() {
    this.counts = new Map<string, i32>();
    this.counts.set("a", 3);
    this.seen = new Set<i32>();
    this.seen.add(7);
  }
}

const look = (ix: Index): i32 => (ix.counts.get("a") ?? 0) + ix.seen.size;

export const main = (): i32 => {
  const ix = new Index();
  const out: i32[] = [0];
  let t = 0;
  {
    using s = scope();
    s.spawn(look, ix, out, 0);
    for (const [k, v] of ix.counts) {
      t = t + v + k.length;
    }
  }
  console.log(`${out[0]} ${t}`);
  return 0;
};
