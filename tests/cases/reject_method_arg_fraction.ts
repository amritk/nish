// A fractional literal passed to a method's integer parameter is refused with
// the same words a function's call gives: the parameter's type is the
// literal's context, so `1.5` meets i32, not the number mode.
class Counter {
  n: i32 = 0;
  add(v: i32): void {
    this.n = this.n + v;
  }
}

export const main = (): i32 => {
  const c = new Counter();
  c.add(1.5);
  return c.n;
};
