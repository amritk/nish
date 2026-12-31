// R7 walks a generic's instantiated field: `Cell<AtomicI64Array>.v`.
import { AtomicI64Array, scope } from "nish/threads";
class Cell<T> {
  v: T;
  constructor(v: T) {
    this.v = v;
  }
}
const bump = (c: Cell<AtomicI64Array>): i64 => c.v.add(0, 1);
export const main = (): i32 => {
  const c = new Cell<AtomicI64Array>(new AtomicI64Array(4));
  const done: i64[] = [0];
  {
    using s = scope();
    s.spawn(bump, c, done, 0);
    c.v.add(0, 1);
  }
  return toI32(c.v.load(0));
};
