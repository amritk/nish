import { f32x4, mask32x4, any, eq, extract, splatF32x4, splatI32x4 } from "nish:simd";

// WP105 S1: what a `find` callback over inline records may hand to a helper,
// by the type of the argument: a record that reaches itself, the array behind
// a receiver whose method takes it `readonly`, a vector or a mask, and a `Map`
// or a `Set` of those. A store into an array of another type, inline or
// not, is no write either, a call on a namespace has no receiver to look at, and the arrow may stand in parentheses.
interface P {
  x: i32;
}

interface Q {
  y: i32;
}

interface Tree {
  id: i32;
  kids: Tree[];
}

class Counter {
  step: i32;
  constructor(step: i32) {
    this.step = step;
  }
  count(xs: readonly P[]): i32 {
    return xs.length * this.step;
  }
}

const idOf = (tree: Tree): i32 => tree.id;

const firstLane = (v: f32x4): f32 => extract(v, 0);

const anyLane = (m: mask32x4): boolean => any(m);

const sizes = (steps: Map<i32, Counter>, ids: Set<i32>): i32 => toI32(steps.size + ids.size);

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }];
  const kids: Tree[] = [];
  const tree: Tree = { id: 2, kids };
  const byTree = ps.find((p) => p.x === idOf(tree));
  console.log(byTree === undefined ? "none" : `${byTree.x}`);
  const counter = new Counter(1);
  const byCount = ps.find((p) => p.x === counter.count(ps));
  console.log(byCount === undefined ? "none" : `${byCount.x}`);
  const lanes = splatF32x4(2);
  const byLane = ps.find((p) => toF32(p.x) === firstLane(lanes));
  console.log(byLane === undefined ? "none" : `${byLane.x}`);
  const wanted = splatI32x4(2);
  const byMask = ps.find((p) => anyLane(eq(splatI32x4(p.x), wanted)));
  console.log(byMask === undefined ? "none" : `${byMask.x}`);
  const seen: i32[] = [0];
  const byStore = ps.find(((p) => {
    seen[0] = p.x;
    return p.x === 2;
  }));
  console.log(byStore === undefined ? "none" : `${byStore.x} ${seen[0]}`);
  const qs: Q[] = [{ y: 0 }];
  const byOther = ps.find((p) => {
    qs[0] = { y: p.x };
    return p.x === Math.max(1, 2);
  });
  console.log(byOther === undefined ? "none" : `${byOther.x} ${qs[0].y}`);
  const steps = new Map<i32, Counter>();
  steps.set(2, counter);
  const wantedIds = new Set<i32>();
  wantedIds.add(2);
  const byLookup = ps.find((p) => p.x === sizes(steps, wantedIds) && wantedIds.has(p.x));
  console.log(byLookup === undefined ? "none" : `${byLookup.x}`);
  return 0;
};
