// R1 holds at any depth: `h.a.b.values[0]`.
import { AtomicI64Array } from "nish/threads";
class Inner {
  b: AtomicI64Array;
  constructor() {
    this.b = new AtomicI64Array(4);
  }
}
class Outer {
  a: Inner;
  constructor() {
    this.a = new Inner();
  }
}
export const main = (): i32 => {
  const h = new Outer();
  h.a.b.add(0, 1);
  return toI32(h.a.b.values[0]);
};
