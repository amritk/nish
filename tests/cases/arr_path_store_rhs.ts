// `h.xs[i] = (i = 0)`, `arr_bounds_store_rhs` through a field: the value that
// wrote the index it is stored at is refused, because an assignment is a
// statement (WP110 S2).
class Holder {
  xs: i32[];
  constructor(xs: i32[]) {
    this.xs = xs;
  }
}

const poke = (h: Holder, start: i32): i32 => {
  let i = start;
  if (h.xs.length >= 1) {
    h.xs[i] = (i = 0);
  }
  return i;
};

export const main = (): number => {
  console.log(`${poke(new Holder([1, 2, 3]), 1000000)}`);
  return 0;
};
