// `h.xs[i] += (i = 2)`: the value of a compound store is a value position like
// any other, so an assignment there is refused (WP110 S2).
class Holder {
  xs: i32[];
  constructor(xs: i32[]) {
    this.xs = xs;
  }
}

const poke = (h: Holder, start: i32): i32 => {
  let i = start;
  if (h.xs.length >= 3) {
    h.xs[i] += (i = 2);
  }
  return i;
};

export const main = (): number => {
  console.log(`${poke(new Holder([1, 2, 3]), 1000000)}`);
  return 0;
};
