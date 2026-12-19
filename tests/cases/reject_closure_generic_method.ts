// WP93 S4: a method of a generic class is checked once per instance, so an
// arrow there that captures has nowhere to keep what it reads (NL2731), as in
// a generic function.
type F = (x: i32) => i32;

class Holder<T> {
  item: T;
  constructor(item: T) {
    this.item = item;
  }
  pick(n: i32): F {
    return (x: i32): i32 => (x > n ? x : n);
  }
}

export const main = (): i32 => {
  const h = new Holder<i32>(1);
  return h.pick(3)(1);
};
