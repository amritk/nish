// A bare literal takes a parameter's type for a method as it does for a
// function and a constructor, so in f64 mode the `-1` here is an i32: it needs
// no `toI32(-1)` to reach `get`'s i32 parameter.
class Box {
  v: i32 = 0;
  get(fallback: i32): i32 {
    return this.v === 0 ? fallback : this.v;
  }
}

export const main = (): i32 => {
  const b = new Box();
  console.log(b.get(-1));
  return 0;
};
