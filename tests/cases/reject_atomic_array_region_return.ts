// R7 is by type, so an atomic array a function returns is the same one.
import { AtomicI64Array, scope } from "nish/threads";
class Box {
  a: AtomicI64Array;
  constructor() {
    this.a = new AtomicI64Array(4);
  }
  get(): AtomicI64Array {
    return this.a;
  }
}
const bump = (b: Box): i64 => b.get().add(0, 1);
export const main = (): i32 => {
  const b = new Box();
  const done: i64[] = [0];
  {
    using s = scope();
    s.spawn(bump, b, done, 0);
    b.get().add(0, 1);
  }
  return toI32(b.a.load(0));
};
