// `push` gives a literal the element type through any receiver (#4506), and a
// fraction does not fit an `i32` element: in f64 mode too, where a bare `0.5`
// is an `f64`.
class Bag {
  xs: i32[];
  constructor() {
    this.xs = [];
  }
}

export const main = (): i32 => {
  const b = new Bag();
  b.xs.push(0.5);
  return toI32(b.xs.length);
};
